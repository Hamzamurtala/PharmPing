"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import useSWR from "swr";
import {
  FileImage,
  Loader2,
  QrCode,
  Radio,
  Sparkles,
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

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error("Failed to load requests");
    return r.json();
  });

export function PatientDashboardClient() {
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
  const pastRequests = requests.filter(
    (r) => !activeRequests.some((a) => a.id === r.id)
  );

  return (
    <div className="space-y-8">
      {/* Broadcast a Med Request Card — exact Stitch Screen 3 */}
      <section className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Broadcast a Med Request
            </h1>
            <p className="mt-1 text-sm text-muted">
              Ping verified pharmacies near you to check real-time shelf stock.
            </p>
          </div>
          <LivePulseBadge
            text={`${onlineCount} ${
              onlineCount === 1 ? "chemist" : "chemists"
            } online nearby`}
          />
        </div>

        <form onSubmit={handleBroadcast} className="mt-6 space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Medication Name
              </label>
              <input
                type="text"
                required
                value={drugName}
                onChange={(e) => setDrugName(e.target.value)}
                placeholder="e.g., Amoxicillin, Ozempic, Vyvanse"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Dosage / Strength
              </label>
              <input
                type="text"
                required
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="e.g., 500mg Capsules"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:col-span-4">
              <div>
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
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 font-mono-tabular text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Area Radius
                </label>
                <select
                  value={searchRadiusKm}
                  onChange={(e) => setSearchRadiusKm(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                >
                  <option value="3">Within 3 km</option>
                  <option value="5">Within 5 km</option>
                  <option value="10">Within 10 km</option>
                  <option value="25">Within 25 km</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid gap-3.5 lg:grid-cols-12">
            {/* Optional Prescription Upload Dropzone */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[#B7D4CC] bg-surface px-4 py-3 lg:col-span-8">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-primary">
                  <FileImage className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">
                    {prescriptionName
                      ? `Attached: ${prescriptionName}`
                      : "Upload Prescription Photo (Optional)"}
                  </p>
                  <p className="truncate text-xs text-muted">
                    Helps pharmacists verify strength and generic equivalence
                    faster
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
                    className="rounded-lg p-1.5 text-muted hover:bg-tertiary-soft hover:text-tertiary cursor-pointer"
                    aria-label="Remove prescription"
                  >
                    <X className="h-4 w-4" />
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
                  className="inline-flex cursor-pointer items-center rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {prescriptionUrl ? "Replace" : "Choose File"}
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover disabled:opacity-60 lg:col-span-4 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Radio className="h-4 w-4" />
              )}
              Ping Nearby Pharmacies
            </button>
          </div>
        </form>
      </section>

      {/* Active Requests Section */}
      <section id="active-requests" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold tracking-tight text-ink">
            Active Requests
          </h2>
          <span className="text-xs font-semibold text-muted">
            {activeRequests.length}{" "}
            {activeRequests.length === 1 ? "live broadcast" : "live broadcasts"}
          </span>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-44 animate-pulse rounded-2xl border border-border bg-card" />
            <div className="h-44 animate-pulse rounded-2xl border border-border bg-card" />
          </div>
        ) : activeRequests.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-primary" />
            <p className="mt-3 font-display text-base font-bold text-ink">
              No active medication broadcasts
            </p>
            <p className="mt-1 text-sm text-muted">
              Enter a medication above to ping verified chemists in your area.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {activeRequests.map((req) => {
              const isLocked =
                req.status === "RESERVED" && req.reservation?.status === "ACTIVE";
              return (
                <div
                  key={req.id}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-primary/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg font-bold text-ink">
                          {req.drugName} {req.dosage}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted">
                          Qty: {req.quantity} · Within {req.searchRadiusKm} km
                          radius
                          {req.hasPrescription ? " · Rx attached" : ""}
                        </p>
                      </div>
                      <CountdownTimer
                        expiresAt={
                          isLocked && req.reservation
                            ? req.reservation.expiresAt
                            : req.expiresAt
                        }
                        format={isLocked ? "hh:mm:ss" : "mm:ss"}
                        className="text-base"
                      />
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      {isLocked && req.reservation ? (
                        <>
                          <StatusPill status="ACTIVE" />
                          <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-muted border border-border">
                            Held at {req.reservation.pharmacyName}
                          </span>
                        </>
                      ) : (
                        <>
                          <LivePulseBadge
                            text={`Searching ${onlineCount} nearby chemists...`}
                          />
                          {req.quoteCount > 0 && (
                            <span className="inline-flex items-center rounded-full bg-secondary-container px-2.5 py-1 text-xs font-semibold text-primary">
                              {req.quoteCount}{" "}
                              {req.quoteCount === 1
                                ? "Response Ready"
                                : "Responses Ready"}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    {isLocked && req.reservation ? (
                      <>
                        <span className="text-xs font-medium text-muted">
                          Pickup Code:{" "}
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
                        <span className="text-xs font-medium text-muted">
                          {req.lowestPrice !== null ? (
                            <>
                              Lowest quote:{" "}
                              <strong className="font-mono-tabular text-sm text-ink">
                                {formatCurrency(req.lowestPrice)}
                              </strong>
                            </>
                          ) : (
                            "Awaiting first shelf check"
                          )}
                        </span>
                        <Link
                          href={`/requests/${req.id}`}
                          className={`inline-flex min-h-10 items-center rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                            req.quoteCount > 0
                              ? "bg-primary text-white hover:bg-primary-hover"
                              : "border border-border bg-card text-ink hover:border-primary/40 hover:text-primary"
                          }`}
                        >
                          {req.quoteCount > 0 ? "View Responses" : "Open Request"}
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
          <h2 className="font-display text-base font-bold text-muted">
            Recent History
          </h2>
          <div className="divide-y divide-border rounded-2xl border border-border bg-card">
            {pastRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {req.drugName} {req.dosage}{" "}
                    <span className="font-normal text-muted">
                      (Qty {req.quantity})
                    </span>
                  </p>
                  <p className="text-xs text-muted">
                    {req.reservation
                      ? `${req.reservation.pharmacyName} · ${req.reservation.status}`
                      : `Radius ${req.searchRadiusKm} km`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusPill
                    status={req.reservation?.status ?? req.status}
                  />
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
