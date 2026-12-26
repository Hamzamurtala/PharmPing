import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { expireStaleRecords } from "@/lib/expiry";
import { calculateDistanceKm } from "@/lib/geo";

export async function GET() {
  const auth = await requireApiUser("PHARMACIST");
  if (auth.error) return auth.error;

  const pharmacy = auth.user.pharmacyProfile;
  if (!pharmacy) {
    return NextResponse.json(
      { error: "Pharmacy profile not found." },
      { status: 400 }
    );
  }

  await expireStaleRecords();

  const [openRequests, activeReservationsCount] = await Promise.all([
    prisma.medRequest.findMany({
      where: {
        status: "OPEN",
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
      include: {
        patient: {
          select: {
            name: true,
            address: true,
            latitude: true,
            longitude: true,
          },
        },
        quotes: {
          where: { pharmacyId: pharmacy.id },
          select: {
            id: true,
            price: true,
            holdDurationMins: true,
            notes: true,
            status: true,
            createdAt: true,
          },
        },
      },
    }),
    prisma.reservation.count({
      where: { pharmacyId: pharmacy.id, status: "ACTIVE" },
    }),
  ]);

  const requests = openRequests
    .map((req) => {
      const distanceKm = calculateDistanceKm(
        pharmacy.latitude,
        pharmacy.longitude,
        req.patient.latitude,
        req.patient.longitude
      );
      const myQuote = req.quotes[0] ?? null;

      return {
        id: req.id,
        drugName: req.drugName,
        dosage: req.dosage,
        quantity: req.quantity,
        searchRadiusKm: req.searchRadiusKm,
        prescriptionUrl: req.prescriptionUrl,
        status: req.status,
        expiresAt: req.expiresAt.toISOString(),
        createdAt: req.createdAt.toISOString(),
        distanceKm,
        patientFirstName: req.patient.name.split(" ")[0] || "Patient",
        myQuote: myQuote
          ? {
              ...myQuote,
              price: Number(myQuote.price),
              createdAt: myQuote.createdAt.toISOString(),
            }
          : null,
      };
    })
    .filter((r) => r.distanceKm <= Math.max(r.searchRadiusKm, 25));

  return NextResponse.json({
    pharmacy,
    activeReservationsCount,
    requests,
  });
}
