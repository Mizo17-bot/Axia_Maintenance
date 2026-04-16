"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { UsersManager } from "@/components/admin/UsersManager";
import { AdminMetadataManager } from "@/components/admin/AdminMetadataManager";

type AdminSection = "all" | "roles" | "specialties" | "users" | "new-user";

export default function AdminPage() {
  const [refreshToken, setRefreshToken] = useState(0);
  const params = useSearchParams();
  const rawSection = params.get("section") ?? "all";
  const section: AdminSection =
    rawSection === "roles" ||
    rawSection === "specialties" ||
    rawSection === "users" ||
    rawSection === "new-user"
      ? rawSection
      : "all";

  const showRoles = section === "all" || section === "roles";
  const showSpecialties = section === "all" || section === "specialties";
  const showUsersList = section === "all" || section === "users";
  const showNewUser = section === "all" || section === "new-user";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--axia-ink)]">Administration</h1>
        <p className="mt-1 text-[var(--axia-muted)]">
          <strong className="text-[var(--axia-ink)]">Gestion des rôles</strong> (permissions par domaine),{" "}
          <strong className="text-[var(--axia-ink)]">gestion des spécialités</strong> (domaines technicien), utilisateurs.
        </p>
      </div>
      {(showRoles || showSpecialties) && (
        <div className="space-y-6">
          <AdminMetadataManager
            onChanged={() => setRefreshToken((x) => x + 1)}
            showRoles={showRoles}
            showSpecialties={showSpecialties}
          />
        </div>
      )}
      {(showUsersList || showNewUser) && (
        <UsersManager
          refreshToken={refreshToken}
          showUsersList={showUsersList}
          showNewUser={showNewUser}
        />
      )}
    </div>
  );
}
