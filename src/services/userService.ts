// Usuarios de la organización: cambio de rol o baja (PATCH /api/v1/users/{id}, solo Admin). La lista se lee en el
// servidor (queries.ts). Invitar usuarios todavía no está en la API: sigue simulado, con su aviso en pantalla.
import { apiClient } from "@/lib/apiClient";
import { mockDelay } from "@/lib/mock";
import { ROLE_TO_API } from "@/lib/session/shared";
import { motivoLimpio, toOrgUser } from "@/lib/usuarios";
import { mockUsers } from "@/mocks/api/provisional";
import type { ApiOrgUser, InviteRequest, OrgUser, Role, UserChangeRequest } from "@/types";
import { ServiceError } from "./errors";
import { tx } from "@/i18n/tx";

export async function inviteUser(request: InviteRequest): Promise<OrgUser> {
  // TODO: conectar con backend → POST /users/invitations
  await mockDelay(600);
  if (mockUsers.items.some((u) => u.email === request.email)) {
    throw new ServiceError("duplicate", tx("Ya existe un usuario con ese correo."));
  }
  return { id: `u-${Date.now()}`, ...request, mfa_enabled: false, is_active: false, last_login_at: null };
}

export async function changeUserRole(userId: string, role: Role, reason: string): Promise<OrgUser> {
  const body: UserChangeRequest = { role: ROLE_TO_API[role], reason: motivoLimpio(reason) };
  return toOrgUser(await apiClient.patch<ApiOrgUser>(`/users/${encodeURIComponent(userId)}`, body));
}

export async function setUserActive(userId: string, isActive: boolean, reason: string): Promise<OrgUser> {
  const body: UserChangeRequest = { is_active: isActive, reason: motivoLimpio(reason) };
  return toOrgUser(await apiClient.patch<ApiOrgUser>(`/users/${encodeURIComponent(userId)}`, body));
}
