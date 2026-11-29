import { activeLocale } from "@/i18n/tx";

// En inglés, el título de cada hallazgo y algunos detalles del cálculo siguen en español: los arma el servicio de
// análisis en cada escaneo (RC-377). El catálogo de reglas sí se traduce (txApi).
const NOTE = "Finding titles and some calculation details come from the analysis service and are shown in Spanish.";

/** Texto de la nota, o undefined en español: para la descripción de una tarjeta. */
export const apiSpanishNote = (): string | undefined => (activeLocale() === "en" ? NOTE : undefined);

/** La misma nota como párrafo; no pinta nada en español. */
export function ApiSpanishNote({ className = "" }: { className?: string }) {
  const note = apiSpanishNote();
  return note ? <p className={`text-xs text-lt-muted ${className}`}>{note}</p> : null;
}
