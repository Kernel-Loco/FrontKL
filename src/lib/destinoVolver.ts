// Destino seguro de /idioma?volver=... (RC-99, hallazgo de la revisión de riesgo): solo rutas del mismo sitio.
// El analizador de URL (WHATWG) quita tabuladores y saltos de línea, así que '/\t/otro-sitio' pasaba la revisión de texto y
// terminaba en '//otro-sitio'. Por eso se arma la URL completa y se acepta solo si el origen no cambió.
// Devuelve la URL ya validada, no una ruta: volver a resolver un pathname normalizado como '//otro-sitio' (por ejemplo
// '/.//otro-sitio') lo convertía en otro host.
export function destinoVolver(volver: string, base: string): URL {
  const raiz = new URL("/", base);
  if (!volver.startsWith("/")) return raiz;
  try {
    const url = new URL(volver, base);
    return url.origin === raiz.origin ? url : raiz;
  } catch {
    return raiz;
  }
}
