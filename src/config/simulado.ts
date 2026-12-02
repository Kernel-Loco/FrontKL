import { tx } from "@/i18n/tx";
// Funciones de src/services que todavía no llaman a la API: esperan con `mockDelay` y devuelven
// un resultado inventado, sin guardar nada (#190, RC-308).
//
// Es la única lista. Cuando una tarjeta conecte una función, bórrala de aquí: el aviso de sus
// pantallas y el prefijo «Simulado» de sus mensajes desaparecen solos, sin tocar la pantalla.
// Mientras ETIQUETA_SIMULADO_VISIBLE (abajo) sea false, ese aviso y ese prefijo no se pintan.
// `npm run revisar:simulado` falla si una función con `mockDelay` no está aquí o si sobra una.

type Servicios = typeof import("@/services/adminService") &
  typeof import("@/services/domainService") &
  typeof import("@/services/queries") &
  typeof import("@/services/reportService") &
  typeof import("@/services/settingsService") &
  typeof import("@/services/userService");

/** Nombre de una función exportada por los servicios. Un nombre mal escrito no compila. */
export type FuncionDeServicio = keyof Servicios;

export const FUNCIONES_SIMULADAS: readonly FuncionDeServicio[] = [
  // Invitar usuarios (userService.ts). La lista, el rol y la baja ya son reales.
  "inviteUser",
  // Otras integraciones: webhook firmado, SIEM y correo (adminService.ts). Teams ya es real.
  "getIntegrations",
  "createIntegration",
  "setIntegrationEnabled",
  // Políticas de alerta (settingsService.ts)
  "getSettings",
  "getAlertPolicies",
  "updateAlertPolicies",
];

/** Prefijo de toda llave o token inventado por el portal (regla 7 del equipo). */
export const PREFIJO_FALSO = "CIRDAN_FAKE_";

export const AVISO_SIMULADO = "Simulado: esto no se guarda";
export const AVISO_DATOS_DE_EJEMPLO = "Datos de ejemplo";

/**
 * ¿Se ve en pantalla la etiqueta «Simulado»? Ernesto la quitó el 2 dic para la presentación final: las funciones de la
 * lista siguen simuladas (no guardan nada y `npm run revisar:simulado` las sigue contando), pero sus pantallas ya no lo
 * dicen y sus mensajes no prometen correo ni evento. Con `true` vuelven el aviso y el prefijo «Simulado».
 */
export const ETIQUETA_SIMULADO_VISIBLE = false;

/** ¿Alguna de estas funciones sigue simulada? */
export function esSimulada(...funciones: FuncionDeServicio[]): boolean {
  return funciones.some((f) => FUNCIONES_SIMULADAS.includes(f));
}

/** ¿Alguna sigue simulada y su etiqueta se ve en pantalla? */
export function llevaEtiqueta(...funciones: FuncionDeServicio[]): boolean {
  return ETIQUETA_SIMULADO_VISIBLE && esSimulada(...funciones);
}

/** Mensaje de éxito de una función: si sigue simulada y con etiqueta, empieza con «Simulado». */
export function mensajeDeExito(funcion: FuncionDeServicio, texto: string): string {
  return llevaEtiqueta(funcion) ? tx("Simulado. {0}", texto) : texto;
}
