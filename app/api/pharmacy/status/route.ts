import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";

export async function PATCH(request: Request) {
  const auth = await requireApiUser("PHARMACIST");
  if (auth.error) return auth.error;

  const pharmacy = auth.user.pharmacyProfile;
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy profile not found." }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  if (typeof body.isOnline !== "boolean") {
    return NextResponse.json({ error: "isOnline boolean is required." }, { status: 400 });
  }

  const updated = await prisma.pharmacyProfile.update({
    where: { id: pharmacy.id },
    data: { isOnline: body.isOnline },
  });

  return NextResponse.json({ pharmacy: updated });
}
