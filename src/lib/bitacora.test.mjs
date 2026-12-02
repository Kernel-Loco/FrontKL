import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");

test("la bitácora usa la API real y verifica la cadena con GET /audit-log/verify (RC-129)", () => {
  const page = read("../app/(dashboard)/dashboard/admin/bitacora/page.tsx");
  const explorer = read("../components/screens/admin/AuditExplorer.tsx");
  assert.doesNotMatch(page, /AvisoSimulado/);
  assert.match(explorer, /await verifyAuditLog\(\)/);
  assert.doesNotMatch(explorer, /La verificación todavía no está disponible/);
});

test("el actor platform conserva su etiqueta y está disponible como filtro", () => {
  const labels = read("../config/labels.ts");
  const explorer = read("../components/screens/admin/AuditExplorer.tsx");
  const table = read("../components/screens/admin/AuditTable.tsx");
  assert.match(labels, /platform: "Superadmin de LowTide"/);
  assert.match(explorer, /Object\.keys\(AUDIT_ACTOR_LABELS\)/);
  assert.match(table, /AUDIT_ACTOR_LABELS\[e\.actor_type\]/);
});
