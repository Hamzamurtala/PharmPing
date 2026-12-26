import { Suspense } from "react";
import type { Metadata } from "next";
import {
  PageSkeleton,
  ServerAppShell,
} from "@/components/layout/ServerAppShell";
import { PickupPassClient } from "@/components/patient/PickupPassClient";

export const metadata: Metadata = {
  title: "Pickup Pass",
};

async function ReservationLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ServerAppShell>
      {() => <PickupPassClient reservationId={id} />}
    </ServerAppShell>
  );
}

export default function ReservationPassPage(
  props: PageProps<"/reservations/[id]">
) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ReservationLoader params={props.params} />
    </Suspense>
  );
}
