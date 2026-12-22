"use strict";
const $ = (s) => document.querySelector(s);
const screenRoot = $("#app"),
  dialog = $("#modal");
const paths = {
  help: "M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2M12 17h.01 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  lock: "M6 10h12v11H6z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3",
  map: "M3 6h4v4H3z M17 3h4v4h-4z M17 17h4v4h-4z M7 8c6 0 4-3 10-3M7 8c6 0 4 11 10 11",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1",
  edit: "M4 16 16 4l4 4L8 20H4z M14 6l4 4M14 20h6",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  doc: "M6 2h8l5 5v15H6z M14 2v6h5M9 12h7M9 16h5",
  shown: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7",
  listed: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7v6M12 17h.1",
  missing: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 12h8",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  close: "M6 6l12 12M6 18 18 6",
  spark:
    "M11 3Q11 12 2 12Q11 12 11 21Q11 12 20 12Q11 12 11 3M19 2v5m-2.5-2.5h5",
  db: "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  server: "M3 4h18v6H3zM3 14h18v6H3zM6 7h.5M6 17h.5",
  code: "M7 7 2 12l5 5M17 7l5 5-5 5M14 4l-4 16",
  box: "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7 5l9 5",
  cloud: "M6 19a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 0 9z",
  branch: "M6 3v12m0 0a3 3 0 1 0 .1 0M18 9a3 3 0 1 0-.1 0M18 9c0 7-5 9-9 9",
  coffee:
    "M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 10h2a3 3 0 0 1-2 6M7 3v2m4-3v3m4-2v2",
};
function icon(key, size = 17) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
}
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const status = {
  shown: "In context",
  listed: "Mention only",
  missing: "No evidence",
};
const sample = () => ({
  role: "Backend Engineer",
  sample: true,
  job: "Build backend services in Java and Spring Boot. Design REST APIs and optimize PostgreSQL queries. Set up CI/CD, Docker containers and AWS infrastructure.",
  labels: [
    "Java",
    "Spring Boot",
    "REST APIs",
    "PostgreSQL",
    "CI/CD",
    "Docker",
    "AWS",
  ],
  text: "Built a Java order service with Spring Boot for 12 stores.\nDesigned REST APIs and optimized PostgreSQL queries, cutting latency by 32%.\nAutomated CI/CD checks for 8 services with GitHub Actions.\nSkills: Java, Docker, SQL, Git.",
  notes: {},
  excluded: [],
});
let match = sample(),
  baseline = match.text,
  revision = [],
  page = "map",
  view = "graph",
  draft = match.text,
  rows = [],
  timer;
const counts = (items) =>
  Object.fromEntries(
    Object.keys(status).map((k) => [
      k,
      items.filter((r) => r.state === k).length,
    ]),
  );
const evaluate = (text = match.text, excluded = match.excluded) =>
  Proof.analyze(match.labels, text, excluded);
const stateTag = (k) =>
  `<span class="state ${k}">${icon(k, 14)}${status[k]}</span>`;
const btn = (go, title, symbol = "", cls = "outline") =>
  `<button class="${cls}" data-go="${go}">${symbol ? icon(symbol) : ""}${title}</button>`;
function notify(msg) {
  $("#toast").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 3300);
}
function paintLine(value, labels) {
  let parts = [];
  for (const label of labels) {
    const m = value.match(Proof.terms(label));
    if (m) parts.push([m.index, m.index + m[0].length]);
  }
  let from = 0,
    out = "";
  for (const [a, b] of parts.sort((x, y) => x[0] - y[0])) {
    if (a < from) continue;
    out +=
      esc(value.slice(from, a)) +
      '<span class="mark">' +
      esc(value.slice(a, b)) +
      "</span>";
    from = b;
  }
  return out + esc(value.slice(from));
}
function group() {
  const groups = [];
  rows.forEach((r, i) => {
    let g = groups.find((x) => x.index === r.best?.index);
    if (!g) {
      g = {
        index: r.best?.index,
        text: r.best?.value,
        state: r.state,
        items: [],
      };
      groups.push(g);
    }
    g.items.push(i);
  });
  return groups;
}
function badge(label, i) {
  const icons = {
    Java: "coffee",
    "Spring Boot": "server",
    "REST APIs": "code",
    PostgreSQL: "db",
    "CI/CD": "branch",
    Docker: "box",
    AWS: "cloud",
  };
  const hues = [15, 149, 252, 205, 320, 211, 35],
    h = hues[i % hues.length];
  return `<span class="badge" style="--tint:hsl(${h} 85% 95%);--color:hsl(${h} 68% 39%)">${icon(icons[label] || "code", 20)}</span>`;
}
function graph() {
  const groups = group();
  return `<div class="graph"><svg aria-hidden="true" class="links"></svg>
 <div class="columns"><small>Requirements</small><small>Resume evidence</small>
 <div>${rows.map((r, i) => `<button class="node ${r.state}" data-go="inspect-${i}" data-index="${i}" data-group="${groups.findIndex((x) => x.items.includes(i))}" aria-label="${esc(r.label)}, ${status[r.state]}">${badge(r.label, i)}<b>${esc(r.label)}</b>${icon(r.state)}</button>`).join("")}</div>
 <div>${groups
   .map(
     (g, i) =>
       `<button class="quote ${g.state}" data-go="inspect-${g.items[0]}" data-group="${i}"><span class="row">${icon(g.text ? "doc" : "missing", 15)}${g.text ? "Line " + (g.index + 1) : "Missing evidence"}</span><span class="text">${
         g.text
           ? paintLine(
               g.text.length > 225 ? g.text.slice(0, 222) + "…" : g.text,
               g.items.map((j) => rows[j].label),
             )
           : esc(g.items.map((j) => rows[j].label).join(", "))
       }</span></button>`,
   )
   .join("")}</div>
 </div></div><div class="legend">${Object.keys(status)
   .map((k) => `<span class="${k}"><i class="line"></i>${status[k]}</span>`)
   .join("")}</div>`;
}
function wires() {
  const box = $(".graph");
  if (!box) return;
  const ref = box.getBoundingClientRect();
  $(".links").innerHTML = Array.from(document.querySelectorAll(".node"))
    .map((el) => {
      const id = el.dataset.group,
        a = el.getBoundingClientRect(),
        b = $('.quote[data-group="' + id + '"]').getBoundingClientRect();
      const x = a.right - ref.left,
        y = a.top - ref.top + a.height / 2,
        u = b.left - ref.left,
        v = b.top - ref.top + b.height / 2,
        d = (u - x) * 0.53;
      const state = rows[Number(el.dataset.index)].state;
      return `<g data-id="${id}" class="${state}"><path d="M${x} ${y} C${x + d} ${y},${u - d} ${v},${u} ${v}" fill="none" stroke="var(--wire)" stroke-width="2" stroke-dasharray="${state === "shown" ? "none" : "5 5"}"/><circle cx="${x}" cy="${y}" r="4" fill="var(--wire)"/><circle cx="${u}" cy="${v}" r="4" fill="var(--wire)"/></g>`;
    })
    .join("");
}
const observer = new ResizeObserver(wires);
function focusWire(e) {
  const group = e.target.closest("[data-group]")?.dataset.group;
  for (const el of document.querySelectorAll("[data-group]"))
    el.classList.toggle("lit", group != null && el.dataset.group === group);
  for (const g of document.querySelectorAll(".links g"))
    g.style.opacity = group == null || g.dataset.id === group ? 1 : 0.15;
}
for (const e of ["mouseover", "focusin"])
  document.addEventListener(e, focusWire);
function displayList() {
  return rows
    .map(
      (r, i) =>
        `<button class="listitem ${r.state}" data-go="inspect-${i}"><b>${esc(r.label)}</b><p>${r.best ? paintLine(r.best.value, [r.label]) : "No included line contains this term."}</p>${stateTag(r.state)}</button>`,
    )
    .join("");
}
function summary() {
  const n = counts(rows),
    pct = Math.round((n.shown * 100) / rows.length),
    step = 360 / rows.length;
  const next = rows.findIndex((x) => x.state === "listed"),
    gap = next < 0 ? rows.findIndex((x) => x.state === "missing") : next;
  const arcs = Object.keys(status)
    .flatMap((k) => Array(n[k]).fill(k))
    .map(
      (k, i) =>
        `<circle class="${k}" cx="90" cy="90" r="76" fill="none" stroke="${k === "missing" ? "#e4e5ed" : "var(--wire)"}" stroke-width="15" pathLength="360" stroke-dasharray="${step - 3} 360" transform="rotate(${step * i - 88.5} 90 90)"/>`,
    )
    .join("");
  return `<aside><section class="panel pad"><div class="between"><h2>Evidence coverage</h2>${btn("help", '<span aria-label="Scoring details">' + icon("help") + "</span>", "", "link")}</div>
 <div class="donut"><svg viewBox="0 0 180 180" aria-hidden="true">${arcs}</svg><strong>${pct}%</strong><span>${n.shown} of ${rows.length} skills</span></div>
 ${Object.entries(status)
   .map(
     ([k, title]) =>
       `<div class="between count ${k}"><span class="row"><i class="dot"></i>${title}</span><strong>${n[k]}</strong></div>`,
   )
   .join("")}
 </section><section class="panel pad hint"><div class="eyebrow">${icon("spark")} Next step</div>
 <h2>${gap < 0 ? "Practice your answers" : (next >= 0 ? "Show how you used " : "Review the gap in ") + esc(rows[gap].label)}</h2>
 <p>${gap < 0 ? "Every skill has an action line. Check each claim before your interview." : next >= 0 ? "This skill appears without a clear action. Which project did you use it in, and what changed?" : "Only add this skill if you can point to real work. Otherwise, make a learning plan."}</p>
 ${btn(gap < 0 ? "practice" : "inspect-" + gap, (gap < 0 ? "Start interview prep" : "Review skill") + " " + icon("arrow"), "", "link")}</section></aside>`;
}
function stressView() {
  const fragile = Proof.stress(rows);
  const supported = counts(rows).shown;
  const pct = (x) => Math.round((100 * x) / rows.length) + "%";
  return `<div class="pad"><h2>Which bullet would you keep?</h2>
 <p>Shortening a resume can remove the only example of a skill. See what would lose context if you cut each quote. This simulation leaves your text intact.</p>
 ${!fragile.length ? '<p class="excerpt">' + (supported ? "Every skill in context has another distinct action line." : "Add a project bullet to test its impact.") + "</p>" : ""}
 ${fragile.map(({ value, index, labels }) => `<article class="impact"><div class="between"><small>Without line ${index + 1}</small><strong>${pct(supported)} → ${pct(supported - labels.length)}</strong></div><p>${paintLine(value, labels)}</p><div class="row">${labels.map((label) => btn("inspect-" + match.labels.indexOf(label), esc(label), "", "state listed")).join("")}</div></article>`).join("")}
 <p class="muted">Identical copies of a line count once. Each cut is tested independently.</p></div>`;
}
function dashboard() {
  return `<div class="layout"><section class="panel"><div class="panelhead between"><div><h2>Evidence map</h2><p>${view === "stress" ? "Find the cost of trimming a bullet." : "Select a skill to inspect its source."}</p></div>
 <div class="segments">${btn("graph", "Map", "map", view === "graph" ? "sel" : "")}${btn("list", "List", "list", view === "list" ? "sel" : "")}${btn("stress", "Stress test", "branch", view === "stress" ? "sel" : "")}</div></div>${view === "graph" ? graph() : view === "stress" ? stressView() : displayList()}</section>${summary()}</div>`;
}

function render() {
  observer.disconnect();
  rows = evaluate();
  for (const b of document.querySelectorAll("nav button")) {
    b.classList.toggle("active", b.dataset.go === page);
    if (b.dataset.go === page) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  }
  screenRoot.innerHTML = `<section class="between hero"><div><div class="meta"><small>Target role</small><span class="pill">${match.sample ? "Example match" : "Personal match"}</span></div><h1>${esc(match.role)}</h1></div>
 <div class="actions">${btn("inputs", "Edit inputs", "edit")}${btn("export", "Export report", "download")}</div></section>${page === "map" ? dashboard() : page === "edit" ? lab() : practice()}`;
  if ($(".graph")) {
    wires();
    observer.observe($(".graph"));
  }
  if (page === "edit") {
    $("#draft").value = draft;
    $("#draft").oninput = (e) => {
      draft = e.target.value;
      diff();
    };
    diff();
  }
  if (page === "practice")
    for (const el of document.querySelectorAll("[data-note]")) {
      el.value = match.notes[el.dataset.note] || "";
      el.oninput = () => {
        match.notes[el.dataset.note] = el.value;
        $("#progress").textContent = progress();
      };
    }
}
function lab() {
  return `<div class="lab"><section class="panel pad"><h2>Rewrite lab</h2><p>Write one bullet per line. Describe what you did, how you did it, and an outcome you can defend.</p>
 <label for="draft">Resume text</label><textarea rows="13" id="draft" maxlength="30000"></textarea>
 <button data-go="saveText" class="link">Save draft as .txt</button><p id="draftError" class="error"></p><div class="end">${btn("discard", "Discard draft")}${btn("apply", "Apply changes", "", "primary")}</div></section>
 <section class="panel pad"><div class="between"><h2>Change preview</h2>${revision.length ? btn("undo", "Undo last edit", "", "link") : ""}</div><p>Original → current draft</p><div id="diff"></div></section></div>`;
}
function diff() {
  const before = evaluate(baseline, []),
    after = evaluate(draft);
  const a = counts(before).shown,
    b = counts(after).shown;
  $("#diff").innerHTML =
    `<h3 style="margin:15px 0">${a} → ${b} in context · ${after.length} total</h3>` +
    after
      .map(
        (r, i) =>
          `<div class="diff"><div class="between"><b>${esc(r.label)}</b><span>${r.state !== before[i].state ? stateTag(before[i].state) + " → " : ""}${stateTag(r.state)}</span></div><p>${r.best ? esc(r.best.value) : "No included evidence"}</p></div>`,
      )
      .join("");
}
const progress = () =>
  Object.values(match.notes).filter((x) => x.trim()).length +
  " of " +
  rows.length +
  " responses drafted";
function question(r) {
  return r.state === "shown"
    ? `Walk me through your work with ${r.label}. What did you personally change, and how did you check the result?`
    : r.state === "listed"
      ? `Where did you actually use ${r.label}? What could you demonstrate today?`
      : `What is your current experience with ${r.label}? Which small project would test your understanding?`;
}
function practice() {
  return `<section class="panel practice"><div class="panelhead between"><div><h2>Interview prep</h2><p id="progress">${progress()}</p></div>${btn("export", "Print sheet", "download")}</div>
 ${rows.map((r, i) => `<details ${i === 0 ? "open" : ""}><summary>${esc(r.label)} ${stateTag(r.state)}</summary><p>${esc(question(r))}</p>${r.best ? `<div class="excerpt ${r.state}">${paintLine(r.best.value, [r.label])}</div>` : ""}<label for="n${i}">Your answer</label><textarea rows="4" maxlength="2400" id="n${i}" data-note="${i}"></textarea></details>`).join("")}</section>`;
}
function modal(title, html) {
  dialog.innerHTML = `<div class="between"><h2 id="dialogTitle">${title}</h2><button class="icon" data-go="close" aria-label="Close">${icon("close")}</button></div>${html}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function inspect(i) {
  const r = rows[i];
  modal(
    esc(r.label),
    `<div style="margin-top:10px">${stateTag(r.state)}</div>
 <p>${r.state === "shown" ? "The skill and an action appear on the same line. Check that the action really describes this skill." : r.state === "listed" ? "A mention alone leaves the work unclear. Name a specific task if you actually used this skill." : "No included line matches. Leave the gap if you have no relevant experience."}</p>
 ${r.hits.map((h, j) => `<div class="excerpt ${h.ignored ? "missing" : r.state}"><div class="between"><small>Line ${h.index + 1}${h.ignored ? " · excluded" : ""}</small>${btn("toggle-" + i + "-" + j, h.ignored ? "Restore" : "Exclude quote", "", "link")}</div><p>${paintLine(h.value, [r.label])}</p></div>`).join("")}
 <h3>Interview question</h3><p>${esc(question(r))}</p>
 <div class="end">${btn("practiceSkill-" + i, "Practice")}${btn("line-" + i, "Edit in rewrite lab", "edit", "primary")}</div>`,
  );
}
function inputs(empty) {
  modal(
    empty ? "New match" : "Edit inputs",
    `<p>Compare plain text on this device. Paste one resume bullet per line. Starting a comparison replaces the previous notes and edit history.</p>
 <form id="entry">
 <label for="role">Target role</label><input id="role" maxlength="75" required placeholder="e.g. Backend Engineer">
 <label for="job">Job description</label><textarea id="job" maxlength="16000" rows="3" placeholder="Paste a job description or enter requirements below"></textarea>
 <div class="between"><label for="labels">Skills to check</label><button type="button" class="link" id="suggest">Detect skills from job</button></div>
 <textarea id="labels" rows="2" maxlength="1600" placeholder="Java, Spring Boot, SQL"></textarea><p class="muted" id="detected">Up to 24, separated by commas. Review suggestions and remove optional requirements.</p>
 <label for="resume">Resume text</label><textarea id="resume" required maxlength="30000" rows="5" placeholder="Paste resume text or choose a .txt or .md file below"></textarea>
 <input id="file" type="file" aria-label="Load text resume" accept=".txt,.md,text/plain,text/markdown">
 <p id="error" role="alert" class="error"></p>
 <div class="end"><button type="button" class="outline" data-go="close">Cancel</button><button class="primary">Build evidence map ${icon("arrow")}</button></div></form>`,
  );
  if (!empty) {
    for (const k of ["role", "job"]) $("#" + k).value = match[k];
    $("#labels").value = match.labels.join(", ");
    $("#resume").value = match.text;
  }
  $("#suggest").onclick = () => {
    const detected = Proof.detect($("#job").value);
    if (detected.length) $("#labels").value = detected.slice(0, 24).join(", ");
    $("#detected").textContent = detected.length
      ? "Found " +
        detected.length +
        " skills. Review the first " +
        Math.min(24, detected.length) +
        " above before comparing."
      : "No known skills found. Enter your own comma-separated list.";
  };
  $("#file").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 120000 || !/\.(txt|md)$/i.test(file.name))
      return ($("#error").textContent = "Use a .txt or .md file up to 120 KB.");
    const el = $("#resume");
    try {
      const text = await file.text();
      if (text.length > 30000 || text.includes("\0")) throw Error();
      el.value = text;
      $("#error").textContent = "";
    } catch {
      $("#error").textContent = "Use plain text, up to 30,000 characters.";
    }
  };
  $("#entry").onsubmit = (e) => {
    e.preventDefault();
    try {
      const role = $("#role").value.trim(),
        job = $("#job").value.trim(),
        text = $("#resume").value.trim();
      if (!role || !text) throw Error("Enter a target role and resume text.");
      if (!$("#labels").value.trim() && job) {
        $("#suggest").click();
        if ($("#labels").value)
          return ($("#error").textContent =
            "Review the detected skills and press Build again.");
      }
      const labels = Proof.parse($("#labels").value);
      start({
        role,
        job,
        labels,
        text,
        notes: {},
        excluded: [],
        sample: false,
      });
    } catch (ex) {
      $("#error").textContent = ex.message;
    }
  };
}
function start(next) {
  match = next;
  baseline = draft = match.text;
  revision = [];
  view = "graph";
  page = "map";
  dialog.close();
  dialog.replaceChildren();
  $("#print").replaceChildren();
  render();
  window.scrollTo(0, 0);
}
function printSheet() {
  $("#print").innerHTML =
    `<h1>Proofline · ${esc(match.role)}</h1><p>${match.sample ? "Example · " : ""}${counts(rows).shown} of ${rows.length} skills in context. Review each claim manually.</p>${rows.map((r, i) => `<article><h3>${esc(r.label)} — ${status[r.state]}</h3>${r.best ? `<p>Line ${r.best.index + 1} · ${esc(r.best.value)}</p>` : ""}<p>${esc(question(r))}</p><p class="notes">${esc(match.notes[i] || "")}</p></article>`).join("")}`;
  window.print();
}
function remember() {
  revision.push({ text: match.text, excluded: [...match.excluded] });
  if (revision.length > 30) revision.shift();
}
function go(action) {
  const [key, a, b] = action.split("-");
  if (key === "close") {
    dialog.close();
    return;
  }
  if (key === "help")
    return modal(
      "How Proofline works",
      `<div class="helptext"><h3>Count the evidence</h3><p>Coverage is the percentage of selected skills with an included action line, rounded to the nearest whole number. All skills weigh equally. This is a writing check, not a hiring prediction.</p>
 <h3>Read every connection</h3><p>We match literal whole terms and common aliases. A line needs at least four words and a recognized action. Planning or negative language can downgrade it to a mention. Review context manually. Select a skill to exclude an incorrect quote. Repeated identical quotes are excluded together.</p>
 <h3>Keep control of your text</h3><p>Proofline runs in memory. Reloading clears your work. Use Export report to print or save your notes as a PDF before leaving. Printouts include your resume excerpts. Only use data you can safely share.</p></div>`,
    );
  if (key === "reset")
    return modal(
      "Reset workspace?",
      `<p>Clear your inputs, edits and interview notes and return to the example.</p><div class="end">${btn("close", "Cancel")}${btn("confirm", "Clear and reset", "", "primary")}</div>`,
    );
  if (key === "confirm") return start(sample());
  if (key === "new" || key === "inputs") return inputs(key === "new");
  if (key === "inspect") return inspect(+a);
  if (key === "toggle") {
    const r = rows[a],
      h = r.hits[b];
    remember();
    if (h.ignored)
      match.excluded = match.excluded.filter(
        (e) => e.label !== r.label || e.value !== h.value,
      );
    else match.excluded.push({ label: r.label, value: h.value });
    render();
    inspect(+a);
    return;
  }
  if (key === "saveText") {
    const url = URL.createObjectURL(
      new Blob([draft], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "proofline-resume.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    return;
  }
  if (key === "export") return printSheet();
  if (key === "undo" && draft !== match.text) {
    notify("Apply or discard the current draft before undoing.");
    return;
  }
  if (key === "undo" && revision.length) {
    Object.assign(match, revision.pop());
    draft = match.text;
    render();
    return;
  }
  if (key === "practiceSkill") {
    dialog.close();
    page = "practice";
    render();
    document
      .querySelectorAll("details")
      .forEach((el, i) => (el.open = i === Number(a)));
    $("#n" + a).focus();
    return;
  }
  if (key === "discard") {
    draft = match.text;
    render();
    return;
  }
  if (key === "apply") {
    if (!draft.trim())
      return ($("#draftError").textContent = "Keep at least one resume line.");
    if (draft !== match.text) {
      remember();
      match.text = draft;
      notify("Changes applied. Undo is available in Rewrite lab.");
    }
  }
  if (key === "list" || key === "graph" || key === "stress") {
    view = key;
    render();
    return;
  }
  dialog.close();
  page =
    key === "line" || key === "edit"
      ? "edit"
      : key === "practice"
        ? "practice"
        : "map";
  render();
  window.scrollTo(0, 0);
  if (key === "line") {
    const line = rows[a].best,
      el = $("#draft");
    let pos = line ? draft.indexOf(line.value) : -1;
    el.focus();
    if (pos >= 0) el.setSelectionRange(pos, pos + line.value.length);
    else el.setSelectionRange(draft.length, draft.length);
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-go]");
  if (b) go(b.dataset.go);
});
window.addEventListener("beforeunload", (e) => {
  if (
    !match.sample ||
    revision.length ||
    draft !== match.text ||
    Object.keys(match.notes).length
  ) {
    e.preventDefault();
    e.returnValue = true;
  }
});
document.querySelector('[data-go="help"]').innerHTML = icon("help", 20);
$("#private").innerHTML =
  icon("lock", 14) + " &nbsp; Private by design · Text stays in this tab";
render();
