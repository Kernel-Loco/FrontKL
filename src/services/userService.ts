// Usuarios de la organización: cambio de rol o baja (PATCH /api/v1/users/{id}, solo Admin). La lista se lee en el
// servidor (queries.ts). Invitar usuarios todavía no está en la API: el portal no lo ofrece.
import { apiClient } from "@/lib/apiClient";
import { ROLE_TO_API } from "@/lib/session/shared";
import { motivoLimpio, toOrgUser } from "@/lib/usuarios";
import type { ApiOrgUser, OrgUser, Role, UserChangeRequest } from "@/types";

export async function changeUserRole(userId: string, role: Role, reason: string): Promise<OrgUser> {
  const body: UserChangeRequest = { role: ROLE_TO_API[role], reason: motivoLimpio(reason) };
  return toOrgUser(await apiClient.patch<ApiOrgUser>(`/users/${encodeURIComponent(userId)}`, body));
}

export async function setUserActive(userId: string, isActive: boolean, reason: string): Promise<OrgUser> {
  const body: UserChangeRequest = { is_active: isActive, reason: motivoLimpio(reason) };
  return toOrgUser(await apiClient.patch<ApiOrgUser>(`/users/${encodeURIComponent(userId)}`, body));
}
