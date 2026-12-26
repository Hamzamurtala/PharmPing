import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { DEFAULT_COORDS } from "@/lib/geo";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid registration fields.";
      return NextResponse.json(
        { error: firstError, issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const existingEmail = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    });
    if (existingEmail) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    if (data.role === "PHARMACIST" && data.licenseId) {
      const existingLicense = await prisma.pharmacyProfile.findUnique({
        where: { licenseId: data.licenseId },
        select: { id: true },
      });
      if (existingLicense) {
        return NextResponse.json(
          { error: "This pharmacy license ID is already registered." },
          { status: 409 }
        );
      }
    }

    const passwordHash = await hashPassword(data.password);
    // Slight deterministic offset if browser geolocation wasn't shared
    const lat = data.latitude ?? DEFAULT_COORDS.latitude + 0.005;
    const lon = data.longitude ?? DEFAULT_COORDS.longitude + 0.005;

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        phone: data.phone,
        role: data.role,
        address:
          data.role === "PHARMACIST"
            ? data.pharmacyAddress || data.address || ""
            : data.address || "",
        latitude: lat,
        longitude: lon,
        ...(data.role === "PHARMACIST"
          ? {
              pharmacyProfile: {
                create: {
                  pharmacyName: data.pharmacyName!,
                  licenseId: data.licenseId!,
                  address: data.pharmacyAddress!,
                  latitude: lat,
                  longitude: lon,
                  operatingHours: data.operatingHours || "Mon-Sun 08:00-22:00",
                  isVerified: true,
                  isOnline: true,
                },
              },
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        address: true,
        pharmacyProfile: true,
      },
    });

    await setSessionCookie({
      userId: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}
