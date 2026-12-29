// Optional browser checks for CI. No browser dependency ships with Proofline.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [390, 1366]) {
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        offline: true,
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.setDefaultTimeout(5000);
      await page.goto(pathToFileURL("Proofline.html").href);
      const click = (name) =>
        page.getByRole("button", { name, exact: true }).click();
      const visible = (text) =>
        page.getByText(text, { exact: true }).waitFor({ state: "visible" });
      await visible("71%");
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      await click("Stress test");
      assert.equal(await page.getByText("71% → 43%").count(), 2);
      await click("Map");
      await click("Docker, Mention only");
      await click("Edit in rewrite lab");
      const box = page.getByLabel("Resume text", { exact: true });
      await box.fill(
        (await box.inputValue()) +
          "\nBuilt Docker images for the order service.",
      );
      await click("Apply changes");
      await visible("86%");
      await click("Rewrite lab");
      await click("Undo last edit");
      await click("Evidence map");
      await visible("71%");
      await click("＋ New match");
      await page.getByLabel("Target role").fill("Junior Engineer");
      await page.getByLabel("Job description").fill("Python, SQL, Docker");
      await click("Detect skills from job");
      await page
        .getByLabel("Resume text", { exact: true })
        .fill("Built Python tools for SQL reporting.\nSkills: Docker");
      await click("Build evidence map");
      await visible("67%");
      await click("Python, In context");
      await click("Exclude quote");
      await click("Close");
      await visible("33%");
      await click("Interview prep");
      await page.getByLabel("Your answer").first().fill("Prepared an example.");
      await visible("1 of 3 responses drafted");
      // Regression: the built-in vocabulary must include LangGraph.
      await click("＋ New match");
      await page.getByLabel("Target role").fill("AI Intern");
      await page.getByLabel("Job description").fill(
        "Build document assistants with Python, FastAPI, LangGraph, RAG, and PostgreSQL. Add unit tests.",
      );
      await click("Detect skills from job");
      assert.equal(
        await page.getByLabel("Skills to check").inputValue(),
        "Python, FastAPI, LangGraph, RAG, PostgreSQL, Unit testing",
      );
      await page.getByLabel("Resume text", { exact: true }).fill(
        "Built Python RAG for scanned PDFs using LangGraph.\nWrote unit tests for empty retrieval results.\nSkills: FastAPI, PostgreSQL",
      );
      await click("Build evidence map");
      await visible("67%");
      await click("LangGraph, In context");
      assert.equal(
        await page.getByRole("dialog").locator(".excerpt p").textContent(),
        "Built Python RAG for scanned PDFs using LangGraph.",
      );
      await click("Close");
      await click("Stress test");
      await visible("67% → 17%");
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
