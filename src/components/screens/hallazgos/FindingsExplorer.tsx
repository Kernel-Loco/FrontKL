"use client";

import { useId, useMemo, useState } from "react";
import { Badge, SeverityBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { INPUT, SELECT } from "@/components/ui/Field";
import { TD, TH } from "@/components/ui/Card";
import { ApiExport } from "@/components/screens/shared/ApiExport";
import { SourceAttribution } from "@/components/screens/shared/SourceAttribution";
import { CATEGORY_LABELS, FINDING_STATUS_LABELS, SEVERITY_LABELS, SOURCE_LABELS } from "@/config/labels";
import { atribucionesDe } from "@/lib/atribucion";
import { findingsCountLabel, NO_FINDINGS_PARTIAL } from "@/lib/cobertura";
import { downloadFindings } from "@/services/exportService";
import type { Category, DomainFinding, FindingStatusFilter, Severity } from "@/types";
import { AssistantPanel } from "./AssistantPanel";
import { ExplanationPanel } from "./ExplanationPanel";
import { TriagePanel } from "./TriagePanel";
import { tx } from "@/i18n/tx";
import { ApiSpanishNote } from "@/components/ui/ApiSpanishNote";

export function FindingsExplorer({
  domain,
  findings,
  initialRule = "",
  partialCoverage = false,
  unscored = false,
  canAsk = false,
  canTriage = false,
  status = "open",
}: {
  domain: string;
  findings: DomainFinding[];
  initialRule?: string;
  partialCoverage?: boolean;
  /** Dominio sin score: ningún escaneo calculó su riesgo. */
  unscored?: boolean;
  /** Analista y Admin ven el asistente de IA (RC-77), sobre los hallazgos de la lista filtrada. */
  canAsk?: boolean;
  /** Analista y Admin marcan falso positivo, riesgo aceptado o resuelto, o reabren (RC-172). */
  canTriage?: boolean;
  /** Pestaña de estado de la página (RC-172). Con otra que no sea "open" la tabla muestra el estado de cada uno. */
  status?: FindingStatusFilter;
}) {
  const ids = { search: useId(), category: useId(), severity: useId(), rule: useId() };
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [severity, setSeverity] = useState<Severity | "">("");
  const [rule, setRule] = useState(initialRule);
  const [selectedId, setSelectedId] = useState(findings[0]?.id ?? null);
  const rules = [...new Set(findings.map((finding) => finding.rule_code))].sort();

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return findings.filter(
      (f) =>
        (!category || f.category === category) &&
        (!severity || f.severity === severity) &&
          (!rule || f.rule_code === rule) &&
        (!q || `${f.title} ${f.asset} ${SOURCE_LABELS[f.source]} ${f.caracteristicas.tipo}`.toLowerCase().includes(q)),
    );
        }, [findings, query, category, severity, rule]);

  const selected = visible.find((f) => f.id === selectedId) ?? visible[0];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <div>
          <label htmlFor={ids.search} className="mb-1.5 block text-xs font-medium text-lt-muted">
            {tx("Buscar")}</label>
          <input
            id={ids.search}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tx("Subdominio, correo, tecnología…")}
            className={`${INPUT} h-11`}
          />
        </div>
        <div>
          <label htmlFor={ids.category} className="mb-1.5 block text-xs font-medium text-lt-muted">
            {tx("Categoría")}</label>
          <select id={ids.category} value={category} onChange={(e) => setCategory(e.target.value as Category | "")} className={`${SELECT} h-11`}>
            <option value="">{tx("Todas")}</option>
            {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={ids.severity} className="mb-1.5 block text-xs font-medium text-lt-muted">
            {tx("Criticidad")}</label>
          <select id={ids.severity} value={severity} onChange={(e) => setSeverity(e.target.value as Severity | "")} className={`${SELECT} h-11`}>
            <option value="">{tx("Todas")}</option>
            {(Object.keys(SEVERITY_LABELS) as Severity[]).map((s) => (
              <option key={s} value={s}>
                {SEVERITY_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={ids.rule} className="mb-1.5 block text-xs font-medium text-lt-muted">
            {tx("Acción del plan")}</label>
          <select id={ids.rule} value={rule} onChange={(e) => setRule(e.target.value)} className={`${SELECT} h-11`}>
            <option value="">{tx("Todas")}</option>
            {rules.map((code) => <option key={code} value={code}>{code.replace(/_/g, " ")}</option>)}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-lt-muted">
          {findingsCountLabel(visible.length, findings.length, partialCoverage || unscored)}
          {visible.length < findings.length && tx(" · la exportación trae todos, sin los filtros")}
        </p>
        {/* La API arma el archivo (#24): todos los hallazgos abiertos del dominio, sin los filtros, y 403 sin autorización vigente. */}
        <ApiExport filename={`${domain}-hallazgos`} label={tx("Exportar hallazgos")} disabled={findings.length === 0}
          download={(format, signal) => downloadFindings(domain, format, signal)} />
      </div>

      <ApiSpanishNote className="-mt-2" />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl bg-lt-surface">
          {visible.length === 0 && findings.length === 0 && status !== "open" ? (
            <EmptyState title={tx("Ningún hallazgo en este estado")}>
              {tx("Cuando un Analista o Administrador marque un hallazgo con este estado, aparecerá aquí con quién y cuándo.")}</EmptyState>
          ) : visible.length === 0 ? (
            <EmptyState title={findings.length === 0 ? unscored ? tx("Sin escaneo completo") : partialCoverage ? tx(NO_FINDINGS_PARTIAL) : tx("Sin hallazgos abiertos") : tx("Ningún hallazgo coincide")}>
              {findings.length === 0
                ? unscored
                  ? tx("Ningún escaneo de este dominio ha calculado su riesgo todavía; no se puede concluir que no haya hallazgos.")
                  : partialCoverage
                    ? tx("El último escaneo fue parcial; no se puede concluir que no haya más hallazgos.")
                    : tx("Este dominio no tiene hallazgos abiertos en su último escaneo.")
                : tx("Prueba con otra búsqueda o quita los filtros.")}
            </EmptyState>
          ) : (
            <div role="region" aria-label={tx("Tabla desplazable horizontalmente")} tabIndex={0} className="relative overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <caption className="sr-only">{tx("Hallazgos. Elige uno para ver por qué tiene su criticidad.")}</caption>
                <thead>
                  <tr>
                    <th scope="col" className={TH}>{tx("Hallazgo")}</th>
                    <th scope="col" className={TH}>{tx("Categoría")}</th>
                    <th scope="col" className={TH}>{tx("Fuente")}</th>
                    <th scope="col" className={TH}>{tx("Criticidad")}</th>
                    {status !== "open" && <th scope="col" className={TH}>{tx("Estado")}</th>}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((f) => {
                    const active = f.id === selected?.id;
                    return (
                      <tr
                        key={f.id}
                        onClick={() => setSelectedId(f.id)}
                        className={`cursor-pointer border-t border-lt-border transition-colors ${active ? "bg-lt-nav/70" : "hover:bg-lt-raised"}`}
                      >
                        <td className={TD}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(f.id)}
                            aria-pressed={active}
                            className={`text-left ${active ? "font-semibold text-lt-text" : "text-lt-text"} rounded-sm hover:text-lt-indigo`}
                          >
                            {f.title}
                          </button>
                        </td>
                        <td className={`${TD} text-lt-muted`}>{CATEGORY_LABELS[f.category]}</td>
                        <td className={`${TD} whitespace-nowrap tabular-nums text-xs text-lt-muted`}>{SOURCE_LABELS[f.source]}</td>
                        <td className={TD}>
                          <SeverityBadge severity={f.severity} />
                        </td>
                        {status !== "open" && (
                          <td className={TD}>
                            <Badge tone={f.status === "resolved" ? "green" : f.status === "accepted_risk" ? "amber" : f.status === "false_positive" ? "blue" : "gray"}>
                              {FINDING_STATUS_LABELS[f.status]}
                            </Badge>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {atribucionesDe(visible).map((a) => (
                <SourceAttribution key={a.url} atribucion={a} className="border-t border-lt-border px-4 py-2" />
              ))}
            </div>
          )}
        </div>
        {selected && (
          <div className="space-y-4">
            <TriagePanel key={`${selected.id}-${selected.status}`} finding={selected} canTriage={canTriage} />
            <ExplanationPanel key={selected.id} finding={selected} />
          </div>
        )}
      </div>
      {canAsk && findings.length > 0 && <AssistantPanel domain={domain} findings={visible} />}
    </div>
  );
}
