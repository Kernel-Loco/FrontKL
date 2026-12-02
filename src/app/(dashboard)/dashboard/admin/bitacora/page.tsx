import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { checkSectionAccess } from "@/components/dashboard/SectionAccess";
import { AuditExplorer } from "@/components/screens/admin/AuditExplorer";
import { SECTIONS } from "@/config/permissions";
import { getAuditLog } from "@/services/queries";
import { tx } from "@/i18n/tx";

export const metadata: Metadata = { title: SECTIONS.bitacora.label };

/** Registros por página. La búsqueda y el filtro corren sobre la página que se ve; el aviso lo dice. */
const POR_PAGINA = 500;
/** Última página que se acepta en ?pagina (1 millón de registros). */
const MAX_PAGINAS = 2000;

type Props = { searchParams: Promise<{ pagina?: string | string[] }> };

export default async function BitacoraPage({ searchParams }: Props) {
  const { forbidden } = await checkSectionAccess("bitacora");
  if (forbidden) return forbidden;
  const { pagina } = await searchParams;
  const numero = Number(Array.isArray(pagina) ? pagina[0] : pagina);
  const actual = Number.isInteger(numero) && numero > 1 && numero <= MAX_PAGINAS ? numero : 1;
  const offset = (actual - 1) * POR_PAGINA;
  const { items, total } = await getAuditLog(POR_PAGINA, offset);
  // Una página más allá del final (enlace viejo o ?pagina escrito a mano) lleva a la última que sí tiene registros.
  if (actual > 1 && items.length === 0 && total > 0) {
    redirect(`${SECTIONS.bitacora.href}?pagina=${Math.min(MAX_PAGINAS, Math.ceil(total / POR_PAGINA))}`);
  }

  return (
    <div className="space-y-8">
      <PageHeader title={SECTIONS.bitacora.label} description={tx("Todo lo que se hace en la organización, quién y cuándo.")} />
      <AuditExplorer entries={items} total={total} offset={offset} page={actual} lastPage={MAX_PAGINAS} />
    </div>
  );
}
