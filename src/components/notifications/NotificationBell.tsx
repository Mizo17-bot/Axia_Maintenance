"use client";

import { useEffect, useRef, useState } from "react";
import { cn, focusRing } from "@/lib/ui/interactive";
import { useNotificationsContext } from "./notifications-context";

function IconBell({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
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
  );
}

type NotificationBellProps = {
  withLabel?: boolean;
  label?: string;
};

export function NotificationBell({ withLabel = false, label = "Notifications" }: NotificationBellProps = {}) {
  const { items, loading } = useNotificationsContext();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const count = items.length;

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!open) return;
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || btnRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div className={cn("relative", withLabel && "w-full")}>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          withLabel
            ? "relative flex h-10 items-center gap-2 rounded-lg border border-[var(--axia-border)] px-3 text-sm font-medium text-[var(--axia-ink)]"
            : "relative flex size-10 items-center justify-center rounded-lg text-[var(--axia-muted)]",
          "transition-all duration-200 hover:bg-teal-500/10 hover:text-[var(--axia-primary)] active:scale-95",
          open && "bg-teal-500/10 text-[var(--axia-primary)]",
          focusRing
        )}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`Notifications${count > 0 ? `, ${count} message${count > 1 ? "s" : ""}` : ""}`}
      >
        <IconBell className={withLabel ? "size-4" : undefined} />
        {withLabel && <span>{label}</span>}
        {!loading && count > 0 && (
          <span
            className={cn(
              "flex size-4 items-center justify-center rounded-full bg-[var(--axia-accent)] text-[10px] font-bold text-white shadow-sm",
              withLabel ? "absolute -right-1 -top-1" : "absolute right-1 top-1"
            )}
          >
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          className={cn(
            "absolute z-[70] mt-2 rounded-xl border border-[var(--axia-border)] bg-[var(--axia-card)] py-2 shadow-xl shadow-teal-900/10 transition-opacity duration-200 dark:shadow-teal-950/40",
            withLabel
              ? "left-0 right-auto w-[min(18rem,calc(100vw-2rem))] origin-top-left"
              : "right-0 w-[min(100vw-2rem,22rem)] origin-top-right"
          )}
          role="dialog"
          aria-label="Liste des notifications"
        >
          <div className="border-b border-[var(--axia-border)] px-3 pb-2 pt-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--axia-muted)]">
              Notifications
            </p>
          </div>
          <ul className="max-h-72 overflow-y-auto">
            {loading ? (
              <li className="px-3 py-4 text-sm text-[var(--axia-muted)]">Chargement…</li>
            ) : items.length === 0 ? (
              <li className="px-3 py-4 text-sm text-[var(--axia-muted)]">Aucune notification.</li>
            ) : (
              items.map((n) => (
                <li
                  key={n.id}
                  className="border-b border-[var(--axia-border)]/60 px-3 py-3 last:border-0"
                >
                  <p className="text-sm font-semibold text-[var(--axia-ink)]">{n.title}</p>
                  <p className="mt-1 break-words text-xs leading-relaxed text-[var(--axia-muted)]">{n.message}</p>
                  <p className="mt-1.5 text-[10px] text-[var(--axia-muted)]/80">
                    {new Date(n.createdAtUtc).toLocaleString("fr-FR")}
                  </p>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
