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

The GitHub Actions workflow runs on pushes, pull requests and manual dispatch. It checks syntax, rule behavior, required assets, forbidden network/storage APIs and the size budget. A Playwright job exercises the generated release with offline Chromium at 390px and 1366px, then uploads the HTML artifact. See a07b34c and cd697e3. Node checks and the manual desktop browser path were run locally. The remote workflow and its narrow viewport check have not been observed running.

## Next evidence worth collecting

Run the trial in docs/decision.md, record anonymized timings and disagreements, and let the observed errors drive the next tests. Save actual workflow run and review links after publication. Keep any future model and effort choices as shown by the client, with a short task-specific reason.
