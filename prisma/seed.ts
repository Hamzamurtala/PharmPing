import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding PharmPing database...");

  // Remove legacy @medping.demo seed accounts so unique licenseId constraints never collide
  await prisma.user.deleteMany({
    where: {
      email: { endsWith: "@medping.demo" },
    },
  });

  const passwordHash = await bcrypt.hash("Demo1234!", 10);

  // 1. Seed 2 Patients
  const alex = await prisma.user.upsert({
    where: { email: "alex@pharmping.demo" },
    update: {
      name: "Alex Rivera",
      phone: "+1 (415) 555-0142",
      address: "742 Market St, Downtown District, San Francisco, CA",
      latitude: 37.7865,
      longitude: -122.4045,
      role: "PATIENT",
    },
    create: {
      name: "Alex Rivera",
      email: "alex@pharmping.demo",
      passwordHash,
      phone: "+1 (415) 555-0142",
      role: "PATIENT",
      address: "742 Market St, Downtown District, San Francisco, CA",
      latitude: 37.7865,
      longitude: -122.4045,
    },
  });

  const maria = await prisma.user.upsert({
    where: { email: "maria@pharmping.demo" },
    update: {
      name: "Maria Santos",
      phone: "+1 (415) 555-0198",
      address: "1180 Howard St, SoMa, San Francisco, CA",
      latitude: 37.7772,
      longitude: -122.4112,
      role: "PATIENT",
    },
    create: {
      name: "Maria Santos",
      email: "maria@pharmping.demo",
      passwordHash,
      phone: "+1 (415) 555-0198",
      role: "PATIENT",
      address: "1180 Howard St, SoMa, San Francisco, CA",
      latitude: 37.7772,
      longitude: -122.4112,
    },
  });

  // 2. Seed 4 Local Verified Pharmacies
  const pharmacyConfigs = [
    {
      email: "harborview@pharmping.demo",
      name: "Dr. Elena Vance, PharmD",
      phone: "+1 (415) 555-0210",
      pharmacyName: "Harborview Chemist",
      licenseId: "PH-88412-CA",
      address: "410 Mission St, San Francisco, CA 94105",
      latitude: 37.7897,
      longitude: -122.3968,
      operatingHours: "Mon-Sun 07:00-23:00",
      isOnline: true,
    },
    {
      email: "pinestreet@pharmping.demo",
      name: "Dr. Marcus Chen, PharmD",
      phone: "+1 (415) 555-0244",
      pharmacyName: "Pine Street Apothecary",
      licenseId: "PH-62904-CA",
      address: "920 Pine St, San Francisco, CA 94108",
      latitude: 37.7914,
      longitude: -122.4111,
      operatingHours: "Mon-Sat 08:00-21:00",
      isOnline: true,
    },
    {
      email: "mercycare@pharmping.demo",
      name: "Dr. Priya Nair, PharmD",
      phone: "+1 (415) 555-0289",
      pharmacyName: "Mercy Care Pharmacy",
      licenseId: "PH-51733-CA",
      address: "1455 Van Ness Ave, San Francisco, CA 94109",
      latitude: 37.7892,
      longitude: -122.422,
      operatingHours: "Open 24 Hours",
      isOnline: true,
    },
    {
      email: "civicmed@pharmping.demo",
      name: "Dr. Samuel Okafor, PharmD",
      phone: "+1 (415) 555-0311",
      pharmacyName: "Civic Med Compounding",
      licenseId: "PH-77319-CA",
      address: "350 Grove St, San Francisco, CA 94102",
      latitude: 37.7778,
      longitude: -122.4225,
      operatingHours: "Mon-Fri 08:30-20:00",
      isOnline: true,
    },
  ];

  const pharmacies = [];
  for (const cfg of pharmacyConfigs) {
    const user = await prisma.user.upsert({
      where: { email: cfg.email },
      update: {
        name: cfg.name,
        phone: cfg.phone,
        address: cfg.address,
        latitude: cfg.latitude,
        longitude: cfg.longitude,
        role: "PHARMACIST",
      },
      create: {
        name: cfg.name,
        email: cfg.email,
        passwordHash,
        phone: cfg.phone,
        role: "PHARMACIST",
        address: cfg.address,
        latitude: cfg.latitude,
        longitude: cfg.longitude,
      },
    });

    const profile = await prisma.pharmacyProfile.upsert({
      where: { userId: user.id },
      update: {
        pharmacyName: cfg.pharmacyName,
        licenseId: cfg.licenseId,
        address: cfg.address,
        latitude: cfg.latitude,
        longitude: cfg.longitude,
        operatingHours: cfg.operatingHours,
        isVerified: true,
        isOnline: cfg.isOnline,
      },
      create: {
        userId: user.id,
        pharmacyName: cfg.pharmacyName,
        licenseId: cfg.licenseId,
        address: cfg.address,
        latitude: cfg.latitude,
        longitude: cfg.longitude,
        operatingHours: cfg.operatingHours,
        isVerified: true,
        isOnline: cfg.isOnline,
      },
    });

    pharmacies.push(profile);
  }

  const [harborview, pineStreet, mercyCare] = pharmacies;

  // Reset demo requests for clean repeatable demo state
  await prisma.medRequest.deleteMany({
    where: {
      patientId: { in: [alex.id, maria.id] },
    },
  });

  const now = Date.now();
  const min = 60 * 1000;

  // 3. Open Request 1 (Alex) with 3 live pharmacy quotes
  const reqAmox = await prisma.medRequest.create({
    data: {
      patientId: alex.id,
      drugName: "Amoxicillin",
      dosage: "500mg Capsules",
      quantity: 30,
      searchRadiusKm: 5,
      status: "OPEN",
      expiresAt: new Date(now + 26 * min),
    },
  });

  await prisma.pharmacyQuote.createMany({
    data: [
      {
        requestId: reqAmox.id,
        pharmacyId: harborview.id,
        price: 4500.0,
        holdDurationMins: 120,
        notes: "Original brand in stock, bring original prescription at pickup.",
        status: "AVAILABLE",
      },
      {
        requestId: reqAmox.id,
        pharmacyId: pineStreet.id,
        price: 3800.0,
        holdDurationMins: 240,
        notes: "Generic equivalent ready at Express Counter 2.",
        status: "AVAILABLE",
      },
      {
        requestId: reqAmox.id,
        pharmacyId: mercyCare.id,
        price: 5200.0,
        holdDurationMins: 120,
        notes: "Open 24 hours - Drive-thru pickup available.",
        status: "AVAILABLE",
      },
    ],
  });

  // 4. Open Request 2 (Alex) awaiting pharmacist triage
  await prisma.medRequest.create({
    data: {
      patientId: alex.id,
      drugName: "Ozempic",
      dosage: "1mg Pen",
      quantity: 1,
      searchRadiusKm: 10,
      status: "OPEN",
      expiresAt: new Date(now + 29 * min),
    },
  });

  // 5. Open Request 3 (Maria) awaiting pharmacist triage
  await prisma.medRequest.create({
    data: {
      patientId: maria.id,
      drugName: "Adderall XR",
      dosage: "20mg Capsules",
      quantity: 30,
      searchRadiusKm: 10,
      status: "OPEN",
      expiresAt: new Date(now + 28 * min),
    },
  });

  // 6. Active Reserved Order (Maria -> Harborview Chemist) with Pickup Code 482910
  const reqVyvanse = await prisma.medRequest.create({
    data: {
      patientId: maria.id,
      drugName: "Vyvanse",
      dosage: "30mg Capsules",
      quantity: 30,
      searchRadiusKm: 5,
      status: "RESERVED",
      expiresAt: new Date(now + 20 * min),
    },
  });

  const quoteVyvanse = await prisma.pharmacyQuote.create({
    data: {
      requestId: reqVyvanse.id,
      pharmacyId: harborview.id,
      price: 65000.0,
      holdDurationMins: 120,
      notes: "Sealed box held behind counter. Please present valid ID.",
      status: "LOCKED",
    },
  });

  await prisma.reservation.create({
    data: {
      requestId: reqVyvanse.id,
      quoteId: quoteVyvanse.id,
      patientId: maria.id,
      pharmacyId: harborview.id,
      pickupCode: "482910",
      expiresAt: new Date(now + 105 * min),
      status: "ACTIVE",
    },
  });

  // 7. Completed Handover Order (Alex -> Harborview Chemist) for history demo
  const reqAlbuterol = await prisma.medRequest.create({
    data: {
      patientId: alex.id,
      drugName: "Albuterol HFA",
      dosage: "90mcg Inhaler",
      quantity: 2,
      searchRadiusKm: 5,
      status: "RESERVED",
      expiresAt: new Date(now - 90 * min),
    },
  });

  const quoteAlbuterol = await prisma.pharmacyQuote.create({
    data: {
      requestId: reqAlbuterol.id,
      pharmacyId: harborview.id,
      price: 14500.0,
      holdDurationMins: 120,
      notes: "Ready at counter 1.",
      status: "LOCKED",
    },
  });

  await prisma.reservation.create({
    data: {
      requestId: reqAlbuterol.id,
      quoteId: quoteAlbuterol.id,
      patientId: alex.id,
      pharmacyId: harborview.id,
      pickupCode: "715304",
      expiresAt: new Date(now - 30 * min),
      status: "COMPLETED",
      completedAt: new Date(now - 45 * min),
    },
  });

  console.log("Seed complete!");
  console.log("Demo Accounts (Password: Demo1234!):");
  console.log("  Patients:    alex@pharmping.demo, maria@pharmping.demo");
  console.log(
    "  Pharmacies:  harborview@pharmping.demo, pinestreet@pharmping.demo, mercycare@pharmping.demo, civicmed@pharmping.demo"
  );
  console.log("  Active Reservation Pickup Code (Maria @ Harborview): 482910");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
