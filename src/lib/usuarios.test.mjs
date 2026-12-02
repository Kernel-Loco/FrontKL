// Pruebas sin red de usuarios y de los arreglos de la revisión de riesgo de RC-129 (2 dic). Node 22.18 o más nuevo:
//   npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ROLE_FROM_API, ROLE_TO_API, esRolDelPortal } from "./session/shared.ts";
import { largoMotivo, MOTIVO_MAXIMO, MOTIVO_MINIMO, motivoLimpio, motivoValido, toOrgUser } from "./usuarios.ts";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const base = { id: "u1", full_name: "Ana", email: "ana@acme.mx", mfa_enabled: true, is_active: true, last_login_at: null };

test("toOrgUser pasa los roles de la API a los del portal y deja operator y uno desconocido en null", () => {
  assert.equal(toOrgUser({ ...base, role: "analyst" }).role, "analista");
  assert.equal(toOrgUser({ ...base, role: "manager" }).role, "gerente");
  assert.equal(toOrgUser({ ...base, role: "admin" }).role, "admin");
  assert.equal(toOrgUser({ ...base, role: "operator" }).role, null);
  assert.equal(toOrgUser({ ...base, role: "toString" }).role, null);
  assert.deepEqual(Object.keys(toOrgUser({ ...base, role: "admin", extra: 1 })).sort(),
    ["email", "full_name", "id", "is_active", "last_login_at", "mfa_enabled", "role"]);
});

test("ROLE_TO_API es el inverso de ROLE_FROM_API y operator no es rol del portal", () => {
  for (const [api, portal] of Object.entries(ROLE_FROM_API)) assert.equal(ROLE_TO_API[portal], api);
  assert.equal(esRolDelPortal("admin"), true);
  assert.equal(esRolDelPortal("operator"), false);
  assert.equal(esRolDelPortal("constructor"), false);
  assert.equal(esRolDelPortal(undefined), false);
});

test("el motivo se limpia y se mide como cuentas.motivo_valido del back", () => {
  assert.equal(motivoLimpio("  reorganización \t de\nTI  "), "reorganización deTI");
  // Lo que Python no da por imprimible se quita: guion suave, ancho cero, U+2028, espacio duro, controles C1.
  assert.equal(motivoLimpio("ok­"), "ok");
  assert.equal(motivoLimpio("a​b c d\u0085e"), "abcde");
  assert.equal(motivoValido("ok­"), false);
  assert.equal(motivoValido("abc"), true);
  assert.equal(MOTIVO_MINIMO, 3);
  // Un emoji cuenta uno, como len() en Python.
  assert.equal(largoMotivo("👍👍"), 2);
  assert.equal(motivoValido("👍👍"), false);
  assert.equal(motivoValido("👍".repeat(MOTIVO_MAXIMO)), true);
  assert.equal(motivoValido("👍".repeat(MOTIVO_MAXIMO + 1)), false);
  assert.equal(motivoValido("a".repeat(MOTIVO_MAXIMO)), true);
  assert.equal(motivoValido("a".repeat(MOTIVO_MAXIMO + 1)), false);
});

test("Usuarios: cada ventana abre con el formulario vacío y Escape no la cierra mientras guarda", () => {
  const manager = read("../components/screens/admin/UsersManager.tsx");
  const modal = read("../components/ui/Modal.tsx");
  assert.equal((manager.match(/<form key=\{formKey\}/g) ?? []).length, 2);
  assert.match(manager, /setFormKey\(\(k\) => k \+ 1\);\s*setPending\(change\)/);
  assert.match(manager, /busy=\{saving\}/);
  assert.match(manager, /busy=\{inviting\}/);
  assert.match(manager, /maxLength=\{MOTIVO_MAXIMO \* 2\}/);
  assert.match(modal, /onCancel=\{\(event\) => \{\s*event\.preventDefault\(\);\s*if \(!busy\) onClose\(\);/);
});

test("Teams: el formulario va por POST y el 503 muestra el detail de la API", () => {
  const panel = read("../components/screens/admin/TeamsIntegrationPanel.tsx");
  assert.match(panel, /<form method="post" onSubmit=\{onSave\}/);
  assert.equal((panel.match(/apiMessageOn503: true/g) ?? []).length, 3);
  assert.match(panel, /setTeams\(\(current\) => \(\{ \.\.\.current, enabled: false \}\)\)/);
  assert.doesNotMatch(panel, /\burl\b.*useState/);
});

test("Llaves y Resumen usan el status de la API y Usuarios por rol cuenta solo los activos", () => {
  const keys = read("../components/screens/admin/ApiKeysManager.tsx");
  const overview = read("../app/(dashboard)/dashboard/admin/page.tsx");
  assert.doesNotMatch(keys, /Date\.now\(\)/);
  assert.match(keys, /key\.status === "expired"/);
  assert.match(overview, /k\.status === "active"/);
  assert.match(overview, /u\.is_active && u\.role === role/);
});

test("Bitácora: pagina con offset, dice cuántos hay y traduce el motivo de la cadena rota", () => {
  const page = read("../app/(dashboard)/dashboard/admin/bitacora/page.tsx");
  const queries = read("../services/queries.ts");
  const explorer = read("../components/screens/admin/AuditExplorer.tsx");
  assert.match(page, /getAuditLog\(POR_PAGINA, offset\)/);
  assert.match(page, /total=\{total\}/);
  assert.match(queries, /&offset=\$\{offset\}/);
  assert.match(explorer, /Registros \{0\} a \{1\} de \{2\}/);
  for (const reason of ["chain_seq", "prev_hash", "row_hash"]) assert.match(explorer, new RegExp(`${reason}: "`));
  assert.doesNotMatch(explorer, /nadie cambió ni borró ninguno/);
});

test("operator tiene etiqueta en la bitácora y una pantalla propia en vez del menú roto", () => {
  const labels = read("../config/labels.ts");
  const layout = read("../app/(dashboard)/layout.tsx");
  const permissions = read("../config/permissions.ts");
  assert.match(labels, /operator: "Operador del integrador"/);
  for (const action of ["user.deactivated", "user.reactivated", "integration.teams_set", "integration.teams_removed"]) {
    assert.match(labels, new RegExp(`"${action.replace(".", "\\.")}": "`));
  }
  assert.match(layout, /esRolDelPortal\(ROLE_TO_API\[session\.user\.role\]\)/);
  assert.match(permissions, /Object\.hasOwn\(ROLE_PERMISSIONS, role\)/);
});
