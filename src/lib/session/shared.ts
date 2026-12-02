// Sesión real: FastAPI la emite como cookie httpOnly al verificar el MFA y la guarda en Valkey.
// El portal nunca puede leer ni escribir su valor desde JavaScript; solo sabe si existe.
import type { ApiRole, ApiUser, Role, User } from "@/types";

export const SESSION_COOKIE = "lt_session";

export const ROLE_FROM_API: Record<ApiRole, Role> = { analyst: "analista", manager: "gerente", admin: "admin" };
export const ROLE_TO_API: Record<Role, ApiRole> = { analista: "analyst", gerente: "manager", admin: "admin" };

/** El rol de /auth/me es uno de los que el portal tiene. operator (cuenta del integrador) entra solo por la API. */
export function esRolDelPortal(role: unknown): role is ApiRole {
  return typeof role === "string" && Object.hasOwn(ROLE_FROM_API, role);
}

export function toUser(user: ApiUser): User {
  const { idle_timeout_seconds: idle, absolute_expires_in_seconds: absolute } = user;
  const platformAdmin = user.platform_admin === true;
  const hasLimits = typeof idle === "number" && idle > 0 && typeof absolute === "number";
  return {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    role: ROLE_FROM_API[user.role],
    organization_id: user.organization_id,
    organization_name: user.organization_name,
    mfa_enabled: user.mfa_enabled,
    last_login_at: user.last_login_at,
    platform_admin: platformAdmin,
    ...(platformAdmin && user.home_organization_name && { home_organization_name: user.home_organization_name }),
    outside_home: platformAdmin && !!user.home_organization_id && user.home_organization_id !== user.organization_id,
    ...(hasLimits && { session_limits: { idle_timeout_seconds: idle, absolute_expires_in_seconds: absolute } }),
  };
}
