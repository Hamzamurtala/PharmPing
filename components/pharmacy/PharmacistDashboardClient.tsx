"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileImage,
  Loader2,
  MapPin,
  Radio,
  WifiOff,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { LivePulseBadge, StatusPill } from "@/components/ui/StatusBadge";
import {
  formatCurrency,
  formatHoldDuration,
  formatRequestCode,
} from "@/lib/geo";
import {
  StockConfirmModal,
  type IncomingMedRequest,
} from "./StockConfirmModal";

interface PharmacyRequestsResponse {
  pharmacy: {
    id: string;
    pharmacyName: string;
    licenseId: string;
    isVerified: boolean;
    isOnline: boolean;
    address: string;
    operatingHours: string;
  };
  activeReservationsCount: number;
  requests: IncomingMedRequest[];
}

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error("Failed to load incoming pings");
    return r.json();
  });

export function PharmacistDashboardClient() {
  const { data, isLoading, mutate } = useSWR<PharmacyRequestsResponse>(
    "/api/pharmacy/requests",
    fetcher,
    {
      refreshInterval: 3000,
      revalidateOnFocus: true,
    }
  );

  const [selectedRequest, setSelectedRequest] =
    useState<IncomingMedRequest | null>(null);
  const [markingOosId, setMarkingOosId] = useState<string | null>(null);
  const [previewRxUrl, setPreviewRxUrl] = useState<string | null>(null);

  async function handleOutOfStock(requestId: string, label: string) {
    setMarkingOosId(requestId);
    try {
      const res = await fetch(`/api/requests/${requestId}/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "OUT_OF_STOCK" }),
      });
      if (!res.ok) {
        const json = await res.json();
        toast.error(json.error || "Could not submit triage response.");
        return;
      }
      toast.info(`Marked ${label} as Out of Stock.`);
      await mutate();
    } catch {
      toast.error("Network error.");
    } finally {
      setMarkingOosId(null);
    }
  }

  const allRequests = data?.requests ?? [];
  const pendingRequests = allRequests.filter((r) => !r.myQuote);
  const respondedRequests = allRequests.filter((r) => Boolean(r.myQuote));
  const isOnline = data?.pharmacy?.isOnline ?? true;

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <section className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Live Incoming Requests
            </h1>
            {isOnline ? (
              <LivePulseBadge
                text={`${pendingRequests.length} awaiting triage`}
              />
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-soft px-2.5 py-1 text-xs font-semibold text-tertiary">
                <WifiOff className="h-3.5 w-3.5" />
                Offline Mode
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">
            Confirm shelf stock in two taps to quote price and pickup hold
            duration for nearby patients.
          </p>
        </div>

        <Link
          href="/pharmacy/reservations"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
        >
          <ClipboardCheck className="h-4 w-4 text-primary" />
          Reserved Orders
          <span className="rounded-full bg-primary px-2 py-0.5 font-mono-tabular text-xs font-bold text-white">
            {data?.activeReservationsCount ?? 0}
          </span>
        </Link>
      </section>

      {!isOnline && (
        <div className="flex items-center gap-3 rounded-2xl border border-tertiary/25 bg-tertiary-soft px-4 py-3 text-xs font-medium text-tertiary">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            Your pharmacy is currently toggled <strong>Offline</strong>. Switch
            back to Online in the top bar to receive push alerts for new patient
            broadcasts.
          </span>
        </div>
      )}

      {/* Awaiting Triage Stream */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">
            Awaiting Shelf Check ({pendingRequests.length})
          </h2>
          <span className="text-xs text-muted">Auto-updating every 3s</span>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <div className="h-32 animate-pulse rounded-2xl border border-border bg-card" />
            <div className="h-32 animate-pulse rounded-2xl border border-border bg-card" />
          </div>
        ) : pendingRequests.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-primary">
              <Radio className="h-6 w-6 animate-pharmping-dot" />
            </div>
            <p className="mt-4 font-display text-base font-bold text-ink">
              All caught up! Listening for nearby pings...
            </p>
            <p className="mt-1 text-sm text-muted">
              New scarce-medication broadcasts from patients nearby will appear
              here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {pendingRequests.map((req) => (
              <article
                key={req.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-primary/40 lg:flex-row lg:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular text-xs font-semibold text-muted">
                      {formatRequestCode(req.id)}
                    </span>
                    <StatusPill status="OPEN" />
                    <CountdownTimer
                      expiresAt={req.expiresAt}
                      variant="pill"
                      prefix="Expires"
                      onExpire={() => mutate()}
                    />
                  </div>

                  <h3 className="font-display text-lg font-bold text-ink">
                    {req.drugName} {req.dosage}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="font-semibold text-ink">
                      Qty: {req.quantity}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {req.distanceKm.toFixed(1)} km away ({req.patientFirstName})
                    </span>
                    {req.prescriptionUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewRxUrl(req.prescriptionUrl)}
                        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
                      >
                        <FileImage className="h-3.5 w-3.5" />
                        View Prescription Photo
                      </button>
                    )}
                  </div>
                </div>

                {/* Rapid 2-Button Chemist Triage */}
                <div className="flex flex-col gap-2.5 border-t border-border pt-3.5 sm:flex-row lg:border-t-0 lg:pt-0">
                  <button
                    type="button"
                    onClick={() => setSelectedRequest(req)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    We Have It
                  </button>

                  <button
                    type="button"
                    disabled={markingOosId === req.id}
                    onClick={() =>
                      handleOutOfStock(req.id, `${req.drugName} ${req.dosage}`)
                    }
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-[#F0F4F2] px-4 py-2.5 text-xs font-semibold text-muted transition-colors hover:border-tertiary/30 hover:bg-tertiary-soft hover:text-tertiary disabled:opacity-60 cursor-pointer"
                  >
                    {markingOosId === req.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    Out of Stock
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Already Quoted / Responded Open Requests */}
      {respondedRequests.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-muted">
            Already Responded ({respondedRequests.length})
          </h2>
          <div className="space-y-3">
            {respondedRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card/80 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-sm font-bold text-ink">
                      {req.drugName} {req.dosage} (Qty {req.quantity})
                    </p>
                    {req.myQuote && <StatusPill status={req.myQuote.status} />}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
                    {req.myQuote?.status === "AVAILABLE" ? (
                      <>
                        <span className="font-mono-tabular font-semibold text-primary">
                          Quoted {formatCurrency(req.myQuote.price)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {formatHoldDuration(req.myQuote.holdDurationMins)}
                        </span>
                      </>
                    ) : (
                      <span>Marked out of stock</span>
                    )}
                    <span>· {req.distanceKm.toFixed(1)} km away</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRequest(req)}
                  className="self-start rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-ink hover:border-primary hover:text-primary sm:self-center cursor-pointer"
                >
                  Update Quote
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Stock Confirmation & Hold Modal (Stitch Screen 7) */}
      {selectedRequest && (
        <StockConfirmModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onSuccess={() => mutate()}
        />
      )}

      {/* Prescription Preview Modal */}
      {previewRxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10201D]/65 p-4"
          onClick={() => setPreviewRxUrl(null)}
        >
          <div
            className="max-w-lg rounded-3xl bg-card p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-sm font-bold text-ink">
                Attached Prescription Photo
              </p>
              <button
                type="button"
                onClick={() => setPreviewRxUrl(null)}
                className="rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink cursor-pointer"
              >
                Close
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewRxUrl}
              alt="Patient prescription"
              className="max-h-[70vh] rounded-2xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
