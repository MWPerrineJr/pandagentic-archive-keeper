---
name: findings-report
description: "Format and rank code review findings under REVIEW.md, with evidence, concrete failure cases, and a concise final summary. Use at the end of every review."
---

# Findings report

- Report only issues supported by the changed code or observed behaviour.
- Merge duplicate findings with the same root cause.
- Rank findings by impact using `REVIEW.md`.

### Important

For each finding include `path:line`, the affected review pass, what's wrong, a
concrete failing case, and the rule it breaks when applicable.

### Nits

List at most five one-line items with `path:line`; count any remaining nits.

Write `None` under an empty heading. End by naming the reviewed branch and base,
the commit range if available, and any review pass that could not be completed.
