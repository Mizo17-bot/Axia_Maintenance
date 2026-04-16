"use client";

import { useNotificationsContext } from "./notifications-context";

export function DashboardNotificationIndicator() {
  const { items, loading } = useNotificationsContext();
  const count = items.length;

  return (
    <span className="relative inline-flex size-8 items-center justify-center rounded-full border border-[var(--axia-border)] bg-[var(--axia-card)] text-[var(--axia-muted)]">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {!loading && count > 0 && (
        <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-[var(--axia-accent)] text-[10px] font-bold text-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </span>
  );
}
