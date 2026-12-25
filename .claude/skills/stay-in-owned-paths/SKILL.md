---
name: stay-in-owned-paths
description: "Keep each builder within the paths assigned in the active plan. Use whenever a change is split into work packages."
---

# Stay in owned paths

1. Read the builder brief and the Work packages table in the active
   `docs/changes/<branch>/plan.md`.
2. Edit only the paths assigned to your package. A hook and the orchestrator
   enforce this boundary.
3. If another path must change, stop and report the path, why it is needed, and
   which proof depends on it. Do not edit it yourself.
4. Do not commit, push, or start another builder.
