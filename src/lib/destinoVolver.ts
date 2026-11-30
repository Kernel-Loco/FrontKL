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

// Location relativo para el 303 de /idioma (RC-99). En la imagen del despliegue (HOSTNAME=0.0.0.0) request.url es
// https://0.0.0.0:3000/..., y una URL absoluta armada con él manda al navegador a una dirección a la que no llega.
// Se toma solo ruta, consulta y fragmento de la URL ya validada. Un pathname que empiece con '//' (por ejemplo el de
// '/.//otro-sitio') en un Location se leería como otro host, así que se reduce a una sola '/'.
export function ubicacionRelativa(volver: string, base: string): string {
  const url = destinoVolver(volver, base);
  return url.pathname.replace(/^\/+/, "/") + url.search + url.hash;
}
