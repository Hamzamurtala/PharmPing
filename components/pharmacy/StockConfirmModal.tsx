"use client";

import Image from "next/image";
import { useState } from "react";
import { Info, Loader2, X } from "lucide-react";
import { toast } from "sonner";

export interface IncomingMedRequest {
  id: string;
  drugName: string;
  dosage: string;
  quantity: number;
  searchRadiusKm: number;
  prescriptionUrl: string | null;
  expiresAt: string;
  distanceKm: number;
  patientFirstName: string;
  myQuote: {
    id: string;
    price: number;
    holdDurationMins: number;
    notes: string | null;
    status: "AVAILABLE" | "OUT_OF_STOCK" | "LOCKED";
  } | null;
}

interface StockConfirmModalProps {
  request: IncomingMedRequest;
  onClose: () => void;
  onSuccess: () => void;
}

export function StockConfirmModal({
  request,
  onClose,
  onSuccess,
}: StockConfirmModalProps) {
  const [price, setPrice] = useState(
    request.myQuote && request.myQuote.price > 0
      ? request.myQuote.price.toFixed(2)
      : ""
  );
  const [holdDurationMins, setHoldDurationMins] = useState(
    String(request.myQuote?.holdDurationMins || 120)
  );
  const [notes, setNotes] = useState(request.myQuote?.notes || "");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      toast.error("Enter a valid total price greater than ₦0.00.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/requests/${request.id}/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "AVAILABLE",
          price: numericPrice,
          holdDurationMins: Number(holdDurationMins),
          notes: notes.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not send quote.");
        return;
      }

      toast.success(
        `Quote sent for ${request.drugName} ${request.dosage}! Patient notified.`
      );
      onSuccess();
      onClose();
    } catch {
      toast.error("Network error while sending stock confirmation.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#10201D]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-modal-title"
    >
      <div className="w-full max-w-lg rounded-t-3xl border border-border bg-card p-6 shadow-xl sm:rounded-3xl">
        {/* Header — Stitch Screen 7 */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-soft p-1.5">
              <Image
                src="/images/medping-icon.png"
                alt="PharmPing"
                width={28}
                height={28}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-primary">
                Confirm Stock Availability
              </p>
              <h2
                id="stock-modal-title"
                className="font-display text-lg font-bold text-ink"
              >
                {request.drugName} {request.dosage} (Qty: {request.quantity})
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-border p-1.5 text-muted transition-colors hover:border-primary/40 hover:text-ink cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Your Total Price (₦)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono-tabular text-sm font-semibold text-muted">
                  ₦
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="15000.00"
                  className="w-full rounded-xl border border-border bg-card py-2.5 pl-8 pr-3.5 font-mono-tabular text-sm font-semibold text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Hold Duration
              </label>
              <select
                value={holdDurationMins}
                onChange={(e) => setHoldDurationMins(e.target.value)}
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              >
                <option value="60">1 hour</option>
                <option value="120">2 hours</option>
                <option value="240">4 hours</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Notes for Patient (Optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Bring original paper prescription at pickup. Ready at Express Counter 2."
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>

          {/* Mint Info Banner matching Stitch Screen 7 */}
          <div className="flex items-start gap-2.5 rounded-2xl bg-mint-soft px-4 py-3 text-xs leading-relaxed text-primary">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Stock is only locked once the patient accepts your quote and
              receives a 6-digit pickup code.
            </span>
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl border border-border bg-card px-5 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Confirm Stock &amp; Send Quote
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
