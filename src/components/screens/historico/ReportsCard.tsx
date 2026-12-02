import { Badge } from "@/components/ui/Badge";
import { Card, TableWrap, TD, TH, TR } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { BAND_LABELS, SCAN_BLOCK_REASON_LABELS } from "@/config/labels";
import { formatDateTime } from "@/lib/format";
import { exportBlockReasons } from "@/components/screens/shared/domainState";
import { ReportButton } from "@/components/screens/shared/ReportButton";
import type { Domain } from "@/types";
import { tx } from "@/i18n/tx";

/**
 * Reportes de los dominios de la empresa (RC-129). La API no guarda reportes: el ejecutivo (#45, RC-70) y el técnico
 * (#46, RC-81) se arman al momento con GET /domains/{fqdn}/report y /report/technical. Por eso cada renglón es un
 * dominio con score, con la fecha del último escaneo que cubre y si la carta vigente deja descargarlo.
 * `technical`: solo quien ve Hallazgos (al gerente la API le da 403 en el técnico, RC-280).
 */
export function ReportsCard({ domains, technical, canReport }: { domains: Domain[]; technical: boolean; canReport: boolean }) {
  const rows = domains.filter((d) => d.score !== null);
  return (
    <Card title={tx("Reportes")} description={tx("El reporte ejecutivo y el técnico de cada dominio, con su último escaneo.")} padded={false}>
      {rows.length === 0 ? (
        <EmptyState title={tx("Aún no hay reportes")}>{tx("El reporte de un dominio aparece cuando termina su primer escaneo con score.")}</EmptyState>
      ) : (
        <TableWrap>
          <table className="w-full min-w-[620px]">
            <thead>
              <tr>
                <th scope="col" className={TH}>{tx("Dominio")}</th>
                <th scope="col" className={TH}>{tx("Datos al")}</th>
                <th scope="col" className={TH}>{tx("Estado")}</th>
                <th scope="col" className={TH}><span className="sr-only">{tx("Descargar")}</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const blocked = exportBlockReasons(d.scan_eligibility.reasons).map((r) => SCAN_BLOCK_REASON_LABELS[r]).join(" · ");
                return (
                  <tr key={d.fqdn} className={TR}>
                    <td className={`${TD} tabular-nums text-[13px]`}>
                      {d.fqdn}
                      {d.band && <span className="block text-xs text-lt-faint">{tx("Score {0}, {1}", d.score ?? "", BAND_LABELS[d.band])}</span>}
                    </td>
                    <td className={`${TD} whitespace-nowrap text-[13px] text-lt-muted`}>{d.last_scan_at ? formatDateTime(d.last_scan_at) : "—"}</td>
                    <td className={TD}>
                      {blocked ? <Badge tone="red" dot>{blocked}</Badge> : <Badge tone="teal" dot>{tx("Listo")}</Badge>}
                    </td>
                    <td className={`${TD} text-right`}>
                      {canReport && <ReportButton key={d.fqdn} domain={d.fqdn} disabledReason={blocked || undefined} variant="ghost" size="sm" technical={technical} />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
      )}
    </Card>
  );
}
