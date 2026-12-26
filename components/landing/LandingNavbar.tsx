"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Building2, Download, Menu, Radio, X } from "lucide-react";
import { openPwaInstallModal } from "./PwaInstallModal";

const NAV_LINKS = [
  { href: "#how-it-works", label: "How It Works" },
  { href: "#live-radar", label: "Live Radar" },
  { href: "#for-both", label: "Patients & Pharmacies" },
  { href: "#trust", label: "Trust & Safety" },
  { href: "#faq", label: "FAQ" },
];

export function LandingNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Image
            src="/images/medping-icon.png"
            alt="PharmPing"
            width={32}
            height={32}
            className="h-8 w-8 object-contain"
            priority
          />
          <span className="font-display text-lg font-bold tracking-tight text-ink">
            Pharm<span className="text-primary">Ping</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted"
          aria-label="Landing Navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={openPwaInstallModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:text-primary cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-primary" />
            Install App
          </button>
          <Link
            href="/login"
            className="rounded-xl px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:text-primary"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Top Menu Bar Controls (< lg) */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={openPwaInstallModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#B4E3D8] bg-mint-soft px-3 text-xs font-semibold text-primary cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Install
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-ink transition-colors hover:border-primary/40 hover:text-primary cursor-pointer"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu Panel */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-card px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <nav className="flex flex-col space-y-1" aria-label="Mobile Landing Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface hover:text-primary"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 grid gap-2.5 border-t border-border pt-4">
            <Link
              href="/register?role=PATIENT"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Radio className="h-4 w-4" />
              Request a Medication
            </Link>
            <Link
              href="/register?role=PHARMACIST"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink"
            >
              <Building2 className="h-4 w-4 text-primary" />
              Register as a Pharmacy
            </Link>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-10 items-center justify-center rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-ink"
              >
                Sign In
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openPwaInstallModal();
                }}
                className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-mint-soft px-3 py-2 text-xs font-semibold text-primary cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Install PWA
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
