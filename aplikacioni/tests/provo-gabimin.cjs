/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { join } = require("node:path");
/* eslint-enable @typescript-eslint/no-require-imports */

const result = spawnSync(process.execPath,
  ["--test", "--test-reporter=spec", "--test-name-pattern=Rasti 1:", join(__dirname, "pranim.test.cjs")], {
    env: { ...process.env, JAVA14_MUTATION: "1" }, encoding: "utf8", timeout: 60000,
  });
if (result.error) throw result.error;
const output = (result.stdout + result.stderr).replaceAll(join(__dirname, ".."), "[aplikacioni]");
console.log(output);
assert.equal(result.status, 1, "Testi duhet ta refuzoje funksionin qe nuk konsumon vendin");
assert.match(output, /vende: 1/);
assert.match(output, /vende: 0/);
console.log("Gabimi u kap: pritej vende=0, u rilexua vende=1. Skedaret e aplikacionit nuk u ndryshuan.");
