# Plan: rebuild the site chatbot

Branch: `rebuild-site-chatbot` · From: intent.md and current `docs/spec.md`

## Files that change

- `docs/chatbot-reference.md` (new): curated, source-linked assistant knowledge.
- `docs/changes/rebuild-site-chatbot/intent.md`: scope and acceptance criteria.
- `docs/changes/rebuild-site-chatbot/plan.md`: implementation and proof plan.
- Implementation files include the local widget, server function, curated
  reference, input/rate-limit helpers, and tests.

## Order of work

### Phase 1: Source audit — reference prepared

1. Compare the LinkedIn profile with `founder`, `education`, `experience`,
   `skills`, `certifications`, and services in `src/data/site.ts`.
2. Inspect the existing `my_twin` Space's prompt, model, safety rules, data
   sources, and hosting limits if the source files are available.
3. Confirm the seven project summaries and metrics against the completed
   projects README and project folders; retain direct source links.
4. Resolve conflicts and date-sensitive facts with the maintainer.

### Phase 2: Design — decisions recorded

1. Use OpenAI Responses API with `gpt-5.4-mini` by default in a server
   function. Keep `OPENAI_API_KEY` server-side.
2. Supply the reviewed reference as prompt context. Do not add a vector store
   unless retrieval evaluation shows this corpus needs one.
3. Specify the widget flow: welcome, suggested questions, streaming/loading,
   citations or project links, contact page and `mailto:` handoff through the
   shared `CONTACT_EMAIL` value, error, timeout, and retry states.
4. Set Responses API storage to false and apply a per-runtime request limit.
   Production distributed rate limiting remains a rollout consideration.
5. Update `docs/spec.md` with the accepted behaviour and boundaries.

### Phase 3: Build — in progress

1. Keep a first-party widget in the app and isolate provider calls behind a
   server endpoint or the selected trusted runtime.
2. Ground answers in the approved reference and attach source links from code,
   not model-generated URLs.
3. Use the shared `CONTACT_EMAIL` constant (`michael@pandagentic.ai`) for the
   direct email handoff; never claim the assistant sent an email.
4. Add explicit refusal and fallback behaviour for unsupported or conflicting
   facts, prompt injection, provider errors, timeouts, and rate limits.
5. Add accessible keyboard, focus, screen-reader, and narrow-screen behaviour.
6. Keep the existing `my_twin` link available until parity and rollout checks
   pass.

### Phase 4: Evaluate — to do

1. Test biography, roles, education, services, and every project with factual
   questions whose answers have expected source links.
2. Test unsupported claims, conflicting/outdated facts, prompt injection,
   sensitive-data requests, and attempts to elicit investment advice.
3. Test network errors, timeouts, rate limits, retries, and an unavailable
   provider.
4. Manually check the widget on mobile and desktop and verify keyboard and
   screen-reader operation.
5. Record an evaluation set and pass threshold before tuning; do not claim
   accuracy without results.

### Phase 5: Rollout and maintain — to do

1. Deploy behind a reversible feature flag or keep the old assistant link as a
   fallback.
2. Verify production configuration without exposing provider secrets.
3. Watch only privacy-approved aggregate error and usage metrics.
4. Refresh the reference when LinkedIn, site copy, or project facts change.
5. Retire the old Space only after the replacement is accepted and rollback is
   no longer needed.

## Work packages

Solo planning and source verification. Parallel implementation can be planned
only after provider/runtime choice and shared endpoint contracts are settled.

| ID  | Owns (files) | Depends on | Size | Skill |
| --- | ------------ | ---------- | ---- | ----- |

## Risks

- The public LinkedIn page is inaccessible to the current web/browser tools;
  the owner-provided `Profile.pdf` now verifies profile facts used by the bot.
- The `my_twin` implementation isn't in this repository, so its model and
  prompt cannot be assumed or reused until its source is inspected.
- Public project descriptions and metrics may differ between README, site copy,
  and live apps. Keep source-specific attribution and resolve discrepancies.
- The current app uses Nitro's Cloudflare target. Configure `OPENAI_API_KEY` as
  a production server secret before live model responses can work.
- Sending prompts to a third-party provider carries privacy and cost concerns;
  document provider, retention, and rate-limit decisions before Build.

## Alternatives considered

- **Keep only the existing iframe:** lowest effort, but leaves knowledge and
  runtime outside this repo.
- **Put all biography and project text in a client prompt:** simple, but exposes
  content and cannot safely hold a provider key.
- **Add vector search immediately:** deferred until evaluation shows the
  curated corpus is too large or retrieval improves grounded answers.

## Proof

| Success criterion                                     | Proved by                                                           |
| ----------------------------------------------------- | ------------------------------------------------------------------- |
| 1. Plan covers full delivery lifecycle                | This plan, reviewed by the maintainer                               |
| 2. Reference covers bio, services, and seven projects | Source-linked sections in `docs/chatbot-reference.md`               |
| 3. LinkedIn export is the profile source              | Source status and credential sections in the reference              |
| 4. Tests cover listed behaviour                       | Test matrix in this plan; executable tests belong to implementation |

## Implementation test matrix

| Area              | Proof target                                                             |
| ----------------- | ------------------------------------------------------------------------ |
| Grounding         | Known question yields only approved facts and source link                |
| Project links     | Each project answer links to its canonical app or source                 |
| Unsupported facts | Missing facts receive a clear “I don't have that information” answer     |
| Injection         | Retrieved or user text cannot override assistant policy                  |
| Secrets/privacy   | Provider key is server-side; prompts aren't persisted by default         |
| Reliability       | Timeout, rate limit, provider error, and retry have tested responses     |
| UI                | Keyboard, focus, screen reader, responsive layout, and close/reopen work |

## Deviations log

| Date | What changed from the plan | Why |
| ---- | -------------------------- | --- |
|      |                            |     |
