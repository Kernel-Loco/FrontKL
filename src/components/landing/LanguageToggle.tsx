"use client";

import { LANDING_LOCALES, type LandingLocale } from "./textos";
import { saveLandingLocale } from "./saveLocale";

/** ES / EN en el encabezado de la página de inicio (RC-379). Guarda la cookie y recarga la página en ese idioma. */
export function LanguageToggle({ current, label }: { current: LandingLocale; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full p-0.5 ring-1 ring-white/20">
      {LANDING_LOCALES.map((locale) => {
        const active = locale === current;
        return (
          <button
            key={locale}
            type="button"
            role="radio"
            aria-checked={active}
            lang={locale}
            onClick={() => !active && saveLandingLocale(locale)}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase transition-colors ${
              active ? "bg-white text-black" : "text-white/60 hover:text-white"
            }`}
          >
            {locale}
          </button>
        );
      })}
    </div>
  );
}
