import { Suspense } from "react";
import type { Metadata } from "next";
import {
  PageSkeleton,
  ServerAppShell,
} from "@/components/layout/ServerAppShell";
import { RequestResponsesClient } from "@/components/patient/RequestResponsesClient";

export const metadata: Metadata = {
  title: "Live Pharmacy Responses",
};

async function RequestResponsesLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ServerAppShell requiredRole="PATIENT">
      {() => <RequestResponsesClient requestId={id} />}
    </ServerAppShell>
  );
}

export default function RequestDetailPage(props: PageProps<"/requests/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RequestResponsesLoader params={props.params} />
    </Suspense>
  );
}
