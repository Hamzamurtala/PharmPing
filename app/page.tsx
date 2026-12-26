import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  MapPin,
  QrCode,
  Radio,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import {
  PwaInstallButton,
  PwaInstallModal,
} from "@/components/landing/PwaInstallModal";
import { FaqAccordion } from "@/components/landing/FaqAccordion";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-surface text-ink">
      <LandingNavbar />
      <PwaInstallModal />

      {/* HERO SECTION WITH SUBTLE SVG CLINICAL RADAR & DOT GRID BACKDROP */}
      <section className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-16 lg:pt-20">
        {/* Decorative SVG Background */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full text-primary/[0.06]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="clinical-dots"
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.4" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#clinical-dots)" />
        </svg>

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-24 h-[520px] w-[520px] text-primary/[0.08]"
          viewBox="0 0 500 500"
          fill="none"
        >
          <circle cx="250" cy="250" r="80" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="250" cy="250" r="145" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="250" cy="250" r="210" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#B4E3D8] bg-mint-soft px-3.5 py-1.5 text-xs font-semibold text-primary">
                <span className="h-2 w-2 rounded-full bg-primary animate-pharmping-dot" />
                Live Pharmacy Stock Verification · Nigeria (₦)
              </div>

              <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl">
                Find Hard-to-Get Meds Near You{" "}
                <span className="text-primary">Without the Runaround</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-lg">
                Stop driving or calling from chemist to chemist. Broadcast your
                prescription request once and let verified local pharmacies ping
                you back with live shelf stock, transparent Naira pricing, and a
                guaranteed pickup hold.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
                <PwaInstallButton className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#B4E3D8] bg-mint-soft/70 px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-mint-soft cursor-pointer">
                  <Download className="h-4 w-4" />
                  Install Mobile App
                </PwaInstallButton>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Licensed Chemists Only
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-primary" />
                  Avg. Response: Under 4 mins
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-primary" />
                  iPhone &amp; Android PWA
                </span>
              </div>
            </div>

            {/* Right Live Broadcast Preview Card */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-border bg-card p-5 shadow-md sm:p-6">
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
                        Within 5 km · Verified Chemists Online
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-primary">
                    <span className="h-2 w-2 rounded-full bg-primary animate-pharmping-dot" />
                    2 Pings Back
                  </span>
                </div>

                {/* Active Broadcast Summary */}
                <div className="mt-4 flex items-center justify-between rounded-2xl border border-border/70 bg-surface px-4 py-3.5">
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
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#B4E3D8] bg-mint-soft/25 px-4 py-3.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-ink">
                          Harborview Chemist
                        </p>
                        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                      </div>
                      <p className="text-xs text-muted">
                        1.2 km away · 2h hold available
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono-tabular text-base font-bold text-primary">
                        ₦145,000.00
                      </p>
                      <p className="text-xs font-semibold text-primary">
                        In Stock
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 transition-colors hover:border-primary/40">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-ink">
                          Pine Street Apothecary
                        </p>
                        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                      </div>
                      <p className="text-xs text-muted">
                        2.0 km away · 4h hold available
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono-tabular text-base font-bold text-primary">
                        ₦152,500.00
                      </p>
                      <p className="text-xs font-semibold text-primary">
                        In Stock
                      </p>
                    </div>
                  </div>
                </div>

                {/* Pickup Pass Mini Strip */}
                <div className="mt-4 flex items-center justify-between rounded-2xl bg-primary px-4 py-3 text-white">
                  <div className="flex items-center gap-2.5">
                    <QrCode className="h-5 w-5 text-[#7BF1D4]" />
                    <div>
                      <p className="text-xs font-bold">
                        One-Tap Atomic Stock Hold
                      </p>
                      <p className="text-[11px] text-[#C2EBE2]">
                        Instant 6-digit pickup code &amp; QR pass
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-white/15 px-2.5 py-1 font-mono-tabular text-xs font-bold">
                    482 910
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLINICAL METRICS & IMPACT STRIP */}
      <section className="border-y border-border bg-card py-10">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4">
          <div className="space-y-1">
            <p className="font-mono-tabular text-2xl font-bold text-primary sm:text-3xl">
              &lt; 4 min
            </p>
            <p className="text-xs font-semibold text-ink sm:text-sm">
              Average Shelf Verification
            </p>
            <p className="text-xs text-muted">
              Real pharmacists confirm stock directly from their counter.
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-mono-tabular text-2xl font-bold text-primary sm:text-3xl">
              100%
            </p>
            <p className="text-xs font-semibold text-ink sm:text-sm">
              Licensed Dispensaries
            </p>
            <p className="text-xs text-muted">
              Every responding pharmacy displays a verified license badge.
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-mono-tabular text-2xl font-bold text-primary sm:text-3xl">
              ₦0
            </p>
            <p className="text-xs font-semibold text-ink sm:text-sm">
              Upfront Reservation Fee
            </p>
            <p className="text-xs text-muted">
              Compare prices freely and pay directly at pickup counter.
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-mono-tabular text-2xl font-bold text-primary sm:text-3xl">
              2h–4h
            </p>
            <p className="text-xs font-semibold text-ink sm:text-sm">
              Guaranteed Counter Hold
            </p>
            <p className="text-xs text-muted">
              Your medication stays locked behind the counter until arrival.
            </p>
          </div>
        </div>
      </section>

      {/* HOW PHARMPING WORKS WITH CUSTOM SVG MINI-ILLUSTRATIONS */}
      <section id="how-it-works" className="py-16 sm:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Simple 3-Step Workflow
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">
              How PharmPing Works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              Three direct steps from prescription uncertainty to a confirmed,
              stress-free counter pickup.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {/* Step 1 */}
            <div className="group rounded-3xl border border-border bg-card p-6 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm">
              <div className="mb-5 flex h-32 items-center justify-center rounded-2xl bg-surface p-4">
                <svg viewBox="0 0 180 100" className="h-full w-full" fill="none">
                  <rect x="20" y="14" width="140" height="72" rx="14" fill="#FFFFFF" stroke="#DCE7E4" strokeWidth="2" />
                  <rect x="34" y="28" width="68" height="10" rx="5" fill="#00685D" opacity="0.2" />
                  <rect x="34" y="46" width="112" height="8" rx="4" fill="#E6F6F2" />
                  <rect x="34" y="60" width="76" height="14" rx="7" fill="#00685D" />
                  <circle cx="138" cy="34" r="10" fill="#C2EBE2" />
                  <circle cx="138" cy="34" r="4.5" fill="#00685D" />
                </svg>
              </div>
              <span className="font-mono-tabular text-xs font-bold text-primary">
                STEP 01
              </span>
              <h3 className="mt-1.5 font-display text-lg font-bold text-ink">
                Broadcast Your Request
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Enter your medication name, dosage strength, quantity, and
                preferred distance radius. Attach an optional prescription photo
                for faster pharmacist verification.
              </p>
            </div>

            {/* Step 2 */}
            <div className="group rounded-3xl border border-border bg-card p-6 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm">
              <div className="mb-5 flex h-32 items-center justify-center rounded-2xl bg-surface p-4">
                <svg viewBox="0 0 180 100" className="h-full w-full" fill="none">
                  <circle cx="90" cy="50" r="38" stroke="#C2EBE2" strokeWidth="2" strokeDasharray="4 4" />
                  <circle cx="90" cy="50" r="22" stroke="#00685D" strokeWidth="1.5" opacity="0.35" />
                  <circle cx="90" cy="50" r="9" fill="#00685D" />
                  <rect x="18" y="16" width="52" height="22" rx="8" fill="#FFFFFF" stroke="#B4E3D8" strokeWidth="1.5" />
                  <circle cx="29" cy="27" r="4" fill="#00685D" />
                  <rect x="38" y="24" width="24" height="6" rx="3" fill="#41655F" opacity="0.4" />
                  <rect x="112" y="62" width="54" height="22" rx="8" fill="#FFFFFF" stroke="#B4E3D8" strokeWidth="1.5" />
                  <circle cx="123" cy="73" r="4" fill="#00685D" />
                  <rect x="132" y="70" width="26" height="6" rx="3" fill="#00685D" opacity="0.5" />
                </svg>
              </div>
              <span className="font-mono-tabular text-xs font-bold text-primary">
                STEP 02
              </span>
              <h3 className="mt-1.5 font-display text-lg font-bold text-ink">
                Chemists Ping Back Live
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Online pharmacies within your radius check their physical
                shelves and send back instant quotes with exact Naira pricing,
                distance, and hold duration.
              </p>
            </div>

            {/* Step 3 */}
            <div className="group rounded-3xl border border-border bg-card p-6 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm">
              <div className="mb-5 flex h-32 items-center justify-center rounded-2xl bg-surface p-4">
                <svg viewBox="0 0 180 100" className="h-full w-full" fill="none">
                  <rect x="44" y="10" width="92" height="80" rx="14" fill="#00685D" />
                  <rect x="56" y="20" width="68" height="40" rx="8" fill="#FFFFFF" />
                  <rect x="66" y="28" width="12" height="12" rx="2" fill="#00685D" />
                  <rect x="84" y="28" width="12" height="12" rx="2" fill="#00685D" opacity="0.3" />
                  <rect x="102" y="28" width="12" height="12" rx="2" fill="#00685D" />
                  <rect x="66" y="44" width="12" height="10" rx="2" fill="#00685D" opacity="0.5" />
                  <rect x="84" y="44" width="30" height="10" rx="2" fill="#00685D" />
                  <rect x="62" y="69" width="56" height="10" rx="5" fill="#7BF1D4" />
                </svg>
              </div>
              <span className="font-mono-tabular text-xs font-bold text-primary">
                STEP 03
              </span>
              <h3 className="mt-1.5 font-display text-lg font-bold text-ink">
                Lock Stock &amp; Pick Up
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Reserve your preferred quote in one tap to generate a secure
                6-digit pickup code and QR pass, locking your medication behind
                the counter until you arrive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE PHARMACY RADAR SHOWCASE SECTION WITH RICH SVG ILLUSTRATION */}
      <section
        id="live-radar"
        className="border-y border-border bg-card py-16 sm:py-22"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          {/* Custom SVG Pharmacy Radar Visual */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-5 sm:p-6">
              <svg
                viewBox="0 0 460 320"
                className="h-auto w-full"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="PharmPing live pharmacy radar map illustration"
              >
                {/* Soft grid roads */}
                <rect width="460" height="320" rx="20" fill="#F2F8F6" />
                <path d="M0 90 H460 M0 175 H460 M0 250 H460" stroke="#DCE9E5" strokeWidth="2" />
                <path d="M95 0 V320 M210 0 V320 M340 0 V320" stroke="#DCE9E5" strokeWidth="2" />
                <path d="M40 30 L420 290" stroke="#D1E4DF" strokeWidth="4" strokeLinecap="round" />

                {/* Concentric Radar Signal Rings */}
                <circle cx="230" cy="160" r="128" fill="#00685D" fillOpacity="0.04" stroke="#00685D" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="6 6" />
                <circle cx="230" cy="160" r="84" fill="#00685D" fillOpacity="0.07" stroke="#00685D" strokeOpacity="0.28" strokeWidth="1.5" />
                <circle cx="230" cy="160" r="42" fill="#00685D" fillOpacity="0.12" stroke="#00685D" strokeOpacity="0.4" strokeWidth="1.5" />

                {/* Center Patient Pin */}
                <circle cx="230" cy="160" r="14" fill="#00685D" />
                <circle cx="230" cy="160" r="6" fill="#FFFFFF" />

                {/* Pharmacy Pin 1 (Top Left) */}
                <g>
                  <line x1="230" y1="160" x2="112" y2="86" stroke="#00685D" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 4" />
                  <rect x="28" y="34" width="150" height="54" rx="14" fill="#FFFFFF" stroke="#B4E3D8" strokeWidth="1.5" />
                  <circle cx="48" cy="61" r="10" fill="#E6F6F2" />
                  <path d="M48 56 V66 M43 61 H53" stroke="#00685D" strokeWidth="2.2" strokeLinecap="round" />
                  <text x="66" y="55" fill="#142220" fontSize="11" fontWeight="700">Harborview Chemist</text>
                  <text x="66" y="72" fill="#00685D" fontSize="11" fontWeight="700">₦4,500 · In Stock</text>
                </g>

                {/* Pharmacy Pin 2 (Top Right) */}
                <g>
                  <line x1="230" y1="160" x2="345" y2="96" stroke="#00685D" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 4" />
                  <rect x="278" y="46" width="154" height="54" rx="14" fill="#FFFFFF" stroke="#B4E3D8" strokeWidth="1.5" />
                  <circle cx="298" cy="73" r="10" fill="#E6F6F2" />
                  <path d="M298 68 V78 M293 73 H303" stroke="#00685D" strokeWidth="2.2" strokeLinecap="round" />
                  <text x="316" y="67" fill="#142220" fontSize="11" fontWeight="700">Pine St Apothecary</text>
                  <text x="316" y="84" fill="#00685D" fontSize="11" fontWeight="700">₦3,800 · 4h Hold</text>
                </g>

                {/* Pharmacy Pin 3 (Bottom Right) */}
                <g>
                  <line x1="230" y1="160" x2="320" y2="246" stroke="#00685D" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 4" />
                  <rect x="250" y="232" width="166" height="54" rx="14" fill="#00685D" />
                  <circle cx="272" cy="259" r="10" fill="#FFFFFF" fillOpacity="0.18" />
                  <path d="M272 254 V264 M267 259 H277" stroke="#7BF1D4" strokeWidth="2.2" strokeLinecap="round" />
                  <text x="290" y="253" fill="#FFFFFF" fontSize="11" fontWeight="700">Mercy Care · 24h</text>
                  <text x="290" y="270" fill="#C2EBE2" fontSize="11" fontWeight="600">Locked · Code 482 910</text>
                </g>
              </svg>
            </div>
          </div>

          {/* Right Explanation */}
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-primary">
              <MapPin className="h-3.5 w-3.5" />
              Hyper-Local Radius Matching
            </span>
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink">
              Real-time stock visibility across every participating chemist near
              you.
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              Static online directories go stale in minutes. PharmPing pings
              live pharmacists at the counter so every quote reflects physical
              shelf availability right now—complete with distance, Naira price,
              and hold duration.
            </p>

            <ul className="space-y-3 pt-1">
              {[
                "Filter broadcasts by 3 km, 5 km, 10 km, or 25 km radius",
                "Compare multiple transparent Naira (₦) quotes side-by-side",
                "Automatic expiry timers prevent stale or phantom stock",
                "Instant Web Push & in-app notifications as quotes arrive",
              ].map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2.5 text-sm text-ink"
                >
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-primary" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* BUILT FOR PATIENTS & BUILT FOR PHARMACIES COMPARISON */}
      <section id="for-both" className="py-16 sm:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink">
              Built for Both Sides of the Pharmacy Counter
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              Faster relief for patients searching urgently, and zero phone
              clutter for busy dispensary teams.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {/* Patients Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-primary">
                  <User className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-ink">
                  For Patients &amp; Caregivers
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Save hours of traffic and phone calls when locating essential
                  or scarce prescriptions.
                </p>

                <ul className="mt-6 space-y-3">
                  {[
                    "Broadcast once to all online verified pharmacies nearby",
                    "Attach optional prescription photos for quick verification",
                    "Compare live Naira quotes, notes, and distance cleanly",
                    "Lock stock with a 6-digit QR pickup pass before leaving home",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-ink"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href="/register?role=PATIENT"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover sm:w-auto"
                >
                  Create Patient Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Pharmacies Card */}
            <div
              id="for-pharmacies"
              className="flex flex-col justify-between rounded-3xl bg-primary p-6 text-white shadow-sm sm:p-8"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-[#7BF1D4]">
                  <Building2 className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold">
                  For Licensed Pharmacies
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D8F2EC]">
                  Turn local medication demand into verified walk-in counter
                  pickups with two-button triage.
                </p>

                <ul className="mt-6 space-y-3">
                  {[
                    "Toggle Online or Offline anytime based on counter capacity",
                    "Confirm shelf stock, Naira price, and hold window in 10 seconds",
                    "Instant Web Push pings when nearby patients need your stock",
                    "Verify pickups fast using the patient's 6-digit handover code",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#E6F6F2]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7BF1D4]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/register?role=PHARMACIST"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-primary transition-colors hover:bg-mint-soft sm:w-auto"
                >
                  Join as a Pharmacy
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20 sm:w-auto"
                >
                  Try Demo Accounts
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLINICAL TRUST, PRIVACY & HOLD GUARANTEE */}
      <section
        id="trust"
        className="border-y border-border bg-card py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Clinical Trust &amp; Safety
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">
              Engineered for Reliability When Every Minute Counts
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Verified Licenses",
                desc: "Every dispensary registers with an official pharmacy license ID and verifiable street address.",
              },
              {
                icon: Lock,
                title: "Atomic Hold Lock",
                desc: "Database-transactional reservations ensure a quote can only be locked once—zero double booking.",
              },
              {
                icon: BellRing,
                title: "Instant Push Alerts",
                desc: "Real-time notifications keep patients and pharmacists synced the second stock is confirmed.",
              },
              {
                icon: Smartphone,
                title: "Installable PWA",
                desc: "Works smoothly on Android, iPhone Safari, and desktop browsers with offline shell caching.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-3xl border border-border bg-surface/70 p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-ink">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              Everything you need to know about stock holds, pricing, and
              installing PharmPing.
            </p>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* FINAL CONVERSION & PWA BANNER WITH SVG WAVE DECORATION */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 text-white shadow-md sm:px-10 sm:py-12">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-12 h-72 w-72 text-white/10"
            viewBox="0 0 260 260"
            fill="none"
          >
            <circle cx="130" cy="130" r="45" stroke="currentColor" strokeWidth="2" />
            <circle cx="130" cy="130" r="85" stroke="currentColor" strokeWidth="2" />
            <circle cx="130" cy="130" r="125" stroke="currentColor" strokeWidth="2" />
          </svg>

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl space-y-2.5">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Ready to skip the pharmacy runaround?
              </h2>
              <p className="text-sm leading-relaxed text-[#D8F2EC] sm:text-base">
                Start your first live medication broadcast in seconds or install
                PharmPing on your phone for instant access whenever you need it.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Link
                href="/register"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-primary transition-colors hover:bg-mint-soft"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <PwaInstallButton className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer">
                <Download className="h-4 w-4" />
                Install App (iOS / Android)
              </PwaInstallButton>
            </div>
          </div>
        </div>
      </section>

      {/* MULTI-COLUMN FOOTER */}
      <footer className="mt-auto border-t border-border bg-card py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3 sm:col-span-2 lg:col-span-1">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <Image
                  src="/images/medping-icon.png"
                  alt="PharmPing"
                  width={28}
                  height={28}
                  className="h-7 w-7 object-contain"
                />
                <span className="font-display text-lg font-bold tracking-tight text-ink">
                  Pharm<span className="text-primary">Ping</span>
                </span>
              </Link>
              <p className="text-xs leading-relaxed text-muted">
                Real-time local pharmacy stock verification, transparent Naira
                quoting, and guaranteed counter pickup holds.
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink">
                Platform
              </p>
              <ul className="mt-3 space-y-2 text-xs text-muted">
                <li>
                  <a href="#how-it-works" className="hover:text-primary">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#live-radar" className="hover:text-primary">
                    Live Pharmacy Radar
                  </a>
                </li>
                <li>
                  <a href="#trust" className="hover:text-primary">
                    Trust &amp; Safety
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-primary">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink">
                Get Started
              </p>
              <ul className="mt-3 space-y-2 text-xs text-muted">
                <li>
                  <Link href="/register?role=PATIENT" className="hover:text-primary">
                    Patient Sign Up
                  </Link>
                </li>
                <li>
                  <Link href="/register?role=PHARMACIST" className="hover:text-primary">
                    Pharmacy Registration
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-primary">
                    Sign In / Demo Accounts
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink">
                Mobile App
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Install PharmPing directly on iPhone (Safari), Android, or
                Desktop for instant notifications.
              </p>
              <PwaInstallButton className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-mint-soft px-3.5 py-2 text-xs font-semibold text-primary hover:bg-secondary-container cursor-pointer">
                <Download className="h-3.5 w-3.5" />
                Install PharmPing PWA
              </PwaInstallButton>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row">
            <p>© 2026 PharmPing · Clinical Medication Locator PWA</p>
            <p>All prices displayed in Nigerian Naira (₦)</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
