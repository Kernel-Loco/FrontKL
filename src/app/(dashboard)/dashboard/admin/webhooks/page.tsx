import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { checkSectionAccess } from "@/components/dashboard/SectionAccess";
import { IntegrationsManager } from "@/components/screens/admin/IntegrationsManager";
import { TeamsIntegrationPanel } from "@/components/screens/admin/TeamsIntegrationPanel";
import { AvisoSimulado } from "@/components/ui/AvisoSimulado";
import { SECTIONS } from "@/config/permissions";
import { getIntegrations } from "@/services/adminService";
import { getTeamsIntegration } from "@/services/queries";
import { tx } from "@/i18n/tx";

export const metadata: Metadata = { title: SECTIONS.webhooks.label };

export default async function WebhooksPage() {
  const { forbidden } = await checkSectionAccess("webhooks");
  if (forbidden) return forbidden;

  return (
    <div className="space-y-8">
      <PageHeader title={SECTIONS.webhooks.label} description={tx("A dónde envía LowTide las alertas de tu empresa: Microsoft Teams, webhooks, SIEM o correo.")} />
      <TeamsIntegrationPanel initial={await getTeamsIntegration()} />
      <AvisoSimulado acciones={["createIntegration", "setIntegrationEnabled"]} datos={["getIntegrations"]} solo={tx("las integraciones por webhook, SIEM y correo de abajo (Teams es real)")} datosDe={tx("la lista de integraciones")} />
      <IntegrationsManager initial={(await getIntegrations()).items} />
    </div>
  );
}
