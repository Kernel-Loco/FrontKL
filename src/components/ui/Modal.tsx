"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { tx } from "@/i18n/tx";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Mientras guarda, Escape y el clic fuera no cierran la ventana (el diálogo y su estado quedan en sincronía). */
  busy?: boolean;
  title: string;
  description?: string;
  children: React.ReactNode;
}

/** Ventana modal con el <dialog> nativo: atrapa el foco y se cierra con Escape. */
export function Modal({ open, onClose, busy = false, title, description, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // Escape no cierra el <dialog> por su cuenta: la ventana se cierra solo cuando `open` pasa a false.
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClose={() => {
        // Si el navegador la cerró igual (Escape repetido) mientras sigue abierta para el estado, se vuelve a mostrar.
        if (open && busy) ref.current?.showModal();
        else onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current && !busy) onClose();
      }}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl bg-lt-surface p-0 text-lt-text shadow-lg"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-lt-muted">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label={tx("Cerrar")} className="rounded-md p-1 text-lt-muted hover:bg-lt-raised hover:text-lt-text">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </dialog>
  );
}
