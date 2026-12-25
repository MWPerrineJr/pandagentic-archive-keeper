# Review policy

Review every change against `docs/spec.md`, `STANDARDS.md`, and the active
change's intent and plan.

## Passes

1. **Behaviour:** success criteria and fallbacks match the implementation and
   have meaningful proof.
2. **Security:** user input is validated, privileged actions are protected,
   secrets stay out of client code and logs, and errors do not expose sensitive
   details.
3. **Regression:** routes, responsive states, accessibility, and existing
   behaviour affected by the change remain sound.
4. **Maintainability:** the change fits the app structure and coding standards.
5. **Verification:** the plan's proof is covered by `scripts/check.sh` or clearly
   marked for manual review.

## Severity

An Important finding blocks merge when it can break expected behaviour, expose
data, create a security issue, or violate a success criterion. Style and naming
issues are Nits.

Report at most five Nits and summarize any others by count. Customer-facing,
authentication, or sensitive-data changes need an independent second review.
