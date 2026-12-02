// Lecturas del portal contra la API v1 de FastAPI (RC-17). Solo desde el servidor (páginas y
// layouts): la cookie de sesión viaja sola y RLS deja ver solo los datos de tu empresa.
// Las acciones de los botones (escanear, registrar, explicación) están en domainService.ts y
// scanService.ts, que corren en el navegador.
import { apiGet } from "@/lib/apiServer";
import { toOrgUser } from "@/lib/usuarios";
import type {
  ApiOrgUser,
  AuditEntry,
  OrgUser,
  TeamsIntegration,
  Asset,
  ActionPlan,
  PlanGrouping,
  ApiKey,
  Domain,
  DomainFindings,
  DomainRemediation,
  DomainScore,
  FindingStatusFilter,
  ListResponse,
  OrganizationAssets,
  Scan,
  ScoreHistory,
  ScoringWeights,
  SignatureRequestList,
  SourceSetting,
  TxtVerification,
} from "@/types";

const path = (fqdn: string) => encodeURIComponent(fqdn);

export const getDomains = () => apiGet<ListResponse<Domain>>("/domains");

export const getApiKeys = () => apiGet<ListResponse<ApiKey>>("/api-keys");

/** Usuarios de la empresa (solo Admin). */
export async function getUsers(): Promise<ListResponse<OrgUser>> {
  const response = await apiGet<ListResponse<ApiOrgUser>>("/users");
  return { items: response.items.map(toOrgUser), total: response.total };
}

/** Bitácora de la empresa, de la más nueva a la más vieja (solo Admin). La API da hasta 1000 por página. */
export const getAuditLog = (limit = 500, offset = 0) =>
  apiGet<ListResponse<AuditEntry>>(`/audit-log?limit=${limit}${offset > 0 ? `&offset=${offset}` : ""}`);

/** El canal de Teams de la empresa, sin la URL del flujo (solo Admin). */
export const getTeamsIntegration = () => apiGet<TeamsIntegration>("/integrations/teams");

/** Hallazgos abiertos por omisión. Con `estado`, los de ese estado de triage o todos (RC-133). */
export const getDomainFindings = (fqdn: string, estado: FindingStatusFilter = "open") =>
  apiGet<DomainFindings>(`/domains/${path(fqdn)}/findings${estado === "open" ? "" : `?estado=${estado}`}`);

/** Tiempo medio de remediación y porcentaje de cerrados del dominio (RC-133). */
export const getDomainRemediation = (fqdn: string) => apiGet<DomainRemediation>(`/domains/${path(fqdn)}/remediation`);

export const getDomainScore = (fqdn: string) => apiGet<DomainScore>(`/domains/${path(fqdn)}/score`);

export const getScoreHistory = (fqdn: string) => apiGet<ScoreHistory>(`/domains/${path(fqdn)}/score/history`);

export const getActionPlan = (fqdn: string, agrupar: PlanGrouping = "regla") =>
  apiGet<ActionPlan>(`/domains/${path(fqdn)}/action-plan${agrupar === "activo" ? "?agrupar=activo" : ""}`);

export const getDomainAssets = (fqdn: string) => apiGet<ListResponse<Asset>>(`/domains/${path(fqdn)}/assets`);

/**
 * Inventario de toda la empresa (RC-231). `query` sale de consultaActivos() (src/lib/filtrosActivos.ts): domain, type,
 * q, limit y offset. `total` cuenta todos los del filtro, no solo la página.
 */
export const getAssets = (query: string) => apiGet<OrganizationAssets>(query ? `/assets?${query}` : "/assets");

/** Solo Admin. */
export const getTxtVerifications = () => apiGet<ListResponse<TxtVerification>>("/domains/txt");

/** Cartas mandadas a firmar con Mifiel y el modo de la API (RC-211, solo Admin). */
export const getSignatureRequests = () => apiGet<SignatureRequestList>("/signature-requests");

export const getScoringWeights = () => apiGet<ScoringWeights>("/scoring/weights");

/** Fuentes con su estado global y el de la empresa (RC-235). Solo Admin. */
export const getSources = () => apiGet<ListResponse<SourceSetting>>("/sources");

/**
 * Provisional: aún no está en el contrato #21. Del más nuevo al más viejo. Sin `domain`, los de toda la empresa.
 * `limit` va de 1 a 100 (la API da 50 sin él) y `total` cuenta todos los del filtro, no solo la página (RC-318).
 */
export const getScans = ({ domain, limit, offset }: { domain?: string; limit?: number; offset?: number } = {}) => {
  const query = new URLSearchParams();
  if (domain !== undefined) query.set("domain", domain);
  if (limit !== undefined) query.set("limit", String(limit));
  if (offset !== undefined) query.set("offset", String(offset));
  const qs = query.toString();
  return apiGet<ListResponse<Scan>>(qs ? `/scans?${qs}` : "/scans");
};
