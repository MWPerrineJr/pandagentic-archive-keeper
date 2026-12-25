---
name: criteria-to-proof
description: "Map each numbered success criterion in the active intent to a test, check, or manual review and report its observed result. Use before verification is complete."
---

# Success criteria to proof

1. Read the active `docs/changes/<branch>/intent.md` and list every numbered
   success criterion.
2. Read `plan.md` and identify the test, check, or manual review assigned to
   each criterion.
3. Match each proof item to the output from the current verification run.
4. Report the result in this table:

| #   | Criterion    | Proof              | Result            | Note |
| --- | ------------ | ------------------ | ----------------- | ---- |
| 1   | Check passes | `scripts/check.sh` | PASS / FAIL / ENV |      |

Use `NO PROOF` when there is no evidence, `WEAK` when the proof doesn't test the
criterion, and `MANUAL` when a person must judge the result. A passing check
command does not prove unrelated product behaviour.
