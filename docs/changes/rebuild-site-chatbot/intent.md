# Intent: rebuild the site chatbot

Branch: `rebuild-site-chatbot` · Author: Michael Perrine · Status: draft
Source: maintainer request

## Problem

The website's current assistant is a small iframe wrapper around the external
`my_twin` Hugging Face Space. Its source and knowledge are not maintained in
this repository, so the app cannot reliably ground answers in the current
portfolio, biography, services, and completed projects.

## Proposed outcome

A visitor can ask clear questions about Michael, Pandagentic, and public project
work, receive grounded answers with useful links, and reach the contact page
or email `michael@pandagentic.ai` when they want to discuss a project. The
implementation has a documented provider and hosting choice, safe failure
behaviour, and tests for answer quality and unsupported questions.

## Affected users and systems

- Website visitors using the assistant widget.
- `src/components/AssistantWidget.tsx` and the app's TanStack Start server.
- `docs/chatbot-reference.md` and the public project sources it indexes.
- The existing Hugging Face Space while the migration is assessed.

## Constraints

- Preserve the TypeScript, React, TanStack Start, Vite, and Bun stack.
- Do not put provider secrets in browser code or `VITE_*` variables.
- Do not invent or infer facts absent from approved sources.
- Keep the existing assistant available until the replacement is verified.
- Use OpenAI through the app's TanStack Start server function, with
  `gpt-5.4-mini` as the default model and the API key stored server-side.
- Do not log visitor prompts or retain personal data unless the maintainer
  explicitly chooses and documents that behaviour.

## Not in this change

- Change the existing assistant's Hugging Face Space.
- Deploy/publish a replacement or configure a production API key.
- Give financial, legal, medical, or other professional advice.

## Success criteria

1. A chatbot plan describes discovery, design decisions, build, evaluation,
   rollout, and rollback steps.
2. `docs/chatbot-reference.md` covers the professional biography, services,
   current portfolio facts, and the seven completed-project entries with source
   links and grounding rules.
3. The reference incorporates the owner-provided LinkedIn export and identifies
   facts that still need owner confirmation.
4. The plan defines tests for grounded answers, project links, unsupported
   questions, prompt injection, errors, and mobile/accessibility behaviour.
5. The chat handoff uses the shared `CONTACT_EMAIL` value for
   `michael@pandagentic.ai` and does not claim to send messages itself.

## Open questions

- Should the assistant optimize for general visitor help, qualified inquiries,
  or both?

## Decisions

- Use the LinkedIn PDF export, the existing site content, and the completed
  projects repository as approved sources.
- Use OpenAI Responses API and replace the Hugging Face iframe with a first-party
  widget. The direct email handoff uses the shared contact email constant.
