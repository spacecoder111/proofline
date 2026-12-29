const test = require("node:test"),
  assert = require("node:assert/strict");
const { detect, parse, analyze } = require("../dist/engine.js");
const result = (label, text, exclude) => analyze([label], text, exclude)[0];
test("avoid substring inflation", () => {
  assert.deepEqual(detect("JavaScript, MySQL, GitHub Actions"), [
    "JavaScript",
    "MySQL",
    "GitHub Actions",
  ]);
});
test("punctuation and aliases", () =>
  assert.deepEqual(detect("C++ C# .NET k8s RESTful API Postgres"), [
    "C++",
    "C#",
    ".NET",
    "Kubernetes",
    "REST APIs",
    "PostgreSQL",
  ]));
test("a list is not an action", () => {
  assert.equal(result("Docker", "Skills: Docker, SQL, Java").state, "listed");
  assert.equal(
    result("Docker", "Built the app without Docker").state,
    "listed",
  );
  assert.equal(result("Docker", "I plan to learn Docker").state, "listed");
});
test("source line survives blank lines and duplicates", () => {
  const r = result("Java", "Skills: Java\n\nBuilt an API in Java.");
  assert.equal(r.state, "shown");
  assert.equal(r.best.index, 2);
  assert.equal(r.hits.length, 2);
});
test("exclude exact quotes, never an unrelated replacement", () => {
  const exclude = [{ label: "Java", value: "Built an API in Java." }];
  assert.equal(
    result("Java", "Built an API in Java.", exclude).state,
    "missing",
  );
  assert.equal(
    result("Java", "Built an API in Java.\nJava", exclude).state,
    "listed",
  );
  assert.equal(
    result("Java", "Built a server in Java.", exclude).state,
    "shown",
  );
});
test("custom terms are literal and bounded", () => {
  assert.equal(result("[.*]", "Built a big thing.").state, "missing");
  assert.deepEqual(parse("K8s,Kubernetes,User testing"), [
    "Kubernetes",
    "User testing",
  ]);
  assert.throws(() => parse(", "));
  assert.throws(() => parse("x".repeat(49)));
});
test("JS inside a framework name does not imply JavaScript", () => {
  assert.deepEqual(detect("Build with React.js, Node.js or Next.js"), [
    "React",
    "Node.js",
    "Next.js",
  ]);
});
test("a skills heading cannot masquerade as an action", () => {
  assert.equal(
    result("Java", "Skills: Java, building, SQL, CSS").state,
    "listed",
  );
});
test("stress test distinguishes single and redundant support", () => {
  const { stress } = require("../dist/engine.js");
  const data = analyze(
    ["Docker", "Java", "SQL", "AWS"],
    "Built Java and Docker integrations for SQL.\nTested SQL queries using Docker.\nSkills: AWS",
  );
  assert.deepEqual(
    stress(data).map((x) => [x.index, x.labels]),
    [[0, ["Java"]]],
  );
  assert.deepEqual(stress(analyze(["Java"], "Java")), []);
});
test("duplicate text does not insure a claim against removal", () => {
  const { stress } = require("../dist/engine.js");
  const text = "Configured AWS services with Terraform.";
  const rows = analyze(["AWS", "Terraform"], text + "\n" + text);
  assert.deepEqual(stress(rows)[0].labels, ["AWS", "Terraform"]);
});
test("adding missing requirements cannot increase absolute support", () => {
  const s = "Automated tests using Java and JUnit.";
  for (const extra of ["Docker", "SQL", "CSS", "Kubernetes"]) {
    const rows = analyze(["Java", "JUnit", extra], s);
    assert.equal(rows.filter((r) => r.state === "shown").length, 2);
  }
});
test("line ordering, case and Windows line endings", () => {
  assert.equal(
    result("SQL", "Backend\r\nWrote sQl queries for reports.").best.index,
    1,
  );
  assert.deepEqual(detect("Redis, redis, RAG and OCR"), [
    "Redis",
    "RAG",
    "OCR",
  ]);
});

test("detect and classify LangGraph in an AI internship comparison", () => {
  const job =
    "Build document assistants with Python, FastAPI, LangGraph, RAG, and PostgreSQL. Add unit tests.";
  const resume =
    "Built Python RAG for scanned PDFs using LangGraph.\nWrote unit tests for empty retrieval results.\nSkills: FastAPI, PostgreSQL";
  const labels = detect(job);
  assert.deepEqual(labels, [
    "Python", "FastAPI", "LangGraph", "RAG", "PostgreSQL", "Unit testing",
  ]);
  const rows = analyze(labels, resume);
  assert.deepEqual(rows.map((r) => r.state), [
    "shown", "listed", "shown", "shown", "listed", "shown",
  ]);
  assert.deepEqual(
    require("../dist/engine.js").stress(rows)[0].labels,
    ["Python", "LangGraph", "RAG"],
  );
  assert.equal(analyze(labels, resume.split("\n").slice(1).join("\n"))
    .filter((r) => r.state === "shown").length, 1);
});

test("LangGraph detection is case insensitive, bounded and deduplicated", () => {
  assert.deepEqual(detect("LangGraphical and preLangGraph are unrelated"), []);
  assert.deepEqual(detect("langgraph Cloud, LANGGRAPH, LangChain"), [
    "LangGraph", "LangChain",
  ]);
  assert.deepEqual(parse("langgraph, LangGraph"), ["LangGraph"]);
});
