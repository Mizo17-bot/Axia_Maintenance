"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { resetPasswordRequest } from "@/lib/api/auth";
import { btnPrimary, cn, inputField, linkText } from "@/lib/ui/interactive";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const q = searchParams.get("token");
    if (q) setToken(q);
  }, [searchParams]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!token.trim()) {
      setError("Jeton manquant. Utilisez le lien reçu ou collez le jeton ci-dessous.");
      return;
    }
    setLoading(true);
    try {
      await resetPasswordRequest(token.trim(), password);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inattendue.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="group mx-auto flex w-full max-w-md flex-col items-center gap-6 rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-8 shadow-lg shadow-teal-900/5">
        <BrandLogo />
        <h1 className="w-full text-2xl font-bold tracking-tight text-[var(--axia-ink)]">Mot de passe mis à jour</h1>
        <p className="text-center text-sm text-[var(--axia-muted)]">Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
        <Link href="/login" className={cn(linkText, "inline-flex items-center gap-1")} onClick={() => router.refresh()}>
          Aller à la connexion
        </Link>
      </div>
    );
  }

  return (
    <div className="group mx-auto flex w-full max-w-md flex-col items-center gap-6 rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-8 shadow-lg shadow-teal-900/5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--axia-primary)]/40 hover:shadow-xl">
      <BrandLogo />
      <h1 className="w-full text-2xl font-bold tracking-tight text-[var(--axia-ink)]">Nouveau mot de passe</h1>
      <p className="text-sm leading-relaxed text-[var(--axia-muted)]">
        Collez le jeton fourni par le lien de réinitialisation (ou laissez-le rempli depuis l’URL).
      </p>
      <form className="w-full space-y-5" onSubmit={onSubmit}>
        <fieldset disabled={loading} className={cn("space-y-5", loading && "cursor-wait opacity-90")}>
          <div className="space-y-1.5">
            <label htmlFor="rp-token" className="text-sm font-medium text-[var(--axia-ink)]">
              Jeton
            </label>
            <input
              id="rp-token"
              name="token"
              type="text"
              autoComplete="off"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className={cn(inputField, "font-mono text-xs")}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rp-password" className="text-sm font-medium text-[var(--axia-ink)]">
              Nouveau mot de passe
            </label>
            <PasswordInput
              id="rp-password"
              name="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rp-confirm" className="text-sm font-medium text-[var(--axia-ink)]">
              Confirmer
            </label>
            <PasswordInput
              id="rp-confirm"
              name="confirm"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className={cn(btnPrimary, "flex w-full items-center justify-center gap-2 px-4 py-2.5")}
          >
            {loading && (
              <span
                aria-hidden
                className="size-4 animate-spin rounded-full border-2 border-white/35 border-t-white"
              />
            )}
            {loading ? "Enregistrement…" : "Enregistrer le mot de passe"}
          </button>
        </fieldset>
        <Link href="/login" className={cn(linkText, "inline-flex w-full justify-center gap-1")}>
          ← Retour à la connexion
        </Link>
      </form>
    </div>
  );
}
