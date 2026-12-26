"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import useSWR from "swr";
import {
  ArrowLeft,
  Clock,
  FileImage,
  Loader2,
  MapPin,
  QrCode,
  Radio,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import {
  LivePulseBadge,
  StatusPill,
  VerifiedBadge,
} from "@/components/ui/StatusBadge";
import {
  formatCurrency,
  formatHoldDuration,
  formatRequestCode,
} from "@/lib/geo";

interface QuoteItem {
  id: string;
  requestId: string;
  pharmacyId: string;
  price: number;
  holdDurationMins: number;
  notes: string | null;
  status: "AVAILABLE" | "OUT_OF_STOCK" | "LOCKED";
  createdAt: string;
  distanceKm: number;
  pharmacy: {
    id: string;
    pharmacyName: string;
    licenseId: string;
    isVerified: boolean;
    address: string;
    operatingHours: string;
  };
}

interface RequestDetailResponse {
  request: {
    id: string;
    drugName: string;
    dosage: string;
    quantity: number;
    searchRadiusKm: number;
    prescriptionUrl: string | null;
    status: "OPEN" | "RESERVED" | "EXPIRED" | "CANCELLED";
    expiresAt: string;
    createdAt: string;
    reservation: {
      id: string;
      pickupCode: string;
      status: string;
      expiresAt: string;
    } | null;
  };
  quotes: QuoteItem[];
  onlinePharmaciesCount: number;
}

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error("Could not load medication request");
    return r.json();
  });

export function RequestResponsesClient({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [sortBy, setSortBy] = useState<"distance" | "price">("distance");
  const [lockingQuoteId, setLockingQuoteId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [showRx, setShowRx] = useState(false);

  const { data, error, isLoading, mutate } = useSWR<RequestDetailResponse>(
    `/api/requests/${requestId}`,
    fetcher,
    {
      refreshInterval: 3000,
      revalidateOnFocus: true,
    }
  );

  const sortedQuotes = useMemo(() => {
    const list = [...(data?.quotes ?? [])];
    if (sortBy === "price") {
      list.sort((a, b) => a.price - b.price || a.distanceKm - b.distanceKm);
    } else {
      list.sort((a, b) => a.distanceKm - b.distanceKm || a.price - b.price);
    }
    return list;
  }, [data?.quotes, sortBy]);

  async function handleLockStock(quoteId: string) {
    setLockingQuoteId(quoteId);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, quoteId }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not reserve stock.");
        await mutate();
        return;
      }

      toast.success("Stock locked! Your 6-digit pickup pass is ready.");
      router.push(`/reservations/${json.reservation.id}`);
    } catch {
      toast.error("Network error while locking stock.");
    } finally {
      setLockingQuoteId(null);
    }
  }

  async function handleCancelRequest() {
    setCancelling(true);
    try {
      const res = await fetch(`/api/requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      if (!res.ok) {
        const json = await res.json();
        toast.error(json.error || "Could not cancel request.");
        return;
      }
      toast.success("Medication broadcast cancelled.");
      await mutate();
    } catch {
      toast.error("Network error.");
    } finally {
      setCancelling(false);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 animate-pulse rounded-2xl border border-border bg-card" />
        <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
        <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="font-display text-lg font-bold text-ink">
          Request not found
        </p>
        <p className="mt-1 text-sm text-muted">
          This broadcast may have been removed or belongs to another account.
        </p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Requests
        </Link>
      </div>
    );
  }

  const req = data.request;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Request Header Summary Card — Stitch Screen 4 */}
      <section className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Requests
              </Link>
              <span className="text-muted">·</span>
              <span className="font-mono-tabular text-muted">
                {formatRequestCode(req.id)}
              </span>
              <StatusPill status={req.status} />
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              {req.drugName} {req.dosage}
            </h1>

            <p className="text-xs text-muted sm:text-sm">
              Quantity: {req.quantity} · Search radius: {req.searchRadiusKm} km
              {req.prescriptionUrl ? " · Prescription attached" : ""}
            </p>

            {req.prescriptionUrl && (
              <button
                type="button"
                onClick={() => setShowRx((v) => !v)}
                className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                <FileImage className="h-3.5 w-3.5" />
                {showRx ? "Hide prescription photo" : "Preview prescription photo"}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <div className="rounded-2xl border border-border bg-surface px-4 py-2.5 text-right">
              <p className="text-xs font-medium text-muted">
                30-min search timer
              </p>
              <div className="mt-0.5 flex items-center justify-end gap-1.5">
                <Clock className="h-4 w-4 text-primary" />
                {req.status === "OPEN" ? (
                  <CountdownTimer
                    expiresAt={req.expiresAt}
                    format="mm:ss"
                    onExpire={() => mutate()}
                    className="text-xl"
                  />
                ) : (
                  <span className="font-mono-tabular text-base font-bold text-muted">
                    {req.status}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {showRx && req.prescriptionUrl && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={req.prescriptionUrl}
              alt="Uploaded prescription"
              className="max-h-72 rounded-xl object-contain"
            />
          </div>
        )}

        {req.reservation && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-mint-soft px-4 py-3">
            <p className="text-sm font-semibold text-primary">
              Stock reserved! Your 6-digit pickup pass is ready.
            </p>
            <Link
              href={`/reservations/${req.reservation.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
            >
              <QrCode className="h-3.5 w-3.5" />
              Open Pickup Pass
            </Link>
          </div>
        )}
      </section>

      {/* Sub-header & Sort Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <p className="text-sm font-semibold text-ink">
            {sortedQuotes.length > 0
              ? `${sortedQuotes.length} verified ${
                  sortedQuotes.length === 1 ? "pharmacy" : "pharmacies"
                } confirmed stock in your area`
              : `Listening for responses from ${data.onlinePharmaciesCount} online chemists`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {req.status === "OPEN" && (
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancelRequest}
              className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-tertiary cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" />
              Cancel Broadcast
            </button>
          )}
          <div className="inline-flex rounded-xl border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setSortBy("distance")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                sortBy === "distance"
                  ? "bg-surface text-ink shadow-2xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              Closest First
            </button>
            <button
              type="button"
              onClick={() => setSortBy("price")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                sortBy === "price"
                  ? "bg-surface text-ink shadow-2xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              Lowest Price
            </button>
          </div>
        </div>
      </div>

      {/* Live Quote Cards */}
      {sortedQuotes.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-primary">
            <Radio className="h-6 w-6 animate-pharmping-dot" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-ink">
            Pinging verified nearby chemists...
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            Quotes appear automatically in real time as pharmacists verify shelf
            inventory. Keep this screen open or enable push alerts in Settings.
          </p>
          <div className="mt-4 flex justify-center">
            <LivePulseBadge
              text={`${data.onlinePharmaciesCount} chemists online right now`}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {sortedQuotes.map((quote) => {
            const isLockingThis = lockingQuoteId === quote.id;
            const canReserve =
              req.status === "OPEN" && quote.status === "AVAILABLE";

            return (
              <article
                key={quote.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-primary/40 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-ink sm:text-lg">
                      {quote.pharmacy.pharmacyName}
                    </h3>
                    {quote.pharmacy.isVerified && <VerifiedBadge />}
                    {quote.status === "LOCKED" && <StatusPill status="LOCKED" />}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1 font-medium text-ink">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {quote.distanceKm.toFixed(1)} km away
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                      {formatHoldDuration(quote.holdDurationMins)} available
                    </span>
                    <span>{quote.pharmacy.operatingHours}</span>
                  </div>

                  {quote.notes && (
                    <p className="pt-0.5 text-xs text-muted">
                      Note: {quote.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-5 border-t border-border pt-3.5 sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xs text-muted">Quoted Price</p>
                    <p className="font-mono-tabular text-xl font-bold text-primary">
                      {formatCurrency(quote.price)}
                    </p>
                  </div>

                  {canReserve ? (
                    <button
                      type="button"
                      disabled={Boolean(lockingQuoteId)}
                      onClick={() => handleLockStock(quote.id)}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                    >
                      {isLockingThis && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      Lock &amp; Reserve Stock
                    </button>
                  ) : quote.status === "LOCKED" && req.reservation ? (
                    <Link
                      href={`/reservations/${req.reservation.id}`}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-secondary-container px-4 py-2.5 text-xs font-bold text-primary"
                    >
                      <QrCode className="h-4 w-4" />
                      View Pass
                    </Link>
                  ) : (
                    <span className="rounded-xl bg-surface px-4 py-2 text-xs font-semibold text-muted">
                      Closed
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
