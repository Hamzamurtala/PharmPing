"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  MonitorSmartphone,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "pharmping_pwa_modal_dismissed_v1";

export function openPwaInstallModal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("pharmping-open-install"));
  }
}

export function PwaInstallButton({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={openPwaInstallModal}
      className={className}
    >
      {children ?? (
        <>
          <Download className="h-4 w-4" />
          Install App
        </>
      )}
    </button>
  );
}

export function PwaInstallModal() {
  const [open, setOpen] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<"standard" | "ios">(() => {
    if (typeof window === "undefined") return "standard";
    const ua = window.navigator.userAgent;
    const iosDetected =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    return iosDetected ? "ios" : "standard";
  });
  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean(
        (window.navigator as Navigator & { standalone?: boolean }).standalone
      )
    );
  });
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean(
        (window.navigator as Navigator & { standalone?: boolean }).standalone
      );

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    const onOpenRequest = () => {
      setOpen(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("pharmping-open-install", onOpenRequest);

    // Auto-prompt once for first-time landing page visitors (unless already installed or dismissed)
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!standalone) {
      let dismissed = false;
      try {
        dismissed = window.localStorage.getItem(DISMISS_KEY) === "1";
      } catch {
        dismissed = false;
      }
      if (!dismissed) {
        timer = setTimeout(() => {
          setOpen(true);
        }, 1600);
      }
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("pharmping-open-install", onOpenRequest);
      if (timer) clearTimeout(timer);
    };
  }, []);

  function handleDismiss() {
    setOpen(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  }

  async function handleNativeInstall() {
    if (!installPrompt) {
      toast.info(
        "Use your browser address bar or menu to choose 'Install PharmPing'."
      );
      return;
    }
    setInstalling(true);
    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === "accepted") {
        toast.success("PharmPing installed to your home screen!");
        setInstallPrompt(null);
        setIsStandalone(true);
        handleDismiss();
      }
    } finally {
      setInstalling(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Install PharmPing App"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
        {/* Top Clinical Teal Banner */}
        <div className="relative overflow-hidden bg-primary px-6 py-5 text-white">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 text-white/10"
            viewBox="0 0 160 160"
            fill="none"
          >
            <circle cx="80" cy="80" r="30" stroke="currentColor" strokeWidth="2" />
            <circle cx="80" cy="80" r="55" stroke="currentColor" strokeWidth="2" />
            <circle cx="80" cy="80" r="78" stroke="currentColor" strokeWidth="2" />
          </svg>

          <button
            type="button"
            onClick={handleDismiss}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 cursor-pointer"
            aria-label="Close install prompt"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative z-10 flex items-center gap-3.5 pr-8">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-sm">
              <Image
                src="/images/medping-icon.png"
                alt="PharmPing"
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#C2EBE2]">
                Progressive Web App
              </span>
              <h2 className="mt-1 font-display text-lg font-bold leading-tight">
                Install PharmPing on Your Device
              </h2>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {isStandalone ? (
            <div className="rounded-2xl bg-mint-soft/70 p-4 text-center">
              <CheckCircle2 className="mx-auto h-7 w-7 text-primary" />
              <p className="mt-2 font-display text-sm font-bold text-ink">
                PharmPing is already installed!
              </p>
              <p className="mt-1 text-xs text-muted">
                You are currently running the installed app experience.
              </p>
            </div>
          ) : (
            <>
              <p className="text-xs leading-relaxed text-muted sm:text-sm">
                Get one-tap home screen access, faster quote broadcasts, and
                instant push alerts when nearby pharmacies confirm stock.
              </p>

              {/* Platform Switcher */}
              <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-surface p-1 border border-border">
                <button
                  type="button"
                  onClick={() => setPlatform("standard")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer ${
                    platform === "standard"
                      ? "bg-card text-primary shadow-2xs"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <MonitorSmartphone className="h-3.5 w-3.5" />
                  Android / Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPlatform("ios")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer ${
                    platform === "ios"
                      ? "bg-card text-primary shadow-2xs"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  iPhone (Safari)
                </button>
              </div>

              {platform === "standard" ? (
                <div className="mt-4 space-y-3">
                  {installPrompt ? (
                    <button
                      type="button"
                      disabled={installing}
                      onClick={handleNativeInstall}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      {installing ? "Opening Installer..." : "Install PharmPing Now"}
                    </button>
                  ) : (
                    <div className="rounded-2xl border border-border bg-surface p-4 space-y-2">
                      <p className="text-xs font-bold text-ink">
                        How to install in Chrome or Edge:
                      </p>
                      <ol className="space-y-1.5 text-xs text-muted">
                        <li>
                          <strong className="text-primary">1.</strong> Tap the
                          browser menu (<strong>⋮</strong>) or look for the{" "}
                          <strong>Install</strong> icon in your address bar.
                        </li>
                        <li>
                          <strong className="text-primary">2.</strong> Select{" "}
                          <strong>Install PharmPing</strong> or{" "}
                          <strong>Add to Home screen</strong>.
                        </li>
                      </ol>
                    </div>
                  )}
                </div>
              ) : (
                /* Dedicated iPhone / iPad Safari Flow */
                <div className="mt-4 rounded-2xl border border-[#B4E3D8] bg-mint-soft/40 p-4 space-y-3">
                  <p className="text-xs font-bold text-ink">
                    Install PharmPing on iPhone or iPad (Safari):
                  </p>
                  <ol className="space-y-2.5 text-xs text-ink">
                    <li className="flex items-start gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                        1
                      </span>
                      <span className="pt-0.5 leading-relaxed">
                        Open this page in <strong>Safari</strong> and tap the{" "}
                        <span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-1.5 py-0.5 font-semibold text-primary">
                          <Share className="h-3 w-3" /> Share
                        </span>{" "}
                        icon at the bottom toolbar.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                        2
                      </span>
                      <span className="pt-0.5 leading-relaxed">
                        Scroll down the share sheet and tap{" "}
                        <span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-1.5 py-0.5 font-semibold text-ink">
                          <PlusSquare className="h-3 w-3 text-primary" /> Add to
                          Home Screen
                        </span>
                        .
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                        3
                      </span>
                      <span className="pt-0.5 leading-relaxed">
                        Tap <strong>Add</strong> in the top-right corner — the
                        PharmPing icon will appear on your iPhone home screen.
                      </span>
                    </li>
                  </ol>
                </div>
              )}

              <button
                type="button"
                onClick={handleDismiss}
                className="mt-4 w-full rounded-xl py-2.5 text-xs font-semibold text-muted transition-colors hover:bg-surface hover:text-ink cursor-pointer"
              >
                Maybe Later
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
