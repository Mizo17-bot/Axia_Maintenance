"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { SignOutButton } from "@/components/SignOutButton";
import { Roles } from "@/lib/auth/constants";
import { appHeader, brandLink, navLink } from "@/lib/ui/interactive";

type Props = {
  email: string;
  role: string;
};

export function DashboardHeader({ email, role }: Props) {
  return (
    <header className={`border-b border-[var(--axia-border)] bg-[var(--axia-card)] ${appHeader}`}>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/dashboard" className={brandLink}>
            <BrandLogo markOnly />
          </Link>
          <div>
            <p className="text-sm font-semibold text-[var(--axia-ink)]">Espace connecté</p>
            <p className="text-xs text-[var(--axia-muted)]">
              {email} · <span className="font-medium text-[var(--axia-primary)]">{role}</span>
            </p>
          </div>
        </div>
        <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
          <Link href="/dashboard" className={navLink}>
            Accueil
          </Link>
          {(role === Roles.Admin || role === Roles.Technicien) && (
            <Link href="/dashboard/interventions" className={navLink}>
              Interventions
            </Link>
          )}
          {(role === Roles.Admin || role === Roles.Manager) && (
            <Link href="/dashboard/stats" className={navLink}>
              Statistiques
            </Link>
          )}
          {role === Roles.Admin && (
            <div className="group relative">
              <Link href="/dashboard/admin" className={navLink}>
                Administration
              </Link>
              <div className="pointer-events-none invisible absolute right-0 top-full z-50 mt-2 w-[28rem] translate-y-1 rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-5 opacity-0 shadow-xl transition-all duration-200 ease-out group-hover:pointer-events-auto group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <p className="text-sm font-semibold text-[var(--axia-ink)]">Filtrer l'administration</p>
                <p className="mt-1 text-xs text-[var(--axia-muted)]">
                  <strong className="text-[var(--axia-ink)]">Permissions</strong> : par rôle, choisissez un domaine
                  (Administration, Mécanique, Électricité…), puis les cases à cocher. Les{" "}
                  <strong className="text-[var(--axia-ink)]">spécialités</strong> ci-dessous = domaines technicien.
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <Link
                    href="/dashboard/admin?section=users#admin-utilisateurs"
                    className="rounded-lg border border-[var(--axia-border)] px-3 py-2 text-sm text-[var(--axia-ink)] transition-colors hover:border-[var(--axia-primary)] hover:bg-teal-500/10"
                  >
                    Liste des utilisateurs
                  </Link>
                  <Link
                    href="/dashboard/admin?section=new-user#admin-nouvel-utilisateur"
                    className="rounded-lg border border-[var(--axia-border)] px-3 py-2 text-sm text-[var(--axia-ink)] transition-colors hover:border-[var(--axia-primary)] hover:bg-teal-500/10"
                  >
                    Nouvel utilisateur
                  </Link>
                  <Link
                    href="/dashboard/admin?section=roles#admin-gestion-roles"
                    className="rounded-lg border border-[var(--axia-border)] px-3 py-2 text-sm text-[var(--axia-ink)] transition-colors hover:border-[var(--axia-primary)] hover:bg-teal-500/10"
                  >
                    Gestion des rôles
                  </Link>
                  <Link
                    href="/dashboard/admin?section=specialties#admin-gestion-specialites"
                    className="rounded-lg border border-[var(--axia-border)] px-3 py-2 text-sm text-[var(--axia-ink)] transition-colors hover:border-[var(--axia-primary)] hover:bg-teal-500/10"
                  >
                    Gestion des spécialités
                  </Link>
                </div>
              </div>
            </div>
          )}
          <NotificationBell />
          <SignOutButton />
        </nav>
      </div>
    </header>
  );
}
