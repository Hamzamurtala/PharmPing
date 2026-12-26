"use client";

import { useEffect, useState } from "react";
import {
  BellRing,
  Building2,
  Download,
  Loader2,
  MapPin,
  ShieldCheck,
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

export function SettingsClient({ initialUser }: SettingsUserProps) {
  const [pushEnabled, setPushEnabled] = useState(
    initialUser.hasPushSubscription
  );
  const [togglingPush, setTogglingPush] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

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
    } catch {
      toast.error("Network error.");
    } finally {
      setSavingProfile(false);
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
    } catch {
      toast.error("Network error.");
    } finally {
      setSavingPharmacy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Profile &amp; PWA Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage real-time Web Push alerts, home-screen installation, and
          account details.
        </p>
      </div>

      {/* Deep Clinical Teal Push Notification Banner — Exact Stitch Screen 9 */}
      <section
        id="notifications"
        className="rounded-3xl bg-primary p-6 text-white shadow-sm"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <BellRing className="h-5 w-5 text-[#7BF1D4]" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">
                Real-Time Push Notifications
              </h2>
              <p className="mt-1 max-w-lg text-xs leading-relaxed text-[#D8F2EC] sm:text-sm">
                {initialUser.role === "PHARMACIST"
                  ? "Receive instant pings when nearby patients broadcast scarce medication requests or lock stock at your counter."
                  : "Receive instant alerts the moment a nearby verified pharmacy confirms shelf stock or when a pickup hold is about to expire."}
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

        {installPrompt && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
            <p className="text-xs text-[#C2EBE2]">
              Install PharmPing on your device for instant native-style access.
            </p>
            <button
              type="button"
              onClick={handleInstallPwa}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-mint-soft cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Install PharmPing PWA
            </button>
          </div>
        )}
      </section>

      {/* Account Profile Card */}
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-border pb-4">
          <User className="h-4 w-4 text-primary" />
          <h2 className="font-display text-base font-bold text-ink">
            Account Profile
          </h2>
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

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {savingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Pharmacy License & Operating Hours Card (Pharmacists) */}
      {initialUser.role === "PHARMACIST" && initialUser.pharmacyProfile && (
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-4 w-4 text-primary" />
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
