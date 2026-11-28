import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { checkSectionAccess } from "@/components/dashboard/SectionAccess";
import { AssetsCard } from "@/components/screens/detalle/AssetsCard";
import { CategoryBars } from "@/components/screens/detalle/CategoryBars";
import { DomainTabs, domainTabs } from "@/components/screens/detalle/DomainTabs";
import { DnsProvidersCard } from "@/components/screens/detalle/DnsProvidersCard";
import { KriPanel } from "@/components/screens/detalle/KriPanel";
import { RiskGauge } from "@/components/screens/detalle/RiskGauge";
import { ReportButton } from "@/components/screens/shared/ReportButton";
import { SiemExportButton } from "@/components/screens/shared/SiemExportButton";
import { ScanButton } from "@/components/screens/shared/ScanButton";
import { CoverageGapsList } from "@/components/screens/shared/CoverageGapsList";
import { exportBlockReasons, failedScanAt, unscoredLabel } from "@/components/screens/shared/domainState";
import { TEXT_LINK } from "@/components/ui/ActionButton";
import { SeverityBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { CATEGORY_LABELS, MODEL_FALLBACK_LABELS, SCAN_BLOCK_REASON_LABELS, SEVERITY_LABELS } from "@/config/labels";
import { can, canAccessSection } from "@/config/permissions";
import { scanBase } from "@/lib/activosNuevos";
import { coverageIncomplete, noFindingsTitle } from "@/lib/cobertura";
import { formatDate, formatDateTime } from "@/lib/format";
import { ServiceError } from "@/services/errors";
import { getDomainAssets, getDomainFindings, getDomains, getDomainScore, getScans, getScoreHistory } from "@/services/queries";
import type { Severity } from "@/types";
import { tx } from "@/i18n/tx";
import { apiSpanishNote } from "@/components/ui/ApiSpanishNote";

type Props = { params: Promise<{ fqdn: string }> };

const SEVERITIES = Object.keys(SEVERITY_LABELS) as Severity[];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: decodeURIComponent((await params).fqdn) };
}

export default async function DomainDetailPage({ params }: Props) {
  const { user, forbidden } = await checkSectionAccess("detalle");
  if (forbidden) return forbidden;

  const fqdn = decodeURIComponent((await params).fqdn);
  const domains = await getDomains();
  const domain = domains.items.find((d) => d.fqdn === fqdn);
  if (!domain) notFound();

  // Sin la sección Hallazgos (gerente) no se pide /findings, que le responde 403: ve los conteos por severidad de
  // /domains (RC-280).
  const canSeeFindings = canAccessSection(user.role, "hallazgos");
  const [findings, history, assets, scans] = await Promise.all([
    canSeeFindings ? getDomainFindings(fqdn) : Promise.resolve(null),
    getScoreHistory(fqdn),
    getDomainAssets(fqdn),
    // Si /scans falla, el detalle sigue con la fecha del dominio.
    getScans({ domain: fqdn, limit: 5 }).catch((error: unknown) => {
      if (error instanceof ServiceError) return null;
      throw error;
    }),
  ]);
  const score = domain.score !== null ? await getDomainScore(fqdn) : null;
  const points = history.items;
  const delta = points.length >= 2 ? points[points.length - 1]!.score - points[points.length - 2]!.score : null;
  const top = findings?.items.slice(0, 4) ?? [];
  const openTotal = SEVERITIES.reduce((sum, severity) => sum + domain.open_findings[severity], 0);
  const findingsTotal = findings?.total ?? openTotal;
  const hasFindings = findings ? top.length > 0 : openTotal > 0;
  const reasons = domain.scan_eligibility.can_scan ? [] : domain.scan_eligibility.reasons;
  const blocked = reasons.length ? reasons.map((r) => SCAN_BLOCK_REASON_LABELS[r]).join(" · ") : undefined;
  // El reporte solo se frena sin carta vigente, como la API (403). Los demás motivos solo frenan el escaneo.
  const reportBlocked = exportBlockReasons(reasons).map((r) => SCAN_BLOCK_REASON_LABELS[r]).join(" · ") || undefined;

  // /scans?domain trae los 5 más nuevos del dominio (RC-318): un dominio tiene a lo más un escaneo activo, así que entre
  // ellos está el último terminado. El filtro queda por si la API todavía no filtra y devuelve los de toda la empresa.
  const ownScans = scans?.items.filter((s) => s.domain === fqdn) ?? [];
  const running = ownScans[0]?.status === "queued" || ownScans[0]?.status === "running";
  const failedAt = failedScanAt(domain, ownScans.find((s) => s.finished_at));
  // Si el escaneo fallido también calculó el riesgo (misma fecha), no hay un riesgo anterior que nombrar.
  const riskAt = domain.last_scan_at && (!failedAt || Date.parse(domain.last_scan_at) < Date.parse(failedAt)) ? domain.last_scan_at : null;
  // Sin score, el mismo estado que la tabla Dominios: «Sin autorización», «Vencido»... o «Sin escaneo completo» si está autorizado.
  const unscored = unscoredLabel(domain);
  const subtitle = [
    running ? tx("Escaneo en curso") : null,
    failedAt ? tx("Último escaneo: {0}, falló", formatDateTime(failedAt)) : null,
    riskAt
      ? `${failedAt ? tx("Último con riesgo") : tx("Último escaneo")}: ${formatDateTime(riskAt)}`
      : failedAt
        ? null
        : domain.score === null
          ? unscored
          : tx("Sin fecha de escaneo"),
    domain.authorization.valid_until
      ? `${domain.authorization.status === "expired" ? tx("Venció el") : tx("Autorizado hasta")} ${formatDate(domain.authorization.valid_until)}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const pendingNote = [
    running
      ? tx("Hay un escaneo en curso: el riesgo se calcula al cerrarlo.")
      : failedAt
        ? tx("El último escaneo falló antes de calcular el riesgo.")
        : tx("El riesgo se calcula al cerrar un escaneo; uno que se cae antes no lo calcula."),
    hasFindings
      ? tx("Abajo están {0} que alcanzaron a registrar las fuentes.", findings ? tx("los hallazgos") : tx("los conteos de los hallazgos"))
      : "",
    tx("Solo se puede escanear con autorización vigente y registro TXT verificado."),
  ]
    .filter(Boolean)
    .join(" ");

  const topFindings = !findings ? (
    <Card title={tx("Hallazgos abiertos por severidad")}>
      {openTotal === 0 ? (
        <EmptyState title={noFindingsTitle(coverageIncomplete(score))} />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SEVERITIES.map((severity) => (
            <li key={severity} className="flex items-center justify-between gap-2 rounded-md border border-lt-border px-3 py-2.5">
              <SeverityBadge severity={severity} />
              <span className="tabular-nums text-lg text-lt-text">{domain.open_findings[severity]}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  ) : (
    <Card
      title={tx("Hallazgos más críticos")}
      description={apiSpanishNote()}
      padded={false}
      action={
        canSeeFindings && findings.total > 0 ? (
          <Link href={`/dashboard/hallazgos?dominio=${encodeURIComponent(fqdn)}`} className={TEXT_LINK}>
            {findings.total === 1 ? tx("Ver el hallazgo") : tx("Ver los {0} hallazgos", findings.total)}
          </Link>
        ) : undefined
      }
    >
      {top.length === 0 ? (
        // Con cobertura parcial nunca dice que no hay hallazgos: solo que no los hay en las fuentes que respondieron (RC-229).
        <EmptyState title={noFindingsTitle(coverageIncomplete(score))} />
      ) : (
        <ul>
          {top.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-lt-border px-5 py-3.5 first:border-t-0">
              <span className="min-w-0 flex-1 text-sm text-lt-text">{f.title}</span>
              <span className="w-36 text-xs text-lt-muted">{CATEGORY_LABELS[f.category]}</span>
              <SeverityBadge severity={f.severity} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={[{ label: tx("Dashboard"), href: "/dashboard" }, { label: fqdn }]}
        title={<span className="tabular-nums">{fqdn}</span>}
        description={subtitle}
        actions={
          <>
            {can(user.role, "request_report") && (
              <ReportButton key={fqdn} domain={fqdn} disabledReason={reportBlocked} technical={canSeeFindings} />
            )}
            {can(user.role, "request_report") && <SiemExportButton key={`siem-${fqdn}`} domain={fqdn} />}
            {can(user.role, "request_scan") && <ScanButton domains={domains.items} fixedDomain={fqdn} label={tx("Escanear ahora")} />}
          </>
        }
      />
      <DomainTabs tabs={domainTabs(fqdn, findingsTotal, "resumen", canSeeFindings, domain.score !== null, coverageIncomplete(score))} />

      {blocked && (
        <InlineAlert tone="warning">{tx("Este dominio no se puede escanear")}{reportBlocked ? tx(" ni exportar") : ""}: {blocked}.</InlineAlert>
      )}

      {score ? (
        <>
          <KriPanel kris={score.kris} subcategories={score.subcategories} mapVersion={score.kri_map_version} />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
            <Card title={tx("Riesgo global")}>
              <div className="py-2">
                <RiskGauge
                  score={score.score}
                  band={score.band}
                  grade={score.grade}
                  partial={coverageIncomplete(score)}
                  delta={delta}
                  reason={score.reason}
                  previousReason={points.length >= 2 ? points[points.length - 2]!.reason : null}
                />
              </div>
              <p className="mt-3 text-center text-xs text-lt-muted">
                {tx("Calculado con")}{" "}{score.method === "ml" ? tx("el modelo de ML{0}", score.model_version ? ` ${score.model_version}` : "") : "reglas"}
                {score.method === "rules" && score.model_fallback_reason
                  ? `: ${MODEL_FALLBACK_LABELS[score.model_fallback_reason] ?? score.model_fallback_reason}`
                  : ""}
                .
              </p>
              {score.floor_applied && (
                <InlineAlert tone="warning" className="mt-4">
                  {score.critical_open === 1
                    ? tx("Subido a {0} por 1 hallazgo crítico vigente; la suma ponderada da {1}.", score.floor, score.weighted)
                    : tx("Subido a {0} por {1} hallazgos críticos vigentes; la suma ponderada da {2}.", score.floor, score.critical_open, score.weighted)}
                </InlineAlert>
              )}
            </Card>
            <Card title={tx("Riesgo por categoría")} action="Ponderación configurable">
              <CategoryBars categories={score.categories} subcategories={score.subcategories} kris={score.kris} />
              {coverageIncomplete(score) && (
                <InlineAlert tone="warning" className="mt-5">
                  {tx("Cobertura parcial: alguna fuente falló o no corrió, revisó solo una parte de sus repos o IP, o hay reglas que las fuentes actuales todavía no pueden revisar. El score y su letra pueden estar incompletos.")}<CoverageGapsList gaps={score.coverage_gaps} />
                </InlineAlert>
              )}
            </Card>
          </div>
          {topFindings}
        </>
      ) : (
        <>
          <Card>
            <EmptyState title={unscored}>{pendingNote}</EmptyState>
          </Card>
          {hasFindings && topFindings}
        </>
      )}

      <DnsProvidersCard assets={assets.items} dominio={fqdn} />
      <AssetsCard assets={assets.items} base={scans ? scanBase(scans.items, fqdn, scans.total) : null} />
    </div>
  );
}
