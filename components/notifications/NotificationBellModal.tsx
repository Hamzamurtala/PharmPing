"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import useSWR from "swr";
import {
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  QrCode,
  Radio,
  Sparkles,
  X,
} from "lucide-react";
import type { NotificationItem } from "@/app/api/notifications/route";

interface NotificationsResponse {
  notifications: NotificationItem[];
}

const READ_STORAGE_KEY = "pharmping_read_notifications_v1";

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error("Failed to load notifications");
    return r.json();
  });

export function getReadNotificationIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

export function saveReadNotificationIds(ids: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      READ_STORAGE_KEY,
      JSON.stringify(Array.from(ids).slice(-200))
    );
    window.dispatchEvent(new Event("pharmping-notifications-read"));
  } catch {
    // ignore storage quota errors
  }
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function categoryIcon(category: NotificationItem["category"]) {
  switch (category) {
    case "quote":
      return {
        Icon: Sparkles,
        bg: "bg-mint-soft text-primary",
      };
    case "reservation":
      return {
        Icon: QrCode,
        bg: "bg-secondary-container text-primary",
      };
    case "handover":
      return {
        Icon: CheckCircle2,
        bg: "bg-mint-soft text-primary",
      };
    case "ping":
    default:
      return {
        Icon: Radio,
        bg: "bg-tertiary-soft text-tertiary",
      };
  }
}

interface NotificationBellModalProps {
  align?: "right" | "sidebar";
}

export function NotificationBellModal({
  align = "right",
}: NotificationBellModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(() =>
    getReadNotificationIds()
  );
  const panelRef = useRef<HTMLDivElement | null>(null);

  const { data } = useSWR<NotificationsResponse>(
    "/api/notifications",
    fetcher,
    {
      refreshInterval: 6000,
      revalidateOnFocus: true,
    }
  );

  const notifications = data?.notifications ?? [];

  const syncRead = useCallback(() => {
    setReadIds(getReadNotificationIds());
  }, []);

  useEffect(() => {
    window.addEventListener("pharmping-notifications-read", syncRead);
    return () =>
      window.removeEventListener("pharmping-notifications-read", syncRead);
  }, [syncRead]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;
  const previews = notifications.slice(0, 5);

  function handleMarkAllRead() {
    const next = new Set(readIds);
    for (const n of notifications) next.add(n.id);
    setReadIds(next);
    saveReadNotificationIds(next);
  }

  function handlePreviewClick(item: NotificationItem) {
    const next = new Set(readIds);
    next.add(item.id);
    setReadIds(next);
    saveReadNotificationIds(next);
    setOpen(false);
    router.push(`/notifications?selected=${encodeURIComponent(item.id)}`);
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`relative inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
          align === "sidebar"
            ? "h-10 w-10 border-border bg-surface text-ink hover:border-primary/40 hover:text-primary"
            : "h-10 w-10 border-border bg-card text-muted hover:border-primary/40 hover:text-primary"
        }`}
        aria-label="Open notifications preview"
        aria-expanded={open}
      >
        <Bell className="h-4.5 w-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-mono-tabular text-[11px] font-bold text-white shadow-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-[1px]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          {/* Notification Preview Modal */}
          <div
            role="dialog"
            aria-label="Notifications preview"
            className="fixed inset-x-3 top-16 z-50 mx-auto max-w-md overflow-hidden rounded-3xl border border-border bg-card shadow-xl sm:inset-x-auto sm:right-6 sm:top-16 sm:w-[400px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-surface/80 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" />
                <h2 className="font-display text-sm font-bold text-ink">
                  Notifications
                </h2>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-mint-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                    {unreadCount} new
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-mint-soft cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink cursor-pointer"
                  aria-label="Close notifications"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Preview List */}
            <div className="max-h-[65vh] divide-y divide-border overflow-y-auto">
              {previews.length === 0 ? (
                <div className="px-6 py-10 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-mint-soft text-primary">
                    <Bell className="h-5 w-5" />
                  </div>
                  <p className="mt-3 font-display text-sm font-bold text-ink">
                    You&apos;re all caught up
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    New pharmacy quotes, live pings, and pickup updates will
                    appear here.
                  </p>
                </div>
              ) : (
                previews.map((item) => {
                  const isUnread = !readIds.has(item.id);
                  const { Icon, bg } = categoryIcon(item.category);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handlePreviewClick(item)}
                      className={`flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-surface cursor-pointer ${
                        isUnread ? "bg-mint-soft/25" : "bg-card"
                      }`}
                    >
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${bg}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-xs font-bold text-ink">
                            {item.title}
                          </p>
                          <span className="shrink-0 text-[11px] font-medium text-muted">
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">
                          {item.preview}
                        </p>
                        <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                          Tap to view details
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                      {isUnread && (
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-border bg-surface/80 px-5 py-3">
              <Link
                href="/notifications"
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Open Notifications Center
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
