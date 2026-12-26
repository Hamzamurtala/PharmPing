"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  BellRing,
  Building2,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  MapPin,
  Share,
  ShieldCheck,
  Smartphone,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { urlBase64ToUint8Array } from "@/components/pwa/PwaRegister";

interface SettingsUserProps {
  initialUser: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: "PATIENT" | "PHARMACIST";
    address: string;
    latitude: number | null;
    longitude: number | null;
    hasPushSubscription: boolean;
    pharmacyProfile: {
      id: string;
      pharmacyName: string;
      licenseId: string;
      isVerified: boolean;
      isOnline: boolean;
      address: string;
      operatingHours: string;
    } | null;
  };
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const PREFS_KEY = "pharmping_alert_prefs_v1";

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function getPasswordStrength(pw: string): {
  score: number;
  label: string;
  color: string;
} {
  if (!pw) return { score: 0, label: "", color: "bg-border" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-tertiary" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Good", color: "bg-primary" };
  return { score: 4, label: "Strong", color: "bg-primary" };
}

export function SettingsClient({ initialUser }: SettingsUserProps) {
  const router = useRouter();

  const [pushEnabled, setPushEnabled] = useState(
    initialUser.hasPushSubscription
  );
  const [togglingPush, setTogglingPush] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIos] = useState(() => {
    if (typeof window === "undefined") return false;
    return /iPad|iPhone|iPod/.test(window.navigator.userAgent);
  });
  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean(
        (window.navigator as Navigator & { standalone?: boolean }).standalone
      )
    );
  });

  // Alert preferences (local)
  const [alertPrefs, setAlertPrefs] = useState<{
    quoteAlerts: boolean;
    expiryReminders: boolean;
    soundChime: boolean;
  }>(() => {
    const defaults = {
      quoteAlerts: true,
      expiryReminders: true,
      soundChime: true,
    };
    if (typeof window === "undefined") return defaults;
    try {
      const saved = window.localStorage.getItem(PREFS_KEY);
      if (saved) return { ...defaults, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return defaults;
  });

  // Profile fields
  const [name, setName] = useState(initialUser.name);
  const [phone, setPhone] = useState(initialUser.phone);
  const [address, setAddress] = useState(initialUser.address);
  const [coords, setCoords] = useState<{
    latitude: number | null;
    longitude: number | null;
  }>({
    latitude: initialUser.latitude,
    longitude: initialUser.longitude,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Change Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Pharmacy profile fields
  const [pharmacyName, setPharmacyName] = useState(
    initialUser.pharmacyProfile?.pharmacyName ?? ""
  );
  const [pharmacyAddress, setPharmacyAddress] = useState(
    initialUser.pharmacyProfile?.address ?? ""
  );
  const [operatingHours, setOperatingHours] = useState(
    initialUser.pharmacyProfile?.operatingHours ?? ""
  );
  const [savingPharmacy, setSavingPharmacy] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  function toggleAlertPref(key: keyof typeof alertPrefs) {
    setAlertPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    toast.success("Alert preference updated.");
  }

  async function handleTogglePush() {
    if (togglingPush) return;

    if (pushEnabled) {
      setTogglingPush(true);
      try {
        if ("serviceWorker" in navigator) {
          const reg = await navigator.serviceWorker.ready;
          const existing = await reg.pushManager.getSubscription();
          if (existing) await existing.unsubscribe();
        }
        await fetch("/api/push/subscribe", { method: "DELETE" });
        setPushEnabled(false);
        toast.info("Web Push notifications disabled.");
      } catch {
        toast.error("Could not disable push alerts.");
      } finally {
        setTogglingPush(false);
      }
      return;
    }

    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window)
    ) {
      toast.error("Web Push is not supported by this browser.");
      return;
    }

    const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidPublicKey) {
      toast.error("VAPID public key is not configured.");
      return;
    }

    setTogglingPush(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        toast.error(
          "Notification permission was not granted. Enable notifications in browser site settings."
        );
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });

      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });

      if (!res.ok) {
        throw new Error("Could not save subscription");
      }

      setPushEnabled(true);
      toast.success("Real-time Web Push alerts are now active!");
    } catch {
      toast.error(
        "Unable to register push notifications in this browser context."
      );
    } finally {
      setTogglingPush(false);
    }
  }

  async function handleInstallPwa() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      toast.success("PharmPing added to your home screen!");
      setInstallPrompt(null);
      setIsStandalone(true);
    }
  }

  function handleUpdateGps() {
    if (!navigator.geolocation) {
      toast.error("Geolocation is unavailable.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        toast.success("GPS coordinates refreshed. Click Save Profile to apply.");
      },
      () => toast.error("Could not read GPS location.")
    );
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          address,
          latitude: coords.latitude,
          longitude: coords.longitude,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Failed to update profile.");
        return;
      }
      toast.success("Profile details saved.");
      router.refresh();
    } catch {
      toast.error("Network error.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not update password.");
        return;
      }
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error("Network error while changing password.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleSavePharmacy(e: React.FormEvent) {
    e.preventDefault();
    setSavingPharmacy(true);
    try {
      const res = await fetch("/api/pharmacy/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pharmacyName,
          address: pharmacyAddress,
          operatingHours,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Failed to update pharmacy settings.");
        return;
      }
      toast.success("Pharmacy hours and dispensary profile updated.");
      router.refresh();
    } catch {
      toast.error("Network error.");
    } finally {
      setSavingPharmacy(false);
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

  const pwStrength = getPasswordStrength(newPassword);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Account Summary Header */}
      <section className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary font-display text-lg font-bold text-white shadow-xs">
            {getInitials(
              initialUser.role === "PHARMACIST"
                ? initialUser.pharmacyProfile?.pharmacyName || name
                : name
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {name}
              </h1>
              <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                {initialUser.role === "PHARMACIST" ? "Pharmacist" : "Patient"}
              </span>
            </div>
            <p className="truncate text-xs text-muted sm:text-sm">
              {initialUser.email}
            </p>
          </div>
        </div>

        {/* Section Quick-Jump Pills */}
        <div className="flex flex-wrap gap-2">
          <a
            href="#profile"
            className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary/40 hover:text-primary"
          >
            Profile
          </a>
          <a
            href="#security"
            className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary/40 hover:text-primary"
          >
            Password
          </a>
          <a
            href="#notifications"
            className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary/40 hover:text-primary"
          >
            Alerts
          </a>
          <a
            href="#pwa-install"
            className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary/40 hover:text-primary"
          >
            Install App
          </a>
        </div>
      </section>

      {/* Account Profile Card */}
      <section
        id="profile"
        className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-soft text-primary">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Personal Information &amp; Location
              </h2>
              <p className="text-xs text-muted">
                Used to match nearby pharmacies and coordinate pickups
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={initialUser.email}
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-muted"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-ink">
                  Address / Area
                </label>
                <button
                  type="button"
                  onClick={handleUpdateGps}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Refresh GPS
                </button>
              </div>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          {typeof coords.latitude === "number" &&
            typeof coords.longitude === "number" && (
              <p className="font-mono-tabular text-[11px] text-muted">
                Saved GPS: {coords.latitude.toFixed(4)},{" "}
                {coords.longitude.toFixed(4)}
              </p>
            )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {savingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Profile Changes
            </button>
          </div>
        </form>
      </section>

      {/* Security & Change Password Card */}
      <section
        id="security"
        className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-soft text-primary">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Security &amp; Change Password
              </h2>
              <p className="text-xs text-muted">
                Update your password regularly to keep your account protected
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrentPw ? "text" : "password"}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your current password"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 pr-10 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
                aria-label="Toggle current password visibility"
              >
                {showCurrentPw ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showNewPw ? "text" : "password"}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 pr-10 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
                  aria-label="Toggle new password visibility"
                >
                  {showNewPw ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {newPassword && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="grid flex-1 grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`h-1.5 rounded-full ${
                          step <= pwStrength.score
                            ? pwStrength.color
                            : "bg-border"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold text-muted">
                    {pwStrength.label}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Confirm New Password
              </label>
              <input
                type={showNewPw ? "text" : "password"}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-tertiary transition-colors hover:border-tertiary/40 hover:bg-tertiary-soft cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out of This Device
            </button>

            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {savingPassword && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              Update Password
            </button>
          </div>
        </form>
      </section>

      {/* Push Notifications & Alert Preferences */}
      <section
        id="notifications"
        className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs"
      >
        <div className="bg-primary p-5 text-white sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <BellRing className="h-5 w-5 text-[#7BF1D4]" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold">
                  Real-Time Web Push Notifications
                </h2>
                <p className="mt-1 max-w-lg text-xs leading-relaxed text-[#D8F2EC] sm:text-sm">
                  {initialUser.role === "PHARMACIST"
                    ? "Receive instant pings when nearby patients broadcast medication requests or lock stock at your counter."
                    : "Receive instant alerts the moment a verified pharmacy confirms shelf stock or before a pickup hold expires."}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={pushEnabled}
              disabled={togglingPush}
              onClick={handleTogglePush}
              className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors cursor-pointer ${
                pushEnabled ? "bg-[#7BF1D4]" : "bg-white/25"
              }`}
              aria-label="Toggle Web Push Notifications"
            >
              <span
                className={`h-6 w-6 rounded-full bg-white shadow-xs transition-transform ${
                  pushEnabled ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Granular Alert Preferences */}
        <div className="divide-y divide-border p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-4">
            <div>
              <p className="text-sm font-semibold text-ink">
                {initialUser.role === "PHARMACIST"
                  ? "Incoming Medication Pings"
                  : "Pharmacy Stock Quote Alerts"}
              </p>
              <p className="text-xs text-muted">
                Alert immediately when new shelf availability matches your area
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={alertPrefs.quoteAlerts}
              onClick={() => toggleAlertPref("quoteAlerts")}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                alertPrefs.quoteAlerts ? "bg-primary" : "bg-border"
              }`}
            >
              <span
                className={`h-6 w-6 rounded-full bg-white shadow-xs transition-transform ${
                  alertPrefs.quoteAlerts ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-ink">
                Hold Expiry Reminders
              </p>
              <p className="text-xs text-muted">
                Remind 15 minutes before a locked counter reservation expires
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={alertPrefs.expiryReminders}
              onClick={() => toggleAlertPref("expiryReminders")}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                alertPrefs.expiryReminders ? "bg-primary" : "bg-border"
              }`}
            >
              <span
                className={`h-6 w-6 rounded-full bg-white shadow-xs transition-transform ${
                  alertPrefs.expiryReminders ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <p className="text-xs text-muted">
              Want to inspect recent activity and pickup alerts?
            </p>
            <Link
              href="/notifications"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <Bell className="h-3.5 w-3.5" />
              Open Notifications Center
            </Link>
          </div>
        </div>
      </section>

      {/* Install PharmPing PWA Card (Android/Desktop + iPhone Safari) */}
      <section
        id="pwa-install"
        className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-primary">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Install PharmPing App (PWA)
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Add PharmPing to your home screen for instant launch and faster
                push notifications.
              </p>
            </div>
          </div>

          {isStandalone ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-primary">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Installed on Device
            </span>
          ) : installPrompt ? (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Install PharmPing
            </button>
          ) : null}
        </div>

        {!isStandalone && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-4">
              <p className="text-xs font-bold text-ink">
                iPhone / iPad (Safari)
              </p>
              <ol className="mt-2 space-y-1.5 text-xs text-muted">
                <li className="flex items-center gap-1.5">
                  <span className="font-bold text-primary">1.</span> Tap the{" "}
                  <Share className="inline h-3.5 w-3.5 text-primary" />{" "}
                  <strong>Share</strong> button in Safari.
                </li>
                <li>
                  <span className="font-bold text-primary">2.</span> Scroll down
                  and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  <span className="font-bold text-primary">3.</span> Tap{" "}
                  <strong>Add</strong> in the top-right corner.
                </li>
              </ol>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-4">
              <p className="text-xs font-bold text-ink">
                Android &amp; Desktop (Chrome / Edge)
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {installPrompt
                  ? "Click the Install PharmPing button above to install directly in one tap."
                  : isIos
                  ? "Use Safari on iPhone or open PharmPing in Chrome on Android/Desktop to install."
                  : "Click the install icon in your browser address bar or open the browser menu and select Install PharmPing."}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Pharmacy License & Operating Hours Card (Pharmacists) */}
      {initialUser.role === "PHARMACIST" && initialUser.pharmacyProfile && (
        <section className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-soft text-primary">
                <Building2 className="h-4 w-4" />
              </div>
              <h2 className="font-display text-base font-bold text-ink">
                Pharmacy Verification &amp; Hours
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified · License{" "}
              <span className="font-mono-tabular">
                #{initialUser.pharmacyProfile.licenseId}
              </span>
            </span>
          </div>

          <form onSubmit={handleSavePharmacy} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Pharmacy Name
                </label>
                <input
                  type="text"
                  required
                  value={pharmacyName}
                  onChange={(e) => setPharmacyName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Operating Hours
                </label>
                <input
                  type="text"
                  required
                  value={operatingHours}
                  onChange={(e) => setOperatingHours(e.target.value)}
                  placeholder="Mon-Sun 07:00-23:00"
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Dispensary Street Address
              </label>
              <input
                type="text"
                required
                value={pharmacyAddress}
                onChange={(e) => setPharmacyAddress(e.target.value)}
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingPharmacy}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer"
              >
                {savingPharmacy && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Update Pharmacy Hours
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
