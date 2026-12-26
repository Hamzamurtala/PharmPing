import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { expireStaleRecords } from "@/lib/expiry";
import { createReservationSchema } from "@/lib/validation";
import { calculateDistanceKm, formatPickupCode } from "@/lib/geo";
import { sendPushToUser } from "@/lib/push";

async function generateUniquePickupCode(): Promise<string> {
  for (let attempt = 0; attempt < 15; attempt++) {
    const candidate = String(randomInt(100000, 1000000));
    const existing = await prisma.reservation.findUnique({
      where: { pickupCode: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
  }
  throw new Error("Could not generate a unique pickup code.");
}

export async function GET() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  await expireStaleRecords();

  const where =
    auth.user.role === "PHARMACIST"
      ? { pharmacyId: auth.user.pharmacyProfile?.id ?? "__none__" }
      : { patientId: auth.user.id };

  const reservations = await prisma.reservation.findMany({
    where,
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      request: {
        select: {
          id: true,
          drugName: true,
          dosage: true,
          quantity: true,
          prescriptionUrl: true,
        },
      },
      quote: {
        select: {
          id: true,
          price: true,
          holdDurationMins: true,
          notes: true,
        },
      },
      patient: {
        select: {
          id: true,
          name: true,
          phone: true,
          latitude: true,
          longitude: true,
        },
      },
      pharmacy: {
        select: {
          id: true,
          pharmacyName: true,
          licenseId: true,
          isVerified: true,
          address: true,
          latitude: true,
          longitude: true,
          operatingHours: true,
        },
      },
    },
  });

  const serialized = reservations.map((r) => ({
    id: r.id,
    requestId: r.requestId,
    quoteId: r.quoteId,
    pickupCode: auth.user.role === "PATIENT" ? r.pickupCode : undefined,
    maskedCode:
      auth.user.role === "PHARMACIST"
        ? r.status === "COMPLETED"
          ? r.pickupCode
          : "••••••"
        : r.pickupCode,
    status: r.status,
    expiresAt: r.expiresAt.toISOString(),
    completedAt: r.completedAt ? r.completedAt.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
    distanceKm: calculateDistanceKm(
      r.patient.latitude,
      r.patient.longitude,
      r.pharmacy.latitude,
      r.pharmacy.longitude
    ),
    request: r.request,
    quote: {
      ...r.quote,
      price: Number(r.quote.price),
    },
    patient: {
      id: r.patient.id,
      name: r.patient.name,
      phone: r.patient.phone,
    },
    pharmacy: r.pharmacy,
  }));

  return NextResponse.json({ reservations: serialized });
}

export async function POST(request: Request) {
  const auth = await requireApiUser("PATIENT");
  if (auth.error) return auth.error;

  await expireStaleRecords();

  try {
    const body = await request.json();
    const parsed = createReservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid reservation request." },
        { status: 400 }
      );
    }

    const { requestId, quoteId } = parsed.data;
    const pickupCode = await generateUniquePickupCode();

    const result = await prisma.$transaction(async (tx) => {
      const medRequest = await tx.medRequest.findUnique({
        where: { id: requestId },
        include: { reservation: true },
      });

      if (!medRequest || medRequest.patientId !== auth.user.id) {
        return { error: "Medication request not found.", status: 404 as const };
      }

      if (medRequest.status !== "OPEN" || medRequest.reservation) {
        return {
          error: "This medication request has already been reserved or closed.",
          status: 409 as const,
        };
      }

      if (medRequest.expiresAt <= new Date()) {
        await tx.medRequest.update({
          where: { id: requestId },
          data: { status: "EXPIRED" },
        });
        return { error: "This broadcast window has expired.", status: 409 as const };
      }

      const quote = await tx.pharmacyQuote.findUnique({
        where: { id: quoteId },
        include: {
          pharmacy: {
            select: { id: true, userId: true, pharmacyName: true },
          },
        },
      });

      if (!quote || quote.requestId !== requestId || quote.status !== "AVAILABLE") {
        return {
          error: "Selected pharmacy quote is no longer available.",
          status: 409 as const,
        };
      }

      const holdMs = Math.max(quote.holdDurationMins, 30) * 60 * 1000;
      const expiresAt = new Date(Date.now() + holdMs);

      const reservation = await tx.reservation.create({
        data: {
          requestId,
          quoteId,
          patientId: auth.user.id,
          pharmacyId: quote.pharmacyId,
          pickupCode,
          expiresAt,
          status: "ACTIVE",
        },
      });

      await tx.pharmacyQuote.update({
        where: { id: quoteId },
        data: { status: "LOCKED" },
      });

      await tx.medRequest.update({
        where: { id: requestId },
        data: { status: "RESERVED" },
      });

      return {
        reservation,
        pharmacyUserId: quote.pharmacy.userId,
        pharmacyName: quote.pharmacy.pharmacyName,
        drugSummary: `${medRequest.drugName} ${medRequest.dosage}`,
      };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    await sendPushToUser(result.pharmacyUserId, {
      title: `Stock Locked: ${result.drugSummary}`,
      body: `${auth.user.name} reserved stock. Verify pickup code on arrival.`,
      url: "/pharmacy/reservations",
      tag: `pharmping-res-${result.reservation.id}`,
    }).catch(() => undefined);

    return NextResponse.json(
      {
        reservation: {
          ...result.reservation,
          formattedCode: formatPickupCode(result.reservation.pickupCode),
          expiresAt: result.reservation.expiresAt.toISOString(),
          createdAt: result.reservation.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create reservation error:", err);
    return NextResponse.json(
      { error: "Unable to lock reservation right now." },
      { status: 500 }
    );
  }
}
