// Destino seguro de /idioma?volver=... (RC-99, hallazgo de la revisión de riesgo): solo rutas del mismo sitio.
// El analizador de URL (WHATWG) quita tabuladores y saltos de línea, así que '/\t/otro-sitio' pasaba la revisión de texto y
// terminaba en '//otro-sitio'. Por eso se arma la URL completa y se acepta solo si el origen no cambió.
export function destinoVolver(volver: string, base: string): string {
  if (!volver.startsWith("/")) return "/";
  let url: URL;
  try {
    url = new URL(volver, base);
  } catch {
    return "/";
  }
  if (url.origin !== new URL(base).origin) return "/";
  return `${url.pathname}${url.search}${url.hash}`;
}
