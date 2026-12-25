---
name: test-first
description: "Write each proof test first, see it fail for the right reason, then implement the behaviour. Use for every plan step that changes app behaviour."
---

# Test first

## For each plan step

1. Find the step's proof in `docs/changes/<branch>/plan.md`.
2. Add or update a focused test using the existing `node:test` API.
3. Run `bun test <path>` and see the new test fail for the intended assertion.
4. Implement the smallest change that makes it pass, then run that test again.
5. Run `bun run test` and `scripts/check.sh`.

## Rules

- Assert observable behaviour, including relevant edge cases and fallbacks.
- Use fixed inputs and stub external services; tests must not require real keys
  or call production services.
- Keep test names descriptive and place tests beside the code or under
  `src/test/`.
- Never skip, delete, weaken, or mark a failing test as expected to make a check
  pass. If a test is wrong, explain the evidence and ask the maintainer.
