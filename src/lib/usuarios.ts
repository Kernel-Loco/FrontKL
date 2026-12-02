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

/**
 * El motivo como lo guarda la API (BackKL cirdan/auth/cuentas.py motivo_valido): quita lo que Python no da por
 * imprimible (control, formato, sin asignar y los separadores que no son el espacio normal) y junta los espacios.
 */
export function motivoLimpio(texto: string): string {
  return texto.replace(/[\p{C}\p{Zl}\p{Zp}]|(?! )\p{Zs}/gu, "").split(" ").filter(Boolean).join(" ");
}

/** El largo en caracteres (puntos de código), igual que len() en Python: un emoji cuenta uno. */
export function largoMotivo(texto: string): number {
  return [...motivoLimpio(texto)].length;
}

export function motivoValido(texto: string): boolean {
  const largo = largoMotivo(texto);
  return largo >= MOTIVO_MINIMO && largo <= MOTIVO_MAXIMO;
}
