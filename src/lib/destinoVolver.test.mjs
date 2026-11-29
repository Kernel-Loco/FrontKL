import assert from "node:assert/strict";
import test from "node:test";
import { destinoVolver } from "./destinoVolver.ts";

const BASE = "https://lowtidesec.com/idioma?lang=es";

test("rutas del mismo sitio pasan con su consulta", () => {
  assert.equal(destinoVolver("/", BASE), "/");
  assert.equal(destinoVolver("/dashboard?x=1#a", BASE), "/dashboard?x=1#a");
  assert.equal(destinoVolver("/ /x", BASE), "/%20/x"); // sigue siendo una ruta local
});

test("direcciones de otro sitio se mandan a la raíz", () => {
  for (const v of ["//evil.example", "/\\evil.example", "https://evil.example/", "evil.example", "", "/\t/evil.example",
    "/\n/evil.example", "/\r/evil.example", "/\t\\evil.example"]) {
    assert.equal(destinoVolver(v, BASE), "/", JSON.stringify(v));
  }
});
