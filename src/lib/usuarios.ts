// Usuarios de la empresa como los da la API (BackKL cirdan/api/usuarios.py) y como los pinta el portal.
// Sin dependencias del servidor: lo usan la página (lista) y el navegador (cambio de rol o baja).
import { ROLE_FROM_API } from "@/lib/session/shared";
import type { ApiOrgUser, ApiRole, OrgUser } from "@/types";

/** El rol de la API pasa a su nombre del portal. Un rol que el portal no administra (operator) queda en `null`. */
export function toOrgUser(user: ApiOrgUser): OrgUser {
  const role = Object.hasOwn(ROLE_FROM_API, user.role) ? ROLE_FROM_API[user.role as ApiRole] : null;
  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role,
    mfa_enabled: user.mfa_enabled,
    is_active: user.is_active,
    last_login_at: user.last_login_at,
  };
}

export const MOTIVO_MINIMO = 3;
export const MOTIVO_MAXIMO = 300;

/** El motivo como lo guarda la API: sin caracteres de control y con los espacios juntos. */
export function motivoLimpio(texto: string): string {
  return texto.replace(/[\x00-\x1f\x7f]/g, " ").split(/\s+/).filter(Boolean).join(" ");
}

export function motivoValido(texto: string): boolean {
  const limpio = motivoLimpio(texto);
  return limpio.length >= MOTIVO_MINIMO && limpio.length <= MOTIVO_MAXIMO;
}
