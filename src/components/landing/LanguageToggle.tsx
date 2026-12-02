import { LANDING_LOCALES, type LandingLocale } from "./textos";

/**
 * ES / EN en el encabezado de la página de inicio (RC-379, RC-370). Son enlaces a /idioma, que guarda la cookie en el
 * servidor y regresa a la página: no depende de JavaScript.
 */
export function LanguageToggle({ current, label }: { current: LandingLocale; label: string }) {
  return (
    <nav aria-label={label} className="inline-flex rounded-full p-0.5 ring-1 ring-white/20">
      {LANDING_LOCALES.map((locale) => {
        const active = locale === current;
        return (
          <a
            key={locale}
            href={`/idioma?lang=${locale}&volver=/`}
            hrefLang={locale}
            lang={locale}
            aria-current={active ? "true" : undefined}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase transition-colors ${
              active ? "bg-white text-black" : "text-white/60 hover:text-white"
            }`}
          >
            {locale}
          </a>
        );
      })}
    </nav>
  );
}
