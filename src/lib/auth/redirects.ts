import { Roles, type Role } from "./constants";

export function dashboardPathForRole(role: string): string {
  switch (role) {
    case Roles.Admin:
      return "/dashboard/admin";
    case Roles.Technicien:
      return "/dashboard/interventions";
    case Roles.Manager:
      return "/dashboard/stats";
    default:
      return "/dashboard";
  }
}

export function canAccessPath(role: string, pathname: string): boolean {
  if (pathname === "/dashboard") return true;

  if (pathname.startsWith("/dashboard/admin"))
    return role === Roles.Admin;

  if (pathname.startsWith("/dashboard/interventions"))
    return role === Roles.Admin || role === Roles.Technicien;

  if (pathname.startsWith("/dashboard/stats"))
    return role === Roles.Admin || role === Roles.Manager;

  return false;
}
