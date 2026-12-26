import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { expireStaleRecords } from "@/lib/expiry";
import { createQuoteSchema } from "@/lib/validation";
import { sendPushToUser } from "@/lib/push";
import { formatCurrency } from "@/lib/geo";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser("PHARMACIST");
  if (auth.error) return auth.error;

  const pharmacy = auth.user.pharmacyProfile;
  if (!pharmacy) {
    return NextResponse.json(
      { error: "Pharmacy profile not found for this account." },
      { status: 400 }
    );
  }

  const { id: requestId } = await context.params;
  await expireStaleRecords();

  try {
    const body = await request.json();
    const parsed = createQuoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid quote payload." },
        { status: 400 }
      );
    }

    const medRequest = await prisma.medRequest.findUnique({
      where: { id: requestId },
    });

    if (!medRequest) {
      return NextResponse.json({ error: "Request not found." }, { status: 404 });
    }

    if (medRequest.status !== "OPEN" || medRequest.expiresAt <= new Date()) {
      return NextResponse.json(
        { error: "This request is no longer open for quotes." },
        { status: 409 }
      );
    }

    const { status, price, holdDurationMins, notes } = parsed.data;

    const quote = await prisma.pharmacyQuote.upsert({
      where: {
        requestId_pharmacyId: {
          requestId,
          pharmacyId: pharmacy.id,
        },
      },
      update: {
        status,
        price: status === "AVAILABLE" ? price! : 0,
        holdDurationMins: status === "AVAILABLE" ? holdDurationMins! : 0,
        notes: notes || null,
      },
      create: {
        requestId,
        pharmacyId: pharmacy.id,
        status,
        price: status === "AVAILABLE" ? price! : 0,
        holdDurationMins: status === "AVAILABLE" ? holdDurationMins! : 0,
        notes: notes || null,
      },
    });

    if (status === "AVAILABLE") {
      await sendPushToUser(medRequest.patientId, {
        title: `${pharmacy.pharmacyName} has ${medRequest.drugName}!`,
        body: `Quoted ${formatCurrency(price!)} with a ${Math.round(
          (holdDurationMins || 120) / 60
        )}h hold. Tap to lock your stock.`,
        url: `/requests/${medRequest.id}`,
        tag: `pharmping-quote-${quote.id}`,
      }).catch(() => undefined);
    }

    return NextResponse.json(
      {
        quote: {
          ...quote,
          price: Number(quote.price),
          createdAt: quote.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create quote error:", err);
    return NextResponse.json(
      { error: "Unable to submit stock response." },
      { status: 500 }
    );
  }
}
