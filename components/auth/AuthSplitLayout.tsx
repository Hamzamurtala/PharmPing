import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";

export function AuthSplitLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-surface lg:grid lg:grid-cols-12">
      {/* Left Clinical Teal Brand Panel — Desktop Only (no split screen on mobile) */}
      <aside className="relative hidden overflow-hidden bg-primary text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-12">
        {/* Subtle concentric radar rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-24 h-[420px] w-[420px] rounded-full border border-white/12"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -right-8 h-[280px] w-[280px] rounded-full border border-white/12"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-8 h-[150px] w-[150px] rounded-full border border-white/15"
        />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1.5 shadow-xs">
              <Image
                src="/images/medping-icon.png"
                alt="PharmPing"
                width={28}
                height={28}
                className="h-full w-full object-contain"
              />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              PharmPing
            </span>
          </Link>
        </div>

        <div className="relative z-10 space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#C2EBE2]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Pharmacy Network
          </span>
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
            Real-time medication stock, verified by local chemists.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[#D8F2EC] sm:text-base">
            Whether you are locating an urgent prescription or confirming shelf
            availability for nearby patients, your PharmPing account keeps every
            hold secure.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 text-xs text-[#C2EBE2]">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            Encrypted prescription uploads &amp; licensed pharmacist verification
          </span>
        </div>
      </aside>

      {/* Right Form Container (Full-width clean auth screen on mobile) */}
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-8 lg:col-span-7 lg:py-10">
        {/* Compact Mobile Brand Header */}
        <div className="mb-6 flex w-full max-w-lg items-center justify-between lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <Image
              src="/images/medping-icon.png"
              alt="PharmPing"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg object-contain"
            />
            <span className="font-display text-lg font-bold tracking-tight text-ink">
              Pharm<span className="text-primary">Ping</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>

        <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
