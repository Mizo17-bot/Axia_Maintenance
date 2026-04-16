"use client";

import { useCallback, useEffect, useState } from "react";
import { btnOutline, btnPrimary, cn, focusRing, inputField, linkDanger } from "@/lib/ui/interactive";
import { parseApiErrorMessage } from "@/lib/api/parse-api-error";
import {
  STATIC_PERMISSION_CATALOG,
  STATIC_PERMISSION_CATEGORIES,
} from "@/lib/admin-permissions-catalog";
import { RolePermissionsModal, type PermissionCategory, type PermissionItem } from "@/components/admin/RolePermissionsModal";

type MetadataItem = { code: string; label: string };
type MetadataPayload = {
  roles?: unknown;
  specialties?: unknown;
  permissions?: unknown;
  permissionCategories?: unknown;
  rolePermissions?: Record<string, string[]>;
};

function pickCodeLabel(row: unknown): { code: string; label: string } | null {
  if (!row || typeof row !== "object") return null;
  const o = row as Record<string, unknown>;
  const code = String(o.code ?? o.Code ?? "").trim();
  const label = String(o.label ?? o.Label ?? "").trim();
  if (!code) return null;
  return { code, label: label || code };
}

function normalizeMetadataList(rows: unknown): MetadataItem[] {
  if (!Array.isArray(rows)) return [];
  const out: MetadataItem[] = [];
  for (const x of rows) {
    const r = pickCodeLabel(x);
    if (r) out.push({ code: r.code, label: r.label });
  }
  return out.filter((x, i, arr) => x.code.length > 0 && arr.findIndex((y) => y.code === x.code) === i);
}

function normalizePermissionList(rows: unknown): PermissionItem[] {
  if (!Array.isArray(rows)) return [];
  const out: PermissionItem[] = [];
  for (const x of rows) {
    const r = pickCodeLabel(x);
    if (r) out.push({ code: r.code, label: r.label });
  }
  return out.filter((x, i, arr) => x.code.length > 0 && arr.findIndex((y) => y.code === x.code) === i);
}

function normalizeCategoryList(rows: unknown): PermissionCategory[] {
  if (!Array.isArray(rows)) return [];
  const out: PermissionCategory[] = [];
  for (const x of rows) {
    if (!x || typeof x !== "object") continue;
    const o = x as Record<string, unknown>;
    const code = String(o.code ?? o.Code ?? "").trim();
    const label = String(o.label ?? o.Label ?? "").trim();
    const rawCodes = o.permissionCodes ?? o.PermissionCodes;
    const permissionCodes = Array.isArray(rawCodes)
      ? rawCodes.map((c) => String(c ?? "").trim()).filter((c) => c.length > 0)
      : [];
    if (code.length === 0 || label.length === 0 || permissionCodes.length === 0) continue;
    out.push({ code, label, permissionCodes });
  }
  return out;
}

function resolvePermissionCatalogAndCategories(
  rawPermissions: unknown,
  rawCategories: unknown
): { catalog: PermissionItem[]; categories: PermissionCategory[] } {
  const fromApi = normalizePermissionList(rawPermissions);
  const catalog = fromApi.length > 0 ? fromApi : [...STATIC_PERMISSION_CATALOG];
  const catalogCodes = new Set(catalog.map((p) => p.code));

  let categories = normalizeCategoryList(rawCategories)
    .map((cat) => ({
      ...cat,
      permissionCodes: cat.permissionCodes.filter((c) => catalogCodes.has(c)),
    }))
    .filter((cat) => cat.permissionCodes.length > 0);

  if (categories.length === 0) {
    categories = STATIC_PERMISSION_CATEGORIES.map((cat) => ({
      ...cat,
      permissionCodes: cat.permissionCodes.filter((c) => catalogCodes.has(c)),
    })).filter((cat) => cat.permissionCodes.length > 0);
  }

  return { catalog, categories };
}

export function AdminMetadataManager({
  onChanged,
  showRoles = true,
  showSpecialties = true,
}: {
  onChanged?: () => void;
  showRoles?: boolean;
  showSpecialties?: boolean;
}) {
  const [roles, setRoles] = useState<MetadataItem[]>([]);
  const [specialties, setSpecialties] = useState<MetadataItem[]>([]);
  const [permissionCatalog, setPermissionCatalog] = useState<PermissionItem[]>([]);
  const [permissionCategories, setPermissionCategories] = useState<PermissionCategory[]>([]);
  const [rolePermissions, setRolePermissions] = useState<Record<string, string[]>>({});
  const [editRole, setEditRole] = useState<MetadataItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [newRoleCode, setNewRoleCode] = useState("");
  const [newRoleLabel, setNewRoleLabel] = useState("");
  const [newSpecCode, setNewSpecCode] = useState("");
  const [newSpecLabel, setNewSpecLabel] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/metadata", { cache: "no-store" });
      const raw = (await res.json().catch(() => ({}))) as Partial<MetadataPayload>;
      if (!res.ok) throw new Error(parseApiErrorMessage(raw, "Chargement impossible."));
      setRoles(normalizeMetadataList(raw.roles));
      setSpecialties(normalizeMetadataList(raw.specialties));
      const { catalog, categories } = resolvePermissionCatalogAndCategories(
        raw.permissions,
        raw.permissionCategories
      );
      setPermissionCatalog(catalog);
      setPermissionCategories(categories);
      setRolePermissions(
        raw.rolePermissions && typeof raw.rolePermissions === "object" ? { ...raw.rolePermissions } : {}
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
      setRoles([]);
      setSpecialties([]);
      setPermissionCatalog([]);
      setPermissionCategories([]);
      setRolePermissions({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveRole(e: React.FormEvent) {
    e.preventDefault();
    setBusyKey("save-role");
    setError(null);
    try {
      const res = await fetch("/api/admin/metadata/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: newRoleCode.trim(), label: newRoleLabel.trim() }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(parseApiErrorMessage(j, "Enregistrement du rôle impossible."));
      setNewRoleCode("");
      setNewRoleLabel("");
      await load();
      onChanged?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
    } finally {
      setBusyKey(null);
    }
  }

  async function saveSpecialty(e: React.FormEvent) {
    e.preventDefault();
    setBusyKey("save-spec");
    setError(null);
    try {
      const res = await fetch("/api/admin/metadata/specialties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: newSpecCode.trim(), label: newSpecLabel.trim() }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(parseApiErrorMessage(j, "Enregistrement du domaine impossible."));
      setNewSpecCode("");
      setNewSpecLabel("");
      await load();
      onChanged?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
    } finally {
      setBusyKey(null);
    }
  }

  async function removeRole(code: string) {
    if (!confirm(`Supprimer le rôle "${code}" ?`)) return;
    setBusyKey(`del-role:${code}`);
    setError(null);
    try {
      const res = await fetch(`/api/admin/metadata/roles/${encodeURIComponent(code)}`, { method: "DELETE" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(parseApiErrorMessage(j, "Suppression du rôle impossible."));
      await load();
      onChanged?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
    } finally {
      setBusyKey(null);
    }
  }

  async function removeSpecialty(code: string) {
    if (!confirm(`Supprimer le domaine "${code}" ?`)) return;
    setBusyKey(`del-spec:${code}`);
    setError(null);
    try {
      const res = await fetch(`/api/admin/metadata/specialties/${encodeURIComponent(code)}`, {
        method: "DELETE",
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(parseApiErrorMessage(j, "Suppression du domaine impossible."));
      await load();
      onChanged?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
    } finally {
      setBusyKey(null);
    }
  }

  function permissionCodesForRole(roleCode: string): string[] {
    const key = Object.keys(rolePermissions).find((k) => k.toLowerCase() === roleCode.toLowerCase());
    if (key !== undefined && rolePermissions[key] !== undefined) return [...rolePermissions[key]];
    return permissionCatalog.map((p) => p.code);
  }

  function roleSpecialtySummary(roleCode: string): string {
    const key = Object.keys(rolePermissions).find((k) => k.toLowerCase() === roleCode.toLowerCase());
    const total = permissionCatalog.length;
    if (total === 0) return "Aucune permission catalogue";
    if (key !== undefined && rolePermissions[key] !== undefined) {
      const n = rolePermissions[key].length;
      return `${n} permission${n === 1 ? "" : "s"} sur ${total}`;
    }
    return `Par défaut : toutes (${total})`;
  }

  const sharedError =
    error && (
      <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
        {error}
      </p>
    );

  return (
    <>
      {showRoles && (
        <section
          id="admin-gestion-roles"
          className="scroll-mt-24 rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-[var(--axia-ink)]">Gestion des rôles</h2>
          <p className="mt-1 text-sm text-[var(--axia-muted)]">
            Créez et supprimez des rôles. Sous <strong className="text-[var(--axia-ink)]">Permissions</strong> : une{" "}
            <strong className="text-[var(--axia-ink)]">liste de cartes</strong> (Administration, Électricité, Mécanique…)
            mène aux cases à cocher du domaine ; enregistrez pour appliquer au projet. Rouvrez plus tard pour cocher ou
            décocher à nouveau.
          </p>
          {sharedError}
          <div id="admin-roles" className="scroll-mt-24 mt-4 space-y-3 rounded-xl border border-[var(--axia-border)] p-4">
            <h3 className="font-semibold text-[var(--axia-ink)]">Catalogue des rôles</h3>
            <form className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]" onSubmit={saveRole}>
              <input
                value={newRoleCode}
                onChange={(e) => setNewRoleCode(e.target.value)}
                className={inputField}
                placeholder="Code (ex: Superviseur)"
                required
              />
              <input
                value={newRoleLabel}
                onChange={(e) => setNewRoleLabel(e.target.value)}
                className={inputField}
                placeholder="Libellé (optionnel)"
              />
              <button type="submit" disabled={busyKey === "save-role"} className={cn(btnPrimary, "px-4 py-2")}>
                Enregistrer
              </button>
            </form>
            {loading ? (
              <p className="text-sm text-[var(--axia-muted)]">Chargement…</p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-1">
                {roles.map((r) => (
                  <li key={r.code} className="list-none">
                    <div
                      className={cn(
                        "w-full rounded-xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-4 text-left shadow-sm"
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[var(--axia-ink)]">{r.label || r.code}</p>
                          <p className="mt-0.5 text-xs text-[var(--axia-muted)]">Code : {r.code}</p>
                          <p className="mt-2 text-xs text-[var(--axia-primary)]">{roleSpecialtySummary(r.code)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditRole(r)}
                          className={cn(
                            btnPrimary,
                            "shrink-0 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm",
                            focusRing
                          )}
                        >
                          Permissions
                        </button>
                      </div>
                    </div>
                    <div className="mt-1 flex justify-end">
                      <button
                        type="button"
                        className={linkDanger}
                        disabled={busyKey === `del-role:${r.code}`}
                        onClick={() => void removeRole(r.code)}
                      >
                        Supprimer ce rôle
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <RolePermissionsModal
            open={editRole !== null}
            roleCode={editRole?.code ?? ""}
            roleLabel={editRole?.label ?? ""}
            permissions={permissionCatalog}
            categories={permissionCategories}
            selectedCodes={editRole ? permissionCodesForRole(editRole.code) : []}
            onClose={() => setEditRole(null)}
            onSaved={() => {
              void load();
              onChanged?.();
            }}
          />
        </section>
      )}

      {showSpecialties && (
        <section
          id="admin-gestion-specialites"
          className="scroll-mt-24 rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-[var(--axia-ink)]">Gestion des spécialités</h2>
          <p className="mt-1 text-sm text-[var(--axia-muted)]">
            Ici, <strong className="text-[var(--axia-ink)]">spécialité</strong> désigne le <strong className="text-[var(--axia-ink)]">domaine d’intervention</strong>{" "}
            proposé aux comptes technicien (liste dynamique). Les droits applicatifs par rôle se règlent dans{" "}
            <strong className="text-[var(--axia-ink)]">Gestion des rôles</strong> via Permissions.
          </p>
          {!showRoles && sharedError}
          <div
            id="admin-domaines-technicien"
            className="scroll-mt-24 mt-4 space-y-3 rounded-xl border border-[var(--axia-border)] p-4"
          >
            <h3 className="font-semibold text-[var(--axia-ink)]">Domaines d’intervention (techniciens)</h3>
            <form className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]" onSubmit={saveSpecialty}>
              <input
                value={newSpecCode}
                onChange={(e) => setNewSpecCode(e.target.value)}
                className={inputField}
                placeholder="Code (ex: Robotique)"
                required
              />
              <input
                value={newSpecLabel}
                onChange={(e) => setNewSpecLabel(e.target.value)}
                className={inputField}
                placeholder="Libellé (optionnel)"
              />
              <button type="submit" disabled={busyKey === "save-spec"} className={cn(btnPrimary, "px-4 py-2")}>
                Enregistrer
              </button>
            </form>
            {loading ? (
              <p className="text-sm text-[var(--axia-muted)]">Chargement…</p>
            ) : (
              <ul className="space-y-2">
                {specialties.map((s) => (
                  <li
                    key={s.code}
                    className="flex items-center justify-between gap-3 rounded-md border border-[var(--axia-border)]/70 px-3 py-2"
                  >
                    <span className="text-sm text-[var(--axia-ink)]">
                      {s.label} <span className="text-[var(--axia-muted)]">({s.code})</span>
                    </span>
                    <button
                      type="button"
                      className={linkDanger}
                      disabled={busyKey === `del-spec:${s.code}`}
                      onClick={() => void removeSpecialty(s.code)}
                    >
                      Supprimer
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </>
  );
}
