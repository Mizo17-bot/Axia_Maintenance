export const AUTH_COOKIE = "axia_token";

export const Roles = {
  Admin: "Admin",
  Technicien: "Technicien",
  Manager: "Manager",
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];
