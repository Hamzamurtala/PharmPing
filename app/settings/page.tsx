import { Suspense } from "react";
import type { Metadata } from "next";
import {
  PageSkeleton,
  ServerAppShell,
} from "@/components/layout/ServerAppShell";
import { SettingsClient } from "@/components/settings/SettingsClient";

export const metadata: Metadata = {
  title: "Profile & PWA Settings",
};

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ServerAppShell>
        {(user) => (
          <SettingsClient
            initialUser={{
              id: user.id,
              name: user.name,
              email: user.email,
              phone: user.phone,
              role: user.role,
              address: user.address,
              latitude: user.latitude,
              longitude: user.longitude,
              hasPushSubscription: Boolean(user.pushSubscription),
              pharmacyProfile: user.pharmacyProfile,
            }}
          />
        )}
      </ServerAppShell>
    </Suspense>
  );
}
