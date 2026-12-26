"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { StatusPill, VerifiedBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, formatPickupCode } from "@/lib/geo";

interface ReservationDetail {
  reservation: {
    id: string;
    requestId: string;
    pickupCode: string;
    status: "ACTIVE" | "COMPLETED" | "EXPIRED" | "CANCELLED";
    expiresAt: string;
    completedAt: string | null;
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
    pharmacy: {
      pharmacyName: string;
      licenseId: string;
      isVerified: boolean;
      address: string;
      latitude: number;
      longitude: number;
      operatingHours: string;
    };
  };
}

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error("Could not load reservation");
    return r.json();
  });

export function PickupPassClient({ reservationId }: { reservationId: string }) {
  const [cancelling, setCancelling] = useState(false);

  const { data, error, isLoading, mutate } = useSWR<ReservationDetail>(
    `/api/reservations/${reservationId}`,
    fetcher,
    {
      refreshInterval: 3000,
      revalidateOnFocus: true,
    }
  );

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("6-digit pickup code copied!");
    } catch {
      toast.error("Could not copy code.");
    }
  }

  async function handleCancel() {
    setCancelling(true);
    try {
      const res = await fetch(`/api/reservations/${reservationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not cancel reservation.");
        return;
      }
      toast.success("Reservation hold cancelled.");
      await mutate();
    } catch {
      toast.error("Network error while cancelling.");
    } finally {
      setCancelling(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md space-y-4">
        <div className="h-36 animate-pulse rounded-3xl bg-primary/20" />
        <div className="h-72 animate-pulse rounded-3xl border border-border bg-card" />
        <div className="h-44 animate-pulse rounded-3xl border border-border bg-card" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-border bg-card p-8 text-center">
        <p className="font-display text-lg font-bold text-ink">
          Pickup pass not found
        </p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const r = data.reservation;
  const formattedCode = formatPickupCode(r.pickupCode);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${r.pharmacy.pharmacyName} ${r.pharmacy.address}`
  )}`;

  return (
    <div className="mx-auto max-w-md space-y-4">
      {/* Top Back Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <StatusPill status={r.status} />
      </div>

      {/* Hero Countdown Card — Exact Stitch Screen 5 */}
      <section
        className={`rounded-3xl px-6 py-7 text-center text-white shadow-sm ${
          r.status === "ACTIVE"
            ? "bg-primary"
            : r.status === "COMPLETED"
            ? "bg-[#155E53]"
            : "bg-[#4A5A57]"
        }`}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wider text-[#C2EBE2] uppercase">
          <ShieldCheck className="h-3.5 w-3.5" />
          {r.status === "ACTIVE"
            ? "Hold Locked"
            : r.status === "COMPLETED"
            ? "Handover Verified"
            : r.status}
        </span>

        <h1 className="mt-3 font-display text-2xl font-bold tracking-tight">
          {r.status === "ACTIVE"
            ? "Stock Reserved"
            : r.status === "COMPLETED"
            ? "Medication Collected"
            : r.status === "EXPIRED"
            ? "Hold Window Expired"
            : "Reservation Cancelled"}
        </h1>

        <div className="mt-2">
          {r.status === "ACTIVE" ? (
            <div className="text-xl sm:text-2xl">
              <CountdownTimer
                expiresAt={r.expiresAt}
                format="hh:mm:ss"
                variant="hero"
                prefix="Expires in"
                onExpire={() => mutate()}
              />
            </div>
          ) : r.status === "COMPLETED" ? (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C2EBE2]">
              <CheckCircle2 className="h-4 w-4" />
              Picked up{" "}
              {r.completedAt
                ? new Date(r.completedAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "today"}
            </p>
          ) : (
            <p className="text-sm text-white/80">
              This pickup code is no longer active.
            </p>
          )}
        </div>
      </section>

      {/* Pickup Code + QR Pass Card */}
      <section className="rounded-3xl border border-border bg-card p-6 text-center shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted">
          Pickup Code
        </p>

        <div className="mt-2 flex items-center justify-center gap-2">
          <p className="font-mono-tabular text-4xl font-bold tracking-widest text-ink">
            {formattedCode}
          </p>
          <button
            type="button"
            onClick={() => handleCopyCode(r.pickupCode)}
            className="rounded-xl border border-border p-2 text-muted transition-colors hover:border-primary hover:text-primary cursor-pointer"
            title="Copy pickup code"
            aria-label="Copy pickup code"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 inline-flex items-center justify-center rounded-2xl border border-border bg-surface p-4">
          <QRCodeSVG
            value={`PHARMPING:${r.pickupCode}:${r.id}`}
            size={168}
            bgColor="#F6FAF8"
            fgColor="#10201D"
            level="M"
          />
        </div>

        <p className="mx-auto mt-4 max-w-xs text-xs leading-relaxed text-muted">
          Show this code at the pharmacy counter with your prescription to
          collect your order.
        </p>
      </section>

      {/* Order & Pharmacy Details Card */}
      <section className="rounded-3xl border border-border bg-card p-5 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Reserved Medication
            </p>
            <h2 className="mt-0.5 font-display text-base font-bold text-ink">
              {r.request.drugName} {r.request.dosage}
            </h2>
            <p className="text-xs text-muted">Qty: {r.request.quantity}</p>
          </div>
          <p className="font-mono-tabular text-lg font-bold text-primary">
            {formatCurrency(r.quote.price)}
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-sm font-bold text-ink">
              {r.pharmacy.pharmacyName}
            </p>
            {r.pharmacy.isVerified && <VerifiedBadge />}
          </div>
          <p className="flex items-start gap-1.5 text-xs text-muted">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              {r.pharmacy.address} ({r.distanceKm.toFixed(1)} km away)
            </span>
          </p>
          <p className="text-xs text-muted">
            Hours: {r.pharmacy.operatingHours} · License{" "}
            <span className="font-mono-tabular">{r.pharmacy.licenseId}</span>
          </p>
          {r.quote.notes && (
            <p className="rounded-xl bg-surface px-3 py-2 text-xs text-ink border border-border/70">
              Chemist note: {r.quote.notes}
            </p>
          )}
        </div>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
        >
          <MapPin className="h-4 w-4" />
          Get Directions
          <ExternalLink className="h-3.5 w-3.5 opacity-80" />
        </a>
      </section>

      {r.status === "ACTIVE" && (
        <div className="pt-1 text-center">
          <button
            type="button"
            disabled={cancelling}
            onClick={handleCancel}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary hover:underline disabled:opacity-50 cursor-pointer"
          >
            {cancelling ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <XCircle className="h-3.5 w-3.5" />
            )}
            Cancel Reservation
          </button>
        </div>
      )}
    </div>
  );
}
