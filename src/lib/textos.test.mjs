// Pruebas sin red de los textos del portal (#209, RC-328). Node 22.18 o más nuevo:
//   node --test src/lib/textos.test.mjs
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { failedScanAt, lastScanAt, unscoredLabel } from "../components/screens/shared/domainState.ts";
import { cantidad } from "./format.ts";

const SRC = join(import.meta.dirname, "..");
const leer = (r) => readFileSync(join(SRC, r), "utf8");

function archivos(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? archivos(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : [],
  );
}

/** Líneas de src/ que cumplen `patron`, salvo las que también cumplen `excepto`. */
function buscar(patron, excepto) {
  return archivos(SRC).flatMap((ruta) =>
    readFileSync(ruta, "utf8")
      .split("\n")
      .flatMap((linea, i) => (patron.test(linea) && !excepto?.test(linea) ? [`${ruta}:${i + 1}`] : [])),
  );
}

// Sin distinguir mayúsculas: 'E-mail' o 'Un Admin' al inicio de una frase también cuentan.
const EN_INGLES = /Reset password|e-mail|hallazgo\(s\)|dominio\(s\)/i;
// Los comentarios del código pueden decir Admin: solo cuentan las líneas que no son comentario.
const ADMIN_ABREVIADO = /^(?!\s*(\/\/|\/?\*)).*(un Admin\b|Solo Admin\b)/i;

test("los patrones de textos no distinguen mayúsculas", () => {
  for (const texto of ["E-mail", "E-MAIL", "RESET PASSWORD", "Hallazgo(s)", "Dominio(s)"]) assert.match(texto, EN_INGLES);
  for (const texto of ["Un Admin registra", "solo admin puede", "  SOLO ADMIN"]) assert.match(texto, ADMIN_ABREVIADO);
  assert.doesNotMatch("  // Solo Admin: comentario del código", ADMIN_ABREVIADO);
});

test("ningún texto dice 'Reset password', 'e-mail' ni 'hallazgo(s)'", () => {
  assert.deepEqual(buscar(EN_INGLES), []);
});

test("los textos para el usuario dicen Administrador, no Admin", () => {
  assert.deepEqual(buscar(ADMIN_ABREVIADO), []);
});

test("la banda Bajo de Pesos usa el mismo color que el resto del portal", () => {
  assert.match(leer("components/screens/admin/ScoringWeightsView.tsx"), /<Badge tone=\{BAND_TONE\[b\.band\]\}>/);
});

test("'Ver hallazgos' del plan solo sale a los roles que entran a Hallazgos", () => {
  const explorer = leer("components/screens/plan/ActionPlanExplorer.tsx");
  const page = leer("app/(dashboard)/dashboard/plan/page.tsx");
  assert.match(explorer, /\{canSeeFindings && \(\s*<Link/);
  assert.match(page, /const canSeeFindings = canAccessSection\(user\.role, "hallazgos"\);/);
  assert.match(page, /<ActionPlanExplorer\b[^>]*canSeeFindings=\{canSeeFindings\}/);
});

test("el gráfico del Dashboard no dice 'riesgo sin calcular'", () => {
  // Hallazgos sí lo dice: solo lista dominios sin score con hallazgos de un escaneo en curso o caído.
  assert.doesNotMatch(leer("components/screens/dashboard/FindingsByTypeChart.tsx"), /[Rr]iesgo sin calcular/);
});

test("un dominio sin score dice su estado y solo autorizado dice 'Sin escaneo completo' (RC-229)", () => {
  const dominio = (status, auth, txt) => ({ status, authorization: { status: auth }, txt: { status: txt } });
  assert.equal(unscoredLabel(dominio("verified", "valid", "verified")), "Sin escaneo completo");
  assert.equal(unscoredLabel(dominio("pending_verification", "missing", "pending")), "Sin autorización");
  assert.equal(unscoredLabel(dominio("verified", "expired", "verified")), "Vencido");
  assert.equal(unscoredLabel(dominio("pending_verification", "valid", "pending")), "Pendiente TXT");
});

test("el Detalle de un dominio sin score usa el estado de la tabla Dominios", () => {
  const detalle = leer("app/(dashboard)/dashboard/dominios/[fqdn]/page.tsx");
  assert.match(detalle, /const unscored = unscoredLabel\(domain\);/);
  // Dice lo mismo que el tablero: «Sin escaneo completo», no «Riesgo sin calcular» (RC-229).
  assert.match(detalle, /<EmptyState title=\{unscored\}>\{pendingNote\}<\/EmptyState>/);
  assert.doesNotMatch(detalle, /Riesgo sin calcular|Sin riesgo calculado todavía/);
  assert.doesNotMatch(leer("app/(dashboard)/dashboard/hallazgos/page.tsx"), /Riesgo sin calcular/);
  assert.doesNotMatch(leer("components/screens/hallazgos/FindingsExplorer.tsx"), /Riesgo sin calcular/);
  // Como la columna Vigencia de la tabla: una autorización vencida no dice 'Autorizado hasta'.
  assert.match(detalle, /status === "expired" \? "Venció el" : "Autorizado hasta"/);
});

test("Usuarios e Integraciones no prometen correo ni evento mientras son simulados", () => {
  const usuarios = leer("components/screens/admin/UsersManager.tsx");
  const integraciones = leer("components/screens/admin/IntegrationsManager.tsx");
  assert.match(usuarios, /llevaEtiqueta\("inviteUser"\) \? "Simulado: todavía no se envía ningún correo\."/);
  assert.match(integraciones, /llevaEtiqueta\("createIntegration"\) \? tx\("Simulado\. .*sin evento de prueba\."/);
  // Sin etiqueta (decisión del 2 dic) tampoco prometen correo ni evento: eso solo lo dice la rama de cuando ya son reales.
  assert.match(usuarios, /esSimulada\("inviteUser"\)\s*\? tx\("\{0\} quedó en la lista como invitado\."/);
  assert.match(usuarios, /esSimulada\("inviteUser"\) \? "Elige el rol con el que entrará\./);
  assert.match(integraciones, /esSimulada\("createIntegration"\) \? tx\("«\{0\}» quedó en la lista\.", created\.name\)/);
});

test("el tope de 8 h tiene su propio aviso en el login", () => {
  // IdleTimeout sale por /auth/expirada?notice=<aviso>, que lleva a /login?notice=<aviso> (RC-225, logout.test.mjs).
  assert.match(leer("components/IdleTimeout.tsx"), /endSession\(reason === "absolute" \? "max" : "expired"\)/);
  assert.match(leer("app/(auth)/login/page.tsx"), /max: "Tu sesión llegó a su duración máxima de 8 horas\./);
});

test("un conteo de 1 va en singular: '1 dominio', '1 acción', '1 hallazgo'", () => {
  assert.equal(cantidad(1, "dominio"), "1 dominio");
  assert.equal(cantidad(0, "hallazgo"), "0 hallazgos");
  assert.equal(cantidad(1, "acción", "acciones"), "1 acción");
  assert.equal(cantidad(3, "acción", "acciones"), "3 acciones");
  // Ningún conteo pega a mano el plural de dominios, hallazgos, acciones o activos, salvo la rama de un '=== 1 ?'.
  assert.deepEqual(buscar(/(length|total|findings|assets|recalculated_domains)\}? (dominios|hallazgos|acciones|activos)\b/, /=== 1 \?/), []);
  assert.match(leer("app/(dashboard)/dashboard/dominios/[fqdn]/page.tsx"), /findings\.total === 1 \? "Ver el hallazgo"/);
});

test("Dominios del Administrador va en una columna: la tabla no queda angosta desde 1536 px", () => {
  assert.doesNotMatch(leer("components/screens/dominios/DomainsAdmin.tsx"), /grid-cols/);
});

test("la tabla Dominios no muestra la hora de un escaneo fallido sin decir que falló", () => {
  const dominio = { last_scan_at: "2026-11-10T12:00:00Z" };
  const fallidoViejo = { status: "failed", finished_at: "2026-11-09T12:00:00Z" };
  assert.equal(failedScanAt(dominio, fallidoViejo), null);
  assert.equal(lastScanAt(dominio, fallidoViejo), dominio.last_scan_at);
  for (const status of ["completed", "partial"]) {
    assert.equal(lastScanAt(dominio, { status, finished_at: "2026-11-10T12:05:00Z" }), "2026-11-10T12:05:00Z");
  }
  assert.equal(lastScanAt(dominio, undefined), dominio.last_scan_at);
  assert.match(leer("components/screens/dashboard/DomainsRiskTable.tsx"), /const finishedAt = lastScanAt\(d, lastScans\.get\(d\.fqdn\)\);/);
});

test("un 401 sin causa conocida no dice 'inactividad': el aviso nombra las tres causas", () => {
  // Sin ?notice, /auth/expirada lleva a /login?notice=ended (loginNoticeFrom, logout.test.mjs).
  assert.match(leer("lib/session/logout.ts"), /\?\? "ended";/);
  assert.match(leer("app/(auth)/login/page.tsx"), /ended: "Tu sesión ya no es válida: venció por inactividad, llegó a su máximo de 8 horas o se cerró en otro lado\./);
  // 'expired' queda solo para el reloj de inactividad de IdleTimeout, que sí sabe la causa.
  const expired = buscar(/notice=expired|endSession\(.*"expired"|leaveSession\(.*"expired"/);
  assert.equal(expired.length, 1);
  assert.match(expired[0], /IdleTimeout\.tsx:\d+$/);
});

test("sin la sección Hallazgos (gerente) las pantallas no piden /findings, que le responde 403 (RC-280)", () => {
  const paginas = [
    "app/(dashboard)/dashboard/page.tsx",
    "app/(dashboard)/dashboard/dominios/[fqdn]/page.tsx",
    "app/(dashboard)/dashboard/historico/page.tsx",
    "app/(dashboard)/dashboard/plan/page.tsx",
  ];
  for (const pagina of paginas) {
    const texto = leer(pagina);
    assert.match(texto, /const canSeeFindings = canAccessSection\(user\.role, "hallazgos"\);/, pagina);
    const llamadas = texto.match(/[^\n]*getDomainFindings\(/g) ?? [];
    assert.ok(llamadas.length > 0, pagina);
    for (const linea of llamadas) assert.match(linea, /canSeeFindings \? /, `${pagina}: ${linea.trim()}`);
  }
  // El gráfico del gerente va por severidad con open_findings de /domains.
  assert.match(leer(paginas[0]), /groupBy=\{findings \? "category" : "severity"\}/);
  assert.match(leer(paginas[0]), /severityCounts: domain\.open_findings/);
  // Comparar escaneos tampoco se monta: /score/compare también le responde 403.
  const historico = leer(paginas[2]);
  const montajes = historico.match(/[^\n]*\n[^\n]*<CompareScans /g) ?? [];
  assert.equal(montajes.length, 1);
  assert.match(montajes[0], /\{!canSeeFindings \? null : points\.length >= 2 \? \(/);
});
