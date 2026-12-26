import { ShieldCheck } from "lucide-react";

export function VerifiedBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-semibold text-primary ${className}`}
    >
      <ShieldCheck className="h-3.5 w-3.5" />
      Verified
    </span>
  );
}

export function LivePulseBadge({
  text,
  tone = "mint",
  className = "",
}: {
  text: string;
  tone?: "mint" | "terracotta" | "neutral";
  className?: string;
}) {
  const styles = {
    mint: "bg-mint-soft text-primary",
    terracotta: "bg-tertiary-soft text-tertiary",
    neutral: "bg-[#EDF2F0] text-muted",
  }[tone];

  const dot = {
    mint: "bg-primary",
    terracotta: "bg-tertiary",
    neutral: "bg-muted",
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${styles} ${className}`}
    >
      <span className={`h-2 w-2 rounded-full ${dot} animate-pharmping-dot`} />
      {text}
    </span>
  );
}

export function StatusPill({
  status,
  className = "",
}: {
  status: string;
  className?: string;
}) {
  const map: Record<string, { bg: string; label: string }> = {
    OPEN: { bg: "bg-mint-soft text-primary", label: "SEARCHING" },
    RESERVED: { bg: "bg-secondary-container text-primary", label: "RESERVED" },
    EXPIRED: { bg: "bg-tertiary-soft text-tertiary", label: "EXPIRED" },
    CANCELLED: { bg: "bg-[#EDF2F0] text-muted", label: "CANCELLED" },
    ACTIVE: { bg: "bg-mint-soft text-primary", label: "HOLD LOCKED" },
    COMPLETED: { bg: "bg-secondary-container text-primary", label: "COMPLETED" },
    AVAILABLE: { bg: "bg-mint-soft text-primary", label: "IN STOCK" },
    OUT_OF_STOCK: { bg: "bg-[#EDF2F0] text-muted", label: "OUT OF STOCK" },
    LOCKED: { bg: "bg-secondary-container text-primary", label: "LOCKED" },
  };
  const cfg = map[status] ?? { bg: "bg-[#EDF2F0] text-muted", label: status };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide ${cfg.bg} ${className}`}
    >
      {cfg.label}
    </span>
  );
}
