import { readFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("..", import.meta.url)));
for (const file of ["dist/app.js", "dist/engine.js"])
  execFileSync(process.execPath, ["--check", file]);
execFileSync(process.execPath, ["--test", "tests/engine.test.js"], {
  stdio: "inherit",
});
const files = readdirSync("dist").sort();
assert.deepEqual(files, ["app.js", "engine.js", "index.html", "style.css"]);
const page = readFileSync("dist/index.html", "utf8");
for (const file of files.filter((f) => !f.endsWith(".html")))
  assert.ok(page.includes('"' + file + '"'));
assert.ok(page.includes("connect-src 'none'"));
const size = files.reduce((n, file) => n + statSync("dist/" + file).size, 0);
assert.ok(size < 100000, "Release exceeded 100 KB");
for (const file of files) {
  const body = readFileSync("dist/" + file, "utf8");
  assert.doesNotMatch(
    body,
    /https?:\/\/|\b(fetch|XMLHttpRequest|localStorage|sessionStorage|indexedDB|sendBeacon|WebSocket)\b/i,
    "Unexpected external resource or persistence in " + file,
  );
}
console.log("Checked offline release, " + size + " bytes.");
