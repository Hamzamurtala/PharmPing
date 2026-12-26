"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import useSWR from "swr";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileImage,
  Loader2,
  MapPin,
  Pill,
  QrCode,
  Radio,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { LivePulseBadge, StatusPill } from "@/components/ui/StatusBadge";
import { formatCurrency } from "@/lib/geo";

interface RequestSummary {
  id: string;
  drugName: string;
  dosage: string;
  quantity: number;
  searchRadiusKm: number;
  hasPrescription: boolean;
  status: "OPEN" | "RESERVED" | "EXPIRED" | "CANCELLED";
  expiresAt: string;
  createdAt: string;
  quoteCount: number;
  lowestPrice: number | null;
  reservation: {
    id: string;
    pickupCode: string;
    status: "ACTIVE" | "COMPLETED" | "EXPIRED" | "CANCELLED";
    expiresAt: string;
    pharmacyName: string;
  } | null;
}

interface RequestsResponse {
  requests: RequestSummary[];
  onlinePharmaciesCount: number;
  activeReservationId: string | null;
}

const QUICK_MEDS = [
  { drugName: "Amoxicillin", dosage: "500mg Capsules", quantity: "30" },
  { drugName: "Augmentin", dosage: "625mg Tablets", quantity: "14" },
  { drugName: "Coartem", dosage: "20/120mg Tablets", quantity: "24" },
  { drugName: "Ventolin", dosage: "100mcg Inhaler", quantity: "1" },
  { drugName: "Ozempic", dosage: "1mg Pen", quantity: "1" },
];

const RADIUS_OPTIONS = [
  { value: "3", label: "3 km" },
  { value: "5", label: "5 km" },
  { value: "10", label: "10 km" },
  { value: "25", label: "25 km" },
];

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error("Failed to load requests");
    return r.json();
  });

export function PatientDashboardClient({
  patientName = "there",
}: {
  patientName?: string;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data, isLoading, mutate } = useSWR<RequestsResponse>(
    "/api/requests",
    fetcher,
    {
      refreshInterval: 3000,
      revalidateOnFocus: true,
    }
  );

  const [drugName, setDrugName] = useState("");
  const [dosage, setDosage] = useState("");
  const [quantity, setQuantity] = useState("30");
  const [searchRadiusKm, setSearchRadiusKm] = useState("5");
  const [prescriptionUrl, setPrescriptionUrl] = useState<string | null>(null);
  const [prescriptionName, setPrescriptionName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const firstName = patientName.trim().split(/\s+/)[0] || "there";

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error("Please upload a PNG, JPG, or WebP prescription photo.");
      return;
    }
    if (file.size > 1.8 * 1024 * 1024) {
      toast.error("Image must be under 1.8 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPrescriptionUrl(reader.result);
        setPrescriptionName(file.name);
        toast.success("Prescription photo attached.");
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleBroadcast(e: React.FormEvent) {
    e.preventDefault();
    if (!drugName.trim() || !dosage.trim()) {
      toast.error("Please enter both the medication name and dosage.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drugName,
          dosage,
          quantity: Number(quantity),
          searchRadiusKm: Number(searchRadiusKm),
          prescriptionUrl,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not broadcast request.");
        return;
      }

      toast.success(
        `Pinged ${json.notifiedPharmacies ?? 0} online pharmacies nearby!`
      );
      setDrugName("");
      setDosage("");
      setQuantity("30");
      setPrescriptionUrl(null);
      setPrescriptionName(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await mutate();
      router.push(`/requests/${json.request.id}`);
    } catch {
      toast.error("Network error while broadcasting request.");
    } finally {
      setSubmitting(false);
    }
  }

  const requests = data?.requests ?? [];
  const onlineCount = data?.onlinePharmaciesCount ?? 0;

  const activeRequests = requests.filter(
    (r) =>
      r.status === "OPEN" ||
      (r.status === "RESERVED" && r.reservation?.status === "ACTIVE")
  );
  const activePickup = activeRequests.find(
    (r) => r.status === "RESERVED" && r.reservation?.status === "ACTIVE"
  );
  const totalQuotesReady = activeRequests.reduce(
    (acc, r) => acc + r.quoteCount,
    0
  );
  const completedCount = requests.filter(
    (r) => r.reservation?.status === "COMPLETED"
  ).length;
  const pastRequests = requests.filter(
    (r) => !activeRequests.some((a) => a.id === r.id)
  );

  return (
    <div className="min-w-0 space-y-6 sm:space-y-7">
      {/* Welcome Hero Strip */}
      <section className="relative overflow-hidden rounded-3xl bg-primary px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7">
        {/* Subtle decorative SVG radar rings */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 text-white/10"
          viewBox="0 0 200 200"
          fill="none"
        >
          <circle cx="100" cy="100" r="35" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="65" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="95" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#C2EBE2]">
              <span className="h-2 w-2 rounded-full bg-[#7BF1D4] animate-pharmping-dot" />
              {onlineCount}{" "}
              {onlineCount === 1 ? "verified pharmacy" : "verified pharmacies"}{" "}
              online now
            </span>
            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Good day, {firstName}
            </h1>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#D8F2EC]">
              Broadcast a medication once to check real-time shelf stock,
              compare quotes in ₦, and lock a guaranteed counter hold.
            </p>
          </div>

          <a
            href="#broadcast-form"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-xs font-bold text-primary shadow-xs transition-colors hover:bg-mint-soft sm:self-center"
          >
            <Radio className="h-4 w-4" />
            New Ping
          </a>
        </div>

        {/* 4 Compact Live Metrics */}
        <div className="relative z-10 mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <div className="rounded-2xl bg-white/10 px-3.5 py-3 backdrop-blur-xs">
            <p className="text-[11px] font-medium text-[#C2EBE2]">
              Online Chemists
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-bold text-white">
              {onlineCount}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-3.5 py-3 backdrop-blur-xs">
            <p className="text-[11px] font-medium text-[#C2EBE2]">
              Active Broadcasts
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-bold text-white">
              {activeRequests.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-3.5 py-3 backdrop-blur-xs">
            <p className="text-[11px] font-medium text-[#C2EBE2]">
              Live Quotes Ready
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-bold text-white">
              {totalQuotesReady}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-3.5 py-3 backdrop-blur-xs">
            <p className="text-[11px] font-medium text-[#C2EBE2]">
              Completed Pickups
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-bold text-white">
              {completedCount}
            </p>
          </div>
        </div>
      </section>

      {/* Active Pickup Pass Spotlight (if patient has an active locked hold) */}
      {activePickup?.reservation && (
        <section className="rounded-3xl border border-[#B4E3D8] bg-mint-soft/50 p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-xs">
                <QrCode className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Active Stock Hold
                  </span>
                  <span className="text-xs font-semibold text-primary">
                    Code:{" "}
                    <strong className="font-mono-tabular">
                      {activePickup.reservation.pickupCode.slice(0, 3)}{" "}
                      {activePickup.reservation.pickupCode.slice(3)}
                    </strong>
                  </span>
                </div>
                <p className="mt-1 truncate font-display text-base font-bold text-ink">
                  {activePickup.drugName} {activePickup.dosage} ·{" "}
                  {activePickup.reservation.pharmacyName}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
              <CountdownTimer
                expiresAt={activePickup.reservation.expiresAt}
                format="hh:mm:ss"
                className="text-sm"
              />
              <Link
                href={`/reservations/${activePickup.reservation.id}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Open Pickup Pass
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Broadcast a Med Request Studio Card — Mobile-First & Zero-Overflow */}
      <section
        id="broadcast-form"
        className="min-w-0 overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-xs sm:p-7"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-primary">
                <Pill className="h-4 w-4" />
              </span>
              <h2 className="font-display text-lg font-bold tracking-tight text-ink sm:text-xl">
                Broadcast a Med Request
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
              Tell nearby pharmacies what you need and receive verified shelf
              quotes in minutes.
            </p>
          </div>
          <div className="self-start">
            <LivePulseBadge
              text={`${onlineCount} ${
                onlineCount === 1 ? "chemist" : "chemists"
              } online`}
            />
          </div>
        </div>

        {/* Quick-Fill Medication Chips */}
        <div className="mt-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Quick Fill Common Meds
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_MEDS.map((med) => (
              <button
                key={med.drugName}
                type="button"
                onClick={() => {
                  setDrugName(med.drugName);
                  setDosage(med.dosage);
                  setQuantity(med.quantity);
                }}
                className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-primary hover:bg-mint-soft/40 hover:text-primary cursor-pointer"
              >
                {med.drugName} {med.dosage.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleBroadcast} className="mt-5 space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-12">
            <div className="min-w-0 sm:col-span-5">
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Medication Name
              </label>
              <input
                type="text"
                required
                value={drugName}
                onChange={(e) => setDrugName(e.target.value)}
                placeholder="e.g., Amoxicillin, Augmentin, Ozempic"
                className="w-full min-w-0 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div className="min-w-0 sm:col-span-4">
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Dosage / Strength
              </label>
              <input
                type="text"
                required
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="e.g., 500mg Capsules"
                className="w-full min-w-0 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div className="min-w-0 sm:col-span-3">
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Quantity
              </label>
              <input
                type="number"
                required
                min={1}
                max={999}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-border bg-card px-3.5 py-2.5 font-mono-tabular text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          {/* Interactive Search Radius Pills */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              Search Radius
            </label>
            <div className="grid grid-cols-4 gap-2">
              {RADIUS_OPTIONS.map((opt) => {
                const selected = searchRadiusKm === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSearchRadiusKm(opt.value)}
                    className={`min-h-10 rounded-xl border px-2 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      selected
                        ? "border-primary bg-mint-soft text-primary shadow-2xs"
                        : "border-border bg-surface text-muted hover:border-primary/40 hover:text-ink"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Mobile-Safe Prescription Upload + Responsive Submit Button */}
          <div className="flex flex-col gap-3.5">
            <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-dashed border-[#B7D4CC] bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                {prescriptionUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={prescriptionUrl}
                    alt="Prescription preview"
                    className="h-10 w-10 shrink-0 rounded-xl border border-border object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-primary">
                    <FileImage className="h-4.5 w-4.5" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-ink">
                    {prescriptionName
                      ? prescriptionName
                      : "Prescription Photo (Optional)"}
                  </p>
                  <p className="text-xs leading-snug text-muted">
                    PNG, JPG, or WebP up to 1.8 MB
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {prescriptionUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setPrescriptionUrl(null);
                      setPrescriptionName(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-border bg-card px-2.5 text-xs font-semibold text-tertiary hover:bg-tertiary-soft cursor-pointer"
                    aria-label="Remove prescription"
                  >
                    <X className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                  id="rx-file-input"
                />
                <label
                  htmlFor="rx-file-input"
                  className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:text-primary sm:w-auto"
                >
                  <Upload className="h-3.5 w-3.5 text-primary" />
                  {prescriptionUrl ? "Replace Photo" : "Attach Photo"}
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-hover active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
              ) : (
                <Radio className="h-4.5 w-4.5" />
              )}
              <span>
                {submitting
                  ? "Broadcasting to Nearby Pharmacies..."
                  : "Ping Nearby Pharmacies"}
              </span>
            </button>
          </div>
        </form>
      </section>

      {/* Active Requests Section */}
      <section id="active-requests" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-ink">
              Active Requests
            </h2>
            <p className="text-xs text-muted">
              Live shelf checks refresh automatically every 3 seconds
            </p>
          </div>
          <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted">
            {activeRequests.length}{" "}
            {activeRequests.length === 1 ? "live broadcast" : "live broadcasts"}
          </span>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-48 animate-pulse rounded-3xl border border-border bg-card" />
            <div className="h-48 animate-pulse rounded-3xl border border-border bg-card" />
          </div>
        ) : activeRequests.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-primary">
              <Sparkles className="h-6 w-6" />
            </div>
            <p className="mt-3 font-display text-base font-bold text-ink">
              No active medication broadcasts
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
              Use the request box above or pick a quick-fill medication to ping
              verified chemists near you.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {activeRequests.map((req) => {
              const isLocked =
                req.status === "RESERVED" &&
                req.reservation?.status === "ACTIVE";
              return (
                <div
                  key={req.id}
                  className="flex min-w-0 flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-bold text-ink">
                          {req.drugName}{" "}
                          <span className="font-semibold text-muted">
                            {req.dosage}
                          </span>
                        </h3>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                          <span>Qty: {req.quantity}</span>
                          <span>·</span>
                          <span>Within {req.searchRadiusKm} km</span>
                          {req.hasPrescription && (
                            <>
                              <span>·</span>
                              <span className="font-medium text-primary">
                                Rx attached
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                      <CountdownTimer
                        expiresAt={
                          isLocked && req.reservation
                            ? req.reservation.expiresAt
                            : req.expiresAt
                        }
                        format={isLocked ? "hh:mm:ss" : "mm:ss"}
                        className="shrink-0 text-sm sm:text-base"
                      />
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      {isLocked && req.reservation ? (
                        <>
                          <StatusPill status="ACTIVE" />
                          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-ink">
                            <Building2 className="h-3 w-3 text-primary" />
                            {req.reservation.pharmacyName}
                          </span>
                        </>
                      ) : (
                        <>
                          <LivePulseBadge
                            text={
                              req.quoteCount > 0
                                ? `${req.quoteCount} ${
                                    req.quoteCount === 1
                                      ? "quote received"
                                      : "quotes received"
                                  }`
                                : `Searching ${onlineCount} chemists...`
                            }
                          />
                          {req.quoteCount > 0 && req.lowestPrice !== null && (
                            <span className="inline-flex items-center rounded-full bg-secondary-container px-2.5 py-1 font-mono-tabular text-xs font-bold text-primary">
                              From {formatCurrency(req.lowestPrice)}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                    {isLocked && req.reservation ? (
                      <>
                        <span className="text-xs font-medium text-muted">
                          Code:{" "}
                          <strong className="font-mono-tabular text-sm text-ink">
                            {req.reservation.pickupCode.slice(0, 3)}{" "}
                            {req.reservation.pickupCode.slice(3)}
                          </strong>
                        </span>
                        <Link
                          href={`/reservations/${req.reservation.id}`}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          Open Pickup Pass
                        </Link>
                      </>
                    ) : (
                      <>
                        <span className="flex items-center gap-1 text-xs font-medium text-muted">
                          <Clock className="h-3.5 w-3.5" />
                          {req.quoteCount > 0
                            ? "Ready to lock hold"
                            : "Awaiting shelf check"}
                        </span>
                        <Link
                          href={`/requests/${req.id}`}
                          className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                            req.quoteCount > 0
                              ? "bg-primary text-white hover:bg-primary-hover"
                              : "border border-border bg-card text-ink hover:border-primary/40 hover:text-primary"
                          }`}
                        >
                          {req.quoteCount > 0 ? "View Quotes" : "Open Request"}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Past / Completed Requests */}
      {pastRequests.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-ink">
              Recent History
            </h2>
            <span className="text-xs text-muted">
              {pastRequests.length} past{" "}
              {pastRequests.length === 1 ? "order" : "orders"}
            </span>
          </div>
          <div className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
            {pastRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {req.drugName} {req.dosage}{" "}
                      <span className="font-normal text-muted">
                        (Qty {req.quantity})
                      </span>
                    </p>
                    <p className="truncate text-xs text-muted">
                      {req.reservation
                        ? `${req.reservation.pharmacyName} · ${req.reservation.status}`
                        : `Radius ${req.searchRadiusKm} km`}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <StatusPill status={req.reservation?.status ?? req.status} />
                  {req.reservation ? (
                    <Link
                      href={`/reservations/${req.reservation.id}`}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      View Pass
                    </Link>
                  ) : (
                    <Link
                      href={`/requests/${req.id}`}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Details
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
