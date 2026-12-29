/* Shared by the browser and Node. No storage, DOM, or network. */
(function (scope) {
  "use strict";
  const vocabulary = [
    "Java",
    "Spring Boot",
    "Python",
    "JavaScript|JS",
    "TypeScript|TS",
    "React|React.js|ReactJS",
    "Next.js|NextJS",
    "Angular",
    "Vue|Vue.js",
    "HTML|HTML5",
    "CSS|CSS3",
    "Tailwind CSS|Tailwind",
    "Node.js|NodeJS",
    "Express|Express.js",
    "Django",
    "Flask",
    "FastAPI",
    "C++",
    "C#",
    ".NET",
    "Go|Golang",
    "Rust",
    "Kotlin",
    "Swift",
    "SQL",
    "PostgreSQL|Postgres",
    "MySQL",
    "MongoDB",
    "SQLite",
    "Redis",
    "Kafka",
    "GraphQL",
    "REST APIs|REST API|RESTful APIs|RESTful API|RESTful",
    "Docker",
    "Kubernetes|K8s",
    "Terraform",
    "AWS|Amazon Web Services",
    "Azure",
    "GCP|Google Cloud",
    "Git",
    "GitHub Actions",
    "CI/CD|continuous integration",
    "Linux",
    "Bash",
    "Jenkins",
    "JUnit",
    "Playwright",
    "Cypress",
    "Unit testing|unit tests",
    "Microservices",
    "Machine learning|ML",
    "Deep learning",
    "PyTorch",
    "TensorFlow",
    "NLP",
    "RAG|retrieval augmented generation",
    "LangChain",
    "LangGraph",
    "LLMs|LLM|large language models",
    "OCR",
    "Pandas",
    "NumPy",
    "Spark|PySpark",
    "Airflow",
    "Excel",
    "Power BI",
    "Tableau",
    "Data analysis",
    "Data visualization",
    "Figma",
    "User research",
    "Accessibility|WCAG",
    "Design systems|design system",
    "Prototyping",
    "Project management",
    "Communication",
    "Leadership",
    "Agile",
    "Scrum",
    "Product analytics",
    "A/B testing",
    "SEO",
  ].map((x) => x.split("|"));
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function terms(label) {
    const variants = vocabulary.find((group) =>
      group.some((s) => s.toLowerCase() === label.toLowerCase()),
    ) || [label];
    return new RegExp(
      "(?<![\\p{L}\\p{N}_+#])(?:" +
        variants
          .map(
            (v) =>
              (["JS", "TS"].includes(v) ? "(?<!\\.)" : "") +
              escape(v).replaceAll(" ", "\\s+"),
          )
          .join("|") +
        ")(?![\\p{L}\\p{N}_+#])",
      "iu",
    );
  }
  function detect(text) {
    return vocabulary
      .map(([label]) => ({ label, index: text.search(terms(label)) }))
      .filter((item) => item.index >= 0)
      .sort((a, b) => a.index - b.index)
      .map((x) => x.label);
  }
  const actions =
    /\b(built|created|designed|implemented|maintained|wrote|tested|deployed|integrated|cut|reduced|automated|improved|increased|developed|shipped|led|managed|optimized|analysed|analyzed|delivered|launched|trained|migrated|scaled|refactored|authored|debugged|evaluated|configured|architected|containerized|researched|collaborated|ran|presented|mentored|conducted|used|published|monitored|processed|supported|secured|prototyped|engineered|fixed|resolved|added|using|building|maintaining|managing|developing|designing)\b/i;
  const caution =
    /\b(no|never|not|without|lack|lacking|learning|learn|aspiring|hope|plan|planning|want|intend|would|will|currently studying|interested in|haven't|didn't|haven’t|didn’t)\b/i;
  function hasAction(line) {
    return (
      !/^\s*(?:technical\s+)?(?:skills|tools|technologies|stack)\s*:/i.test(
        line,
      ) &&
      actions.test(line) &&
      !caution.test(line) &&
      line.trim().split(/\s+/).length >= 4
    );
  }
  function analyze(labels, text, excluded = []) {
    const lines = text
      .split(/\r?\n/)
      .map((value, index) => ({ value: value.trim(), index }))
      .filter((x) => x.value);
    return labels.map((label) => {
      const re = terms(label);
      const hits = lines
        .filter((line) => re.test(line.value))
        .map((line) => ({
          ...line,
          action: hasAction(line.value),
          ignored: excluded.some(
            (e) => e.label === label && e.value === line.value,
          ),
        }));
      const active = hits.filter((x) => !x.ignored);
      const best = active.find((x) => x.action) || active[0];
      return {
        label,
        hits,
        best,
        state: !best ? "missing" : best.action ? "shown" : "listed",
      };
    });
  }
  function parse(raw) {
    const unique = new Map();
    for (const part of raw.split(/[,\n]/)) {
      let label = part.trim();
      if (!label) continue;
      if (label.length > 48)
        throw Error("Keep each requirement under 49 characters.");
      const group = vocabulary.find((g) =>
        g.some((x) => x.toLowerCase() === label.toLowerCase()),
      );
      if (group) label = group[0];
      unique.set(label.toLowerCase(), label);
    }
    if (!unique.size || unique.size > 24)
      throw Error("Enter 1 to 24 requirements separated by commas.");
    return [...unique.values()];
  }
  // Group identical quotations so repeating the same claim is never treated as a backup.
  function stress(rows) {
    const fragile = new Map();
    for (const row of rows) {
      const quotes = row.hits.filter((h) => h.action && !h.ignored);
      if (new Set(quotes.map((q) => q.value)).size !== 1) continue;
      const { value, index } = quotes[0];
      if (!fragile.has(value)) fragile.set(value, { value, index, labels: [] });
      fragile.get(value).labels.push(row.label);
    }
    return [...fragile.values()].sort(
      (a, b) => b.labels.length - a.labels.length || a.index - b.index,
    );
  }
  const api = { stress, detect, analyze, parse, terms, hasAction };
  if (typeof module !== "undefined") module.exports = api;
  else scope.Proof = api;
})(globalThis);
