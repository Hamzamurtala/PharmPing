import { Suspense } from "react";
import type { Metadata } from "next";
import {
  PageSkeleton,
  ServerAppShell,
} from "@/components/layout/ServerAppShell";
import { PharmacyReservationsClient } from "@/components/pharmacy/PharmacyReservationsClient";

export const metadata: Metadata = {
  title: "Reserved Orders & Handover",
};

export default function PharmacyReservationsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ServerAppShell requiredRole="PHARMACIST">
        {() => <PharmacyReservationsClient />}
      </ServerAppShell>
    </Suspense>
  );
}
