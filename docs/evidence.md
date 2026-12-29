# Proofline | Codex evidence pack

Workshop date supplied by the participant: 19 December 2026. First engineering session: 23 December 2026, India time. This record covers a single build session. The commit times are real. Earlier JobConnect work motivated the problem but is outside this repository.

## Model and effort record

Codex in ChatGPT Work Mode, GPT-6 (session identity), for all eight stages. This interface did not expose a per-stage reasoning-effort selector or a verifiable numeric effort log. No model switching, separate reviewer, or second model is claimed. The application itself uses no inference service. Stage names below organize the evidence. Work looped between stages.

The participant supplied the goal, challenge rules and publication decision. Codex developed the implementation, tests and documentation. No independent user trial has yet been recorded. The requested challenge is a solo project, and the participant should review the code and be prepared to explain and demonstrate each choice.

## 01 Understand

Question: why is a keyword count insufficient when deciding what to remove? A skill can occur in a list without an action. Several skills can also depend on one bullet. Compared that failure mode against the earlier ATS workflow and reduced scope to one decision. See docs/decision.md and dc4a7d9.

## 02 Plan

Chose an inspectable local rule engine and a standalone interface. The acceptance path combines source inspection, a reversible edit, gap review and export. No external service is needed to judge the build. AGENTS.md keeps future edits within those constraints. See dc4a7d9.

## 03 Build

Used Codex workspace edits, Git and JavaScript to separate matching from the browser. The pure functions return exact source lines and zero-based indices. The interface groups common evidence, draws SVG connections, and labels line numbers from one. See 9e22a62 and b26a1b5.

## 04 Test

Ran the Node test runner against synthetic documents. Six cases passed initially. Added three failing tests in 542153c, fixed all three in e12f53b and expanded to twelve passing tests in a07b34c. Reproduce with node scripts/check.mjs. The tests do not measure real-world accuracy.

## 05 Review

The review found JavaScript credited for the .js suffix in framework names and a list incorrectly upgraded by the word building. Both have regression tests. The stress test groups identical text so repeating a bullet cannot manufacture a backup. Ordinary terms like Go remain ambiguous. Inputs can be corrected manually.

Chrome preview checks: the example changed from 71% to 86% after appending a fictional Docker bullet. Undo restored 71%. Cutting line one in simulation showed 43%. A separate Python, SQL and Docker comparison scored 67%, then 33% after excluding the Python quote. An interview response advanced the counter to one of three. Reset restored the example.

## 06 Document

README.md includes a one-minute walkthrough, privacy boundaries, commands and known limitations. A first-use explanation in the app defines coverage. See 0f08db7.

## 07 Ship

The four authored files under dist run directly. The release generator writes a standalone Proofline.html with content-specific script permissions. It carries no API keys, applicant files or analytics. See cd697e3. The source archive includes Git history in a separate bundle for offline inspection.

## 08 Automate

The GitHub Actions workflow runs on pushes, pull requests and manual dispatch. It checks syntax, rule behavior, required assets, forbidden network/storage APIs and the size budget. A Playwright job exercises the generated release with offline Chromium at 390px and 1366px, then uploads the HTML artifact. See a07b34c and cd697e3. Node checks and the manual desktop browser path were run locally. The remote workflow was verified after publication. See the run record below.

## GitHub verification · 23 December 2026

The [initial run](https://github.com/spacecoder111/proofline/actions/runs/51145314791) passed the twelve Node tests but stopped while installing Chromium. Playwright 1.56.1 did not support the runner's Ubuntu 26.04 image. [Commit 0321d36](https://github.com/spacecoder111/proofline/commit/0321d363bb348d798d411dfedd7cc9fff9f35e09) pinned Ubuntu 24.04 and upgraded the GitHub actions. The [next run](https://github.com/spacecoder111/proofline/actions/runs/51145513380) passed the Node checks and offline Chromium scenarios at both 390 and 1366 pixels, then uploaded the proofline-offline artifact.

This addendum supersedes the pre-publication CI status in the original evidence PDF. [Commit mapping](history.md) connects the original nine development commits to their GitHub imports.

## Next evidence worth collecting

Run the trial in docs/decision.md, record anonymized timings and disagreements, and let the observed errors drive the next tests. Add future code review links here. Keep any future model and effort choices as shown by the client, with a short task-specific reason.

## Regression and release pass · 29 December 2026

The participant approved a focused fix and versioned release after an independent background check found that LangGraph was not automatically detected. This pass used the ChatGPT assistant with local Git/Node tooling; the interface did not expose a verifiable model name or effort setting. No independent participant test or real hiring accuracy is claimed.

- Understand/plan: reproduce the missing technology with a synthetic AI internship requirement list: Python, FastAPI, LangGraph, RAG, PostgreSQL and unit testing.
- Test first: the original 12 engine tests passed. The two added tests failed on the original engine (missing LangGraph and case-insensitive detection).
- Build: added one vocabulary entry without changing matching boundaries, scoring, privacy or UI logic.
- Test/review: regenerated the release and all 14 Node tests passed. Six requirements were detected in order; four had action-line support, two were mentions, and removing the first fictional bullet reduced support to one. LangGraph Cloud matched while LangGraphical and preLangGraph did not. These are synthetic examples, not scores of any person's resume.
- Browser test: the extended Playwright scenario covers detection, excerpt inspection and stress testing at both existing viewport sizes. Local Chromium was unavailable, and the Playwright browser download returned HTTP 403. The remote workflow is the browser verification route; see GitHub Actions for observed results.
- Ship: generated a separate versioned offline HTML and SHA-256 checksum. See [v1.0.1 release notes](../releases/v1.0.1.md). The prior evidence PDF is historical; this Markdown record is current.


**Remote verification:** [GitHub Actions run 52474887556](https://github.com/spacecoder111/proofline/actions/runs/52474887556) passed the release generator, all 14 Node tests and the expanded offline Chromium scenarios at 390px and 1366px. Artifact upload succeeded. The [release pull request](https://github.com/spacecoder111/proofline/pull/1) was merged only after that check. An anonymous download of the [versioned HTML](https://raw.githubusercontent.com/spacecoder111/proofline/46559eb93fe217120238a18e5509e75828fade84/releases/Proofline-v1.0.1.html) returned HTTP 200; its bytes matched the generated artifact and documented SHA-256. No independent participant trial is claimed.
