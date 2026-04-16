import { Suspense } from "react";
import { ResetPasswordForm } from "./ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col justify-center px-4 py-12">
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-md rounded-2xl border border-[var(--axia-border)] bg-[var(--axia-card)] p-8 text-center text-sm text-[var(--axia-muted)] animate-pulse">
            Chargement…
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
