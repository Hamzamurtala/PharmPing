import { Suspense } from "react";
import type { Metadata } from "next";
import {
  PageSkeleton,
  ServerAppShell,
} from "@/components/layout/ServerAppShell";
import { NotificationsPageClient } from "@/components/notifications/NotificationsPageClient";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function NotificationsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ServerAppShell>
        {(user) => <NotificationsPageClient role={user.role} />}
      </ServerAppShell>
    </Suspense>
  );
}
