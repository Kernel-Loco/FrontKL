import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { checkSectionAccess } from "@/components/dashboard/SectionAccess";
import { DomainTabs, domainTabs } from "@/components/screens/detalle/DomainTabs";
import { CompareScans } from "@/components/screens/historico/CompareScans";
import { Delta } from "@/components/screens/historico/Delta";
import { ReportsCard } from "@/components/screens/historico/ReportsCard";
import { ScoreChart } from "@/components/screens/historico/ScoreChart";
import { DomainPicker } from "@/components/screens/shared/DomainPicker";
import { ReportButton } from "@/components/screens/shared/ReportButton";
import { DataExport } from "@/components/screens/shared/DataExport";
import { scoredDomains } from "@/components/screens/shared/domainState";
import { AvisoSimulado } from "@/components/ui/AvisoSimulado";
import { Card, TableWrap, TD, TH, TR } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { BAND_LABELS, SCORE_METHOD_LABELS, SCORE_REASON_LABELS, scoreMethodText } from "@/config/labels";
import { can, canAccessSection, SECTIONS } from "@/config/permissions";
import { lastScanSummary, latestScan, weeklyChangeNotes } from "@/lib/cambiosSemanales";
import { formatDate } from "@/lib/format";
import { coverageIncomplete } from "@/lib/cobertura";
import { getDomainFindings, getDomains, getDomainScore, getScoreHistory } from "@/services/queries";
import { getReports } from "@/services/reportService";
import { tx } from "@/i18n/tx";

export const metadata: Metadata = { title: SECTIONS.historico.label };

type Props = { searchParams: Promise<{ dominio?: string | string[] }> };

export default async function HistoricoPage({ searchParams }: Props) {
  const { user, forbidden } = await checkSectionAccess("historico");
  if (forbidden) return forbidden;

  const [domainResponse, reports] = await Promise.all([getDomains(), getReports()]);
  const domains = domainResponse.items;
  const options = scoredDomains(domains).map((d) => d.fqdn);
  const { dominio } = await searchParams;
  const fqdn = typeof dominio === "string" && options.includes(dominio) ? dominio : options[0];
  const canReport = can(user.role, "request_report");
  // Los reportes siguen simulados: solo se muestran los de los dominios de tu empresa.
  const orgReports = reports.items.filter((r) => r.domain === null || domains.some((d) => d.fqdn === r.domain));
  if (!fqdn) {
    return (
      <div className="space-y-8">
        <PageHeader title={tx("Histórico de escaneos")} />
        <AvisoSimulado datos={["getReports"]} datosDe={tx("la tarjeta Reportes")} />
        <ReportsCard reports={orgReports} />
      </div>
    );
  }

  // La pestaña Hallazgos usa la cobertura del último score, como el detalle: coverage_gaps cuenta aunque partial_coverage
  // sea false (RC-229).
  // Sin la sección Hallazgos (gerente) no se pide /findings, que le responde 403, y la pestaña no se muestra (RC-280).
  const canSeeFindings = canAccessSection(user.role, "hallazgos");
  const [history, findings, score] = await Promise.all([
    getScoreHistory(fqdn),
    canSeeFindings ? getDomainFindings(fqdn) : Promise.resolve(null),
    getDomainScore(fqdn),
  ]);
  const points = history.items;
  const scanCount = points.filter((point) => point.reason === "scan").length;
  const correctionCount = points.filter((point) => point.reason === "correction").length;
  const recalcCount = points.length - scanCount - correctionCount;
  const countParts = [
    `${scanCount} ${scanCount === 1 ? tx("escaneo") : tx("escaneos")}`,
    ...(recalcCount > 0 ? [`${recalcCount} ${recalcCount === 1 ? tx("recálculo") : tx("recálculos")}`] : []),
    ...(correctionCount > 0 ? [`${correctionCount} ${correctionCount === 1 ? tx("corrección") : tx("correcciones")}`] : []),
  ];
  const newestFirst = points.map((p, i) => ({ point: p, change: i > 0 ? p.score - points[i - 1]!.score : 0, first: i === 0 })).reverse();
  const hasPartialCoverage = points.some((point) => point.partial_coverage);
  // Activo nuevo, hallazgo nuevo o inventario más de 20 % arriba frente al escaneo anterior (#37, RC-73).
  const lastScan = latestScan(points);
  const lastScanNotes = weeklyChangeNotes(lastScan?.weekly_changes ?? null);
  const exportRows = points.map((point) => ({
    score_id: point.score_id,
    domain: fqdn,
    computed_at: point.computed_at,
    score: point.score,
    band: BAND_LABELS[point.band],
    weighted: point.weighted,
    floor: point.floor,
    floor_applied: point.floor_applied,
    critical_open: point.critical_open,
    method: SCORE_METHOD_LABELS[point.method],
    model_version: point.model_version,
    model_fallback_reason: point.model_fallback_reason,
    rule_set_version: point.rule_set_version,
    reason: point.reason,
    partial_coverage: point.partial_coverage,
    new_findings: point.reason !== "scan" ? null : point.new_findings,
    resolved_findings: point.reason !== "scan" ? null : point.resolved_findings,
    weekly_changes: point.weekly_changes ?? null,
    categories: point.categories,
  }));
  const canOpenDetail = canAccessSection(user.role, "detalle");
  const domainReports = orgReports.filter((r) => r.domain === fqdn || r.domain === null);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={[{ label: fqdn, href: canOpenDetail ? `/dashboard/dominios/${fqdn}` : undefined }, { label: tx("Histórico") }]}
        title={tx("Histórico de escaneos")}
        actions={(
          <>
            {/* key: al cambiar de dominio con el selector se monta otro botón, sin el mensaje ni la descarga del anterior. */}
            {canReport && <ReportButton key={fqdn} domain={fqdn} technical={canSeeFindings} />}
            <DomainPicker domains={options} value={fqdn} />
          </>
        )}
      />
      <AvisoSimulado datos={["getReports"]} datosDe={tx("la tarjeta Reportes")} />
      {canOpenDetail && <DomainTabs tabs={domainTabs(fqdn, findings?.total ?? 0, "historico", canSeeFindings, true, coverageIncomplete(score))} />}

      {hasPartialCoverage && (
        <InlineAlert tone="warning">
          <strong>{tx("Cobertura parcial.")}</strong> {" "}{tx("En algunos escaneos alguna fuente falló, revisó solo una parte de sus repos o IP, o hay reglas que las fuentes actuales todavía no pueden revisar. Sus conteos de hallazgos nuevos y resueltos solo cuentan lo que el escaneo sí revisó.")}</InlineAlert>
      )}

      <Card
        title={tx("Riesgo global en el tiempo")}
        action={(
          <div className="flex flex-wrap items-center justify-end gap-3">
            <span>
              {countParts.length > 1 ? `${countParts.slice(0, -1).join(", ")} y ${countParts.at(-1)}` : countParts[0]}
            </span>
            <DataExport filename={`historico-${fqdn}`} rows={exportRows} />
          </div>
        )}
      >
        {points.length > 0 ? <ScoreChart points={points} /> : <EmptyState title={tx("Sin escaneos todavía")} />}
      </Card>

      {lastScan && (
        <InlineAlert tone={lastScanNotes.length > 0 ? "warning" : "info"}>
          <strong>{tx("Cambios del último escaneo (")}{formatDate(lastScan.computed_at)}).</strong>{" "}
          {lastScanSummary(lastScan)}
        </InlineAlert>
      )}

      {points.length > 0 && (
        <div className={`grid grid-cols-1 items-start gap-6 ${canSeeFindings ? "xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : ""}`}>
          <Card title={tx("Escaneos")} padded={false}>
            <TableWrap>
              <table className="w-full min-w-[680px]">
                <thead>
                  <tr>
                    <th scope="col" className={TH}>{tx("Fecha")}</th>
                    <th scope="col" className={TH}>{tx("Riesgo")}</th>
                    <th scope="col" className={TH}>{tx("Cambio")}</th>
                    <th scope="col" className={TH}>{tx("Nuevos")}</th>
                    <th scope="col" className={TH}>{tx("Resueltos")}</th>
                    <th scope="col" className={TH}>{tx("Método")}</th>
                    <th scope="col" className={TH}>{tx("Cobertura")}</th>
                    <th scope="col" className={TH}>{tx("Versión de pesos")}</th>
                  </tr>
                </thead>
                <tbody>
                  {newestFirst.map(({ point, change, first }, i) => (
                    <tr key={point.score_id} className={`${TR} ${i === 0 ? "bg-lt-nav/50" : ""}`}>
                      <td className={`${TD} whitespace-nowrap`}>
                        {formatDate(point.computed_at)}
                        {point.reason !== "scan" && (
                          <span className="block whitespace-normal text-xs text-lt-muted">{SCORE_REASON_LABELS[point.reason]}</span>
                        )}
                        {weeklyChangeNotes(point.weekly_changes ?? null).map((note) => (
                          <span key={note.kind} className="mt-1 block whitespace-normal text-xs text-lt-amber">{note.text}</span>
                        ))}
                      </td>
                      <td className={`${TD} font-semibold tabular-nums`}>{point.score}</td>
                      <td className={TD}>{first || point.reason === "correction" ? <span className="text-lt-faint">—</span> : <Delta value={change} />}</td>
                      <td className={`${TD} tabular-nums`}>{point.reason !== "scan" ? "—" : (point.new_findings ?? "—")}</td>
                      <td className={`${TD} tabular-nums`}>{point.reason !== "scan" ? "—" : (point.resolved_findings ?? "—")}</td>
                      <td className={`${TD} text-xs text-lt-muted`}>
                        {scoreMethodText(point.method, point.model_version, point.model_fallback_reason)}
                      </td>
                      <td className={TD}>
                        {point.partial_coverage ? (
                          <span className="rounded-sm border border-lt-amber/30 bg-lt-amber/10 px-2 py-1 text-xs text-lt-amber">{tx("Parcial")}</span>
                        ) : (
                          <span className="text-xs text-lt-muted">{tx("Completa")}</span>
                        )}
                      </td>
                      {/* Con qué juego de pesos se calculó cada punto, no solo en el CSV (RC-62) */}
                      <td className={`${TD} tabular-nums`}>{point.rule_set_version ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </Card>
          {/* La comparación lista los hallazgos uno por uno y /score/compare le responde 403 al gerente (RC-280). */}
          {!canSeeFindings ? null : points.length >= 2 ? (
            <CompareScans key={fqdn} domain={fqdn} points={points} />
          ) : (
            <Card title={tx("Comparar escaneos")}>
              <p className="text-sm text-lt-muted">{tx("Se necesitan al menos dos escaneos para comparar.")}</p>
            </Card>
          )}
        </div>
      )}

      <ReportsCard reports={domainReports} />
    </div>
  );
}
