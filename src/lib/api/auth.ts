import { parseApiErrorMessage } from "@/lib/api/parse-api-error";

const base = () => process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5288";

export type AuthUser = {
  id: string;
  email: string;
  role: string;
  specialties?: string[];
};

export type AuthSuccess = {
  accessToken: string;
  expiresInSeconds: number;
  user: AuthUser;
};

export async function loginRequest(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<AuthSuccess> {
  const res = await fetch(`${base()}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, rememberMe }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? "Connexion impossible.");
  }
  return res.json();
}

export async function registerRequest(
  email: string,
  password: string
): Promise<AuthSuccess> {
  const res = await fetch(`${base()}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? "Inscription impossible.");
  }
  return res.json();
}

export type ForgotPasswordResult = {
  message: string;
  resetUrl?: string | null;
};

export async function forgotPasswordRequest(email: string): Promise<ForgotPasswordResult> {
  const res = await fetch(`${base()}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fallback = `Demande impossible (HTTP ${res.status}). Vérifiez que l’API est démarrée, à jour, et joignable à ${base()}.`;
    throw new Error(parseApiErrorMessage(payload, fallback));
  }
  return payload as ForgotPasswordResult;
}

export async function resetPasswordRequest(token: string, newPassword: string): Promise<void> {
  const res = await fetch(`${base()}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, newPassword }),
  });
  if (res.ok) return;
  const payload = await res.json().catch(() => ({}));
  const fallback = `Réinitialisation impossible (HTTP ${res.status}). Vérifiez que l’API est démarrée, à jour, et joignable à ${base()}.`;
  throw new Error(parseApiErrorMessage(payload, fallback));
}
