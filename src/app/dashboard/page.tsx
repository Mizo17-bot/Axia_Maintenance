import Link from "next/link";
import { Roles } from "@/lib/auth/constants";
import { getSession } from "@/lib/auth/session";
import { cardInteractive } from "@/lib/ui/interactive";

export default async function DashboardHomePage() {
  const session = await getSession();
  if (!session) return null;

  const { role } = session;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--axia-ink)]">Tableau de bord</h1>
      <p className="text-[var(--axia-muted)]">
        Bienvenue. Utilisez le menu ou les liens ci-dessous selon votre rôle.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {(role === Roles.Admin || role === Roles.Technicien) && (
          <li>
            <Link href="/dashboard/interventions" className={cardInteractive}>
              <span className="flex items-start justify-between gap-2">
                <span className="font-semibold transition-colors group-hover:text-[var(--axia-primary)]">
                  Interventions
                </span>
                <span
                  aria-hidden
                  className="text-lg text-[var(--axia-muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-[var(--axia-primary)]"
                >
                  →
                </span>
              </span>
              <p className="mt-2 text-sm text-[var(--axia-muted)] transition-colors group-hover:text-[var(--axia-ink)]">
                Vue technicien
              </p>
              <span
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 scale-x-0 bg-[var(--axia-primary)] transition-transform duration-300 group-hover:scale-x-100"
                aria-hidden
              />
            </Link>
          </li>
        )}
        {(role === Roles.Admin || role === Roles.Manager) && (
          <li>
            <Link href="/dashboard/stats" className={cardInteractive}>
              <span className="flex items-start justify-between gap-2">
                <span className="font-semibold transition-colors group-hover:text-[var(--axia-primary)]">
                  Statistiques
                </span>
                <span
                  aria-hidden
                  className="text-lg text-[var(--axia-muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-[var(--axia-primary)]"
                >
                  →
                </span>
              </span>
              <p className="mt-2 text-sm text-[var(--axia-muted)] transition-colors group-hover:text-[var(--axia-ink)]">
                Indicateurs pour manager
              </p>
              <span
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 scale-x-0 bg-[var(--axia-primary)] transition-transform duration-300 group-hover:scale-x-100"
                aria-hidden
              />
            </Link>
          </li>
        )}
        {role === Roles.Admin && (
          <li className="sm:col-span-2">
            <Link href="/dashboard/admin" className={cardInteractive}>
              <span className="flex items-start justify-between gap-2">
                <span className="font-semibold transition-colors group-hover:text-[var(--axia-primary)]">
                  Administration
                </span>
                <span
                  aria-hidden
                  className="text-lg text-[var(--axia-muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-[var(--axia-primary)]"
                >
                  →
                </span>
              </span>
              <p className="mt-2 text-sm text-[var(--axia-muted)] transition-colors group-hover:text-[var(--axia-ink)]">
                Accès complet
              </p>
              <span
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 scale-x-0 bg-[var(--axia-primary)] transition-transform duration-300 group-hover:scale-x-100"
                aria-hidden
              />
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
}
