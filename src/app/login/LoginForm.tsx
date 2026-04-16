"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { loginRequest } from "@/lib/api/auth";
import { dashboardPathForRole } from "@/lib/auth/redirects";
import { btnPrimary, checkbox, cn, inputField, linkText } from "@/lib/ui/interactive";

type LoginStep = "auth" | "session" | "redirect";

const STEP_ORDER: LoginStep[] = ["auth", "session", "redirect"];

const STEP_LABELS: Record<LoginStep, string> = {
  auth: "Authentification",
  session: "Creation session",
  redirect: "Redirection",
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showLoaderOverlay, setShowLoaderOverlay] = useState(false);
  const [currentStep, setCurrentStep] = useState<LoginStep>("auth");

  const expired = searchParams.get("expired") === "1";
  const from = searchParams.get("from") ?? "";

  useEffect(() => {
    if (!loading) {
      setShowLoaderOverlay(false);
      return;
    }
    const id = setTimeout(() => setShowLoaderOverlay(true), 180);
    return () => clearTimeout(id);
  }, [loading]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setCurrentStep("auth");
    try {
      setCurrentStep("auth");
      const data = await loginRequest(email, password, rememberMe);
      setCurrentStep("session");
      const sessionRes = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessToken: data.accessToken,
          maxAge: data.expiresInSeconds,
        }),
      });
      if (!sessionRes.ok) {
        throw new Error("Impossible d’établir la session.");
      }
      setCurrentStep("redirect");
      const dest =
        from && from.startsWith("/dashboard") ? from : dashboardPathForRole(data.user.role);
      router.replace(dest);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inattendue.");
    } finally {
      setLoading(false);
      setCurrentStep("auth");
    }
  }

  return (
    <>
      {showLoaderOverlay && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 px-4 backdrop-blur-[3px]"
          role="status"
          aria-live="polite"
          aria-label="Connexion en cours"
        >
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-white shadow-2xl">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-teal-500/15">
              <span
                aria-hidden
                className="size-9 animate-spin rounded-full border-4 border-teal-300/25 border-t-teal-300"
              />
            </div>
            <p className="text-center text-base font-semibold">Connexion en cours...</p>
            <p className="mt-1 text-center text-sm text-slate-300">
              Verification des identifiants, creation de session et redirection.
            </p>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full w-1/3 animate-[loaderSlide_1.1s_ease-in-out_infinite] rounded-full bg-teal-300 [@keyframes_loaderSlide{0%{transform:translateX(-130%)}100%{transform:translateX(380%)}}]" />
            </div>
            <ul className="mt-5 space-y-2 text-sm">
              {STEP_ORDER.map((step, idx) => {
                const activeIndex = STEP_ORDER.indexOf(currentStep);
                const done = idx < activeIndex;
                const active = idx === activeIndex;
                return (
                  <li
                    key={step}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-2.5 py-1.5",
                      done
                        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-300"
                        : active
                        ? "border-teal-400/40 bg-teal-500/10 text-teal-100"
                        : "border-white/10 text-slate-300"
                    )}
                  >
                    <span className="inline-flex w-4 justify-center">
                      {done ? (
                        <span aria-hidden className="text-emerald-300">
                          ✓
                        </span>
                      ) : active ? (
                        <span
                          aria-hidden
                          className="size-3 animate-spin rounded-full border border-current border-t-transparent"
                        />
                      ) : (
                        <span aria-hidden className="size-2 rounded-full bg-current/60" />
                      )}
                    </span>
                    <span>{STEP_LABELS[step]}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
      <div
        className={cn(
          "group relative mx-auto w-full max-w-md space-y-8 rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-8 shadow-lg shadow-teal-900/5 transition-all duration-300",
          !loading && "hover:-translate-y-0.5 hover:border-[var(--axia-primary)]/40 hover:shadow-xl"
        )}
        aria-busy={loading}
        aria-live="polite"
      >
      <div className="flex flex-col items-center gap-6 text-center">
        <BrandLogo />
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--axia-ink)]">Connexion</h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--axia-muted)]">
            Bienvenue
            <br />
            Accéder à votre espace
          </p>
        </div>
      </div>

      {expired && (
        <p className="rounded-lg border border-amber-200/80 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-900/30 dark:bg-amber-950/50 dark:text-amber-100">
          Votre session a expiré. Veuillez vous reconnecter.
        </p>
      )}

      <form className="space-y-5" onSubmit={onSubmit} aria-busy={loading}>
        <fieldset disabled={loading} className={cn("space-y-5", loading && "cursor-wait opacity-90")}>
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium text-[var(--axia-ink)]">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputField}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-medium text-[var(--axia-ink)]">
              Mot de passe
            </label>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm text-[var(--axia-muted)]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className={checkbox}
              />
              Se souvenir de moi
            </label>
            <Link
              href="/forgot-password"
              className={cn(linkText, loading && "pointer-events-none opacity-50")}
              aria-disabled={loading}
              tabIndex={loading ? -1 : 0}
            >
              Mot de passe oublié
            </Link>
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
            {loading ? "Connexion en cours..." : "Se connecter"}
          </button>
        </fieldset>
      </form>
      </div>
    </>
  );
}
