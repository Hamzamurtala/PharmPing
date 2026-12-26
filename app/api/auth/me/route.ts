import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      address: user.address,
      latitude: user.latitude,
      longitude: user.longitude,
      hasPushSubscription: Boolean(user.pushSubscription),
      createdAt: user.createdAt,
      pharmacyProfile: user.pharmacyProfile,
    },
  });
}
