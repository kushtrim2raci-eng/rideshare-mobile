/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const { readFileSync, writeFileSync } = require("node:fs");
const { execFileSync } = require("node:child_process");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");
const { performance } = require("node:perf_hooks");
const ts = require("typescript");
/* eslint-enable @typescript-eslint/no-require-imports */

const source = readFileSync(`${__dirname}/src/app/page.tsx`, "utf8");
function load(text, { list, profile, preferences }) {
  const exports = {};
  const jsx = (type, props) => ({ type, props });
  const modules = {
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "next/link": { default: "a" },
    "@/components/ListaPreferimeve": { ListaPreferimeve: "preferimet" },
    "@/components/KartaUdhetimi": { KartaUdhetimi: "karta" },
    "@/lib/lejet": { profiliIm: profile },
    "@/lib/preferimet": { lexoPreferimet: preferences },
    "@/lib/udhetimet": { lexoUdhetimet: list },
  };
  const { outputText } = ts.transpileModule(text, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX,
  } });
  runInNewContext(outputText, { exports, require: (name) => {
    if (!(name in modules)) throw new Error(`Modul i papritur: ${name}`);
    return modules[name];
  } });
  return exports.default;
}
const props = (nisja = "") => ({ searchParams: Promise.resolve({ nisja }) });

test("leximet nisin paralelisht dhe preferimet përdorin identitetin e sesionit", async () => {
  let finish;
  let started = false;
  const waiting = new Promise(resolve => { finish = resolve; });
  const home = load(source, {
    list: async (city) => { assert.equal(city, "Gjilan"); return waiting; },
    profile: async () => { started = true; return { id: "arta" }; },
    preferences: async (id) => { assert.equal(id, "arta"); return ["103"]; },
  });
  const result = home(props(" Gjilan "));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(started, true);
  finish([{ id: "103", nisja: "Gjilan", destinacioni: "AAB", ora: "08:00", vende: 1 }]);
  assert.match(JSON.stringify(await result), /103/);
});

test("gabimi i preferimeve nuk fsheh listën dhe vizitori nuk lexon preferime", async () => {
  for (const fail of [false, true]) {
    const home = load(source, {
      list: async () => [{ id: "103" }],
      profile: async () => { if (fail) throw new Error("provë"); return null; },
      preferences: async () => { assert.fail("Nuk ka sesion"); },
    });
    const result = JSON.stringify(await home(props()));
    assert.match(result, /103/);
    assert.equal(result.includes("Preferimet nuk u lexuan"), fail);
  }
});

test("filtri kalon si parametër SQL dhe nuk ndryshon kërkimin e detajeve", async () => {
  const exports = {};
  const queries = [];
  const { outputText } = ts.transpileModule(readFileSync(`${__dirname}/src/lib/udhetimet.ts`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  runInNewContext(outputText, { exports, require: name => name === "server-only" ? {} : {
    getSql: () => async (strings, ...values) => { queries.push({ sql: strings.join("?"), values }); return [{ id: "103" }]; },
  } });
  await exports.lexoUdhetimet("Gjilan' OR 1=1 --");
  assert.match(queries[0].sql, /WHERE lower\(nisja\) = lower\(\?\)/);
  assert.equal(queries[0].values[0], "Gjilan' OR 1=1 --");
  await exports.lexoUdhetimet();
  assert.doesNotMatch(queries[1].sql, /WHERE/);
  assert.equal((await exports.gjejUdhetimin("103")).id, "103");
  assert.equal(queries[2].values[0], "103");
});

// Mat vetëm pritjen e komponentit me I/O të simuluar, jo Lighthouse ose rrjet real.
if (process.argv.includes("--mat")) {
  (async () => {
    const baseline = execFileSync("git", ["show", "b1409d6:aplikacioni/src/app/page.tsx"], { cwd: __dirname, encoding: "utf8" });
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
    const measurements = {};
    for (const [version, text] of [["para", baseline], ["pas", source]]) {
      const values = [];
      const home = load(text, {
        list: async () => { await delay(80); return [{ id: "103" }]; },
        profile: async () => { await delay(120); return { id: "arta" }; },
        preferences: async () => { await delay(40); return ["103"]; },
      });
      for (let i = 0; i < 3; i++) {
        const start = performance.now();
        const result = await home(props());
        assert.match(JSON.stringify(result), /103/);
        values.push(Number((performance.now() - start).toFixed(2)));
      }
      measurements[version] = { ms: values, medianMs: [...values].sort((a,b) => a-b)[1] };
    }
    const report = { date: new Date().toISOString(), node: process.version,
      baseline: "b1409d6", scope: "Simulim Node: lista 80 ms, profili 120 ms, preferimet 40 ms; pa cache; pa shfletues/rrjet/Neon", measurements };
    writeFileSync(`${__dirname}/matjet-java13.json`, JSON.stringify(report, null, 2) + "\n");
    console.log(JSON.stringify(report, null, 2));
  })().catch(error => { console.error(error); process.exitCode = 1; });
}
