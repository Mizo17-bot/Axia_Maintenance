/** Extrait un message lisible depuis une réponse JSON d’API ASP.NET ou similaire. */
export function parseApiErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback;
  const o = payload as Record<string, unknown>;
  if (typeof o.message === "string" && o.message.trim()) return o.message;
  if (typeof o.detail === "string" && o.detail.trim()) return o.detail;
  if (typeof o.title === "string" && o.title.trim()) return o.title;
  const errors = o.errors;
  if (errors && typeof errors === "object" && errors !== null) {
    const errs = errors as Record<string, unknown>;
    for (const key of Object.keys(errs)) {
      const v = errs[key];
      if (Array.isArray(v) && v.length > 0 && typeof v[0] === "string") {
        return v[0].includes(key) ? v[0] : `${key}: ${v[0]}`;
      }
      if (typeof v === "string") return v;
    }
  }
  return fallback;
}
