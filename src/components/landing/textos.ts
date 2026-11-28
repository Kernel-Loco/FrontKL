// Textos de la página de inicio en español e inglés (RC-379). El idioma sale de la cookie lowtide-lang, la misma que usa
// el selector de idioma del portal (RC-377), para que la elección se conserve al entrar.
export const LANDING_LOCALES = ["es", "en"] as const;
export type LandingLocale = (typeof LANDING_LOCALES)[number];
export const LANDING_LOCALE_COOKIE = "lowtide-lang";

export const isLandingLocale = (value: string | undefined): value is LandingLocale =>
  LANDING_LOCALES.includes(value as LandingLocale);

export const LANDING_TEXTS = {
  es: {
    skip: "Saltar al contenido",
    home: "LowTide, inicio",
    sections: "Secciones",
    navWhat: "Qué hace",
    navHow: "Cómo funciona",
    navSecurity: "Seguridad",
    signIn: "Iniciar sesión",
    language: "Idioma",
    heroTitle: "Protege tu empresa de la marea.",
    heroAccent: "Hazlo con LowTide.",
    heroBody:
      "Descubre lo que tu organización deja expuesto en internet antes que un atacante: dominios, servicios, credenciales filtradas y datos públicos, con un score de riesgo y un plan para corregirlo.",
    howCta: "Cómo funciona",
    whatMuted: "Conoce lo que expones",
    whatTitle: "antes que un atacante.",
    whatBody:
      "LowTide junta en un solo lugar lo que cualquiera puede ver de tu empresa desde afuera y lo explica para cada rol: el detalle técnico para quien corrige y el riesgo de negocio para quien decide.",
    previewNav: ["Dashboard", "Dominios", "Activos", "Hallazgos", "Reportes", "Plan de acción"],
    previewKpis: ["Riesgo promedio", "Hallazgos críticos", "Dominios monitoreados"],
    previewChart: "Hallazgos abiertos por categoría",
    previewBars: ["Infraestructura", "Identidad digital", "Configuración", "Fugas de datos"],
    previewCaption: "Vista ilustrativa del portal, con datos de ejemplo.",
    pillarsTitle: "Cuatro frentes, un solo score.",
    pillars: [
      { title: "Dominios e infraestructura", body: "Subdominios, certificados, registros DNS, IP y servicios que tu empresa deja a la vista en internet." },
      { title: "Identidad digital", body: "Correos del dominio en brechas conocidas y perfiles públicos ligados a tu organización." },
      { title: "Servicios expuestos", body: "Puertos, versiones y tecnologías publicadas, cruzadas con vulnerabilidades que se explotan hoy." },
      { title: "Fugas de datos", body: "Secretos y correos en repositorios públicos, documentación de APIs y almacenamiento abierto." },
    ],
    howTitle: "Sin tocar tus sistemas.",
    howAccent: "Solo con tu permiso.",
    howBody:
      "LowTide trabaja como lo haría un atacante paciente, pero del lado correcto: mira desde afuera, con fuentes públicas y servicios con licencia, y solo en los dominios que tu empresa autorizó por escrito.",
    steps: [
      { title: "Autoriza", body: "Tu empresa firma la carta de autorización y publica un registro TXT. Sin eso, LowTide no analiza el dominio." },
      { title: "Escanea", body: "LowTide consulta fuentes públicas de forma pasiva: no ataca, no prueba contraseñas, no entra a tus sistemas." },
      { title: "Remedia", body: "Recibes un score de riesgo explicado, un plan de acción ordenado por impacto y alertas cuando algo cambia." },
    ],
    closingTitle: "Protege tu empresa de lo inesperado.",
    closingAccent: "Hazlo con LowTide.",
    invite: "El acceso es por invitación de un Administrador de tu empresa.",
    legal: "Legal",
    privacy: "Aviso de privacidad",
    terms: "Términos de uso",
    dataCare: "Cómo cuida LowTide tus datos",
    credit: "Proyecto académico del equipo Kernel Loco · Tec de Monterrey",
  },
  en: {
    skip: "Skip to content",
    home: "LowTide, home",
    sections: "Sections",
    navWhat: "What it does",
    navHow: "How it works",
    navSecurity: "Security",
    signIn: "Sign in",
    language: "Language",
    heroTitle: "Protect your company from the tides.",
    heroAccent: "Do it with LowTide.",
    heroBody:
      "Find out what your organization leaves exposed on the internet before an attacker does: domains, services, leaked credentials and public data, with a risk score and a plan to fix it.",
    howCta: "How it works",
    whatMuted: "Know what you expose",
    whatTitle: "before an attacker does.",
    whatBody:
      "LowTide brings together everything anyone can see about your company from the outside and explains it for every role: technical detail for whoever fixes it and business risk for whoever decides.",
    previewNav: ["Dashboard", "Domains", "Assets", "Findings", "Reports", "Action plan"],
    previewKpis: ["Average risk", "Critical findings", "Monitored domains"],
    previewChart: "Open findings by category",
    previewBars: ["Infrastructure", "Digital identity", "Configuration", "Data leaks"],
    previewCaption: "Illustrative view of the portal, with sample data.",
    pillarsTitle: "Four fronts, one score.",
    pillars: [
      { title: "Domains and infrastructure", body: "Subdomains, certificates, DNS records, IPs and services your company leaves visible on the internet." },
      { title: "Digital identity", body: "Domain emails in known breaches and public profiles linked to your organization." },
      { title: "Exposed services", body: "Published ports, versions and technologies, matched against vulnerabilities being exploited today." },
      { title: "Data leaks", body: "Secrets and emails in public repositories, API documentation and open storage." },
    ],
    howTitle: "Without touching your systems.",
    howAccent: "Only with your permission.",
    howBody:
      "LowTide works the way a patient attacker would, but on the right side: it looks from the outside, with public sources and licensed services, and only at the domains your company authorized in writing.",
    steps: [
      { title: "Authorize", body: "Your company signs the authorization letter and publishes a TXT record. Without that, LowTide doesn't analyze the domain." },
      { title: "Scan", body: "LowTide queries public sources passively: it doesn't attack, doesn't try passwords and never gets into your systems." },
      { title: "Remediate", body: "You get an explained risk score, an action plan ordered by impact and alerts when something changes." },
    ],
    closingTitle: "Protect your company from the unexpected.",
    closingAccent: "Do it with LowTide.",
    invite: "Access is by invitation from an Administrator at your company.",
    legal: "Legal",
    privacy: "Privacy notice (in Spanish)",
    terms: "Terms of use (in Spanish)",
    dataCare: "How LowTide protects your data (in Spanish)",
    credit: "Academic project by the Kernel Loco team · Tec de Monterrey",
  },
} satisfies Record<LandingLocale, unknown>;
