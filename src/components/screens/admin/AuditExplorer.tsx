"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { ActionButton, TEXT_LINK } from "@/components/ui/ActionButton";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { INPUT, SELECT } from "@/components/ui/Field";
import { AUDIT_ACTION_LABELS, AUDIT_ACTOR_LABELS } from "@/config/labels";
import { formatDateTime } from "@/lib/format";
import { verifyAuditLog } from "@/services/adminService";
import { getErrorMessage } from "@/services/errors";
import type { AuditActorType, AuditEntry, AuditVerification } from "@/types";
import { AuditTable } from "./AuditTable";
import { tx } from "@/i18n/tx";

/** Motivo del primer eslabón roto (BackKL cirdan/bitacora.py verificar) en palabras. */
const BROKEN_REASONS: Record<string, string> = {
  chain_seq: "falta un registro o cambió el orden",
  prev_hash: "no apunta al registro anterior",
  row_hash: "su contenido cambió",
};

/** `lastPage`: la última página que acepta la ruta; después de ella no hay enlace a 'Más viejos'. */
type Props = { entries: AuditEntry[]; total?: number; offset?: number; page?: number; lastPage?: number };

export function AuditExplorer({ entries, total = entries.length, offset = 0, page = 1, lastPage = Infinity }: Props) {
  const searchId = useId();
  const actorId = useId();
  const integrityId = useId();
  const [query, setQuery] = useState("");
  const [actor, setActor] = useState<AuditActorType | "">("");
  const [verifying, setVerifying] = useState(false);
  const [verification, setVerification] = useState<AuditVerification | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const onVerify = async () => {
    setVerifying(true);
    setVerifyError(null);
    try {
      setVerification(await verifyAuditLog());
    } catch (error) {
      setVerifyError(getErrorMessage(error, { apiMessageOn403: true }));
    } finally {
      setVerifying(false);
    }
  };

  let integrityText = tx("Cada registro va encadenado con el hash del anterior. Verifica que nadie cambió ni borró registros intermedios. Si borran los más recientes, compara el último número de la cadena.");
  if (verifyError) integrityText = verifyError;
  else if (verification?.status === "intact") {
    integrityText = verification.last_chain_seq !== null
      ? tx("Íntegra: {0} registros revisados el {1}. Último número de la cadena: {2}.", verification.checked, formatDateTime(verification.verified_at), verification.last_chain_seq)
      : tx("Íntegra: {0} registros revisados el {1}.", verification.checked, formatDateTime(verification.verified_at));
  } else if (verification?.first_broken) {
    const { chain_seq, reason } = verification.first_broken;
    integrityText = tx("Cadena rota en el registro número {0} de la cadena: {1}.", chain_seq, BROKEN_REASONS[reason] ? tx(BROKEN_REASONS[reason]) : reason);
  }
  const first = entries.length ? offset + 1 : 0;
  const last = offset + entries.length;
  const hasPrev = page > 1;
  const hasNext = last < total && page < lastPage;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter(
      (e) =>
        (!actor || e.actor_type === actor) &&
        (!q || `${e.action} ${AUDIT_ACTION_LABELS[e.action] ?? ""} ${e.actor ?? ""} ${JSON.stringify(e.details)}`.toLowerCase().includes(q)),
    );
  }, [entries, query, actor]);

  return (
    <Card padded={false}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lt-border p-5">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-lt-text">{tx("Integridad de la bitácora")}</h2>
          <p id={integrityId} role="status" className={`mt-1 text-xs ${verification?.status === "broken" || verifyError ? "text-lt-red" : "text-lt-muted"}`}>
            {integrityText}</p>
        </div>
        <ActionButton variant="secondary" loading={verifying} onClick={onVerify} aria-describedby={integrityId}>
          {tx("Verificar integridad")}</ActionButton>
      </div>
      <div className="grid gap-3 border-b border-lt-border p-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          <label htmlFor={searchId} className="mb-1.5 block text-xs font-medium text-lt-muted">{tx("Buscar")}</label>
          <input id={searchId} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tx("Acción, usuario, dominio…")} className={INPUT} />
        </div>
        <div>
          <label htmlFor={actorId} className="mb-1.5 block text-xs font-medium text-lt-muted">{tx("Quién")}</label>
          <select id={actorId} value={actor} onChange={(e) => setActor(e.target.value as AuditActorType | "")} className={SELECT}>
            <option value="">{tx("Todos")}</option>
            {(Object.keys(AUDIT_ACTOR_LABELS) as AuditActorType[]).map((a) => (
              <option key={a} value={a}>{AUDIT_ACTOR_LABELS[a]}</option>
            ))}
          </select>
        </div>
      </div>
      {total > entries.length && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lt-border px-5 py-3 text-xs text-lt-muted">
          <p role="status">{tx("Registros {0} a {1} de {2}. La búsqueda y el filtro revisan solo esta página.", first, last, total)}</p>
          <div className="flex gap-4">
            {hasPrev && <Link href={`?pagina=${page - 1}`} className={TEXT_LINK}>{tx("Más nuevos")}</Link>}
            {hasNext && <Link href={`?pagina=${page + 1}`} className={TEXT_LINK}>{tx("Más viejos")}</Link>}
          </div>
        </div>
      )}
      {visible.length === 0
        ? <EmptyState title={total > entries.length ? tx("Ningún registro de esta página coincide") : tx("Ningún registro coincide")} />
        : <AuditTable entries={visible} />}
      <p className="border-t border-lt-border px-5 py-3 text-xs text-lt-faint">
        {tx("La bitácora está diseñada para admitir solo inserciones y encadenar cada registro con el anterior mediante hashes.")}</p>
    </Card>
  );
}
