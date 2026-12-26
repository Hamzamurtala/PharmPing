import Image from "next/image";
import Link from "next/link";
import {
  BellRing,
  Building2,
  CheckCircle2,
  Clock,
  QrCode,
  Radio,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/images/medping-icon.png"
              alt="PharmPing"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
              priority
            />
            <span className="font-display text-lg font-bold tracking-tight">
              Pharm<span className="text-primary">Ping</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-muted">
            <a href="#how-it-works" className="transition-colors hover:text-primary">
              How it Works
            </a>
            <a href="#for-pharmacies" className="transition-colors hover:text-primary">
              For Pharmacies
            </a>
            <a href="#verified-network" className="transition-colors hover:text-primary">
              Verified Network
            </a>
          </nav>

          <div className="flex items-center gap-3">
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
              Request a Medication
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-mint-soft px-3.5 py-1.5 text-xs font-semibold text-primary">
              <span className="h-2 w-2 rounded-full bg-primary animate-pharmping-dot" />
              Live Pharmacy Stock Verification
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl">
              Find Hard-to-Get Meds Near You Without the Runaround
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Stop calling pharmacy after pharmacy. Broadcast your medication
              request once and let verified local chemists ping you back with
              real-time shelf stock, pricing, and a guaranteed pickup hold.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register?role=PATIENT"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                <Radio className="h-4 w-4" />
                Request a Medication
              </Link>
              <Link
                href="/register?role=PHARMACIST"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-primary/40 hover:bg-mint-soft/40"
              >
                <Building2 className="h-4 w-4 text-primary" />
                Register as a Pharmacy
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-primary" />
                State-Licensed Chemists Only
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-primary" />
                Average Ping Response: 4 mins
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-primary" />
                Installable Mobile PWA
              </span>
            </div>
          </div>

          {/* Right Live Broadcast Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint-soft text-primary">
                    <Radio className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-ink">
                      Live Request Broadcast
                    </p>
                    <p className="text-xs text-muted">
                      Within 5 km · Downtown District
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-primary">
                  <span className="h-2 w-2 rounded-full bg-primary animate-pharmping-dot" />
                  2 Pings Back
                </span>
              </div>

              {/* Active Broadcast Summary */}
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-surface px-4 py-3.5 border border-border/70">
                <div>
                  <p className="font-display text-base font-bold text-ink">
                    Ozempic 1mg Pen
                  </p>
                  <p className="text-xs text-muted">
                    Qty: 1 box · Prescription attached
                  </p>
                </div>
                <span className="font-mono-tabular text-base font-semibold text-primary">
                  24:12
                </span>
              </div>

              {/* Sample Pharmacy Quotes */}
              <div className="mt-3 space-y-2.5">
                <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3.5 transition-colors hover:border-primary/40">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-ink">
                        Harborview Chemist
                      </p>
                      <ShieldCheck className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-xs text-muted">
                      1.2 km away · 2h hold available
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-tabular text-base font-bold text-primary">
                      ₦145,000.00
                    </p>
                    <p className="text-xs font-semibold text-primary">In Stock</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3.5 transition-colors hover:border-primary/40">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-ink">
                        Pine Street Apothecary
                      </p>
                      <ShieldCheck className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-xs text-muted">
                      2.0 km away · 4h hold available
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-tabular text-base font-bold text-primary">
                      ₦152,500.00
                    </p>
                    <p className="text-xs font-semibold text-primary">In Stock</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How PharmPing Works */}
      <section
        id="how-it-works"
        className="border-t border-border bg-card py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink">
              How PharmPing Works
            </h2>
            <p className="mt-2 text-base text-muted">
              Three direct steps from prescription uncertainty to a confirmed
              counter pickup.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-surface/60 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-soft text-primary">
                <Radio className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-ink">
                1. Broadcast Your Request
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Enter your medication name, dosage strength, quantity, and search
                radius. Optionally attach a prescription photo for faster
                verification.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface/60 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-soft text-primary">
                <BellRing className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-ink">
                2. Pharmacies Ping Back
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Nearby online chemists check their physical shelves and reply
                with live stock confirmation, quoted price, and hold duration.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface/60 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-soft text-primary">
                <QrCode className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-ink">
                3. Lock &amp; Pick Up
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Reserve your medication with one tap to receive a 6-digit pickup
                code and QR pass, holding your stock until you arrive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* For Pharmacies & Verified Network */}
      <section id="for-pharmacies" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div
          id="verified-network"
          className="rounded-3xl bg-primary p-8 text-white sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-10"
        >
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#C2EBE2]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Pharmacy Network
            </span>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Rapid two-button triage built for busy dispensary counters.
            </h2>
            <p className="text-sm leading-relaxed text-[#D8F2EC] sm:text-base">
              Toggle your dispensary online anytime, confirm real-time shelf
              stock in seconds, and verify counter pickups with a single 6-digit
              handover code—reducing endless phone hold queues.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium text-[#C2EBE2]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Instant Web Push alerts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Time-limited stock holds
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Verified license badges
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
            <Link
              href="/register?role=PHARMACIST"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-bold text-primary transition-colors hover:bg-mint-soft"
            >
              Join as a Pharmacy
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              Try Demo Accounts
            </Link>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-border bg-card py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-muted sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Image
              src="/images/medping-icon.png"
              alt="PharmPing"
              width={20}
              height={20}
              className="h-5 w-5"
            />
            <span className="font-semibold text-ink">PharmPing</span>
            <span>· Clinical Medication Locator PWA</span>
          </div>
          <p>Real-time local pharmacy stock verification &amp; pickup holds.</p>
        </div>
      </footer>
    </div>
  );
}
