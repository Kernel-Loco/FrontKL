// Capturas del manual de usuario (docs/manual/, #53, RC-98). Recorre el portal con las cuentas de demo y guarda un PNG
// por pantalla en docs/manual/img/. Solo contra un portal local con los datos de demo (Acme Demo): nunca contra el
// despliegue ni con datos reales.
//
// Playwright no es dependencia del portal: se instala aparte, con versión fija, y se le pasa su carpeta.
//
//   mkdir /tmp/pw && cd /tmp/pw && npm i playwright@1.56.1 && npx playwright install chromium
//   # BackKL con DEMO_ACCOUNTS=true (y CARTA_ALTA_ENABLED=true para el alta) y el portal en npm run dev
//   PLAYWRIGHT_MODULE=/tmp/pw/node_modules/playwright/index.mjs BACKKL_DIR=../BackKL node scripts/capturas_manual.mjs
//
// El código de 6 dígitos de cada cuenta de demo lo da la API (`python -m cirdan.auth.demo codigo <correo>`), con el
// compose de BACKKL_DIR. COMPOSE cambia el comando si la pila corre con otro proyecto, por ejemplo
// COMPOSE="docker compose -p backkl-pruebas -f docker-compose.yml -f docker-compose.pruebas.yml".
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SALIDA = path.join(AQUI, "..", "docs", "manual", "img");
const PORTAL = (process.env.PORTAL ?? "http://localhost:3000").replace(/\/$/, "");
const BACKKL = path.resolve(process.env.BACKKL_DIR ?? path.join(AQUI, "..", "..", "BackKL"));
const COMPOSE = process.env.COMPOSE ?? "docker compose";
const CONTRASENA = "Lowtide-Demo-2026"; // pública: solo sirve con DEMO_ACCOUNTS=true en una PC
const ADMIN = "alex.morgan@acme-demo.mx";
const DOMINIO = "acme-demo.mx";
const DOMINIO_ALTA = "manual.acme-demo.mx"; // ficticio: el TXT nunca se verifica

if (!PORTAL.startsWith("http://localhost") && !PORTAL.startsWith("http://127.0.0.1")) {
  throw new Error("Solo contra un portal local con datos de demo: " + PORTAL);
}
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE ?? "playwright").href);

function codigo(correo) {
  const salida = execSync(`${COMPOSE} exec -T api python -m cirdan.auth.demo codigo ${correo}`, { cwd: BACKKL });
  const m = /\b\d{6}\b/.exec(salida.toString());
  if (!m) throw new Error("La API no dio el código de " + correo);
  return m[0];
}

const fallas = [];
async function paso(nombre, accion) {
  try {
    await accion();
    console.log("ok   " + nombre);
  } catch (e) {
    fallas.push(nombre);
    console.log("FALLA " + nombre + ": " + String(e.message ?? e).split("\n")[0]);
  }
}

const ANCHO = 1440;
const ALTO = 900;

// Una página completa se toma con la ventana del alto de la página, así el menú lateral, que es fijo, la cubre entera
// y no queda flotando a media imagen. El indicador de Next en modo desarrollo no sale.
async function foto(pagina, nombre, opciones = {}) {
  await pagina.waitForLoadState("networkidle").catch(() => {});
  await pagina.addStyleTag({ content: "nextjs-portal { display: none !important; }" }).catch(() => {});
  await pagina.waitForTimeout(600);
  if (opciones.completa) {
    const alto = await pagina.evaluate(() => document.documentElement.scrollHeight);
    await pagina.setViewportSize({ width: ANCHO, height: Math.min(Math.max(alto, ALTO), 2800) });
    await pagina.waitForTimeout(400);
  }
  await pagina.screenshot({ path: path.join(SALIDA, nombre + ".png") });
  if (opciones.completa) await pagina.setViewportSize({ width: ANCHO, height: ALTO });
}

async function ir(pagina, ruta) {
  await pagina.goto(PORTAL + ruta);
  await pagina.waitForLoadState("networkidle").catch(() => {});
}

async function entrar(pagina, correo, fotos) {
  await ir(pagina, "/login");
  if (fotos) await foto(pagina, "01-login");
  await pagina.getByPlaceholder("nombre@organizacion.com").fill(correo);
  await pagina.getByPlaceholder("••••••••••••").fill(CONTRASENA);
  await pagina.getByText("Verificado", { exact: false }).first().waitFor({ timeout: 30000 }).catch(() => {});
  await pagina.locator("form button[type=submit]").first().click();
  // El código va en 6 casillas (CodeInput): se escribe desde la primera y cada dígito pasa a la siguiente.
  const casilla = pagina.locator("form input").first();
  await pagina.getByText("Código de autenticación", { exact: true }).waitFor({ timeout: 20000 });
  if (fotos) await foto(pagina, "02-mfa");
  await casilla.click();
  await pagina.keyboard.type(codigo(correo), { delay: 60 });
  await pagina.locator("form button[type=submit]").first().click();
  await pagina.waitForURL(/\/dashboard/, { timeout: 30000 });
}

mkdirSync(SALIDA, { recursive: true });
// CHROMIUM: la ruta de un Chromium ya instalado, si `npx playwright install chromium` no se pudo usar.
// Con poca memoria libre, Chromium sin GPU y con un solo proceso de render gasta mucho menos.
const navegador = await chromium.launch({
  ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}),
  args: ["--disable-gpu", "--renderer-process-limit=1", "--disable-dev-shm-usage"],
});
const contexto = await navegador.newContext({ viewport: { width: ANCHO, height: ALTO }, locale: "es-MX" });
const pagina = await contexto.newPage();

await paso("entrar", () => entrar(pagina, ADMIN, true));
await paso("panel", async () => foto(pagina, "03-panel"));

await paso("dominios", async () => {
  await ir(pagina, "/dashboard/dominios");
  await foto(pagina, "10-dominios", { completa: true });
});
await paso("alta de dominio", async () => {
  await ir(pagina, "/dashboard/dominios");
  const hoy = new Date();
  const enUnAno = new Date(hoy.getTime() + 330 * 86400000);
  const fecha = (d) => d.toISOString().slice(0, 10);
  await pagina.locator("#fqdn").fill(DOMINIO_ALTA);
  await pagina.locator("#signer_name").fill("Alex Morgan");
  await pagina.locator("#signer_title").fill("Director de TI");
  await pagina.locator("#signer_email").fill(ADMIN);
  await pagina.locator("#valid_from").fill(fecha(hoy));
  await pagina.locator("#valid_until").fill(fecha(enUnAno));
  const pdf = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
  await pagina.locator("#letter").setInputFiles({ name: "carta-autorizacion.pdf", mimeType: "application/pdf", buffer: pdf });
  const actividades = pagina.locator("fieldset input[type=checkbox]");
  for (let i = 0; i < Math.min(6, await actividades.count()); i += 1) await actividades.nth(i).check();
  await pagina.locator("input[name=confirm]").check().catch(() => {});
  // No se manda: la empresa de demo ya está en su límite de dominios. El TXT pendiente de partner-example.com, que trae
  // la semilla, muestra el paso siguiente en la misma página.
  await foto(pagina, "11-alta-formulario", { completa: true });
});

await paso("detalle y score", async () => {
  await ir(pagina, "/dashboard/detalle?dominio=" + DOMINIO);
  await foto(pagina, "20-detalle", { completa: true });
});
await paso("hallazgos", async () => {
  await ir(pagina, "/dashboard/hallazgos");
  await foto(pagina, "21-hallazgos", { completa: true });
});
await paso("histórico y reportes", async () => {
  await ir(pagina, "/dashboard/historico");
  await foto(pagina, "22-historico", { completa: true });
});
await paso("plan de acción", async () => {
  await ir(pagina, "/dashboard/plan");
  await foto(pagina, "30-plan", { completa: true });
});
await paso("inventario", async () => {
  await ir(pagina, "/dashboard/activos");
  await foto(pagina, "40-activos", { completa: true });
  await ir(pagina, "/dashboard/activos?vista=arbol");
  await foto(pagina, "41-activos-arbol", { completa: true });
});
for (const [ruta, nombre] of [["/dashboard/admin/usuarios", "50-admin-usuarios"], ["/dashboard/admin/fuentes", "51-admin-fuentes"],
  ["/dashboard/admin/api", "52-admin-llaves"], ["/dashboard/admin/webhooks", "53-admin-teams"],
  ["/dashboard/admin/bitacora", "54-admin-bitacora"], ["/dashboard/admin/pesos", "55-admin-pesos"]]) {
  await paso(nombre, async () => {
    await ir(pagina, ruta);
    await foto(pagina, nombre, { completa: true });
  });
}

await navegador.close();
console.log(fallas.length ? "Pasos que fallaron: " + fallas.join(", ") : "Todas las capturas quedaron en " + SALIDA);
process.exitCode = fallas.length ? 1 : 0;
