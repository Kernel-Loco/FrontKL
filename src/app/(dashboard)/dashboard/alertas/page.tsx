import { redirect } from "next/navigation";
import { SECTIONS } from "@/config/permissions";

// Las políticas de alerta todavía no están en la API: las alertas salen por el canal de Teams de la empresa, con las
// reglas fijas del servidor. La ruta vieja lleva a esa pantalla.
export default function AlertasPage() {
  redirect(SECTIONS.webhooks.href);
}
