# CI: Gitleaks history and generated report

Date: 2026-12-25 · Detected by: GitHub Actions on PRs #2 and #3

## What we saw

The `check` job failed in Gitleaks because its requested PR commit range was not present in the shallow checkout. After fixing checkout history, `scripts/check.sh` failed formatting because Gitleaks generated `results.sarif` in the repository root and Prettier checked it. The Node.js deprecation messages were warnings and did not cause either failure.

## Root cause

`actions/checkout` used its default shallow fetch, while the Gitleaks action scans commit SHAs from the PR. The generated SARIF report also was not excluded from Prettier's file scan.

## Fix

- Set `fetch-depth: 0` for `actions/checkout` in `.github/workflows/ci.yml` on both PR branches.
- Add `results.sarif` to `.prettierignore` on both PR branches.

Commits: PR #2 `aeef820` and `80b04b7`; PR #3 `beddb69` and `119678b`.

## Guard added

Full Git history is available to Gitleaks, and Prettier ignores its generated report. CI passed on the updated heads of both PRs.

## What to look at first next time

Check whether a CI action scans commit SHAs absent from the checkout, and whether it writes generated files into paths included by formatting checks.
