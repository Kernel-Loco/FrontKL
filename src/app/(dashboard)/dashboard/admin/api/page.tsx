import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { checkSectionAccess } from "@/components/dashboard/SectionAccess";
import { ApiKeysManager } from "@/components/screens/admin/ApiKeysManager";
import { SECTIONS } from "@/config/permissions";
import { getApiKeys, getDomains } from "@/services/queries";
import { tx } from "@/i18n/tx";

export const metadata: Metadata = { title: SECTIONS.api.label };

export default async function ApiAccessPage() {
  const { forbidden } = await checkSectionAccess("api");
  if (forbidden) return forbidden;
  const [keys, domains] = await Promise.all([getApiKeys(), getDomains()]);

  return (
    <div className="space-y-8">
      <PageHeader title={SECTIONS.api.label} description={tx("Llaves para que los sistemas de tu empresa consulten LowTide. Solo se guarda su huella, nunca la llave completa.")} />
      <ApiKeysManager initial={keys.items} domains={domains.items.filter((domain) => domain.status !== "removed").map((domain) => domain.fqdn)} />
    </div>
  );
}
