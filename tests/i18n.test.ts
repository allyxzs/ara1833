import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DICIONARIOS, pagina } from "../src/pagina.ts";

test("dictionaries share the exact key set", () => {
  const en = Object.keys(DICIONARIOS.en).sort();
  assert.deepEqual(Object.keys(DICIONARIOS.pt).sort(), en);
  assert.deepEqual(Object.keys(DICIONARIOS.es).sort(), en);
});
test("page has selector, localStorage and EN default", () => {
  const page = pagina();
  for (const needle of ["localStorage", 'data-lang="en"', 'data-lang="pt"', 'data-lang="es"', "|| 'en'"]) {
    assert.ok(page.includes(needle), "page missing " + needle);
  }
});
test("readmes exist and link each other", () => {
  const links = {
    "README.md": ["README.pt-BR.md", "README.es.md"],
    "README.pt-BR.md": ["README.md", "README.es.md"],
    "README.es.md": ["README.md", "README.pt-BR.md"],
  };
  for (const [f, others] of Object.entries(links)) {
    const text = readFileSync(new URL("../" + f, import.meta.url), "utf-8");
    for (const o of others) assert.ok(text.includes("(" + o + ")"), f + " missing " + o);
  }
});
