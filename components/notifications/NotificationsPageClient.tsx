"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import {
  ArrowRight,
  Bell,
  CheckCheck,
  Clock,
  ExternalLink,
  Inbox,
  Settings,
} from "lucide-react";
import type { NotificationItem } from "@/app/api/notifications/route";
import {
  categoryIcon,
  formatRelativeTime,
  getReadNotificationIds,
  saveReadNotificationIds,
} from "./NotificationBellModal";

interface NotificationsResponse {
  notifications: NotificationItem[];
}

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error("Failed to load notifications");
    return r.json();
  });

type FilterTab = "all" | "unread" | "activity" | "pickups";

export function NotificationsPageClient({
  role,
}: {
  role: "PATIENT" | "PHARMACIST";
}) {
  const searchParams = useSearchParams();
  const initialSelected = searchParams.get("selected");

  const { data, isLoading } = useSWR<NotificationsResponse>(
    "/api/notifications",
    fetcher,
    {
      refreshInterval: 6000,
      revalidateOnFocus: true,
    }
  );

  const [filter, setFilter] = useState<FilterTab>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    const stored = getReadNotificationIds();
    if (initialSelected) stored.add(initialSelected);
    return stored;
  });

  const notifications = useMemo(
    () => data?.notifications ?? [],
    [data?.notifications]
  );

  useEffect(() => {
    if (!initialSelected) return;
    const stored = getReadNotificationIds();
    if (!stored.has(initialSelected)) {
      stored.add(initialSelected);
      saveReadNotificationIds(stored);
    }
  }, [initialSelected]);

  const effectiveSelectedId = selectedId ?? initialSelected;

  const filtered = useMemo(() => {
    return notifications.filter((item) => {
      if (filter === "unread") return !readIds.has(item.id);
      if (filter === "activity")
        return item.category === "quote" || item.category === "ping";
      if (filter === "pickups")
        return item.category === "reservation" || item.category === "handover";
      return true;
    });
  }, [notifications, filter, readIds]);

  const activeItem =
    notifications.find((n) => n.id === effectiveSelectedId) ??
    filtered[0] ??
    null;

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  function selectNotification(item: NotificationItem) {
    setSelectedId(item.id);
    if (!readIds.has(item.id)) {
      const next = new Set(readIds);
      next.add(item.id);
      setReadIds(next);
      saveReadNotificationIds(next);
    }
  }

  function handleMarkAllRead() {
    const next = new Set(readIds);
    for (const n of notifications) next.add(n.id);
    setReadIds(next);
    saveReadNotificationIds(next);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Notifications Center
          </h1>
          <p className="mt-1 text-sm text-muted">
            {role === "PHARMACIST"
              ? "Review incoming medication pings, locked stock holds, and counter handovers."
              : "Track confirmed pharmacy quotes, pickup pass codes, and order completions."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:text-primary cursor-pointer"
            >
              <CheckCheck className="h-4 w-4 text-primary" />
              Mark all read ({unreadCount})
            </button>
          )}
          <Link
            href="/settings#notifications"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-muted transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Settings className="h-3.5 w-3.5" />
            Alert Preferences
          </Link>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: `All (${notifications.length})` },
            { key: "unread", label: `Unread (${unreadCount})` },
            {
              key: "activity",
              label: role === "PHARMACIST" ? "Incoming Pings" : "Quotes & Pings",
            },
            { key: "pickups", label: "Pickups & Handovers" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filter === tab.key
                ? "bg-primary text-white shadow-xs"
                : "border border-border bg-card text-muted hover:border-primary/40 hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
            <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
          </div>
          <div className="h-72 animate-pulse rounded-3xl border border-border bg-card lg:col-span-7" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-primary">
            <Inbox className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-ink">
            No notifications in this view
          </h2>
          <p className="mt-1 text-sm text-muted">
            {filter === "unread"
              ? "You have read all your notifications."
              : "Live activity will show up here automatically as requests and holds update."}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Notification List */}
          <div className="space-y-2.5 lg:col-span-5">
            {filtered.map((item) => {
              const isSelected = activeItem?.id === item.id;
              const isUnread = !readIds.has(item.id);
              const { Icon, bg } = categoryIcon(item.category);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectNotification(item)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-primary bg-mint-soft/35 shadow-xs"
                      : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${bg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-bold text-ink">
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[11px] font-medium text-muted">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {item.preview}
                    </p>
                  </div>
                  {isUnread && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Detailed View */}
          <div className="lg:col-span-7">
            {activeItem ? (
              <div className="sticky top-20 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
                {(() => {
                  const { Icon, bg } = categoryIcon(activeItem.category);
                  return (
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-5">
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${bg}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted border border-border">
                            {activeItem.category}
                          </span>
                          <h2 className="mt-1.5 font-display text-xl font-bold text-ink">
                            {activeItem.title}
                          </h2>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(activeItem.createdAt).toLocaleString()}
                      </span>
                    </div>
                  );
                })()}

                <p className="mt-5 text-sm leading-relaxed text-ink">
                  {activeItem.detail}
                </p>

                {/* Metadata Grid */}
                <div className="mt-5 grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2">
                  {activeItem.meta.medication && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Medication
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-ink">
                        {activeItem.meta.medication}
                      </p>
                    </div>
                  )}
                  {activeItem.meta.price && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Quoted / Hold Total
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-bold text-primary">
                        {activeItem.meta.price}
                      </p>
                    </div>
                  )}
                  {activeItem.meta.pharmacyName && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Pharmacy
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {activeItem.meta.pharmacyName}
                      </p>
                    </div>
                  )}
                  {activeItem.meta.patientName && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Patient
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {activeItem.meta.patientName}
                      </p>
                    </div>
                  )}
                  {activeItem.meta.pickupCode && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Pickup Code
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-bold tracking-wider text-primary">
                        {activeItem.meta.pickupCode.slice(0, 3)}{" "}
                        {activeItem.meta.pickupCode.slice(3)}
                      </p>
                    </div>
                  )}
                  {activeItem.meta.status && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Status
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {activeItem.meta.status}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={activeItem.href}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
                  >
                    {activeItem.actionLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={
                      role === "PHARMACIST"
                        ? "/pharmacy/dashboard"
                        : "/dashboard"
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-primary"
                  >
                    Back to Dashboard
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-3xl border border-border bg-card p-6 text-center">
                <div>
                  <Bell className="mx-auto h-7 w-7 text-muted" />
                  <p className="mt-2 text-sm font-semibold text-ink">
                    Select a notification to inspect full details
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
