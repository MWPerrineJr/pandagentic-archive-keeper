---
name: write-builder-brief
description: "Check builder briefs generated from the active plan before starting work packages. Use when the plan has parallel builders."
---

# Write and check a builder brief

`scripts/orchestrate.py --prepare <builder>` prints the brief. Pass it to the
builder verbatim.

A complete brief includes the builder name and worktree, package IDs, owned
files, required skills, the exact plan steps, and the required report headings.
Before starting a wave, confirm every proof item names a test or check and every
builder owns the files it must change. Builders install with `bun install
--frozen-lockfile`, run tests with Bun, and do not commit or push.

If a brief is missing a requirement, update the plan and regenerate it. Do not
add instructions that are absent from the approved plan.
