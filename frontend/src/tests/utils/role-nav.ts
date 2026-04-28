import type { UserRole } from "../../types/auth";

const navItemsByPath = [
  { path: "/dashboard", roles: ["admin", "hr", "employee"] },
  { path: "/employees", roles: ["admin", "hr"] },
  { path: "/courses", roles: ["admin", "hr", "employee"] },
  { path: "/test", roles: ["employee"] },
  { path: "/reports", roles: ["admin", "hr"] },
  { path: "/profile", roles: ["admin", "hr", "employee"] }
] satisfies Array<{ path: string; roles: UserRole[] }>;

export function getVisibleRoleNavPaths(role: UserRole | null | undefined): string[] {
  if (!role) {
    return [];
  }

  return navItemsByPath
    .filter((item) => item.roles.includes(role))
    .map((item) => item.path);
}
