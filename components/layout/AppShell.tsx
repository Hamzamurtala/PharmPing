"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  ClipboardCheck,
  Home,
  LogOut,
  QrCode,
  Radio,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { NotificationBellModal } from "@/components/notifications/NotificationBellModal";

export interface ShellUser {
  id: string;
  name: string;
  email: string;
  role: "PATIENT" | "PHARMACIST";
  pharmacyProfile?: {
    id: string;
    pharmacyName: string;
    licenseId: string;
    isVerified: boolean;
    isOnline: boolean;
    address: string;
    operatingHours: string;
  } | null;
}

interface AppShellProps {
  user: ShellUser;
  activeReservationId?: string | null;
  latestRequestId?: string | null;
  children: React.ReactNode;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function getPageLabel(pathname: string, isPharmacist: boolean): string {
  if (pathname === "/dashboard") return "Patient Dashboard";
  if (pathname.startsWith("/requests")) return "Live Pharmacy Responses";
  if (pathname.startsWith("/reservations")) return "Pickup Pass";
  if (pathname === "/pharmacy/dashboard") return "Incoming Medication Pings";
  if (pathname.startsWith("/pharmacy/reservations")) return "Reserved Counter Orders";
  if (pathname.startsWith("/notifications")) return "Notifications Center";
  if (pathname.startsWith("/settings")) return "Account & App Settings";
  return isPharmacist ? "Pharmacy Workspace" : "Patient Workspace";
}

export function AppShell({
  user,
  activeReservationId,
  latestRequestId,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOnline, setIsOnline] = useState(
    user.pharmacyProfile?.isOnline ?? true
  );
  const [togglingOnline, setTogglingOnline] = useState(false);

  const isPharmacist = user.role === "PHARMACIST";

  const patientLinks = [
    { href: "/dashboard", label: "Dashboard", icon: Home, match: "/dashboard" },
    {
      href: latestRequestId
        ? `/requests/${latestRequestId}`
        : "/dashboard#active-requests",
      label: "Responses",
      icon: Sparkles,
      match: "/requests",
    },
    {
      href: activeReservationId
        ? `/reservations/${activeReservationId}`
        : "/dashboard#active-requests",
      label: "Pickup Pass",
      icon: QrCode,
      match: "/reservations",
    },
    {
      href: "/notifications",
      label: "Notifications",
      icon: Bell,
      match: "/notifications",
    },
    { href: "/settings", label: "Settings", icon: Settings, match: "/settings" },
  ];

  const pharmacistLinks = [
    {
      href: "/pharmacy/dashboard",
      label: "Incoming Pings",
      icon: Radio,
      match: "/pharmacy/dashboard",
    },
    {
      href: "/pharmacy/reservations",
      label: "Reserved Orders",
      icon: ClipboardCheck,
      match: "/pharmacy/reservations",
    },
    {
      href: "/notifications",
      label: "Notifications",
      icon: Bell,
      match: "/notifications",
    },
    { href: "/settings", label: "Settings", icon: Settings, match: "/settings" },
  ];

  const navItems = isPharmacist ? pharmacistLinks : patientLinks;

  const isActive = (match: string) => {
    if (match === "/dashboard") return pathname === "/dashboard";
    if (match === "/pharmacy/dashboard")
      return pathname === "/pharmacy/dashboard";
    return pathname === match || pathname.startsWith(`${match}/`);
  };

  async function handleToggleOnline() {
    if (togglingOnline) return;
    const next = !isOnline;
    setTogglingOnline(true);
    setIsOnline(next);
    try {
      const res = await fetch("/api/pharmacy/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOnline: next }),
      });
      if (!res.ok) throw new Error("Could not update pharmacy status.");
      toast.success(
        next
          ? "Pharmacy is now Online and accepting live pings."
          : "Pharmacy paused. You won't receive new live pings."
      );
      router.refresh();
    } catch {
      setIsOnline(!next);
      toast.error("Failed to toggle online status.");
    } finally {
      setTogglingOnline(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out of PharmPing.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out.");
    }
  }

  const displayName = isPharmacist
    ? user.pharmacyProfile?.pharmacyName || user.name
    : user.name;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-surface text-ink">
      {/* Desktop Left Sidebar — Fixed to viewport so only page content scrolls */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-68 xl:w-72 lg:flex-col lg:border-r lg:border-border lg:bg-card">
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link
            href={isPharmacist ? "/pharmacy/dashboard" : "/dashboard"}
            className="flex items-center gap-2.5"
          >
            <Image
              src="/images/medping-icon.png"
              alt="PharmPing"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg object-contain"
            />
            <span className="font-display text-lg font-bold tracking-tight text-ink">
              Pharm<span className="text-primary">Ping</span>
            </span>
          </Link>
          <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
            {isPharmacist ? "Pharmacy" : "Patient"}
          </span>
        </div>

        {/* Pharmacist Online Toggle inside Sidebar */}
        {isPharmacist && (
          <div className="border-b border-border px-4 py-3.5">
            <button
              type="button"
              onClick={handleToggleOnline}
              disabled={togglingOnline}
              className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all cursor-pointer ${
                isOnline
                  ? "border-[#B4E3D8] bg-mint-soft text-primary hover:bg-secondary-container"
                  : "border-border bg-[#EDF2F0] text-muted hover:bg-[#E2EAE7]"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    isOnline ? "bg-primary animate-pharmping-dot" : "bg-muted"
                  }`}
                />
                {isOnline ? "Online · Live Pings" : "Offline · Paused"}
              </span>
              <span className="text-[11px] underline opacity-80">Toggle</span>
            </button>
          </div>
        )}

        {/* Vertical Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3.5 py-5" aria-label="Sidebar Navigation">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.match);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-primary text-white shadow-xs font-semibold"
                    : "text-muted hover:bg-surface hover:text-ink"
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    active ? "text-white" : "text-muted"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Verified Status Pill + User Footer */}
        <div className="border-t border-border p-4 space-y-3">
          {isPharmacist && user.pharmacyProfile?.isVerified && (
            <div className="flex items-center gap-2 rounded-xl bg-mint-soft/70 px-3 py-2 text-[11px] font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                Verified · #{user.pharmacyProfile.licenseId}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-surface p-2.5">
            <Link
              href="/settings"
              className="flex min-w-0 flex-1 items-center gap-2.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-xs font-bold text-primary">
                {getInitials(displayName)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-ink">
                  {displayName}
                </span>
                <span className="block truncate text-[11px] text-muted">
                  {user.email}
                </span>
              </span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted transition-colors hover:border-tertiary/40 hover:text-tertiary cursor-pointer"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Column — offset by fixed desktop sidebar width */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-68 xl:pl-72">
        {/* Mobile Top Bar (< lg) */}
        <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur lg:hidden">
          <div className="flex h-15 items-center justify-between gap-2 px-4">
            <Link
              href={isPharmacist ? "/pharmacy/dashboard" : "/dashboard"}
              className="flex min-w-0 items-center gap-2"
            >
              <Image
                src="/images/medping-icon.png"
                alt="PharmPing"
                width={28}
                height={28}
                className="h-7 w-7 shrink-0 rounded-lg object-contain"
              />
              <span className="truncate font-display text-base font-bold tracking-tight text-ink">
                Pharm<span className="text-primary">Ping</span>
              </span>
            </Link>

            <div className="flex shrink-0 items-center gap-2">
              {isPharmacist && (
                <button
                  type="button"
                  onClick={handleToggleOnline}
                  disabled={togglingOnline}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    isOnline
                      ? "border-[#B4E3D8] bg-mint-soft text-primary"
                      : "border-border bg-[#EDF2F0] text-muted"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isOnline ? "bg-primary animate-pharmping-dot" : "bg-muted"
                    }`}
                  />
                  {isOnline ? "Online" : "Offline"}
                </button>
              )}

              <NotificationBellModal />

              <button
                type="button"
                onClick={handleLogout}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted transition-colors hover:border-tertiary/40 hover:text-tertiary cursor-pointer"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Desktop Compact Utility Header (no top nav links — just context + Notification Preview Modal) */}
        <div className="hidden lg:flex lg:h-16 lg:items-center lg:justify-between lg:border-b lg:border-border lg:bg-card/80 lg:px-8 lg:backdrop-blur lg:sticky lg:top-0 lg:z-20">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              {isPharmacist ? "Dispensary Counter" : "Patient Hub"}
            </span>
            <span className="text-muted/40">/</span>
            <span className="font-display text-sm font-bold text-ink">
              {getPageLabel(pathname, isPharmacist)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBellModal />
            <Link
              href="/settings"
              className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-primary/40"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-mint-soft text-[11px] font-bold text-primary">
                {getInitials(displayName)}
              </span>
              <span className="max-w-[140px] truncate">{displayName}</span>
            </Link>
          </div>
        </div>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-5xl min-w-0 flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-7">
          {children}
        </main>
      </div>

      {/* Native-feeling Mobile PWA Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur lg:hidden"
        aria-label="Mobile Navigation"
      >
        <div
          className={`grid ${
            navItems.length === 5 ? "grid-cols-5" : "grid-cols-4"
          } px-1 py-1.5`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.match);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-medium transition-colors ${
                  active ? "text-primary font-semibold" : "text-muted"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
