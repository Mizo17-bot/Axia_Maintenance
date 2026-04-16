"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { forgotPasswordRequest } from "@/lib/api/auth";
import { btnPrimary, cn, inputField, linkText } from "@/lib/ui/interactive";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const [resetUrl, setResetUrl] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDoneMessage(null);
    setResetUrl(null);
    setLoading(true);
    try {
      const data = await forgotPasswordRequest(email);
      setDoneMessage(data.message);
      setResetUrl(data.resetUrl?.trim() ? data.resetUrl : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inattendue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="group mx-auto flex w-full max-w-md flex-col items-center gap-6 rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-8 shadow-lg shadow-teal-900/5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--axia-primary)]/40 hover:shadow-xl">
      <BrandLogo />
      <h1 className="w-full text-2xl font-bold tracking-tight text-[var(--axia-ink)]">Mot de passe oublié</h1>
      <p className="text-sm leading-relaxed text-[var(--axia-muted)]">
        Saisissez l’adresse email de votre compte. Si elle est reconnue, un lien de réinitialisation sera préparé
        (envoi par email à brancher côté serveur en production).
      </p>

      {doneMessage ? (
        <div className="w-full space-y-4 text-sm">
          <p className="rounded-lg border border-emerald-200/80 bg-emerald-50 px-3 py-2 text-emerald-950 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
            {doneMessage}
          </p>
          {resetUrl && (
            <div className="space-y-2 rounded-lg border border-[var(--axia-border)] bg-teal-500/[0.06] p-3 dark:bg-teal-400/[0.08]">
              <p className="font-medium text-[var(--axia-ink)]">Lien de réinitialisation (mode développement)</p>
              <p className="text-[var(--axia-muted)]">
                L’API renvoie ce lien car <code className="rounded bg-black/5 px-1 py-0.5 text-xs">ExposeResetLinkInResponse</code> est
                activé. En production, désactivez-le et envoyez le lien par email.
              </p>
              <Link href={resetUrl} className={cn(linkText, "inline-block break-all text-sm")}>
                Ouvrir la page de nouveau mot de passe
              </Link>
            </div>
          )}
          <Link href="/login" className={cn(linkText, "inline-flex items-center gap-1")}>
            ← Retour à la connexion
          </Link>
        </div>
      ) : (
        <form className="w-full space-y-5" onSubmit={onSubmit}>
          <fieldset disabled={loading} className={cn("space-y-5", loading && "cursor-wait opacity-90")}>
            <div className="space-y-1.5">
              <label htmlFor="fp-email" className="text-sm font-medium text-[var(--axia-ink)]">
                Email
              </label>
              <input
                id="fp-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputField}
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
              {loading ? "Envoi…" : "Envoyer le lien"}
            </button>
          </fieldset>
          <Link href="/login" className={cn(linkText, "inline-flex w-full justify-center gap-1")}>
            ← Retour à la connexion
          </Link>
        </form>
      )}
    </div>
  );
}
