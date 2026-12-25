---
name: read-check-output
description: "Read scripts/check.sh output, identify each failure, and distinguish code failures from missing local tools or dependencies. Use every time the check runs."
---

# Read check output

`scripts/check.sh` runs the required app checks, prints a PASS/FAIL summary, and
ends with `All checks passed.` or a failure line.

1. Start at the summary and list every FAIL.
2. For each FAIL, find its `=== <name>:` block and quote the first useful error
   line.
3. Classify the result:

| Evidence                                            | Kind             | Report                                      |
| --------------------------------------------------- | ---------------- | ------------------------------------------- |
| Assertion or application error in changed code      | Code failure     | FAIL with path and line                     |
| `command not found` or missing installed dependency | Environment      | ENV with the missing tool or package        |
| Gitleaks finding                                    | Security failure | FAIL with the finding, preserving redaction |
| Production build error                              | Build failure    | FAIL with the first actionable error        |

Do not call a check successful when it could not run. Do not rerun until a
failure disappears without a code or environment change.
