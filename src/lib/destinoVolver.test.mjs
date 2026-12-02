import assert from "node:assert/strict";
import test from "node:test";
import { destinoVolver, ubicacionRelativa } from "./destinoVolver.ts";

const BASE = "https://lowtidesec.com/idioma?lang=es";
const SITIO = "https://lowtidesec.com/";

// Lo que recibe el redirect del 303: la dirección completa, que siempre debe quedarse en el sitio.
const destino = (v) => destinoVolver(v, BASE).href;

test("rutas del mismo sitio pasan con su consulta", () => {
  assert.equal(destino("/"), SITIO);
  assert.equal(destino("/dashboard?x=1#a"), SITIO + "dashboard?x=1#a");
  assert.equal(destino("/ /x"), SITIO + "%20/x");
});

test("direcciones de otro sitio se mandan a la raíz", () => {
  for (const v of ["//evil.example", "/\\evil.example", "https://evil.example/", "evil.example", "", "/\t/evil.example",
    "/\n/evil.example", "/\r/evil.example", "/\t\\evil.example"]) {
    assert.equal(destino(v), SITIO, JSON.stringify(v));
  }
});

test("una ruta que se normaliza a // no se vuelve a leer como otro sitio (verificación RC-99)", () => {
  for (const v of ["/.//evil.example", "/..//evil.example", "/%2e//evil.example", "/x/..//evil.example",
    "/.\t//evil.example", "/a/../\t/evil.example"]) {
    assert.ok(destino(v).startsWith(SITIO), JSON.stringify(v) + " -> " + destino(v));
  }
});

test("ubicacionRelativa nunca da una dirección absoluta ni un // y sirve con la base del contenedor (RC-99)", () => {
  const base = "https://0.0.0.0:3000/idioma?lang=en";
  assert.equal(ubicacionRelativa("/", base), "/");
  assert.equal(ubicacionRelativa("/dashboard?x=1#a", base), "/dashboard?x=1#a");
  for (const v of ["//evil.example", "/\\evil.example", "\\\\evil.example", "/\\/evil.example", "https://evil.example/", "/\t/evil.example", "/.//evil.example",
    "/..//evil.example", "/%2e//evil.example", "/x/..//evil.example", "/.\t//evil.example", "/a/../\t/evil.example",
    "///evil.example", "/%5cevil.example", "/@evil.example", "/;//evil.example", "/\u0000//evil.example", ""]) {
    const r = ubicacionRelativa(v, base);
    assert.ok(r.startsWith("/") && !r.startsWith("//") && !r.includes("0.0.0.0"), JSON.stringify(v) + " -> " + r);
    assert.ok(!/^\/[\\/]/.test(r), JSON.stringify(v) + " -> " + r);
  }
});
