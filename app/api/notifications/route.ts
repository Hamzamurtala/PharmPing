import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { expireStaleRecords } from "@/lib/expiry";
import { formatCurrency, calculateDistanceKm } from "@/lib/geo";

export interface NotificationItem {
  id: string;
  category: "quote" | "ping" | "reservation" | "handover" | "system";
  title: string;
  preview: string;
  detail: string;
  createdAt: string;
  href: string;
  actionLabel: string;
  meta: {
    medication?: string;
    price?: string;
    pharmacyName?: string;
    patientName?: string;
    pickupCode?: string;
    status?: string;
  };
}

export async function GET() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  await expireStaleRecords();

  const notifications: NotificationItem[] = [];

  if (auth.user.role === "PATIENT") {
    const [requests, reservations] = await Promise.all([
      prisma.medRequest.findMany({
        where: { patientId: auth.user.id },
        orderBy: { createdAt: "desc" },
        take: 15,
        include: {
          quotes: {
            orderBy: { createdAt: "desc" },
            include: {
              pharmacy: {
                select: {
                  pharmacyName: true,
                  address: true,
                },
              },
            },
          },
        },
      }),
      prisma.reservation.findMany({
        where: { patientId: auth.user.id },
        orderBy: { createdAt: "desc" },
        take: 15,
        include: {
          request: {
            select: { drugName: true, dosage: true, quantity: true },
          },
          quote: { select: { price: true } },
          pharmacy: {
            select: { pharmacyName: true, address: true },
          },
        },
      }),
    ]);

    for (const res of reservations) {
      const medLabel = `${res.request.drugName} ${res.request.dosage}`;
      const priceStr = formatCurrency(Number(res.quote.price));

      if (res.status === "ACTIVE") {
        notifications.push({
          id: `res-active-${res.id}`,
          category: "reservation",
          title: `Stock Locked at ${res.pharmacy.pharmacyName}`,
          preview: `${medLabel} (${priceStr}) is held for pickup. Code: ${res.pickupCode}.`,
          detail: `Your reservation for ${medLabel} (Qty ${res.request.quantity}) is confirmed and held behind the counter at ${res.pharmacy.pharmacyName} (${res.pharmacy.address}). Present 6-digit pickup code ${res.pickupCode} or your QR pass before the hold expires. Total payable at counter: ${priceStr}.`,
          createdAt: res.createdAt.toISOString(),
          href: `/reservations/${res.id}`,
          actionLabel: "Open QR Pickup Pass",
          meta: {
            medication: medLabel,
            price: priceStr,
            pharmacyName: res.pharmacy.pharmacyName,
            pickupCode: res.pickupCode,
            status: res.status,
          },
        });
      } else if (res.status === "COMPLETED") {
        notifications.push({
          id: `res-done-${res.id}`,
          category: "handover",
          title: `Pickup Completed · ${res.pharmacy.pharmacyName}`,
          preview: `Handover confirmed for ${medLabel} (${priceStr}).`,
          detail: `Your medication ${medLabel} (Qty ${res.request.quantity}) was successfully verified and handed over at ${res.pharmacy.pharmacyName}. Total paid at counter: ${priceStr}.`,
          createdAt: (res.completedAt ?? res.createdAt).toISOString(),
          href: `/reservations/${res.id}`,
          actionLabel: "View Handover Receipt",
          meta: {
            medication: medLabel,
            price: priceStr,
            pharmacyName: res.pharmacy.pharmacyName,
            pickupCode: res.pickupCode,
            status: res.status,
          },
        });
      }
    }

    for (const req of requests) {
      const medLabel = `${req.drugName} ${req.dosage}`;
      const availableQuotes = req.quotes.filter(
        (q) => q.status === "AVAILABLE" || q.status === "LOCKED"
      );

      for (const q of availableQuotes) {
        const priceStr = formatCurrency(Number(q.price));
        const hours =
          q.holdDurationMins >= 60
            ? `${Math.round(q.holdDurationMins / 60)}h`
            : `${q.holdDurationMins}m`;

        notifications.push({
          id: `quote-${q.id}`,
          category: "quote",
          title: `${q.pharmacy.pharmacyName} Confirmed Stock`,
          preview: `${medLabel} available for ${priceStr} · ${hours} hold offered.`,
          detail: `${q.pharmacy.pharmacyName} (${q.pharmacy.address}) confirmed shelf stock for ${medLabel} (Qty ${req.quantity}) at ${priceStr} with a ${hours} hold option.${q.notes ? ` Pharmacist note: "${q.notes}"` : ""}`,
          createdAt: q.createdAt.toISOString(),
          href: `/requests/${req.id}`,
          actionLabel: "Compare & Reserve",
          meta: {
            medication: medLabel,
            price: priceStr,
            pharmacyName: q.pharmacy.pharmacyName,
            status: q.status,
          },
        });
      }

      if (req.status === "OPEN" && availableQuotes.length === 0) {
        notifications.push({
          id: `req-open-${req.id}`,
          category: "ping",
          title: `Broadcast Active: ${medLabel}`,
          preview: `Pinging verified pharmacies within ${req.searchRadiusKm} km for live shelf stock.`,
          detail: `Your medication request for ${medLabel} (Qty ${req.quantity}) is actively broadcasting to verified pharmacies within ${req.searchRadiusKm} km. You will receive an alert the moment a chemist responds.`,
          createdAt: req.createdAt.toISOString(),
          href: `/requests/${req.id}`,
          actionLabel: "View Live Broadcast",
          meta: {
            medication: medLabel,
            status: req.status,
          },
        });
      }
    }
  } else if (auth.user.pharmacyProfile) {
    const pharmacy = auth.user.pharmacyProfile;

    const [openRequests, reservations] = await Promise.all([
      prisma.medRequest.findMany({
        where: {
          status: "OPEN",
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
        take: 20,
        include: {
          patient: {
            select: { name: true, latitude: true, longitude: true },
          },
          quotes: {
            where: { pharmacyId: pharmacy.id },
            select: { id: true, status: true },
          },
        },
      }),
      prisma.reservation.findMany({
        where: { pharmacyId: pharmacy.id },
        orderBy: { createdAt: "desc" },
        take: 15,
        include: {
          patient: { select: { name: true } },
          request: { select: { drugName: true, dosage: true, quantity: true } },
          quote: { select: { price: true } },
        },
      }),
    ]);

    for (const req of openRequests) {
      if (req.quotes.length > 0) continue;
      if (
        typeof req.patient.latitude === "number" &&
        typeof req.patient.longitude === "number"
      ) {
        const dist = calculateDistanceKm(
          pharmacy.latitude,
          pharmacy.longitude,
          req.patient.latitude,
          req.patient.longitude
        );
        if (dist > req.searchRadiusKm) continue;
      }

      const medLabel = `${req.drugName} ${req.dosage}`;
      notifications.push({
        id: `ping-${req.id}`,
        category: "ping",
        title: `New Incoming Ping: ${medLabel}`,
        preview: `Patient requested Qty ${req.quantity} within ${req.searchRadiusKm} km. Awaiting shelf check.`,
        detail: `A nearby patient (${req.patient.name}) broadcast an urgent request for ${medLabel} (Qty ${req.quantity}). Confirm shelf availability and send your price in ₦ from your Incoming Pings queue.`,
        createdAt: req.createdAt.toISOString(),
        href: "/pharmacy/dashboard",
        actionLabel: "Respond in Queue",
        meta: {
          medication: medLabel,
          patientName: req.patient.name,
          status: "OPEN",
        },
      });
    }

    for (const res of reservations) {
      const medLabel = `${res.request.drugName} ${res.request.dosage}`;
      const priceStr = formatCurrency(Number(res.quote.price));

      if (res.status === "ACTIVE") {
        notifications.push({
          id: `pharm-res-${res.id}`,
          category: "reservation",
          title: `Stock Hold Locked · ${res.patient.name}`,
          preview: `${medLabel} (${priceStr}) reserved for pickup at your counter.`,
          detail: `${res.patient.name} locked ${medLabel} (Qty ${res.request.quantity}) at ${priceStr}. Hold the stock behind the counter and verify their 6-digit pickup code upon arrival.`,
          createdAt: res.createdAt.toISOString(),
          href: "/pharmacy/reservations",
          actionLabel: "Open Counter Handover",
          meta: {
            medication: medLabel,
            price: priceStr,
            patientName: res.patient.name,
            status: res.status,
          },
        });
      } else if (res.status === "COMPLETED") {
        notifications.push({
          id: `pharm-done-${res.id}`,
          category: "handover",
          title: `Handover Verified · ${res.patient.name}`,
          preview: `Completed pickup for ${medLabel} (${priceStr}).`,
          detail: `Pickup verification succeeded for ${res.patient.name} — ${medLabel} (Qty ${res.request.quantity}) dispensed at ${priceStr}.`,
          createdAt: (res.completedAt ?? res.createdAt).toISOString(),
          href: "/pharmacy/reservations",
          actionLabel: "View Order History",
          meta: {
            medication: medLabel,
            price: priceStr,
            patientName: res.patient.name,
            status: res.status,
          },
        });
      }
    }
  }

  notifications.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return NextResponse.json({
    notifications: notifications.slice(0, 30),
  });
}
