import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Landing } from "@/components/landing/Landing";
import { isLandingLocale, LANDING_LOCALE_COOKIE } from "@/components/landing/textos";
import { getServerSession } from "@/lib/session/server";
import { ServiceError } from "@/services/errors";

export const metadata: Metadata = {
  title: { absolute: "LowTide · Inteligencia de la superficie de ataque externa" },
  description: "Descubre lo que tu organización deja expuesto en internet antes que un atacante, con un score de riesgo y un plan para corregirlo.",
};

// Sin sesión, la página de inicio del producto (RC-379); con sesión, el panel. proxy.ts ya manda al panel a quien trae
// la cookie: esto es un respaldo por si cambia su matcher.
export default async function Home() {
  // Con la API caída se va al panel, que muestra el aviso con el menú (#108, RC-225).
  const session = await getServerSession().catch((error: unknown) => {
    if (error instanceof ServiceError) return "unavailable" as const;
    throw error;
  });
  if (session) redirect("/dashboard");
  // El idioma elegido con el selector de la página (o el del portal, RC-377); español si no hay.
  const lang = (await cookies()).get(LANDING_LOCALE_COOKIE)?.value;
  return <Landing locale={isLandingLocale(lang) ? lang : "es"} />;
}
