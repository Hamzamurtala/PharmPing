import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { expireStaleRecords } from "@/lib/expiry";
import { createRequestSchema } from "@/lib/validation";
import { sendPushToOnlinePharmacies } from "@/lib/push";

const REQUEST_TTL_MS = 30 * 60 * 1000;

export async function GET() {
  const auth = await requireApiUser("PATIENT");
  if (auth.error) return auth.error;

  await expireStaleRecords();

  const [requests, onlinePharmaciesCount, activeReservation] = await Promise.all([
    prisma.medRequest.findMany({
      where: { patientId: auth.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        quotes: {
          where: { status: { in: ["AVAILABLE", "LOCKED"] } },
          orderBy: { price: "asc" },
          select: {
            id: true,
            price: true,
            holdDurationMins: true,
            status: true,
            pharmacy: {
              select: {
                pharmacyName: true,
                isVerified: true,
              },
            },
          },
        },
        reservation: {
          select: {
            id: true,
            pickupCode: true,
            status: true,
            expiresAt: true,
            pharmacy: {
              select: { pharmacyName: true },
            },
          },
        },
      },
    }),
    prisma.pharmacyProfile.count({
      where: { isOnline: true },
    }),
    prisma.reservation.findFirst({
      where: { patientId: auth.user.id, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      select: { id: true, pickupCode: true, expiresAt: true },
    }),
  ]);

  const serialized = requests.map((req) => {
    const availableQuotes = req.quotes.filter(
      (q) => q.status === "AVAILABLE" || q.status === "LOCKED"
    );
    const lowestPrice =
      availableQuotes.length > 0 ? Number(availableQuotes[0].price) : null;

    return {
      id: req.id,
      drugName: req.drugName,
      dosage: req.dosage,
      quantity: req.quantity,
      searchRadiusKm: req.searchRadiusKm,
      hasPrescription: Boolean(req.prescriptionUrl),
      status: req.status,
      expiresAt: req.expiresAt.toISOString(),
      createdAt: req.createdAt.toISOString(),
      quoteCount: availableQuotes.length,
      lowestPrice,
      reservation: req.reservation
        ? {
            id: req.reservation.id,
            pickupCode: req.reservation.pickupCode,
            status: req.reservation.status,
            expiresAt: req.reservation.expiresAt.toISOString(),
            pharmacyName: req.reservation.pharmacy.pharmacyName,
          }
        : null,
    };
  });

  return NextResponse.json({
    requests: serialized,
    onlinePharmaciesCount,
    activeReservationId: activeReservation?.id ?? null,
  });
}

export async function POST(request: Request) {
  const auth = await requireApiUser("PATIENT");
  if (auth.error) return auth.error;

  try {
    await expireStaleRecords();

    const body = await request.json();
    const parsed = createRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid medication request." },
        { status: 400 }
      );
    }

    const { drugName, dosage, quantity, searchRadiusKm, prescriptionUrl } = parsed.data;
    const expiresAt = new Date(Date.now() + REQUEST_TTL_MS);

    const medRequest = await prisma.medRequest.create({
      data: {
        patientId: auth.user.id,
        drugName,
        dosage,
        quantity,
        searchRadiusKm,
        prescriptionUrl: prescriptionUrl || null,
        status: "OPEN",
        expiresAt,
      },
    });

    const onlineCount = await prisma.pharmacyProfile.count({
      where: { isOnline: true },
    });

    // Fire-and-forget Web Push alerts to online subscribed pharmacies
    await sendPushToOnlinePharmacies({
      title: `New PharmPing: ${drugName} ${dosage}`,
      body: `Qty ${quantity} within ${searchRadiusKm} km. Tap to confirm shelf stock.`,
      url: "/pharmacy/dashboard",
      tag: `pharmping-req-${medRequest.id}`,
    }).catch(() => undefined);

    return NextResponse.json(
      {
        request: {
          ...medRequest,
          expiresAt: medRequest.expiresAt.toISOString(),
          createdAt: medRequest.createdAt.toISOString(),
        },
        notifiedPharmacies: onlineCount,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create request error:", err);
    return NextResponse.json(
      { error: "Could not broadcast your medication request." },
      { status: 500 }
    );
  }
}
