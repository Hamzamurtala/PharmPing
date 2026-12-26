"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Building2, Loader2, MapPin, User } from "lucide-react";
import { toast } from "sonner";

type RoleOption = "PATIENT" | "PHARMACIST";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole: RoleOption =
    searchParams.get("role") === "PHARMACIST" ? "PHARMACIST" : "PATIENT";

  const [role, setRole] = useState<RoleOption>(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(
    null
  );
  const [pharmacyName, setPharmacyName] = useState("");
  const [licenseId, setLicenseId] = useState("");
  const [pharmacyAddress, setPharmacyAddress] = useState("");
  const [operatingHours, setOperatingHours] = useState("Mon-Sun 08:00-22:00");
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  function handleDetectLocation() {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported in this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        toast.success("Location coordinates captured for nearby pharmacy matching.");
        setLocating(false);
      },
      () => {
        toast.error("Could not access GPS location. Default downtown coordinates will be used.");
        setLocating(false);
      },
      { timeout: 8000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          phone,
          role,
          address: role === "PHARMACIST" ? pharmacyAddress : address,
          latitude: coords?.latitude,
          longitude: coords?.longitude,
          ...(role === "PHARMACIST"
            ? {
                pharmacyName,
                licenseId,
                pharmacyAddress,
                operatingHours,
              }
            : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create your account.");
        return;
      }

      toast.success(
        role === "PHARMACIST"
          ? "Pharmacy account verified and ready for live pings!"
          : "Welcome to PharmPing! You can broadcast your first request now."
      );
      router.push(role === "PHARMACIST" ? "/pharmacy/dashboard" : "/dashboard");
      router.refresh();
    } catch {
      toast.error("Network error while creating account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="text-center">
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
          Create your PharmPing account
        </h2>
        <p className="mt-1 text-sm text-muted">
          Select your role below to continue to the right workspace.
        </p>
      </div>

      {/* Role Segmented Toggle matching Stitch Screen 2 */}
      <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-[#EDF2F0] p-1">
        <button
          type="button"
          onClick={() => setRole("PATIENT")}
          className={`flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            role === "PATIENT"
              ? "bg-card text-ink shadow-xs"
              : "text-muted hover:text-ink"
          }`}
        >
          <User className="h-4 w-4 text-primary" />
          I am a Patient
        </button>
        <button
          type="button"
          onClick={() => setRole("PHARMACIST")}
          className={`flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            role === "PHARMACIST"
              ? "bg-card text-ink shadow-xs"
              : "text-muted hover:text-ink"
          }`}
        >
          <Building2 className="h-4 w-4 text-primary" />
          I am a Pharmacist
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink">
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              role === "PHARMACIST" ? "Dr. Elena Vance, PharmD" : "Alex Rivera"
            }
            className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex.rivera@pharmping.health"
            className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (415) 555-0192"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>

        {role === "PATIENT" ? (
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-ink">
                Neighborhood / Street Address
              </label>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={locating}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5" />
                {locating
                  ? "Locating..."
                  : coords
                  ? "GPS Linked"
                  : "Use GPS"}
              </button>
            </div>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="742 Market St, San Francisco, CA"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
        ) : (
          <div className="space-y-4 rounded-2xl border border-[#C2EBE2] bg-mint-soft/35 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Pharmacy Dispensary Credentials
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Pharmacy Name
                </label>
                <input
                  type="text"
                  required
                  value={pharmacyName}
                  onChange={(e) => setPharmacyName(e.target.value)}
                  placeholder="Harborview Chemist"
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  State License ID
                </label>
                <input
                  type="text"
                  required
                  value={licenseId}
                  onChange={(e) => setLicenseId(e.target.value)}
                  placeholder="PH-88412-CA"
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 font-mono-tabular text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-ink">
                  Dispensary Street Address
                </label>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={locating}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {locating
                    ? "Locating..."
                    : coords
                    ? "GPS Linked"
                    : "Pin GPS"}
                </button>
              </div>
              <input
                type="text"
                required
                value={pharmacyAddress}
                onChange={(e) => setPharmacyAddress(e.target.value)}
                placeholder="410 Mission St, San Francisco, CA"
                className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Operating Hours
              </label>
              <input
                type="text"
                required
                value={operatingHours}
                onChange={(e) => setOperatingHours(e.target.value)}
                placeholder="Mon-Sun 08:00-22:00"
                className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {role === "PHARMACIST"
            ? "Continue as Pharmacist"
            : "Continue as Patient"}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
        <span>Already have an account?</span>
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in instead
        </Link>
      </div>
    </div>
  );
}
