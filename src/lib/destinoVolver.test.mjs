import assert from "node:assert/strict";
import test from "node:test";
import { destinoVolver } from "./destinoVolver.ts";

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
