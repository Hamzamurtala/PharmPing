"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  expiresAt: string;
  format?: "mm:ss" | "hh:mm:ss";
  variant?: "default" | "pill" | "hero" | "urgency";
  prefix?: string;
  onExpire?: () => void;
  className?: string;
}

function formatRemaining(ms: number, format: "mm:ss" | "hh:mm:ss"): string {
  if (ms <= 0) return format === "hh:mm:ss" ? "00:00:00" : "00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  if (format === "hh:mm:ss" || hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function CountdownTimer({
  expiresAt,
  format = "mm:ss",
  variant = "default",
  prefix,
  onExpire,
  className = "",
}: CountdownTimerProps) {
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, new Date(expiresAt).getTime() - Date.now())
  );

  useEffect(() => {
    const target = new Date(expiresAt).getTime();
    let expiredFired = false;

    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setRemainingMs(diff);
      if (diff === 0 && !expiredFired) {
        expiredFired = true;
        onExpire?.();
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt, onExpire]);

  const isExpired = remainingMs <= 0;
  const isUrgent = remainingMs > 0 && remainingMs <= 10 * 60 * 1000;
  const label = isExpired ? "Expired" : formatRemaining(remainingMs, format);

  if (variant === "hero") {
    return (
      <span
        className={`font-mono-tabular font-semibold tracking-tight ${
          isExpired ? "text-[#FDECE6]" : "text-[#7BF1D4]"
        } ${className}`}
      >
        {prefix ? `${prefix} ` : ""}
        {label}
      </span>
    );
  }

  if (variant === "pill") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium font-mono-tabular ${
          isExpired || isUrgent
            ? "bg-tertiary-soft text-tertiary"
            : "bg-mint-soft text-primary"
        } ${className}`}
      >
        <Clock className="h-3.5 w-3.5 shrink-0" />
        {prefix ? `${prefix} ` : ""}
        {label}
      </span>
    );
  }

  if (variant === "urgency") {
    return (
      <span
        className={`inline-flex items-center gap-1 font-mono-tabular font-medium ${
          isExpired ? "text-muted" : "text-tertiary"
        } ${className}`}
      >
        {prefix ? `${prefix} ` : ""}
        {label}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono-tabular font-semibold ${
        isExpired || isUrgent ? "text-tertiary" : "text-primary"
      } ${className}`}
    >
      {prefix ? `${prefix} ` : ""}
      {label}
    </span>
  );
}
