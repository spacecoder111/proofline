// Generate a portable single-file release without making the inline script policy permissive.
import "./check.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const read = (name) => readFileSync("dist/" + name, "utf8");
const code = ["engine.js", "app.js"].map(read);
const integrity = code
  .map(
    (s) => "'sha256-" + createHash("sha256").update(s).digest("base64") + "'",
  )
  .join(" ");
let page = read("index.html")
  .replace(
    /<link[^>]*href="style.css"[^>]*>/,
    () => "<style>" + read("style.css") + "</style>",
  )
  .replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/g, "")
  .replace("script-src 'self'", () => "script-src " + integrity)
  .replace(
    "</body>",
    () =>
      code.map((s) => "<script>" + s + "</script>").join("\n") + "\n</body>",
  );
if (page.includes("src=") || !page.includes(integrity))
  throw Error("Check template references");
writeFileSync("Proofline.html", page);
console.log("Wrote Proofline.html");
