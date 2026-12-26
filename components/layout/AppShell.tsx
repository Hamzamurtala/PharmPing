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
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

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
    { href: "/dashboard", label: "Home", icon: Home, match: "/dashboard" },
    {
      href: latestRequestId ? `/requests/${latestRequestId}` : "/dashboard#active-requests",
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
    { href: "/settings", label: "Settings", icon: Settings, match: "/settings" },
  ];

  const navItems = isPharmacist ? pharmacistLinks : patientLinks;

  const isActive = (match: string) => {
    if (match === "/dashboard") return pathname === "/dashboard";
    if (match === "/pharmacy/dashboard") return pathname === "/pharmacy/dashboard";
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

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      {/* Desktop & Mobile Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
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
              {isPharmacist && (
                <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                  Pharmacy
                </span>
              )}
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
              {navItems.map((item) => {
                const active = isActive(item.match);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`relative px-3.5 py-5 text-sm font-medium transition-colors ${
                      active
                        ? "text-primary font-semibold"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {isPharmacist ? (
              <button
                type="button"
                onClick={handleToggleOnline}
                disabled={togglingOnline}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  isOnline
                    ? "border-[#B4E3D8] bg-mint-soft text-primary hover:bg-secondary-container"
                    : "border-border bg-[#EDF2F0] text-muted hover:bg-[#E2EAE7]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isOnline ? "bg-primary animate-pharmping-dot" : "bg-muted"
                  }`}
                />
                <span className="hidden sm:inline">
                  {isOnline ? "Online · Accepting Requests" : "Offline · Paused"}
                </span>
                <span className="sm:hidden">{isOnline ? "Online" : "Offline"}</span>
              </button>
            ) : (
              <Link
                href="/settings#notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted transition-colors hover:border-primary/40 hover:text-primary"
                aria-label="Notification Settings"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
              </Link>
            )}

            <Link
              href="/settings"
              className="hidden sm:flex items-center gap-2.5 rounded-full border border-border bg-surface px-2.5 py-1 pr-3.5 transition-colors hover:border-primary/40"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-mint-soft text-xs font-bold text-primary">
                {getInitials(
                  isPharmacist
                    ? user.pharmacyProfile?.pharmacyName || user.name
                    : user.name
                )}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-xs font-semibold text-ink max-w-[140px] truncate">
                  {isPharmacist
                    ? user.pharmacyProfile?.pharmacyName || user.name
                    : user.name}
                </span>
                <span className="text-[12px] text-muted">
                  {isPharmacist ? "Pharmacist" : "Patient"}
                </span>
              </span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted transition-colors hover:border-tertiary/40 hover:text-tertiary cursor-pointer"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-12">
        {children}
      </main>

      {/* Native-feeling Mobile PWA Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur md:hidden"
        aria-label="Mobile Navigation"
      >
        <div
          className={`grid ${
            navItems.length === 4 ? "grid-cols-4" : "grid-cols-3"
          } px-1 py-1.5`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.match);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-xs font-medium transition-colors ${
                  active ? "text-primary font-semibold" : "text-muted"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
