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

  const medRequest = await prisma.medRequest.findUnique({
    where: { id },
    include: {
      patient: {
        select: {
          id: true,
          name: true,
          latitude: true,
          longitude: true,
          address: true,
        },
      },
      quotes: {
        where: { status: { in: ["AVAILABLE", "LOCKED"] } },
        orderBy: { createdAt: "desc" },
        include: {
          pharmacy: {
            select: {
              id: true,
              pharmacyName: true,
              licenseId: true,
              isVerified: true,
              isOnline: true,
              address: true,
              latitude: true,
              longitude: true,
              operatingHours: true,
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
        },
      },
    },
  });

  if (!medRequest) {
    return NextResponse.json({ error: "Medication request not found." }, { status: 404 });
  }

  if (auth.user.role === "PATIENT" && medRequest.patientId !== auth.user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const onlinePharmaciesCount = await prisma.pharmacyProfile.count({
    where: { isOnline: true },
  });

  const quotes = medRequest.quotes.map((q) => ({
    id: q.id,
    requestId: q.requestId,
    pharmacyId: q.pharmacyId,
    price: Number(q.price),
    holdDurationMins: q.holdDurationMins,
    notes: q.notes,
    status: q.status,
    createdAt: q.createdAt.toISOString(),
    distanceKm: calculateDistanceKm(
      medRequest.patient.latitude,
      medRequest.patient.longitude,
      q.pharmacy.latitude,
      q.pharmacy.longitude
    ),
    pharmacy: q.pharmacy,
  }));

  return NextResponse.json({
    request: {
      id: medRequest.id,
      drugName: medRequest.drugName,
      dosage: medRequest.dosage,
      quantity: medRequest.quantity,
      searchRadiusKm: medRequest.searchRadiusKm,
      prescriptionUrl: medRequest.prescriptionUrl,
      status: medRequest.status,
      expiresAt: medRequest.expiresAt.toISOString(),
      createdAt: medRequest.createdAt.toISOString(),
      reservation: medRequest.reservation
        ? {
            id: medRequest.reservation.id,
            pickupCode: medRequest.reservation.pickupCode,
            status: medRequest.reservation.status,
            expiresAt: medRequest.reservation.expiresAt.toISOString(),
          }
        : null,
    },
    quotes,
    onlinePharmaciesCount,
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

  const medRequest = await prisma.medRequest.findUnique({ where: { id } });
  if (!medRequest || medRequest.patientId !== auth.user.id) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  if (body.status === "CANCELLED" && medRequest.status === "OPEN") {
    const updated = await prisma.medRequest.update({
      where: { id },
      data: { status: "CANCELLED" },
    });
    return NextResponse.json({ request: updated });
  }

  return NextResponse.json(
    { error: "Only open requests can be cancelled." },
    { status: 400 }
  );
}
