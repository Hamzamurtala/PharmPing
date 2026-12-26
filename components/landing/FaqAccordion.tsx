"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Do I have to pay online before visiting the pharmacy?",
    a: "No. PharmPing lets you compare verified shelf prices in Nigerian Naira (₦) and lock a guaranteed pickup hold with ₦0 upfront platform fee. You pay directly at the pharmacy counter when collecting your medication.",
  },
  {
    q: "How does the stock hold and 6-digit QR pickup pass work?",
    a: "When a pharmacist confirms your medication is physically on their shelf, they specify a hold window (for example 2 or 4 hours). Once you tap Lock Stock & Reserve, PharmPing generates a unique 6-digit pickup code and QR pass that reserves your pack behind the counter until you arrive.",
  },
  {
    q: "Is my prescription photo private and secure?",
    a: "Yes. Optional prescription photos are only visible to licensed, verified pharmacies responding to your active broadcast so they can verify dosage strength and generic equivalence accurately.",
  },
  {
    q: "Can I install PharmPing on both iPhone and Android?",
    a: "Yes! PharmPing is an installable Progressive Web App (PWA). On Android or Desktop Chrome/Edge, tap 'Install App' for one-tap installation. On iPhone Safari, tap Share → Add to Home Screen to run PharmPing like a native app.",
  },
  {
    q: "How do local pharmacies join the PharmPing network?",
    a: "Licensed chemists can register in under two minutes with their pharmacy license ID, street address, and operating hours. Pharmacists can toggle their counter Online or Offline anytime and reply to incoming requests with just two taps.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left transition-colors hover:bg-surface/60 sm:px-6 cursor-pointer"
              aria-expanded={isOpen}
            >
              <span className="font-display text-sm font-bold text-ink sm:text-base">
                {item.q}
              </span>
              <ChevronDown
                className={`h-4.5 w-4.5 shrink-0 text-primary transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
