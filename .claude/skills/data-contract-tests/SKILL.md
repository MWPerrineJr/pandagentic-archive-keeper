---
name: data-contract-tests
description: "Test TypeScript input and API contracts, including valid values, invalid values, and documented fallbacks. Use when a change handles user or external input."
---

# Input contract tests

Define the boundary contract in the production schema or validator, then test
observable results for:

- A valid minimal input.
- Each required field missing or blank.
- Unsupported enum values and malformed types.
- Boundary values and any normalization the contract promises.
- Every documented fallback, including missing configuration and failed
  external responses.

Use small fabricated inputs and `node:test` assertions through Bun. Stub
external services; never use real credentials or production requests. Keep
contract tests beside the relevant library or in `src/test/`.
