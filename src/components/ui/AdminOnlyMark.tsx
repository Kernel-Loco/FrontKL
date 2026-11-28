import { tx } from "@/i18n/tx";

/**
 * Marca discreta de una sección que solo usa un Administrador (RC-354): una raya vertical en el azul de la marca y el
 * texto en gris, junto al título. Sin escudo ni etiqueta teñida. El title dice por qué.
 */
export function AdminOnlyMark({ reason = tx("Solo una cuenta con rol Administrador puede hacer esto.") }: { reason?: string }) {
  return (
    <span title={reason} className="inline-flex items-center gap-2 text-xs font-medium text-lt-muted">
      <span aria-hidden="true" className="h-3.5 w-[3px] rounded-full bg-lt-indigo-soft" />
      {tx("Solo Administrador")}
    </span>
  );
}
