---
name: reproducibility-check
description: "Read-only check that the app can be installed and its checks repeated from a clean checkout. Use when verifying dependencies, builds, or generated output."
---

# Reproducibility check

Check whether another developer can reproduce the result from repository
contents without relying on this machine's hidden state.

1. **Locked dependencies.** Dependency changes update `package.json` and
   `bun.lock` together.
2. **Documented commands.** `CLAUDE.md` and `docs/STATUS.md` name install, run,
   and verification commands that exist in `package.json`.
3. **Generated output.** Generated route trees and build output are not treated
   as hand-maintained sources unless the plan says otherwise.
4. **External services.** Unit tests use local fakes and do not need credentials
   or production endpoints.
5. **Environment.** Required variable names appear in `.env.example`; local
   environment file contents are never opened or logged.
6. **Machine-specific state.** No result depends on an absolute local path,
   hidden file, current time, or undocumented manual step.

Report one line per gap with its file and what would make the result repeatable.
