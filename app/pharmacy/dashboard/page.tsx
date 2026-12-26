import { Suspense } from "react";
import type { Metadata } from "next";
import {
  PageSkeleton,
  ServerAppShell,
} from "@/components/layout/ServerAppShell";
import { PharmacistDashboardClient } from "@/components/pharmacy/PharmacistDashboardClient";

export const metadata: Metadata = {
  title: "Pharmacy Incoming Pings",
};

export default function PharmacyDashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ServerAppShell requiredRole="PHARMACIST">
        {() => <PharmacistDashboardClient />}
      </ServerAppShell>
    </Suspense>
  );
}
