/* eslint-disable @typescript-eslint/no-require-imports -- This CommonJS test runs directly in Node. */
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");
const ts = require("typescript");
/* eslint-enable @typescript-eslint/no-require-imports */

const route = readFileSync(join(__dirname, "src/app/api/udhetimet/[id]/gjendja/route.ts"), "utf8");
const { outputText } = ts.transpileModule(route, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});

function loadHandler({ userId, result, failure } = {}) {
  const queries = [];
  const modules = {
    "next-auth": { getServerSession: async () => userId ? { user: { id: userId } } : null },
    "@/lib/auth": { authOptions: {} },
    "@/lib/db": { getSql: () => async (strings, ...values) => {
      queries.push({ statement: strings.join("?"), values });
      if (failure) throw failure;
      return result === undefined ? [] : [{ statusi: result }];
    } },
    "@/lib/lejet": {},
  };
  const exports = {};
  runInNewContext(outputText, { exports, Response, require: (name) => modules[name] });
  return { post: exports.POST, queries };
}

function accept(post, payload) {
  const request = new Request("http://localhost/api/udhetimet/java12-normal/gjendja", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ veprimi: "prano", ...payload }),
  });
  return post(request, { params: Promise.resolve({ id: "java12-normal" }) });
}

test("refuzon ID-të e pavlefshme dhe mungesën e sesionit para shkrimit", async () => {
  const { post, queries } = loadHandler();
  for (const kerkesaId of [undefined, "6", 0, -1, 1.5, 2147483648]) {
    assert.equal((await accept(post, { kerkesaId })).status, 400);
  }
  assert.equal((await accept(post, { kerkesaId: 6 })).status, 401);
  assert.equal(queries.length, 0);
});

test("i dërgon databazës identitetin e sesionit dhe ID-në, pa vlera autorizimi nga klienti", async () => {
  const { post, queries } = loadHandler({ userId: "123", result: "ndaluar" });
  const response = await accept(post, { kerkesaId: 6, roli: "shofer", ownerId: "456", vende: 99 });
  assert.equal(response.status, 403);
  assert.equal(queries.length, 1);
  assert.match(queries[0].statement, /SELECT prano_kerkesen/);
  assert.deepEqual(queries[0].values, ["java12-normal", 6, "123"]);
});

test("kthen përgjigjen që i takon rezultatit të databazës", async () => {
  for (const [result, status] of [["pranuar", 200], ["plot", 409], ["mungon", 404], [undefined, 503]]) {
    const { post } = loadHandler({ userId: "123", result });
    assert.equal((await accept(post, { kerkesaId: 6 })).status, status);
  }
  const { post } = loadHandler({ userId: "123", failure: new Error("Gabim prove") });
  assert.equal((await accept(post, { kerkesaId: 6 })).status, 503);
});
