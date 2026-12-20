/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { before, beforeEach, after, test } = require("node:test");
const { runInNewContext } = require("node:vm");
const { PGlite } = require("@electric-sql/pglite");
const ts = require("typescript");
/* eslint-enable @typescript-eslint/no-require-imports */

const root = join(__dirname, "..");
const db = new PGlite(); // PostgreSQL i veçuar në memorie, pa DATABASE_URL/Neon.
const route = ts.transpileModule(readFileSync(join(root,
  "src/app/api/udhetimet/[id]/gjendja/route.ts"), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

before(async () => {
  for (const file of ["schema.sql", "schema-java05.sql", "schema-java09.sql",
    "schema-java10.sql", "schema-java11.sql", "schema-java12.sql"]) {
    let sql = readFileSync(join(root, file), "utf8");
    // Vetëm kopja në memorie ndryshon gjatë provës së gabimit.
    if (file === "schema-java12.sql" && process.env.JAVA14_MUTATION === "1") {
      assert.match(sql, /SET vende = vende - 1/);
      sql = sql.replace("SET vende = vende - 1", "SET vende = vende");
    }
    await db.exec(sql);
  }
});
beforeEach(async () => {
  await db.exec(`
    TRUNCATE njoftimet, kerkesat, preferimet, udhetimet, profilet RESTART IDENTITY CASCADE;
    INSERT INTO profilet (github_id, emri, roli) VALUES
      ('1401', 'Dritoni', 'shofer'), ('1402', 'Beni', 'shofer'),
      ('1403', 'Arta', 'udhetar'), ('1404', 'Lira', 'udhetar');
    INSERT INTO udhetimet (id, nisja, destinacioni, ora, vendtakimi, vende, shofer_id) VALUES
      ('U7', 'Gjilan', 'AAB', '08:00', 'Qendra', 1, '1401'),
      ('U9', 'Lipjan', 'AAB', '08:15', 'Stacioni', 1, '1402');
  `);
});
after(async () => { await db.close(); });

function handler(userId) {
  const exports = {};
  const modules = {
    "next-auth": { getServerSession: async () => userId ? { user: { id: userId } } : null },
    "@/lib/auth": { authOptions: {} },
    "@/lib/lejet": { profiliIm: async () => userId ? { id: userId } : null },
    "@/lib/db": { getSql: () => async (parts, ...values) => {
      const query = parts.reduce((sql, part, i) => sql + (i ? `$${i}` : "") + part, "");
      return (await db.query(query, values)).rows;
    } },
  };
  runInNewContext(route, { exports, Response, require: name => {
    assert.ok(name in modules, `Modul i panjohur: ${name}`);
    return modules[name];
  } });
  return exports;
}
function context() { return { params: Promise.resolve({ id: "U7" }) }; }
async function request(userId, veprimi, kerkesaId) {
  return handler(userId).POST(new Request("http://test/api/udhetimet/U7/gjendja", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ veprimi, kerkesaId }),
  }), context());
}
async function createRequest(userId) {
  assert.equal((await request(userId, "kerko")).status, 200);
  const { rows } = await db.query("SELECT id FROM kerkesat WHERE udhetimi_id = 'U7' AND udhetari_id = $1", [userId]);
  return rows[0].id;
}
async function reread(userId) {
  const response = await handler(userId).GET(new Request("http://test"), context());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  return response.json();
}
async function persisted(id) {
  const { rows } = await db.query(`SELECT u.vende, k.statusi
    FROM udhetimet u JOIN kerkesat k ON k.udhetimi_id = u.id WHERE k.id = $1`, [id]);
  return rows[0];
}

test("Rasti 1: pranimi ruan statusin dhe konsumon nje vend", async () => {
  const k2 = await createRequest("1403");
  assert.equal((await request("1401", "prano", k2)).status, 200);
  assert.deepEqual(await persisted(k2), { vende: 0, statusi: "pranuar" });
  for (const user of ["1401", "1403"]) {
    const view = await reread(user);
    assert.equal(view.vende, 0);
    assert.equal(view.kerkesat.find(k => k.id === k2).statusi, "pranuar");
  }
  // Përsëritja nuk konsumon vend dhe nuk dërgon njoftim shtesë.
  assert.equal((await request("1401", "prano", k2)).status, 200);
  assert.deepEqual(await persisted(k2), { vende: 0, statusi: "pranuar" });
  const { rows } = await db.query("SELECT count(*)::integer AS numri FROM njoftimet WHERE kerkesa_id = $1", [k2]);
  assert.equal(rows[0].numri, 1);
});

test("Rasti 2: vendi i fundit eshte zene, K2 merr 409 dhe mbetet ne pritje", async () => {
  const k1 = await createRequest("1404");
  const k2 = await createRequest("1403");
  assert.equal((await request("1401", "prano", k1)).status, 200);
  assert.equal((await request("1401", "prano", k2)).status, 409);
  assert.deepEqual(await persisted(k2), { vende: 0, statusi: "ne_pritje" });
  const arta = await reread("1403");
  assert.equal(arta.vende, 0);
  assert.deepEqual(arta.kerkesat.map(k => k.id), [k2]);
  assert.equal(arta.kerkesat[0].statusi, "ne_pritje");
});

test("Rasti 3: shoferi i U9 nuk ka leje ne U7, merr 403 pa ndryshuar te dhenat", async () => {
  const k2 = await createRequest("1403");
  assert.equal((await request("1402", "prano", k2)).status, 403);
  assert.deepEqual(await persisted(k2), { vende: 1, statusi: "ne_pritje" });
  const beni = await reread("1402");
  assert.equal(beni.pronar, false);
  assert.deepEqual(beni.kerkesat, []);
  assert.equal((await reread("1403")).kerkesat[0].statusi, "ne_pritje");
});
