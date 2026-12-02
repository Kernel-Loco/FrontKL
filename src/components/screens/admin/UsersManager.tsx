"use client";

import { useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { ActionButton } from "@/components/ui/ActionButton";
import { Badge } from "@/components/ui/Badge";
import { Card, TableWrap, TD, TH, TR } from "@/components/ui/Card";
import { Field, INPUT, SELECT } from "@/components/ui/Field";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/config/permissions";
import { esSimulada, llevaEtiqueta } from "@/config/simulado";
import { formatDateTime } from "@/lib/format";
import { MOTIVO_MAXIMO, MOTIVO_MINIMO, motivoValido } from "@/lib/usuarios";
import { getErrorMessage } from "@/services/errors";
import { changeUserRole, inviteUser, setUserActive } from "@/services/userService";
import { ROLES, type OrgUser, type Role } from "@/types";
import { tx } from "@/i18n/tx";

/** Cambio pendiente de confirmar con su motivo: rol nuevo o alta/baja de la cuenta. */
type Pending = { user: OrgUser; role: Role } | { user: OrgUser; active: boolean };

const nameOf = (user: OrgUser) => user.full_name || user.email;

export function UsersManager({ initial, currentUserEmail }: { initial: OrgUser[]; currentUserEmail: string }) {
  const [users, setUsers] = useState(initial);
  const [pending, setPending] = useState<Pending | null>(null);
  const [saving, setSaving] = useState(false);
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  // Invitaciones hechas en esta pantalla. Mientras invitar siga simulado no existen en la API: no se les cambia el rol
  // ni se les da de baja.
  const [invitedIds, setInvitedIds] = useState<ReadonlySet<string>>(new Set());
  // Cada vez que se abre una ventana su formulario empieza vacío: el motivo de un cambio nunca pasa al siguiente.
  const [formKey, setFormKey] = useState(0);

  const onInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const full_name = String(data.get("full_name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const role = String(data.get("role")) as Role;
    if (!full_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteError(tx("Escribe el nombre y un correo válido."));
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      setInviteError(tx("Ya existe un usuario con ese correo."));
      return;
    }
    setInviting(true);
    setInviteError(null);
    try {
      const invited = await inviteUser({ full_name, email, role });
      setUsers((current) => [...current, invited]);
      setInvitedIds((current) => new Set(current).add(invited.id));
      setInviteOpen(false);
      setMessage({
        tone: "success",
        text: llevaEtiqueta("inviteUser")
          ? tx("Simulado. {0} quedó en la lista, sin correo de invitación.", email)
          : esSimulada("inviteUser")
            ? tx("{0} quedó en la lista como invitado.", email)
            : tx("Enviamos la invitación a {0}. Deberá activar MFA al entrar.", email),
      });
    } catch (error) {
      setInviteError(getErrorMessage(error));
    } finally {
      setInviting(false);
    }
  };

  const open = (change: Pending) => {
    setMessage(null);
    setReasonError(null);
    setFormKey((k) => k + 1);
    setPending(change);
  };

  const onConfirm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pending) return;
    const reason = String(new FormData(event.currentTarget).get("reason") ?? "");
    if (!motivoValido(reason)) {
      setReasonError(tx("Escribe el motivo, de {0} a {1} caracteres.", MOTIVO_MINIMO, MOTIVO_MAXIMO));
      return;
    }
    setSaving(true);
    setReasonError(null);
    try {
      const { user } = pending;
      const updated = "role" in pending
        ? await changeUserRole(user.id, pending.role, reason)
        : await setUserActive(user.id, pending.active, reason);
      setUsers((current) => current.map((u) => (u.id === updated.id ? updated : u)));
      setMessage({
        tone: "success",
        text: "role" in pending
          ? tx("{0} ahora es {1}. Sus sesiones abiertas se cerraron.", nameOf(user), ROLE_LABELS[pending.role])
          : pending.active
            ? tx("{0} puede volver a entrar.", nameOf(user))
            : tx("{0} quedó dado de baja. Sus sesiones y llaves de API se cerraron.", nameOf(user)),
      });
      setPending(null);
    } catch (error) {
      setReasonError(getErrorMessage(error, { apiMessageOn403: true }));
    } finally {
      setSaving(false);
    }
  };

  let title = "";
  let description = "";
  if (pending && "role" in pending) {
    title = tx("Cambiar el rol de {0}", nameOf(pending.user));
    description = tx("Pasará a {0}. Se cierran sus sesiones abiertas y el cambio queda en la bitácora.", ROLE_LABELS[pending.role]);
  } else if (pending) {
    title = pending.active ? tx("Reactivar a {0}", nameOf(pending.user)) : tx("Dar de baja a {0}", nameOf(pending.user));
    description = pending.active
      ? tx("Podrá volver a iniciar sesión. El cambio queda en la bitácora.")
      : tx("No podrá iniciar sesión. Se cierran sus sesiones, se revocan sus llaves de API y el cambio queda en la bitácora.");
  }
  const deactivating = pending !== null && "active" in pending && !pending.active;

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Card
        title={tx("Usuarios")}
        padded={false}
        action={
          <ActionButton size="sm" onClick={() => { setMessage(null); setInviteError(null); setFormKey((k) => k + 1); setInviteOpen(true); }}>
            <UserPlus aria-hidden="true" className="h-3.5 w-3.5" /> {" "}{tx("Invitar usuario")}</ActionButton>
        }
      >
        {message && <InlineAlert tone={message.tone} className="mx-5 mt-4">{message.text}</InlineAlert>}
        <TableWrap>
          <table className="mt-2 w-full min-w-[760px]">
            <thead>
              <tr>
                <th scope="col" className={TH}>{tx("Usuario")}</th>
                <th scope="col" className={TH}>{tx("Rol")}</th>
                <th scope="col" className={TH}>MFA</th>
                <th scope="col" className={TH}>{tx("Estado")}</th>
                <th scope="col" className={TH}>{tx("Último acceso")}</th>
                <th scope="col" className={TH}><span className="sr-only">{tx("Acciones")}</span></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isMe = u.email.toLowerCase() === currentUserEmail.toLowerCase();
                const invited = invitedIds.has(u.id);
                const locked = isMe || invited || u.role === null;
                return (
                  <tr key={u.id} className={TR}>
                    <td className={TD}>
                      <span className="block font-medium">
                        {nameOf(u)}
                        {isMe && <span className="ml-2 text-xs font-normal text-lt-faint">{tx("(tú)")}</span>}
                      </span>
                      <span className="block text-xs text-lt-muted">{u.email}</span>
                    </td>
                    <td className={TD}>
                      {u.role === null ? (
                        <Badge tone="gray">{tx("Integrador")}</Badge>
                      ) : (
                        <select
                          aria-label={tx("Rol de {0}", nameOf(u))}
                          value={u.role}
                          disabled={locked || !u.is_active}
                          title={isMe ? tx("No puedes cambiar tu propio rol") : undefined}
                          onChange={(e) => open({ user: u, role: e.target.value as Role })}
                          className={`${SELECT} h-8 w-40 text-xs`}
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABELS[r]}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className={TD}>{u.mfa_enabled ? <Badge tone="teal">{tx("Activo")}</Badge> : <Badge tone="amber">{tx("Pendiente")}</Badge>}</td>
                    <td className={TD}>
                      {invited ? <Badge tone="gray" dot>{tx("Invitado")}</Badge>
                        : u.is_active ? <Badge tone="green" dot>{tx("Activo")}</Badge> : <Badge tone="gray" dot>{tx("De baja")}</Badge>}
                    </td>
                    <td className={`${TD} whitespace-nowrap text-[13px] text-lt-muted`}>{u.last_login_at ? formatDateTime(u.last_login_at) : tx("Nunca")}</td>
                    <td className={`${TD} text-right`}>
                      {!locked && (
                        <ActionButton variant="ghost" size="sm" onClick={() => open({ user: u, active: !u.is_active })}>
                          {u.is_active ? tx("Dar de baja") : tx("Reactivar")}
                          <span className="sr-only"> {u.email}</span>
                        </ActionButton>
                      )}
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && (
                <tr><td className={`${TD} text-lt-muted`} colSpan={6}>{tx("Todavía no hay usuarios.")}</td></tr>
              )}
            </tbody>
          </table>
        </TableWrap>
      </Card>

      <Card title={tx("Roles")}>
        <ul className="space-y-4">
          {ROLES.map((r) => (
            <li key={r}>
              <p className="text-sm font-semibold text-lt-text">{ROLE_LABELS[r]}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-lt-muted">{ROLE_DESCRIPTIONS[r]}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Modal
        open={inviteOpen}
        onClose={() => { if (!inviting) setInviteOpen(false); }}
        busy={inviting}
        title={tx("Invitar usuario")}
        description={llevaEtiqueta("inviteUser") ? tx("Simulado: todavía no se envía ningún correo.")
          : esSimulada("inviteUser") ? tx("Elige el rol con el que entrará. Deberá activar MFA al entrar.")
            : tx("Recibirá un correo para crear su contraseña y activar MFA.")}
      >
        <form key={formKey} onSubmit={onInvite} noValidate className="space-y-4">
          <Field label={tx("Nombre completo")} htmlFor="invite-name">
            <input id="invite-name" name="full_name" className={INPUT} autoComplete="off" />
          </Field>
          <Field label={tx("Correo")} htmlFor="invite-email">
            <input id="invite-email" name="email" type="email" className={INPUT} autoComplete="off" />
          </Field>
          <Field label={tx("Rol")} htmlFor="invite-role">
            <select id="invite-role" name="role" defaultValue="analista" className={SELECT}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </Field>
          {inviteError && <InlineAlert tone="error">{inviteError}</InlineAlert>}
          <div className="flex justify-end gap-2">
            <ActionButton variant="ghost" onClick={() => setInviteOpen(false)} disabled={inviting}>{tx("Cancelar")}</ActionButton>
            <ActionButton type="submit" loading={inviting}>{tx("Enviar invitación")}</ActionButton>
          </div>
        </form>
      </Modal>

      <Modal open={pending !== null} onClose={() => { if (!saving) setPending(null); }} busy={saving} title={title} description={description}>
        <form key={formKey} onSubmit={onConfirm} noValidate className="space-y-4">
          <Field label={tx("Motivo")} htmlFor="change-reason">
            <input id="change-reason" name="reason" maxLength={MOTIVO_MAXIMO * 2} className={INPUT} autoComplete="off" />
          </Field>
          {reasonError && <InlineAlert tone="error">{reasonError}</InlineAlert>}
          <div className="flex justify-end gap-2">
            <ActionButton variant="ghost" onClick={() => setPending(null)} disabled={saving}>{tx("Cancelar")}</ActionButton>
            <ActionButton type="submit" variant={deactivating ? "danger" : "primary"} loading={saving}>{tx("Confirmar")}</ActionButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
