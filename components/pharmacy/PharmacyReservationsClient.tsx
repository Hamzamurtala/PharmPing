"use client";

import { useState } from "react";
import useSWR from "swr";
import { CheckCircle2, ClipboardCheck, Loader2, Phone } from "lucide-react";
import { toast } from "sonner";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { StatusPill } from "@/components/ui/StatusBadge";
import { formatCurrency, formatPickupCode } from "@/lib/geo";

interface PharmacyReservationItem {
  id: string;
  maskedCode: string;
  status: "ACTIVE" | "COMPLETED" | "EXPIRED" | "CANCELLED";
  expiresAt: string;
  completedAt: string | null;
  createdAt: string;
  distanceKm: number;
  request: {
    id: string;
    drugName: string;
    dosage: string;
    quantity: number;
  };
  quote: {
    price: number;
    holdDurationMins: number;
    notes: string | null;
  };
  patient: {
    id: string;
    name: string;
    phone: string;
  };
}

interface ReservationsResponse {
  reservations: PharmacyReservationItem[];
}

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error("Failed to load reserved orders");
    return r.json();
  });

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function PharmacyReservationsClient() {
  const { data, isLoading, mutate } = useSWR<ReservationsResponse>(
    "/api/reservations",
    fetcher,
    {
      refreshInterval: 3000,
      revalidateOnFocus: true,
    }
  );

  const [activeTab, setActiveTab] = useState<"ACTIVE" | "COMPLETED">("ACTIVE");
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const reservations = data?.reservations ?? [];
  const activeHolds = reservations.filter((r) => r.status === "ACTIVE");
  const completedPickups = reservations.filter((r) => r.status === "COMPLETED");
  const closedOthers = reservations.filter(
    (r) => r.status === "EXPIRED" || r.status === "CANCELLED"
  );

  async function handleConfirmHandover(reservationId: string) {
    const rawCode = (codes[reservationId] ?? "").replace(/\s+/g, "");
    if (rawCode.length !== 6) {
      toast.error("Please enter the patient's 6-digit pickup code.");
      return;
    }

    setVerifyingId(reservationId);
    try {
      const res = await fetch(`/api/reservations/${reservationId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pickupCode: rawCode }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Pickup code verification failed.");
        return;
      }

      toast.success("Handover confirmed! Order marked as Completed.");
      setCodes((prev) => ({ ...prev, [reservationId]: "" }));
      await mutate();
    } catch {
      toast.error("Network error while confirming handover.");
    } finally {
      setVerifyingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header + Segmented Tabs — Exact Stitch Screen 8 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Reserved Orders &amp; Handover
          </h1>
          <p className="mt-1 text-sm text-muted">
            Verify the patient&apos;s 6-digit pickup code at the counter to
            complete stock handover.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-card p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("ACTIVE")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "ACTIVE"
                ? "bg-surface text-ink shadow-2xs"
                : "text-muted hover:text-ink"
            }`}
          >
            Active Holds ({activeHolds.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("COMPLETED")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "COMPLETED"
                ? "bg-surface text-ink shadow-2xs"
                : "text-muted hover:text-ink"
            }`}
          >
            Completed Pickups ({completedPickups.length})
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      ) : activeTab === "ACTIVE" ? (
        activeHolds.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center">
            <ClipboardCheck className="mx-auto h-8 w-8 text-primary" />
            <p className="mt-3 font-display text-base font-bold text-ink">
              No active holds waiting at the counter
            </p>
            <p className="mt-1 text-sm text-muted">
              When a patient accepts your stock quote, their reserved order will
              appear here with a live countdown.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {activeHolds.map((res) => (
              <article
                key={res.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs lg:flex-row lg:items-center"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint-soft font-display text-sm font-bold text-primary">
                    {getInitials(res.patient.name)}
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-display text-base font-bold text-ink">
                      {res.patient.name} · {res.request.drugName}{" "}
                      {res.request.dosage}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span>Qty: {res.request.quantity}</span>
                      <span className="font-mono-tabular font-semibold text-primary">
                        {formatCurrency(res.quote.price)}
                      </span>
                      <span>·</span>
                      <CountdownTimer
                        expiresAt={res.expiresAt}
                        format="hh:mm:ss"
                        variant="urgency"
                        prefix="Expires in"
                        onExpire={() => mutate()}
                      />
                    </div>
                    <p className="inline-flex items-center gap-1.5 text-xs text-muted">
                      <Phone className="h-3.5 w-3.5 text-primary" />
                      {res.patient.phone}
                    </p>
                  </div>
                </div>

                {/* Inline 6-digit Pickup Code Verification */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleConfirmHandover(res.id);
                  }}
                  className="flex flex-col gap-2 border-t border-border pt-3.5 sm:flex-row sm:items-end lg:border-t-0 lg:pt-0"
                >
                  <div>
                    <label
                      htmlFor={`code-${res.id}`}
                      className="mb-1 block text-xs font-semibold text-muted"
                    >
                      Enter 6-digit Pickup Code
                    </label>
                    <input
                      id={`code-${res.id}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={7}
                      value={codes[res.id] ?? ""}
                      onChange={(e) =>
                        setCodes((prev) => ({
                          ...prev,
                          [res.id]: e.target.value,
                        }))
                      }
                      placeholder="482 910"
                      className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 font-mono-tabular text-sm font-bold tracking-widest text-ink placeholder:text-muted/50 focus:border-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/15 sm:w-40"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={verifyingId === res.id}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                  >
                    {verifyingId === res.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    Confirm Handover
                  </button>
                </form>
              </article>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-3.5">
          {completedPickups.length === 0 ? (
            <div className="rounded-3xl border border-border bg-card p-10 text-center">
              <p className="font-display text-base font-bold text-ink">
                No completed handovers yet
              </p>
              <p className="mt-1 text-sm text-muted">
                Verified patient pickups will appear here for your counter log.
              </p>
            </div>
          ) : (
            completedPickups.map((res) => (
              <article
                key={res.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-container font-display text-xs font-bold text-primary">
                    {getInitials(res.patient.name)}
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-bold text-ink sm:text-base">
                      {res.patient.name} · {res.request.drugName}{" "}
                      {res.request.dosage}
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                      Qty: {res.request.quantity} ·{" "}
                      <span className="font-mono-tabular font-semibold text-primary">
                        {formatCurrency(res.quote.price)}
                      </span>{" "}
                      · Code{" "}
                      <span className="font-mono-tabular font-semibold text-ink">
                        {formatPickupCode(res.maskedCode)}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusPill status="COMPLETED" />
                  {res.completedAt && (
                    <span className="text-xs text-muted">
                      {new Date(res.completedAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  )}
                </div>
              </article>
            ))
          )}

          {closedOthers.length > 0 && (
            <div className="pt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Expired / Cancelled Holds
              </p>
              {closedOthers.map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between rounded-2xl border border-border bg-card/70 px-4 py-3 text-xs"
                >
                  <span className="font-medium text-ink">
                    {res.patient.name} · {res.request.drugName}{" "}
                    {res.request.dosage}
                  </span>
                  <StatusPill status={res.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
