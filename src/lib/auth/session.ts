import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { AUTH_COOKIE } from "@/lib/auth/constants";

const issuer = "AxiaMaintenance";
const audience = "AxiaMaintenanceClients";

export type SessionPayload = {
  sub: string;
  email: string;
  role: string;
  /** Spécialités technicien (depuis le JWT), vide pour les autres rôles. */
  specialties: string[];
};

export async function getSession(): Promise<SessionPayload | null> {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;

  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      issuer,
      audience,
    });
    const sub = typeof payload.sub === "string" ? payload.sub : "";
    const email = typeof payload.email === "string" ? payload.email : "";
    const role = typeof payload.role === "string" ? payload.role : "";
    if (!sub || !role) return null;

    let specialties: string[] = [];
    const raw = payload.specialties;
    if (typeof raw === "string" && raw.length > 0) {
      try {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          specialties = parsed.filter((x): x is string => typeof x === "string");
        }
      } catch {
        /* ignore */
      }
    }

    return { sub, email, role, specialties };
  } catch {
    return null;
  }
}
