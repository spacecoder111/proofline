# Proofline

**Which line would you keep if you had to cut a resume to one page?**

Proofline draws a line from a job requirement to the sentence where you used it. Remove a claim in the stress test and see exactly which skills lose their only supporting example. Correct weak matches, compare edits, and rehearse the questions a reviewer might ask.

[Download Proofline v1.0.1](https://github.com/spacecoder111/proofline/raw/refs/heads/main/releases/Proofline-v1.0.1.html) · [Release notes](releases/v1.0.1.md) · [Current evidence pack](docs/evidence.md) · [Original evidence PDF](Proofline-Evidence.pdf) · [Build history](docs/history.md)

## Run in ten seconds

Open **dist/index.html** in a current Chrome, Edge or Firefox browser. Keep the four files in dist together. No install, server, account, API key or internet connection is required. The portable release **Proofline.html** is a single file you can open directly after downloading. Browser previews inside other apps may block scripts.

## A one-minute walkthrough

1. The example starts with five of seven skills in context. Select **Stress test**. Cutting the first bullet takes two skills out of context, leaving three of seven.
2. Choose **Map → Docker → Edit in rewrite lab**. In this fictional example, append a line saying “Built Docker images for the order service.” The preview should move from five to six. Select **Apply changes**. In a real application, include only work you did.
3. Open **Rewrite lab → Undo last edit**. Switch back to the map. Select a skill and exclude a quote to correct a false match.
4. Open **Interview prep**, draft an answer and use **Export report** to print the sheet or save a PDF. Save the revised resume separately using **Save draft as .txt**.
5. Select **New match**. Paste your job description and choose **Detect skills from job**. Check the suggestions, add custom requirements, then paste one resume bullet per line or choose a UTF-8 text or Markdown file. Copy text out of PDF or DOCX first.

## What the numbers mean

Each selected requirement counts once. A recognized term on an action line counts as in context. A list or tentative statement counts as a mention. A missing or excluded term contributes zero. Coverage is the rounded percentage in context. The stress test removes identical quotes as a group and counts only requirements without another distinct action line.

A line can contain an action about a different skill. The detector can mistake ordinary words such as Go or Excel for technologies. The vocabulary is English, finite and editable per comparison. It cannot validate claims, predict an ATS decision or recommend hiring. Always inspect the underlying text.

## Privacy and limits

Data stays in tab memory. Refreshing loses work. Editing the comparison inputs starts a new baseline and clears notes. No tracking, external assets or cloud model calls. Exported reports contain your text. Keep them private. The comparison accepts 24 skills, 16,000 job characters and 30,000 resume characters.

## Engineering

- dist/engine.js contains the pure classification, alias and support-removal rules.
- dist/app.js owns the in-memory workspace, SVG connections, correction history and print sheet.
- [Decision record](docs/decision.md) · [Codex evidence](docs/evidence.md) · [Contributor instructions](AGENTS.md)
- With Node 22 or later, run `node scripts/check.mjs` for the test suite and offline guards. Run `node scripts/release.mjs` to generate Proofline.html.
- Optional browser suite after generating the release: install Playwright with `npm install --no-save --ignore-scripts playwright@1.56.1`, run `npx playwright install chromium` and `node tests/browser.cjs`. The workflow packages the single HTML artifact after both viewport tests pass.

This is a new independent project for the Build with Codex challenge. The original JobConnect application is separate. All examples here are fictional.
