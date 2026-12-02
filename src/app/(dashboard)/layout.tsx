import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TEXT_LINK } from "@/components/ui/ActionButton";
import { ServiceUnavailable } from "@/components/dashboard/ServiceUnavailable";
import { getServerSession } from "@/lib/session/server";
import { signOutPath } from "@/lib/session/logout";
import { ROLE_TO_API, esRolDelPortal } from "@/lib/session/shared";
import { getDomains } from "@/services/queries";
import { ServiceError } from "@/services/errors";
import type { Session } from "@/types";
import { tx } from "@/i18n/tx";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let session: Session | null;
  try {
    session = await getServerSession();
  } catch (error) {
    // La API no respondió al validar la sesión: el menú sigue visible con el aviso y Reintentar,
    // sin pasar por /auth/expirada, que borraría una cookie que puede seguir viva (#108, RC-225).
    if (!(error instanceof ServiceError)) throw error;
    return (
      <DashboardShell user={null} badges={{}}>
        <ServiceUnavailable message={error.message} />
      </DashboardShell>
    );
  }
  if (!session) redirect("/auth/expirada");
  if (!esRolDelPortal(ROLE_TO_API[session.user.role])) {
    // La cuenta del integrador (operator) puede iniciar sesión en la API, pero el portal no tiene pantallas para su rol:
    // sin esto el menú y el control de acceso fallaban con un rol vacío.
    return (
      <DashboardShell user={null} badges={{}}>
        <div className="mx-auto max-w-xl space-y-3 py-16 text-center">
          <h1 className="text-lg font-semibold text-lt-text">{tx("Esta cuenta no tiene pantallas en el portal")}</h1>
          <p className="text-sm text-lt-muted">{tx("Es una cuenta de integrador: trabaja por la API con su llave. Para usar el portal, entra con una cuenta de Analista, Gerente o Administrador.")}</p>
          <a href={signOutPath("logout")} className={`inline-block text-sm ${TEXT_LINK}`}>{tx("Cerrar sesión")}</a>
        </div>
      </DashboardShell>
    );
  }

  // Dominios que necesitan atención (por validar, vencidos o en pausa): número en el menú.
  // Si la API falla, el menú sigue visible sin el número y la página muestra su propio error.
  let attention = 0;
  try {
    const domains = await getDomains();
    attention = domains.items.filter((d) => d.status !== "removed" && !d.scan_eligibility.can_scan).length;
  } catch (error) {
    if (!(error instanceof ServiceError)) throw error;
  }

  return (
    <DashboardShell user={session.user} badges={{ dominios: attention }}>
      {children}
    </DashboardShell>
  );
}
