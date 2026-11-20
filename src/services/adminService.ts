// Acciones de administración desde el navegador (solo Admin): canal de Teams y verificación de la bitácora. Las
// lecturas de las páginas están en queries.ts.
import { apiClient } from "@/lib/apiClient";
import type { AuditVerification, TeamsIntegration, TeamsTestResult } from "@/types";

/** Conecta o cambia el canal de Teams con la URL del flujo de Workflows. La API guarda la URL cifrada. */
export const setTeamsIntegration = (url: string, enabled = true) =>
  apiClient.put<TeamsIntegration>("/integrations/teams", { url, enabled });

/** Desconecta el canal de Teams y borra la URL guardada. */
export const removeTeamsIntegration = () => apiClient.delete<void>("/integrations/teams");

/** Manda una tarjeta de prueba al canal de Teams. */
export const testTeamsIntegration = () => apiClient.post<TeamsTestResult>("/integrations/teams/test");

/** Recalcula la cadena de hashes de la bitácora. */
export const verifyAuditLog = () => apiClient.get<AuditVerification>("/audit-log/verify");
