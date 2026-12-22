# From a job description to a defensible resume

The old JobConnect scorer weights keywords and checks headings. A student can add Docker to the skills section and raise a match without showing a single deployment. That creates a second job for the applicant, checking each claim before an interview.

**Hypothesis.** Showing the action line behind each match will help a student spot unsupported requirements faster than reading two documents side by side. This is a design hypothesis awaiting user testing.

**Acceptance path.** Open an illustrative comparison. Select a requirement, inspect the exact source, change a mention to an honest project bullet, see the difference, undo it, and export an interview sheet. With a personal resume, the same path must work offline. No account or API key should be required.

**Choices.** Ship a separate local tool so judges can run it without JobConnect's database, payment keys or an email provider. Use a small auditable vocabulary plus editable requirements. Prefer reproducible rules over automatic language-model rewrites. A local rule cannot infer whether a project is real. Always show the source and allow the reader to exclude a false match. Keep the baseline until the user explicitly starts a new comparison.

**Trial to run.** Ask three applicants to find one unsupported skill and explain one supported skill using their own documents, first with the raw files and then with the map. Alternate the order. Record elapsed time, false matches and whether the edit was defensible. Collect no resume content. Do not claim improvements until measured.
