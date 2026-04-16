"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { btnOutline, cn, inputField, focusRing } from "@/lib/ui/interactive";
import { parseApiErrorMessage } from "@/lib/api/parse-api-error";

export type PermissionItem = { code: string; label: string };

export type PermissionCategory = {
  code: string;
  label: string;
  permissionCodes: string[];
};

type Props = {
  open: boolean;
  roleCode: string;
  roleLabel: string;
  permissions: PermissionItem[];
  categories: PermissionCategory[];
  selectedCodes: string[];
  onClose: () => void;
  onSaved: () => void;
};

function buildLabelMap(items: PermissionItem[]): Map<string, string> {
  return new Map(items.map((p) => [p.code, p.label]));
}

export function RolePermissionsModal({
  open,
  roleCode,
  roleLabel,
  permissions,
  categories,
  selectedCodes,
  onClose,
  onSaved,
}: Props) {
  const [labelDraft, setLabelDraft] = useState(roleLabel);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(selectedCodes));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"categories" | "category">("categories");
  const [activeCategoryCode, setActiveCategoryCode] = useState<string | null>(null);

  const labelByCode = useMemo(() => buildLabelMap(permissions), [permissions]);

  const effectiveCategories = useMemo((): PermissionCategory[] => {
    if (categories.length > 0) return categories;
    return [
      {
        code: "Toutes",
        label: "Toutes les permissions",
        permissionCodes: permissions.map((p) => p.code),
      },
    ];
  }, [categories, permissions]);

  useEffect(() => {
    if (!open) return;
    setLabelDraft(roleLabel);
    setSelected(new Set(selectedCodes));
    setError(null);
    setStep("categories");
    setActiveCategoryCode(null);
  }, [open, roleLabel, roleCode, selectedCodes]);

  const activeCategory = useMemo(
    () => effectiveCategories.find((c) => c.code === activeCategoryCode) ?? null,
    [effectiveCategories, activeCategoryCode]
  );

  const categoryStats = useCallback(
    (cat: PermissionCategory) => {
      const total = cat.permissionCodes.length;
      const n = cat.permissionCodes.filter((c) => selected.has(c)).length;
      return { n, total };
    },
    [selected]
  );

  const toggle = useCallback((code: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }, []);

  const activeCategoryColumns = useMemo(() => {
    if (!activeCategory) return { left: [] as string[], right: [] as string[] };
    const codes = activeCategory.permissionCodes;
    const mid = Math.ceil(codes.length / 2);
    return { left: codes.slice(0, mid), right: codes.slice(mid) };
  }, [activeCategory]);

  async function persist() {
    setSaving(true);
    setError(null);
    try {
      const labelRes = await fetch("/api/admin/metadata/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: roleCode, label: labelDraft.trim() }),
      });
      const labelJson = await labelRes.json().catch(() => ({}));
      if (!labelRes.ok) throw new Error(parseApiErrorMessage(labelJson, "Mise à jour du libellé impossible."));

      const permRes = await fetch(`/api/admin/metadata/roles/${encodeURIComponent(roleCode)}/permissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissionCodes: [...selected] }),
      });
      const permJson = await permRes.json().catch(() => ({}));
      if (!permRes.ok) throw new Error(parseApiErrorMessage(permJson, "Enregistrement des permissions impossible."));

      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    await persist();
  }

  function openCategory(code: string) {
    setActiveCategoryCode(code);
    setStep("category");
  }

  function goBackToCategories() {
    setStep("categories");
    setActiveCategoryCode(null);
  }

  function permLabel(code: string): string {
    return labelByCode.get(code) ?? code;
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/45 px-3 py-10 sm:px-6"
      role="presentation"
      onMouseDown={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="role-perm-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--axia-border)] px-5 py-4">
          <div>
            <h2 id="role-perm-modal-title" className="text-lg font-semibold text-[var(--axia-ink)]">
              {step === "categories" ? "Permissions" : "Modifier rôle"}
            </h2>
            {step === "category" && activeCategory && (
              <p className="text-sm font-medium text-[var(--axia-primary)]">{activeCategory.label}</p>
            )}
            <p className="mt-0.5 text-xs text-[var(--axia-muted)]">
              Rôle :{" "}
              <span className="font-medium text-[var(--axia-ink)]">
                {labelDraft.trim() || roleLabel || roleCode}
              </span>{" "}
              <span className="text-[var(--axia-muted)]">({roleCode})</span>
              {step === "category" && (
                <button
                  type="button"
                  onClick={goBackToCategories}
                  className={cn("ml-2 underline-offset-2 hover:underline", focusRing)}
                >
                  ← Liste des domaines
                </button>
              )}
            </p>
            {step === "categories" && (
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-[var(--axia-muted)]">
                Ouvrez une carte (Administration, Électricité, Mécanique…), cochez les droits à appliquer dans le projet,
                puis <strong className="font-medium text-[var(--axia-ink)]">Enregistrer</strong>. Pour modifier plus tard,
                rouvrez <strong className="font-medium text-[var(--axia-ink)]">Permissions</strong> sur ce rôle et cochez
                ou décochez à volonté.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              "rounded-lg px-2 py-1 text-lg leading-none text-[var(--axia-muted)] hover:bg-[var(--background)]",
              focusRing
            )}
            aria-label="Fermer"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 px-5 py-5">
          <div className="space-y-1">
            <label htmlFor="role-perm-label" className="text-xs font-medium text-[var(--axia-muted)]">
              Libellé du rôle
            </label>
            <input
              id="role-perm-label"
              value={labelDraft}
              onChange={(e) => setLabelDraft(e.target.value)}
              className={inputField}
              required
            />
          </div>

          {step === "categories" && (
            <div>
              <p className="text-sm font-medium text-[var(--axia-ink)]">Domaines — choisissez une carte</p>
              <p className="mt-0.5 text-xs text-[var(--axia-muted)]">
                Chaque carte regroupe les permissions de ce domaine. Vous pouvez en ouvrir plusieurs avant
                d’enregistrer.
              </p>
              <p className="mt-2 rounded-lg border border-[var(--axia-border)]/80 bg-[var(--background)]/60 px-3 py-2 text-xs text-[var(--axia-ink)]">
                <span className="font-medium text-[var(--axia-primary)]">{selected.size}</span> permission
                {selected.size === 1 ? "" : "s"} sélectionnée{selected.size === 1 ? "" : "s"} sur{" "}
                {permissions.length} au total (tous domaines)
              </p>
              <ul className="mt-4 flex flex-col gap-3">
                {effectiveCategories.map((cat) => {
                  const { n, total } = categoryStats(cat);
                  return (
                    <li key={cat.code}>
                      <button
                        type="button"
                        onClick={() => openCategory(cat.code)}
                        className={cn(
                          "flex w-full items-center gap-4 rounded-xl border border-[var(--axia-border)] bg-white px-4 py-4 text-left shadow-sm transition-all duration-200",
                          "hover:border-[var(--axia-primary)]/55 hover:shadow-md active:scale-[0.995] dark:bg-[var(--background)]/80",
                          focusRing
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-base font-semibold text-[var(--axia-ink)]">{cat.label}</p>
                          <p className="mt-1 text-xs text-[var(--axia-primary)]">
                            {n} / {total} cochée{total === 1 ? "" : "s"} dans ce domaine
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--axia-muted)]">
                            Voir et modifier les permissions de ce domaine
                          </p>
                        </div>
                        <span
                          className="shrink-0 text-xl font-light text-[var(--axia-muted)]"
                          aria-hidden
                        >
                          ›
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {step === "category" && activeCategory && (
            <div>
              <p className="text-sm font-medium text-[var(--axia-ink)]">
                Permissions — {activeCategory.label}
              </p>
              <p className="mt-0.5 text-xs text-[var(--axia-muted)]">
                Cochez pour <strong className="font-medium text-[var(--axia-ink)]">activer</strong>, décochez pour{" "}
                <strong className="font-medium text-[var(--axia-ink)]">retirer</strong> un droit sur le projet. Puis
                utilisez <strong className="font-medium text-[var(--axia-ink)]">Enregistrer</strong> (valable pour tous
                les domaines).
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[activeCategoryColumns.left, activeCategoryColumns.right].map((col, ci) => (
                  <div key={ci} className="space-y-2">
                    {col.map((code) => (
                      <label
                        key={code}
                        className="flex cursor-pointer items-start gap-3 rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm text-[var(--axia-ink)] shadow-sm transition-colors hover:border-[var(--axia-primary)]/50 dark:border-[var(--axia-border)] dark:bg-[var(--background)]/80"
                      >
                        <input
                          type="checkbox"
                          checked={selected.has(code)}
                          onChange={() => toggle(code)}
                          className="mt-0.5 size-4 shrink-0 rounded border-[var(--axia-border)] text-blue-600 focus:ring-blue-500"
                        />
                        <span>{permLabel(code)}</span>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className={cn(
                "rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 ease-out",
                "bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg active:scale-[0.97]",
                "disabled:pointer-events-none disabled:opacity-60",
                focusRing
              )}
            >
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
            {step === "category" && (
              <button type="button" onClick={goBackToCategories} className={cn(btnOutline, "px-5 py-2.5")}>
                Retour aux domaines
              </button>
            )}
            <button type="button" onClick={onClose} className={cn(btnOutline, "px-5 py-2.5")}>
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
