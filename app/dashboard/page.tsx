import { Suspense } from "react";
import type { Metadata } from "next";
import {
  PageSkeleton,
  ServerAppShell,
} from "@/components/layout/ServerAppShell";
import { PatientDashboardClient } from "@/components/patient/PatientDashboardClient";

export const metadata: Metadata = {
  title: "Patient Dashboard",
};

export default function PatientDashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ServerAppShell requiredRole="PATIENT">
        {(user) => <PatientDashboardClient patientName={user.name} />}
      </ServerAppShell>
    </Suspense>
  );
}
