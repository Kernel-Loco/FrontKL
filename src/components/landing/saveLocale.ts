import { LANDING_LOCALE_COOKIE, type LandingLocale } from "./textos";

/** Guarda el idioma un año en este navegador y recarga para que el servidor pinte la página en ese idioma. */
export function saveLandingLocale(locale: LandingLocale) {
  document.cookie = `${LANDING_LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  window.location.reload();
}
