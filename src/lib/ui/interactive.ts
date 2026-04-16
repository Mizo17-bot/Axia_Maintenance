/**
 * Classes d’interaction cohérentes (hover, active, focus) pour tout le projet.
 */

export function cn(...parts: Array<string | undefined | null | false>): string {
  return parts.filter(Boolean).join(" ");
}

const t = "transition-all duration-200 ease-out";

export const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--axia-primary)]";

/** Liens du header dashboard */
export const navLink = cn(
  "rounded-lg px-2.5 py-2 text-sm font-medium text-[var(--axia-muted)]",
  t,
  "hover:bg-teal-500/10 hover:text-[var(--axia-primary)] active:scale-[0.97]",
  focusRing,
  "dark:hover:bg-teal-400/10"
);

/** Logo cliquable (utilise `group` pour animer l’icône enfant) */
export const brandLink = cn(
  "group shrink-0 rounded-xl p-1",
  t,
  "hover:scale-105 active:scale-95",
  focusRing
);

/** Bouton principal (rempli) */
export const btnPrimary = cn(
  "rounded-xl bg-[var(--axia-primary)] text-sm font-semibold text-white shadow-md shadow-teal-900/10",
  t,
  "hover:bg-[var(--axia-primary-hover)] hover:shadow-lg active:scale-[0.97]",
  "disabled:pointer-events-none disabled:opacity-60",
  focusRing
);

/** Bouton secondaire / contour */
export const btnOutline = cn(
  "rounded-lg border border-[var(--axia-border)] bg-[var(--axia-card)] text-sm font-semibold text-[var(--axia-ink)] shadow-sm",
  t,
  "hover:border-[var(--axia-primary)] hover:bg-[var(--axia-primary)] hover:text-white hover:shadow-md active:scale-[0.96]",
  "disabled:opacity-50",
  focusRing
);

/** Lien texte (sous-ligné au survol) */
export const linkText = cn(
  "rounded-md px-1 py-0.5 text-sm font-medium text-[var(--axia-primary)]",
  t,
  "hover:bg-teal-500/10 hover:underline active:scale-[0.98]",
  focusRing,
  "dark:hover:bg-teal-400/10"
);

/** Lien / bouton danger */
export const linkDanger = cn(
  "rounded-md px-2 py-1 text-sm font-medium text-red-600",
  t,
  "hover:bg-red-50 hover:underline active:scale-[0.98] disabled:opacity-50",
  focusRing,
  "dark:text-red-400 dark:hover:bg-red-950/40"
);

/** Champs formulaire */
export const inputField = cn(
  "w-full rounded-lg border border-[var(--axia-border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--axia-ink)]",
  t,
  "outline-none hover:border-teal-300/60 focus:border-[var(--axia-primary)] focus:ring-2 focus:ring-[var(--axia-primary)]/30",
  "dark:hover:border-teal-600/40"
);

/** Petites cartes informatives (accueil) */
export const cardInfo = cn(
  "flex flex-col items-center gap-3 rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] px-4 py-5 shadow-sm",
  t,
  "hover:-translate-y-1 hover:border-[var(--axia-primary)]/60 hover:shadow-md active:scale-[0.99]"
);

/** Carte cliquable tableau de bord */
export const cardInteractive = cn(
  "group relative block overflow-hidden rounded-xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-5 text-[var(--axia-ink)] shadow-sm",
  "transition-all duration-300 ease-out",
  "hover:-translate-y-1 hover:border-[var(--axia-primary)] hover:shadow-lg hover:shadow-teal-900/10 active:translate-y-0 active:scale-[0.99]",
  focusRing,
  "dark:hover:shadow-teal-950/30"
);

/** Boutons pilule (admin — accès rapide groupes) */
export const btnPill = cn(
  "rounded-lg border border-[var(--axia-border)] bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--axia-ink)]",
  t,
  "hover:border-[var(--axia-primary)] hover:bg-teal-500/10 hover:text-[var(--axia-primary)] active:scale-[0.97]",
  focusRing
);

/** Case à cocher */
export const checkbox = cn(
  "size-4 rounded border-[var(--axia-border)] text-[var(--axia-primary)]",
  t,
  "hover:border-[var(--axia-primary)]"
);

/** Ligne de tableau (survol) */
export const tableRow = cn(
  "transition-colors duration-200 ease-out",
  "hover:bg-teal-500/[0.06] dark:hover:bg-teal-400/[0.08]"
);

/** Barre d’application / header */
export const appHeader = cn("transition-shadow duration-300 ease-out", "hover:shadow-sm");
