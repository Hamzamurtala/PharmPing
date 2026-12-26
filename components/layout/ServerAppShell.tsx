import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "./AppShell";
import type { Role } from "@prisma/client";

interface ServerAppShellProps {
  requiredRole?: Role;
  children: (user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>) => React.ReactNode;
}

export async function ServerAppShell({
  requiredRole,
  children,
}: ServerAppShellProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  if (requiredRole && user.role !== requiredRole) {
    redirect(user.role === "PHARMACIST" ? "/pharmacy/dashboard" : "/dashboard");
  }

  let activeReservationId: string | null = null;
  let latestRequestId: string | null = null;

  if (user.role === "PATIENT") {
    const [activeRes, latestReq] = await Promise.all([
      prisma.reservation.findFirst({
        where: { patientId: user.id, status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        select: { id: true },
      }),
      prisma.medRequest.findFirst({
        where: { patientId: user.id, status: "OPEN" },
        orderBy: { createdAt: "desc" },
        select: { id: true },
      }),
    ]);
    activeReservationId = activeRes?.id ?? null;
    latestRequestId = latestReq?.id ?? null;
  }

  return (
    <AppShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        pharmacyProfile: user.pharmacyProfile,
      }}
      activeReservationId={activeReservationId}
      latestRequestId={latestRequestId}
    >
      {children(user)}
    </AppShell>
  );
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-surface lg:flex">
      <div className="hidden lg:block lg:w-68 lg:shrink-0 lg:border-r lg:border-border lg:bg-card" />
      <div className="flex-1">
        <div className="h-16 border-b border-border bg-card" />
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-44 animate-pulse rounded-3xl border border-border bg-card" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-36 animate-pulse rounded-2xl border border-border bg-card" />
            <div className="h-36 animate-pulse rounded-2xl border border-border bg-card" />
          </div>
        </div>
      </div>
    </div>
  );
}
