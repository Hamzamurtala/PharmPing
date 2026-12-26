import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { expireStaleRecords } from "@/lib/expiry";
import { completeReservationSchema } from "@/lib/validation";
import { sendPushToUser } from "@/lib/push";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser("PHARMACIST");
  if (auth.error) return auth.error;

  const pharmacy = auth.user.pharmacyProfile;
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy profile missing." }, { status: 400 });
  }

  const { id } = await context.params;
  await expireStaleRecords();

  try {
    const body = await request.json();
    const parsed = completeReservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Enter a valid 6-digit pickup code." },
        { status: 400 }
      );
    }

    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: {
        request: { select: { drugName: true, dosage: true } },
      },
    });

    if (!reservation || reservation.pharmacyId !== pharmacy.id) {
      return NextResponse.json({ error: "Reservation not found." }, { status: 404 });
    }

    if (reservation.status !== "ACTIVE") {
      return NextResponse.json(
        { error: `Cannot complete handover: reservation is ${reservation.status.toLowerCase()}.` },
        { status: 409 }
      );
    }

    if (reservation.expiresAt <= new Date()) {
      await prisma.reservation.update({
        where: { id },
        data: { status: "EXPIRED" },
      });
      return NextResponse.json(
        { error: "This reservation hold has expired." },
        { status: 409 }
      );
    }

    if (reservation.pickupCode.toUpperCase() !== parsed.data.pickupCode) {
      return NextResponse.json(
        { error: "Pickup code does not match. Ask the patient to confirm their 6-digit pass." },
        { status: 400 }
      );
    }

    const completed = await prisma.reservation.update({
      where: { id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });

    await sendPushToUser(reservation.patientId, {
      title: "Pickup Confirmed",
      body: `Your ${reservation.request.drugName} ${reservation.request.dosage} handover at ${pharmacy.pharmacyName} is complete.`,
      url: `/reservations/${reservation.id}`,
      tag: `pharmping-done-${reservation.id}`,
    }).catch(() => undefined);

    return NextResponse.json({
      reservation: {
        ...completed,
        expiresAt: completed.expiresAt.toISOString(),
        completedAt: completed.completedAt?.toISOString() ?? null,
      },
    });
  } catch (err) {
    console.error("Complete reservation error:", err);
    return NextResponse.json(
      { error: "Unable to complete handover." },
      { status: 500 }
    );
  }
}
