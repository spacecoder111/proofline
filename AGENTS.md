# Working on Proofline

Proofline is the independent, browser-local resume review tool in the JobConnect project. The entry point is dist/index.html. Keep the release usable by double-clicking that file with no build step. The files under dist are authored source.

- Read docs/decision.md before changing classification. A technology mention is weaker than an action, and neither verifies truth. Keep the user in charge of exclusions and edits.
- Keep input private. No third-party scripts, tracking, remote requests or automatic storage. Never put personal documents in commits or tests. Render untrusted strings with textContent or explicit encoding.
- Keep the rule engine pure in dist/engine.js. Exercise boundary cases with node --test tests/engine.test.js. Run node scripts/check.mjs before releasing. Review narrow widths, keyboard navigation, print and the empty state.
- Do not invent metrics or completed tasks. Record observed outcomes, failed checks and limitations in docs/evidence.md. Use actual visible model and effort settings only.
