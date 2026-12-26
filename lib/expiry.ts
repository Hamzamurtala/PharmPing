import { prisma } from "./prisma";

export async function expireStaleRecords(): Promise<void> {
  const now = new Date();
  await Promise.all([
    prisma.medRequest.updateMany({
      where: {
        status: "OPEN",
        expiresAt: { lte: now },
      },
      data: { status: "EXPIRED" },
    }),
    prisma.reservation.updateMany({
      where: {
        status: "ACTIVE",
        expiresAt: { lte: now },
      },
      data: { status: "EXPIRED" },
    }),
  ]);
}
