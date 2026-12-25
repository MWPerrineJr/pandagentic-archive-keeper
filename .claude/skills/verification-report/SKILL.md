---
name: verification-report
description: "The verifier's fixed report: check summary, criteria table, security and behaviour concerns, plan mismatches, and environment notes. Use at the end of verification."
---

# Verification report

Use exactly these headings. Write "None" under an empty heading.

### Checks

Quote the `scripts/check.sh` summary and last line. State whether it was full or
quick. For each FAIL, quote the useful error and say whether it is a code or
environment failure.

### Success criteria

Map every numbered intent criterion to the plan's proof and its observed result.
Mark unsupported criteria `NO PROOF` and visual/manual criteria `MANUAL`.

### Security and behaviour

Report confirmed or unconfirmed concerns with file and line. Include input
validation, authorization, secret handling, and user-visible failure paths
relevant to the change.

### Doesn't match plan.md

List unplanned changed files, incomplete steps marked Done, and deviations that
are not recorded in the plan.

### Verdict

Use `VERIFIED`, `NOT VERIFIED: <blocking items>`, or
`CANNOT VERIFY: <environment problem>` based on evidence.
