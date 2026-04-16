"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SpecialtySingleSelect } from "@/components/admin/SpecialtySingleSelect";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { btnPill, btnPrimary, cn, inputField, linkDanger, tableRow } from "@/lib/ui/interactive";
import { parseApiErrorMessage } from "@/lib/api/parse-api-error";
import {
  labelForSpecialty,
  TECHNICIAN_SPECIALTY_CODES,
} from "@/lib/technician-specialties";
import type { SpecialtyOption } from "@/components/admin/SpecialtySingleSelect";

function pickStr(row: Record<string, unknown>, ...keys: string[]): string {
  for (const k of keys) {
    const v = row[k];
    if (typeof v === "string") return v;
  }
  return "";
}

/** Réponse GET : `specialty` (API actuelle) ou ancien tableau `specialties`. */
function pickSpecialtyFromRow(row: Record<string, unknown>): string | null {
  const s = row.specialty ?? row.Specialty;
  if (typeof s === "string" && s.trim()) return s.trim();
  const raw = row.specialties ?? row.Specialties;
  if (Array.isArray(raw) && raw.length > 0 && typeof raw[0] === "string" && raw[0].trim()) {
    return raw[0].trim();
  }
  return null;
}

export type AdminUserRow = {
  id: string;
  prenom: string;
  nom: string;
  telephone: string;
  matricule: string;
  adresse: string;
  ville: string;
  codePostal: string;
  service: string;
  email: string;
  role: string;
  /** Une seule spécialité (code API), ou null si non définie. */
  specialty: string | null;
  createdAtUtc: string;
};

const DEFAULT_ROLES = ["Admin", "Manager", "Technicien"] as const;
const DEFAULT_SPECIALTIES: SpecialtyOption[] = TECHNICIAN_SPECIALTY_CODES.map((code) => ({
  code,
  label: labelForSpecialty(code),
}));

type MetadataRole = { code: string; label: string };
const DEFAULT_ROLE_OPTIONS: MetadataRole[] = DEFAULT_ROLES.map((code) => ({ code, label: code }));

type AdminRoleGroup = { role: string; label: string; id: string; title: string };

function roleGroupTitle(role: string, label: string): string {
  if (role === "Admin") return "Administrateurs";
  if (role === "Manager") return "Gestion des managers";
  if (role === "Technicien") return "Gestion des techniciens";
  return `Gestion des ${label.toLowerCase()}s`;
}

function roleAnchorId(role: string): string {
  const slug = role
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return `groupe-${slug || "role"}`;
}

function buildRoleGroups(roles: MetadataRole[]): AdminRoleGroup[] {
  const ordered = roles.filter((x, i, arr) => {
    const code = x.code.trim();
    return code.length > 0 && arr.findIndex((y) => y.code === x.code) === i;
  });
  return ordered.map((x) => ({
    role: x.code,
    label: x.label || x.code,
    id: roleAnchorId(x.code),
    title: roleGroupTitle(x.code, x.label || x.code),
  }));
}

const TECHNICIAN_SECTION_ID = roleAnchorId("Technicien");

type SpecialtyGroup = {
  key: string;
  slug: string;
  title: string;
  users: AdminUserRow[];
};

function specialtyAnchorSlug(mapKey: string): string {
  if (mapKey === "__none__") return "non-renseignee";
  const s = mapKey.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
  return s.length > 0 ? s : "specialty";
}

/** Ordre : spécialités déclarées, autres codes par libellé, « Non renseignée » en dernier. */
function groupTechniciansBySpecialty(
  technicians: AdminUserRow[],
  specialtyOrder: string[],
  specialtyLabels: Record<string, string>
): SpecialtyGroup[] {
  const map = new Map<string, AdminUserRow[]>();
  for (const u of technicians) {
    const raw = u.specialty?.trim() ?? "";
    const k = raw.length > 0 ? raw : "__none__";
    const list = map.get(k);
    if (list) list.push(u);
    else map.set(k, [u]);
  }

  const result: SpecialtyGroup[] = [];
  const consumed = new Set<string>();

  const label = (code: string) => specialtyLabels[code] ?? labelForSpecialty(code);

  for (const code of specialtyOrder) {
    const users = map.get(code);
    if (users?.length) {
      result.push({
        key: code,
        slug: specialtyAnchorSlug(code),
        title: label(code),
        users,
      });
      consumed.add(code);
    }
  }

  const unknownKeys = [...map.keys()]
    .filter((k) => k !== "__none__" && !consumed.has(k))
    .sort((a, b) => label(a).localeCompare(label(b), "fr"));

  for (const code of unknownKeys) {
    const users = map.get(code);
    if (users?.length) {
      result.push({
        key: code,
        slug: specialtyAnchorSlug(code),
        title: label(code),
        users,
      });
    }
  }

  const none = map.get("__none__");
  if (none?.length) {
    result.push({
      key: "__none__",
      slug: "non-renseignee",
      title: "Non renseignée",
      users: none,
    });
  }

  return result;
}

function RoleBadge({ role }: { role: string }) {
  const base =
    "inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums transition-all duration-200 ease-out hover:scale-105 hover:shadow-sm";
  if (role === "Admin") {
    return (
      <span
        className={`${base} border-amber-300/80 bg-amber-50 text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-100`}
      >
        {role}
      </span>
    );
  }
  if (role === "Manager") {
    return (
      <span
        className={`${base} border-teal-200/80 bg-teal-50 text-teal-900 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-100`}
      >
        {role}
      </span>
    );
  }
  return (
    <span
      className={`${base} border-[var(--axia-border)] bg-[var(--background)] text-[var(--axia-ink)]`}
    >
      {role}
    </span>
  );
}

function UsersDataTable({
  users,
  savingId,
  onDelete,
  showSpecialty,
}: {
  users: AdminUserRow[];
  savingId: string | null;
  onDelete: (id: string) => void;
  showSpecialty: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table
        className={cn(
          "w-full text-left text-sm",
          showSpecialty ? "min-w-[52rem]" : "min-w-[44rem]"
        )}
      >
        <thead>
          <tr className="border-b border-[var(--axia-border)] text-[var(--axia-muted)]">
            <th className="px-4 py-2.5 font-medium sm:px-5">Prénom</th>
            <th className="px-4 py-2.5 font-medium sm:px-5">Nom</th>
            <th className="whitespace-nowrap px-4 py-2.5 font-medium sm:px-5">Matricule</th>
            <th className="min-w-[10rem] px-4 py-2.5 font-medium sm:px-5">Email</th>
            <th className="px-4 py-2.5 font-medium sm:px-5">Rôle</th>
            {showSpecialty && (
              <th className="min-w-[10rem] px-4 py-2.5 font-medium sm:px-5">Domaine</th>
            )}
            <th className="px-4 py-2.5 font-medium sm:px-5">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr
              key={u.id}
              className={`border-b border-[var(--axia-border)]/60 last:border-0 ${tableRow}`}
            >
              <td className="px-4 py-3 text-[var(--axia-ink)] sm:px-5">
                {u.prenom || "—"}
              </td>
              <td className="px-4 py-3 text-[var(--axia-ink)] sm:px-5">{u.nom || "—"}</td>
              <td className="whitespace-nowrap px-4 py-3 text-[var(--axia-ink)] sm:px-5">
                {u.matricule?.trim() ? u.matricule : "—"}
              </td>
              <td
                className="max-w-[14rem] truncate px-4 py-3 text-[var(--axia-ink)] sm:max-w-none sm:px-5"
                title={u.email}
              >
                {u.email}
              </td>
              <td className="px-4 py-3 sm:px-5">
                <RoleBadge role={u.role} />
              </td>
              {showSpecialty && (
                <td className="px-4 py-3 sm:px-5">
                  {u.specialty ? (
                    <span className="inline-flex rounded-md border border-teal-200/80 bg-teal-50/80 px-2.5 py-1 text-xs font-medium text-teal-900 dark:border-teal-800/50 dark:bg-teal-950/40 dark:text-teal-100">
                      {labelForSpecialty(u.specialty)}
                    </span>
                  ) : (
                    <span className="text-xs text-[var(--axia-muted)]">Non renseignée</span>
                  )}
                </td>
              )}
              <td className="px-4 py-3 sm:px-5">
                <button
                  type="button"
                  disabled={savingId === u.id}
                  onClick={() => void onDelete(u.id)}
                  className={linkDanger}
                >
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UserGroupBlock({
  groupId,
  title,
  users,
  savingId,
  onDelete,
}: {
  groupId: string;
  title: string;
  users: AdminUserRow[];
  savingId: string | null;
  onDelete: (id: string) => void;
}) {
  return (
    <section
      id={groupId}
      className="scroll-mt-24 rounded-xl border border-[var(--axia-border)] bg-[var(--background)]/80 transition-all duration-200 hover:border-[var(--axia-primary)]/25 hover:shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--axia-border)] px-4 py-3 sm:px-5">
        <h3 className="text-base font-semibold text-[var(--axia-ink)]">{title}</h3>
        <span className="rounded-full bg-[var(--axia-card)] px-2.5 py-0.5 text-xs font-medium text-[var(--axia-muted)]">
          {users.length} compte{users.length !== 1 ? "s" : ""}
        </span>
      </div>
      {users.length === 0 ? (
        <p className="px-4 py-6 text-sm text-[var(--axia-muted)] sm:px-5">Aucun utilisateur dans ce groupe.</p>
      ) : (
        <UsersDataTable users={users} savingId={savingId} onDelete={onDelete} showSpecialty={false} />
      )}
    </section>
  );
}

function TechniciansGroupedSection({
  title,
  technicians,
  specialties,
  savingId,
  onDelete,
}: {
  title: string;
  technicians: AdminUserRow[];
  specialties: SpecialtyOption[];
  savingId: string | null;
  onDelete: (id: string) => void;
}) {
  const specialtyOrder = useMemo(
    () => specialties.map((x) => x.code).filter((x, i, arr) => x.trim().length > 0 && arr.indexOf(x) === i),
    [specialties]
  );
  const specialtyLabels = useMemo(
    () => Object.fromEntries(specialties.map((x) => [x.code, x.label])),
    [specialties]
  );
  const groups = useMemo(
    () => groupTechniciansBySpecialty(technicians, specialtyOrder, specialtyLabels),
    [technicians, specialtyOrder, specialtyLabels]
  );

  function scrollToSpecialty(slug: string) {
    document.getElementById(`spec-${slug}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section
      id={TECHNICIAN_SECTION_ID}
      className="scroll-mt-24 rounded-xl border border-[var(--axia-border)] bg-[var(--background)]/80 transition-all duration-200 hover:border-[var(--axia-primary)]/25 hover:shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--axia-border)] px-4 py-3 sm:px-5">
        <h3 className="text-base font-semibold text-[var(--axia-ink)]">{title}</h3>
        <span className="rounded-full bg-[var(--axia-card)] px-2.5 py-0.5 text-xs font-medium text-[var(--axia-muted)]">
          {technicians.length} compte{technicians.length !== 1 ? "s" : ""}
        </span>
      </div>
      {technicians.length === 0 ? (
        <p className="px-4 py-6 text-sm text-[var(--axia-muted)] sm:px-5">Aucun utilisateur dans ce groupe.</p>
      ) : (
        <>
          {groups.length > 1 && (
            <nav
              className="flex flex-wrap gap-2 border-b border-[var(--axia-border)]/80 px-4 py-3 sm:px-5"
              aria-label="Accès rapide par domaine d’intervention"
            >
              {groups.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => scrollToSpecialty(g.slug)}
                  className={btnPill}
                >
                  {g.title}{" "}
                  <span className="font-normal text-[var(--axia-muted)]">({g.users.length})</span>
                </button>
              ))}
            </nav>
          )}
          <div className="space-y-5 p-4 sm:p-5">
            {groups.map((g) => (
              <div
                key={g.key}
                id={`spec-${g.slug}`}
                className="scroll-mt-24 overflow-hidden rounded-lg border border-[var(--axia-border)]/70 bg-[var(--background)]/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--axia-border)]/60 bg-[var(--axia-card)]/40 px-4 py-2.5 sm:px-5">
                  <h4 className="text-sm font-semibold text-[var(--axia-ink)]">{g.title}</h4>
                  <span className="text-xs font-medium text-[var(--axia-muted)]">
                    {g.users.length} compte{g.users.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <UsersDataTable
                  users={g.users}
                  savingId={savingId}
                  onDelete={onDelete}
                  showSpecialty={false}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export function UsersManager({
  refreshToken = 0,
  showNewUser = true,
  showUsersList = true,
}: {
  refreshToken?: number;
  showNewUser?: boolean;
  showUsersList?: boolean;
}) {
  const [roleOptions, setRoleOptions] = useState<MetadataRole[]>(DEFAULT_ROLE_OPTIONS);
  const [specialtyOptions, setSpecialtyOptions] = useState<SpecialtyOption[]>(DEFAULT_SPECIALTIES);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formPrenom, setFormPrenom] = useState("");
  const [formNom, setFormNom] = useState("");
  const [formTelephone, setFormTelephone] = useState("");
  const [formMatricule, setFormMatricule] = useState("");
  const [formAdresse, setFormAdresse] = useState("");
  const [formVille, setFormVille] = useState("");
  const [formCodePostal, setFormCodePostal] = useState("");
  const [formService, setFormService] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formRole, setFormRole] = useState<string>("Technicien");
  const [formSpecialty, setFormSpecialty] = useState("");
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const roleGroups = useMemo(() => buildRoleGroups(roleOptions), [roleOptions]);
  const usersByRole = useMemo(() => {
    const map = new Map<string, AdminUserRow[]>();
    for (const user of users) {
      const list = map.get(user.role);
      if (list) list.push(user);
      else map.set(user.role, [user]);
    }
    return map;
  }, [users]);

  const otherRoleGroups = useMemo(
    () => [...usersByRole.keys()].filter((role) => !roleGroups.some((g) => g.role === role)),
    [usersByRole, roleGroups]
  );

  const grouped = useMemo(() => {
    const by = (r: string) => usersByRole.get(r) ?? [];
    const technicien = by("Technicien");
    const autres = otherRoleGroups.flatMap((role) => usersByRole.get(role) ?? []);
    return { by, technicien, autres };
  }, [usersByRole, otherRoleGroups]);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const [metaRes, res] = await Promise.all([
        fetch("/api/admin/metadata", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
      ]);

      if (metaRes.ok) {
        const rawMeta = (await metaRes.json()) as {
          roles?: Array<{ code?: string; label?: string }>;
          specialties?: Array<{ code?: string; label?: string }>;
        };
        const roles = (rawMeta.roles ?? [])
          .map((x) => ({ code: x.code?.trim() ?? "", label: x.label?.trim() ?? "" }))
          .filter((x) => x.code.length > 0)
          .filter((x, i, arr) => arr.findIndex((y) => y.code === x.code) === i)
          .map((x) => ({ code: x.code, label: x.label || x.code }));
        if (roles.length > 0) {
          setRoleOptions(roles);
          setFormRole((prev) => (roles.some((x) => x.code === prev) ? prev : roles[0].code));
        }
        const specialties = (rawMeta.specialties ?? [])
          .map((x) => ({ code: x.code?.trim() ?? "", label: x.label?.trim() ?? "" }))
          .filter((x) => x.code.length > 0);
        if (specialties.length > 0) setSpecialtyOptions(specialties);
      }

      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(parseApiErrorMessage(j, "Chargement impossible."));
      }
      const raw = (await res.json()) as unknown;
      const data = Array.isArray(raw) ? raw : [];
      setUsers(
        data.map((u) => {
          const row = u as Record<string, unknown>;
          return {
            id: String(row.id ?? ""),
            prenom: pickStr(row, "prenom", "Prenom"),
            nom: pickStr(row, "nom", "Nom"),
            telephone: pickStr(row, "telephone", "Telephone"),
            matricule: pickStr(row, "matricule", "Matricule"),
            adresse: pickStr(row, "adresse", "Adresse"),
            ville: pickStr(row, "ville", "Ville"),
            codePostal: pickStr(row, "codePostal", "CodePostal"),
            service: pickStr(row, "service", "Service"),
            email: String(row.email ?? ""),
            role: String(row.role ?? ""),
            specialty: pickSpecialtyFromRow(row),
            createdAtUtc: String(row.createdAtUtc ?? ""),
          };
        })
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshToken]);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const body: Record<string, unknown> = {
        prenom: formPrenom.trim(),
        nom: formNom.trim(),
        telephone: formTelephone.trim(),
        matricule: formMatricule.trim(),
        adresse: formAdresse.trim(),
        ville: formVille.trim(),
        codePostal: formCodePostal.trim(),
        service: formService.trim(),
        email: formEmail,
        password: formPassword,
        role: formRole,
      };
      if (formRole === "Technicien") {
        body.specialty = formSpecialty;
        if (formSpecialty) body.specialties = [formSpecialty];
      }

      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(parseApiErrorMessage(j, "Création impossible."));
      }
      setFormPrenom("");
      setFormNom("");
      setFormTelephone("");
      setFormMatricule("");
      setFormAdresse("");
      setFormVille("");
      setFormCodePostal("");
      setFormService("");
      setFormEmail("");
      setFormPassword("");
      setFormRole((prev) =>
        roleOptions.some((x) => x.code === "Technicien")
          ? "Technicien"
          : (roleOptions[0]?.code ?? prev)
      );
      setFormSpecialty("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
    } finally {
      setCreating(false);
    }
  }

  async function deleteUser(id: string) {
    if (!confirm("Supprimer définitivement cet utilisateur ?")) return;
    setSavingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(parseApiErrorMessage(j, "Suppression impossible."));
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
    } finally {
      setSavingId(null);
    }
  }

  function scrollToGroup(anchor: string) {
    document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="space-y-8">
      {showNewUser && (
      <section
        id="admin-nouvel-utilisateur"
        className="scroll-mt-24 rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
      >
        <h2 className="text-lg font-semibold text-[var(--axia-ink)]">Nouvel utilisateur</h2>
        <p className="mt-1 text-sm text-[var(--axia-muted)]">
          Renseignez l’identité et les informations complémentaires (optionnelles sauf indication), puis le{" "}
          <strong>rôle définitif</strong>.           Pour un <strong>technicien</strong>, un <strong>domaine d’intervention</strong> (métier) est requis — distinct
          des spécialités-droits configurées sur chaque rôle.
        </p>
        <form className="mt-4 flex flex-col gap-4" onSubmit={createUser}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1">
              <label htmlFor="admin-new-prenom" className="text-xs font-medium text-[var(--axia-muted)]">
                Prénom
              </label>
              <input
                id="admin-new-prenom"
                type="text"
                required
                autoComplete="given-name"
                value={formPrenom}
                onChange={(e) => setFormPrenom(e.target.value)}
                className={inputField}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="admin-new-nom" className="text-xs font-medium text-[var(--axia-muted)]">
                Nom
              </label>
              <input
                id="admin-new-nom"
                type="text"
                required
                autoComplete="family-name"
                value={formNom}
                onChange={(e) => setFormNom(e.target.value)}
                className={inputField}
              />
            </div>
            <div className="space-y-1 sm:col-span-2 lg:col-span-1">
              <label htmlFor="admin-new-tel" className="text-xs font-medium text-[var(--axia-muted)]">
                N° téléphone
              </label>
              <input
                id="admin-new-tel"
                type="tel"
                autoComplete="tel"
                placeholder="Optionnel"
                value={formTelephone}
                onChange={(e) => setFormTelephone(e.target.value)}
                className={inputField}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <label htmlFor="admin-new-matricule" className="text-xs font-medium text-[var(--axia-muted)]">
                Matricule
              </label>
              <input
                id="admin-new-matricule"
                type="text"
                maxLength={40}
                placeholder="Optionnel"
                value={formMatricule}
                onChange={(e) => setFormMatricule(e.target.value)}
                className={inputField}
              />
            </div>
            <div className="space-y-1 sm:col-span-2 lg:col-span-2">
              <label htmlFor="admin-new-service" className="text-xs font-medium text-[var(--axia-muted)]">
                Service / direction
              </label>
              <input
                id="admin-new-service"
                type="text"
                maxLength={120}
                placeholder="Optionnel"
                value={formService}
                onChange={(e) => setFormService(e.target.value)}
                className={inputField}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="admin-new-ville" className="text-xs font-medium text-[var(--axia-muted)]">
                Ville
              </label>
              <input
                id="admin-new-ville"
                type="text"
                maxLength={100}
                autoComplete="address-level2"
                placeholder="Optionnel"
                value={formVille}
                onChange={(e) => setFormVille(e.target.value)}
                className={inputField}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="admin-new-cp" className="text-xs font-medium text-[var(--axia-muted)]">
                Code postal
              </label>
              <input
                id="admin-new-cp"
                type="text"
                maxLength={20}
                autoComplete="postal-code"
                placeholder="Optionnel"
                value={formCodePostal}
                onChange={(e) => setFormCodePostal(e.target.value)}
                className={inputField}
              />
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="admin-new-adresse" className="text-xs font-medium text-[var(--axia-muted)]">
              Adresse
            </label>
            <input
              id="admin-new-adresse"
              type="text"
              maxLength={200}
              autoComplete="street-address"
              placeholder="Rue, numéro… (optionnel)"
              value={formAdresse}
              onChange={(e) => setFormAdresse(e.target.value)}
              className={inputField}
            />
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="min-w-[200px] flex-1 space-y-1">
            <label className="text-xs font-medium text-[var(--axia-muted)]">Email</label>
            <input
              type="email"
              required
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              className={inputField}
            />
          </div>
          <div className="min-w-[160px] flex-1 space-y-1">
            <label className="text-xs font-medium text-[var(--axia-muted)]">Mot de passe (min. 8)</label>
            <PasswordInput
              id="admin-new-user-password"
              name="newUserPassword"
              required
              minLength={8}
              autoComplete="new-password"
              value={formPassword}
              onChange={(e) => setFormPassword(e.target.value)}
            />
          </div>
          <div className="w-full space-y-1 sm:w-40">
            <label className="text-xs font-medium text-[var(--axia-muted)]">Rôle (définitif)</label>
            <select
              value={formRole}
              onChange={(e) => {
                setFormRole(e.target.value);
                if (e.target.value !== "Technicien") setFormSpecialty("");
              }}
              className={cn(inputField, "cursor-pointer")}
            >
              {roleOptions.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          {formRole === "Technicien" && (
            <div className="w-full min-w-[min(100%,18rem)] flex-1 space-y-1 sm:max-w-md">
              <label htmlFor="admin-new-user-specialty" className="text-xs font-medium text-[var(--axia-muted)]">
                Domaine d’intervention (obligatoire, choix unique)
              </label>
              <SpecialtySingleSelect
                id="admin-new-user-specialty"
                value={formSpecialty}
                onChange={setFormSpecialty}
                options={specialtyOptions}
                required
              />
            </div>
          )}
          <button
            type="submit"
            disabled={creating}
            className={cn(btnPrimary, "px-5 py-2.5")}
          >
            {creating ? "Création…" : "Créer"}
          </button>
          </div>
        </form>
      </section>
      )}

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      )}

      {showUsersList && (
      <section
        id="admin-utilisateurs"
        className="scroll-mt-24 rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] shadow-sm transition-shadow duration-200 hover:shadow-md"
      >
        <div className="border-b border-[var(--axia-border)] px-6 py-4">
          <h2 className="text-lg font-semibold text-[var(--axia-ink)]">Utilisateurs</h2>
          <nav
            className="mt-4 flex flex-wrap gap-2"
            aria-label="Accès rapide par groupe de rôles"
          >
            {roleGroups.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => scrollToGroup(g.id)}
                className={btnPill}
              >
                {g.title}{" "}
                <span className="font-normal text-[var(--axia-muted)]">
                  ({grouped.by(g.role).length})
                </span>
              </button>
            ))}
          </nav>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-[var(--axia-muted)]">Chargement…</p>
        ) : users.length === 0 ? (
          <p className="p-6 text-sm text-[var(--axia-muted)]">Aucun utilisateur.</p>
        ) : (
          <div className="space-y-6 p-4 sm:p-6">
            {roleGroups.map((g) =>
              g.role === "Technicien" ? (
                <TechniciansGroupedSection
                  key={g.id}
                  title={g.title}
                  technicians={grouped.technicien}
                  specialties={specialtyOptions}
                  savingId={savingId}
                  onDelete={deleteUser}
                />
              ) : (
                <UserGroupBlock
                  key={g.id}
                  groupId={g.id}
                  title={g.title}
                  users={grouped.by(g.role)}
                  savingId={savingId}
                  onDelete={deleteUser}
                />
              )
            )}
            {grouped.autres.length > 0 && (
              <UserGroupBlock
                groupId="groupe-autres"
                title="Autres rôles"
                users={grouped.autres}
                savingId={savingId}
                onDelete={deleteUser}
              />
            )}
          </div>
        )}
      </section>
      )}
    </div>
  );
}
