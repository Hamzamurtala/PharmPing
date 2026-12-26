import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { updatePharmacyProfileSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  const auth = await requireApiUser("PHARMACIST");
  if (auth.error) return auth.error;

  const pharmacy = auth.user.pharmacyProfile;
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy profile not found." }, { status: 400 });
  }

  const body = await request.json();
  const parsed = updatePharmacyProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid pharmacy details." },
      { status: 400 }
    );
  }

  const updated = await prisma.pharmacyProfile.update({
    where: { id: pharmacy.id },
    data: {
      ...(parsed.data.pharmacyName ? { pharmacyName: parsed.data.pharmacyName } : {}),
      ...(parsed.data.address ? { address: parsed.data.address } : {}),
      operatingHours: parsed.data.operatingHours,
    },
  });

  return NextResponse.json({ pharmacy: updated });
}
