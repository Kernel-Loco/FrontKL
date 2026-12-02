// Acciones de administración desde el navegador (solo Admin): canal de Teams y verificación de la bitácora. Las
// lecturas de las páginas están en queries.ts.
import { apiClient } from "@/lib/apiClient";
import { mockDelay } from "@/lib/mock";
import { mockSettings } from "@/mocks/api/provisional";
import type { AuditVerification, Integration, IntegrationRequest, ListResponse, TeamsIntegration, TeamsTestResult } from "@/types";
import { ServiceError } from "./errors";
import { tx } from "@/i18n/tx";

/** Conecta o cambia el canal de Teams con la URL del flujo de Workflows. La API guarda la URL cifrada. */
export const setTeamsIntegration = (url: string, enabled = true) =>
  apiClient.put<TeamsIntegration>("/integrations/teams", { url, enabled });

/** Desconecta el canal de Teams y borra la URL guardada. */
export const removeTeamsIntegration = () => apiClient.delete<void>("/integrations/teams");

/** Manda una tarjeta de prueba al canal de Teams. */
export const testTeamsIntegration = () => apiClient.post<TeamsTestResult>("/integrations/teams/test");

/** Recalcula la cadena de hashes de la bitácora. */
export const verifyAuditLog = () => apiClient.get<AuditVerification>("/audit-log/verify");

// Otras integraciones (webhook firmado, SIEM por CEF y correo). Siguen simuladas y con su aviso en pantalla hasta que la
// API que despliega la VM las tenga: el SIEM por CEF ya está en BackKL dev (cirdan/api/siem_cef.py).
export async function getIntegrations(): Promise<ListResponse<Integration>> {
  // TODO: conectar con backend → GET /integrations
  await mockDelay(250);
  return { items: structuredClone(mockSettings.integrations), total: mockSettings.integrations.length };
}

export async function createIntegration(request: IntegrationRequest): Promise<Integration> {
  // TODO: conectar con backend → POST /integrations
  await mockDelay(600);
  if (!request.name.trim()) throw new ServiceError("invalid", tx("Ponle un nombre al webhook."));
  if (request.kind !== "email" && !/^https:\/\/[^\s]+$/.test(request.endpoint)) {
    throw new ServiceError("invalid", tx("La URL debe empezar con https://."));
  }
  if (request.events.length === 0) throw new ServiceError("invalid", tx("Elige al menos un evento."));
  return { id: crypto.randomUUID(), enabled: true, ...request, name: request.name.trim() };
}

export async function setIntegrationEnabled(id: string, enabled: boolean): Promise<Integration> {
  // TODO: conectar con backend → PATCH /integrations/{id} { enabled }
  await mockDelay(300);
  const integration = mockSettings.integrations.find((i) => i.id === id);
  if (!integration) throw new ServiceError("not_found", tx("Webhook no encontrado."));
  return { ...structuredClone(integration), enabled };
}
