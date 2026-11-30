import { NextResponse, type NextRequest } from "next/server";
import { isLocale, LOCALE_COOKIE } from "@/i18n/config";
import { ubicacionRelativa } from "@/lib/destinoVolver";

// Cambia el idioma con un enlace normal (RC-370): /idioma?lang=en&volver=/ guarda la cookie del idioma un año y regresa a
// la página. Funciona sin JavaScript, así que el selector no depende de que la página termine de cargar en el navegador.
export function GET(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get("lang") ?? undefined;
  const volver = request.nextUrl.searchParams.get("volver") ?? "/";
  // Solo rutas del mismo sitio: nada de //otro-sitio, direcciones completas ni tabuladores o saltos de línea (RC-99).
  // Location va relativo: con HOSTNAME=0.0.0.0, request.url apunta a una dirección a la que el navegador no llega.
  const response = new NextResponse(null, { status: 303, headers: { Location: ubicacionRelativa(volver, request.url) } });
  if (isLocale(lang)) {
    response.cookies.set(LOCALE_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return response;
}
