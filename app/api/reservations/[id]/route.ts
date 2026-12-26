import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { expireStaleRecords } from "@/lib/expiry";
import { calculateDistanceKm } from "@/lib/geo";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  await expireStaleRecords();

  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: {
      request: {
        select: {
          id: true,
          drugName: true,
          dosage: true,
          quantity: true,
          prescriptionUrl: true,
          searchRadiusKm: true,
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

  if (!reservation) {
    return NextResponse.json({ error: "Reservation not found." }, { status: 404 });
  }

  const isPatientOwner =
    auth.user.role === "PATIENT" && reservation.patientId === auth.user.id;
  const isPharmacyOwner =
    auth.user.role === "PHARMACIST" &&
    auth.user.pharmacyProfile?.id === reservation.pharmacyId;

  if (!isPatientOwner && !isPharmacyOwner) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  return NextResponse.json({
    reservation: {
      id: reservation.id,
      requestId: reservation.requestId,
      quoteId: reservation.quoteId,
      pickupCode: isPatientOwner || reservation.status === "COMPLETED" ? reservation.pickupCode : "••••••",
      status: reservation.status,
      expiresAt: reservation.expiresAt.toISOString(),
      completedAt: reservation.completedAt ? reservation.completedAt.toISOString() : null,
      createdAt: reservation.createdAt.toISOString(),
      distanceKm: calculateDistanceKm(
        reservation.patient.latitude,
        reservation.patient.longitude,
        reservation.pharmacy.latitude,
        reservation.pharmacy.longitude
      ),
      request: reservation.request,
      quote: {
        ...reservation.quote,
        price: Number(reservation.quote.price),
      },
      patient: {
        id: reservation.patient.id,
        name: reservation.patient.name,
        phone: reservation.patient.phone,
      },
      pharmacy: reservation.pharmacy,
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser("PATIENT");
  if (auth.error) return auth.error;

  const { id } = await context.params;
  await expireStaleRecords();

  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: { request: true },
  });

  if (!reservation || reservation.patientId !== auth.user.id) {
    return NextResponse.json({ error: "Reservation not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  if (body.status !== "CANCELLED") {
    return NextResponse.json({ error: "Unsupported status update." }, { status: 400 });
  }

  if (reservation.status !== "ACTIVE") {
    return NextResponse.json(
      { error: "Only active reservations can be cancelled." },
      { status: 409 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.reservation.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    await tx.pharmacyQuote.update({
      where: { id: reservation.quoteId },
      data: { status: "AVAILABLE" },
    });

    await tx.medRequest.update({
      where: { id: reservation.requestId },
      data: {
        status:
          reservation.request.expiresAt > new Date() ? "OPEN" : "CANCELLED",
      },
    });

    return res;
  });

  return NextResponse.json({
    reservation: {
      ...updated,
      expiresAt: updated.expiresAt.toISOString(),
    },
  });
}
