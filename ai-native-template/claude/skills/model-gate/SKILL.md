---
name: model-gate
description: "How the model gate works and how to read it: what check_thresholds.py needs in reports/metrics.json, what each PASS/FAIL line means, and when a skipped gate is itself a failure. Use when a change does model or LLM work."
---

# Model gate

`uv run python evals/check_thresholds.py` compares `reports/metrics.json` with
the rules in `evals/thresholds.yaml` and exits 1 if any rule fails.
`scripts/check.sh` runs it only if `reports/metrics.json` exists.

## What it needs

```json
{
  "model": { "roc_auc": 0.81 },
  "baseline": { "roc_auc": 0.7 },
  "git_sha": "abc123",
  "created_at": "2026-12-10T12:00:00Z"
}
```

Each rule names a metric, a direction (`higher` / `lower`), and `min`, `max`
and/or `beat_baseline_by`.

## Reading the output

- `PASS <metric>: <value>`: meets every bound for that rule.
- `FAIL <metric>: missing from model metrics`: the training run didn't write it.
- `FAIL <metric>: <v> < min <x>` / `> max`: below the floor from the spec.
- `FAIL <metric>: beats baseline <b> by <g>, needs <m>`: not enough better than
  the baseline. `baseline value missing`: the run didn't evaluate the baseline.

## Also check (read-only)

1. **The gate ran.** If plan.md has model work and the summary says
   `SKIP Model gate`, that's a FAIL: no metrics were produced.
2. **The metrics are fresh.** `git_sha` in metrics.json matches
   `git rev-parse HEAD` (or its parent), and `created_at` is after the last
   model change. Stale metrics: report.
3. **The thresholds weren't moved to fit.** `git diff main...HEAD -- evals/thresholds.yaml`.
   A loosened bound in the same branch: report it with the old and new values.
4. **The rules match the spec.** Each threshold matches the acceptance criteria
   in `docs/spec.md`.
