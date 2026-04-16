"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { SignOutButton } from "@/components/SignOutButton";
import { Roles } from "@/lib/auth/constants";
import { cn, focusRing } from "@/lib/ui/interactive";

type Props = {
  email: string;
  role: string;
};

function itemClass(active: boolean) {
  return cn(
    "block rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
    active
      ? "bg-teal-500/15 text-[var(--axia-primary)]"
      : "text-[var(--axia-muted)] hover:bg-teal-500/10 hover:text-[var(--axia-primary)]",
    focusRing
  );
}

export function DashboardSidebar({ email, role }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const adminSection = searchParams.get("section") ?? "all";
  const onAdmin = pathname.startsWith("/dashboard/admin");

  const filterCardClass = (active: boolean) =>
    cn(
      "rounded-lg border px-3 py-2 text-sm transition-all duration-200",
      active
        ? "border-[var(--axia-primary)] bg-teal-500/10 text-[var(--axia-primary)]"
        : "border-[var(--axia-border)] text-[var(--axia-ink)] hover:border-[var(--axia-primary)]/60 hover:bg-teal-500/10",
      focusRing
    );

  return (
    <aside className="w-full border-b border-[var(--axia-border)] bg-[var(--axia-card)] p-4 lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r">
      <div className="flex items-center gap-3 lg:mb-6">
        <Link href="/dashboard" className={cn("rounded-xl p-1", focusRing)}>
          <BrandLogo markOnly />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--axia-ink)]">Espace connecte</p>
          <p className="truncate text-xs text-[var(--axia-muted)]">
            {email} · <span className="font-medium text-[var(--axia-primary)]">{role}</span>
          </p>
        </div>
      </div>

      <nav className="mt-4 grid gap-1">
        <Link href="/dashboard" className={itemClass(pathname === "/dashboard")}>
          Accueil
        </Link>
        {(role === Roles.Admin || role === Roles.Technicien) && (
          <Link href="/dashboard/interventions" className={itemClass(pathname.startsWith("/dashboard/interventions"))}>
            Interventions
          </Link>
        )}
        {(role === Roles.Admin || role === Roles.Manager) && (
          <Link href="/dashboard/stats" className={itemClass(pathname.startsWith("/dashboard/stats"))}>
            Statistiques
          </Link>
        )}
        {role === Roles.Admin && (
          <div className="group relative">
            <Link href="/dashboard/admin" className={itemClass(onAdmin)}>
              Administration
            </Link>
            <div
              className={cn(
                "mt-2 rounded-xl border border-[var(--axia-border)] bg-[var(--background)]/90 p-3",
                "pointer-events-none invisible max-h-0 translate-y-1 overflow-hidden opacity-0",
                "transition-all duration-200 ease-out",
                "group-hover:pointer-events-auto group-hover:visible group-hover:max-h-96 group-hover:translate-y-0 group-hover:opacity-100",
                "group-focus-within:pointer-events-auto group-focus-within:visible group-focus-within:max-h-96 group-focus-within:translate-y-0 group-focus-within:opacity-100"
              )}
            >
              <div className="grid gap-2">
                <Link
                  href="/dashboard/admin?section=roles#admin-gestion-roles"
                  className={filterCardClass(onAdmin && adminSection === "roles")}
                >
                  Gestion des roles
                </Link>
                <Link
                  href="/dashboard/admin?section=specialties#admin-gestion-specialites"
                  className={filterCardClass(onAdmin && adminSection === "specialties")}
                >
                  Gestion des specialites
                </Link>
                <Link
                  href="/dashboard/admin?section=users#admin-utilisateurs"
                  className={filterCardClass(onAdmin && adminSection === "users")}
                >
                  Liste utilisateurs
                </Link>
                <Link
                  href="/dashboard/admin?section=new-user#admin-nouvel-utilisateur"
                  className={filterCardClass(onAdmin && adminSection === "new-user")}
                >
                  Nouvel utilisateur
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      <div className="mt-6 flex items-center gap-2 lg:mt-8">
        <NotificationBell withLabel label="Notifications" />
        <SignOutButton />
      </div>
    </aside>
  );
}
