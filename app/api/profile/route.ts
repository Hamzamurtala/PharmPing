import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, setSessionCookie } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile details." },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: auth.user.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      address: parsed.data.address,
      ...(typeof parsed.data.latitude === "number"
        ? { latitude: parsed.data.latitude }
        : {}),
      ...(typeof parsed.data.longitude === "number"
        ? { longitude: parsed.data.longitude }
        : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      address: true,
      latitude: true,
      longitude: true,
    },
  });

  await setSessionCookie({
    userId: updated.id,
    role: updated.role,
    email: updated.email,
    name: updated.name,
  });

  return NextResponse.json({ user: updated });
}
