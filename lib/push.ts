import * as webpush from "web-push";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export interface PushNotificationPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
}

let vapidConfigured = false;

function ensureVapidConfigured(): boolean {
  if (vapidConfigured) return true;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:support@pharmping.health";

  if (!publicKey || !privateKey) {
    return false;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  vapidConfigured = true;
  return true;
}

function isPushSubscription(value: unknown): value is webpush.PushSubscription {
  if (!value || typeof value !== "object") return false;
  const obj = value as Record<string, unknown>;
  return typeof obj.endpoint === "string" && typeof obj.keys === "object" && obj.keys !== null;
}

export async function sendPushToUser(
  userId: string,
  payload: PushNotificationPayload
): Promise<void> {
  if (!ensureVapidConfigured()) return;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, pushSubscription: true },
  });

  if (!user || !isPushSubscription(user.pushSubscription)) return;

  try {
    await webpush.sendNotification(user.pushSubscription, JSON.stringify(payload));
  } catch (err: unknown) {
    const statusCode =
      typeof err === "object" && err !== null && "statusCode" in err
        ? Number((err as { statusCode?: number }).statusCode)
        : 0;
    if (statusCode === 404 || statusCode === 410) {
      await prisma.user
        .update({
          where: { id: userId },
          data: { pushSubscription: Prisma.JsonNull },
        })
        .catch(() => undefined);
    }
  }
}

export async function sendPushToOnlinePharmacies(
  payload: PushNotificationPayload
): Promise<void> {
  if (!ensureVapidConfigured()) return;

  const onlinePharmacies = await prisma.pharmacyProfile.findMany({
    where: {
      isOnline: true,
      user: {
        pushSubscription: { not: Prisma.JsonNull },
      },
    },
    select: {
      userId: true,
    },
  });

  await Promise.allSettled(
    onlinePharmacies.map((p) => sendPushToUser(p.userId, payload))
  );
}
