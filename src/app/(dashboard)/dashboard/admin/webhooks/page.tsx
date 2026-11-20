import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { checkSectionAccess } from "@/components/dashboard/SectionAccess";
import { TeamsIntegrationPanel } from "@/components/screens/admin/TeamsIntegrationPanel";
import { SECTIONS } from "@/config/permissions";
import { getTeamsIntegration } from "@/services/queries";
import { tx } from "@/i18n/tx";

export const metadata: Metadata = { title: SECTIONS.webhooks.label };

export default async function WebhooksPage() {
  const { forbidden } = await checkSectionAccess("webhooks");
  if (forbidden) return forbidden;

  return (
    <div className="space-y-8">
      <PageHeader title={SECTIONS.webhooks.label} description={tx("A dónde envía LowTide las alertas de tu empresa: un canal de Microsoft Teams.")} />
      <TeamsIntegrationPanel initial={await getTeamsIntegration()} />
    </div>
  );
}
