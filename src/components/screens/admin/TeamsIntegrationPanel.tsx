"use client";

import { useState, type FormEvent } from "react";
import { Webhook } from "lucide-react";
import { ActionButton } from "@/components/ui/ActionButton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Field, INPUT } from "@/components/ui/Field";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { formatDateTime } from "@/lib/format";
import { removeTeamsIntegration, setTeamsIntegration, testTeamsIntegration } from "@/services/adminService";
import { getErrorMessage } from "@/services/errors";
import type { TeamsIntegration } from "@/types";
import { tx } from "@/i18n/tx";

type Result = { tone: "success" | "error" | "warning"; message: string } | null;

export function TeamsIntegrationPanel({ initial }: { initial: TeamsIntegration }) {
  const [teams, setTeams] = useState(initial);
  const [busy, setBusy] = useState<"save" | "test" | "remove" | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [result, setResult] = useState<Result>(null);

  const onSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const url = String(new FormData(form).get("url") ?? "").trim();
    if (!/^https:\/\/\S+$/.test(url)) {
      setResult({ tone: "error", message: tx("Pega la URL del flujo de Teams. Empieza con https://.") });
      return;
    }
    setBusy("save");
    setResult(null);
    try {
      setTeams(await setTeamsIntegration(url, true));
      form.reset();
      setResult({ tone: "success", message: tx("Canal de Teams conectado. Manda una tarjeta de prueba para confirmarlo.") });
    } catch (error) {
      setResult({ tone: "error", message: getErrorMessage(error, { apiMessageOn403: true, apiMessageOn503: true }) });
    } finally {
      setBusy(null);
    }
  };

  const onTest = async () => {
    setBusy("test");
    setResult(null);
    try {
      const test = await testTeamsIntegration();
      setResult(test.delivered
        ? { tone: "success", message: tx("Tarjeta de prueba entregada en Teams.") }
        : { tone: "warning", message: tx("Teams no confirmó la tarjeta de prueba ({0}).", test.status ?? test.error ?? tx("sin respuesta")) });
    } catch (error) {
      setResult({ tone: "error", message: getErrorMessage(error, { apiMessageOn403: true, apiMessageOn503: true }) });
    } finally {
      setBusy(null);
    }
  };

  const onRemove = async () => {
    setBusy("remove");
    setResult(null);
    try {
      await removeTeamsIntegration();
      // El back deja la fila con enabled=false y sin la URL: lo mismo que se verá al recargar.
      setTeams((current) => ({ ...current, enabled: false }));
      setResult({ tone: "success", message: tx("Canal de Teams desconectado. La URL guardada se borró.") });
    } catch (error) {
      setResult({ tone: "error", message: getErrorMessage(error, { apiMessageOn403: true, apiMessageOn503: true }) });
    } finally {
      setBusy(null);
      setConfirmRemove(false);
    }
  };

  const active = teams.configured && teams.enabled;
  const last = teams.last_delivery;

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <Card
        title={active ? tx("Cambiar el canal de Teams") : tx("Conectar Microsoft Teams")}
        description={tx("Pega la URL del flujo de Workflows del canal. LowTide la guarda cifrada y nunca la vuelve a mostrar.")}
        icon={<Webhook aria-hidden="true" className="h-4 w-4" />}
      >
        <form method="post" onSubmit={onSave} noValidate className="space-y-4">
          <Field label={tx("URL del flujo (https)")} htmlFor="teams-url">
            <input id="teams-url" name="url" type="url" className={`${INPUT} text-[13px]`} autoComplete="off" spellCheck={false} />
          </Field>
          <ActionButton type="submit" loading={busy === "save"} disabled={busy !== null} className="w-full">
            {active ? tx("Guardar el canal nuevo") : tx("Conectar canal")}
          </ActionButton>
        </form>
      </Card>

      <Card title={tx("Canal de alertas")} action={active ? <Badge tone="teal" dot>{tx("Conectado")}</Badge> : <Badge tone="gray" dot>{tx("Sin conectar")}</Badge>}>
        {result && <InlineAlert tone={result.tone} className="mb-4">{result.message}</InlineAlert>}
        {teams.configured ? (
          <dl className="space-y-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-lt-muted">{tx("Servidor del flujo")}</dt>
              <dd className="break-all tabular-nums text-lt-text">{teams.host ?? "—"}</dd>
            </div>
            {teams.updated_at && (
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-lt-muted">{tx("Última actualización")}</dt>
                <dd className="text-lt-text">{formatDateTime(teams.updated_at)}</dd>
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-lt-muted">{tx("Último envío")}</dt>
              <dd className="text-lt-text">
                {last ? (last.delivered_at ? formatDateTime(last.delivered_at) : last.status) : tx("Todavía ninguno")}
              </dd>
            </div>
            {last?.last_error && (
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-lt-muted">{tx("Último error")}</dt>
                <dd className="break-all text-lt-text">{last.last_error}</dd>
              </div>
            )}
          </dl>
        ) : (
          <p className="text-sm text-lt-muted">{tx("Tu empresa todavía no conecta un canal de Teams. Cuando lo conectes, LowTide manda ahí las alertas de hallazgos críticos y de cambios de riesgo.")}</p>
        )}
        {teams.configured && !teams.enabled && (
          <p className="mt-4 text-xs text-lt-muted">{tx("Desconectado: LowTide ya no manda alertas a este canal y la URL guardada se borró. Para volver, pega la URL del flujo.")}</p>
        )}
        {active && (
          <div className="mt-5 flex flex-wrap gap-2">
            <ActionButton variant="secondary" size="sm" loading={busy === "test"} disabled={busy !== null} onClick={onTest}>
              {tx("Mandar tarjeta de prueba")}
            </ActionButton>
            {confirmRemove ? (
              <>
                <ActionButton variant="danger" size="sm" loading={busy === "remove"} disabled={busy !== null && busy !== "remove"} onClick={onRemove}>
                  {tx("Confirmar desconexión")}
                </ActionButton>
                <ActionButton variant="ghost" size="sm" onClick={() => setConfirmRemove(false)}>{tx("No")}</ActionButton>
              </>
            ) : (
              <ActionButton variant="ghost" size="sm" disabled={busy !== null} onClick={() => setConfirmRemove(true)}>
                {tx("Desconectar")}
              </ActionButton>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
