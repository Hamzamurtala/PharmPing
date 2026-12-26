import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { pushSubscriptionSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = pushSubscriptionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid push subscription payload." },
      { status: 400 }
    );
  }

  await prisma.user.update({
    where: { id: auth.user.id },
    data: {
      pushSubscription: parsed.data as unknown as Prisma.InputJsonValue,
    },
  });

  return NextResponse.json({ subscribed: true });
}

export async function DELETE() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  await prisma.user.update({
    where: { id: auth.user.id },
    data: {
      pushSubscription: Prisma.JsonNull,
    },
  });

  return NextResponse.json({ subscribed: false });
}
