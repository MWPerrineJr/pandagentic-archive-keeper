# Pandagentic site specification

Current behaviour authority for the Pandagentic website. Update this document
when a change alters user-visible behaviour or the product's scope.

## The project

### The problem

People evaluating Pandagentic need one place to understand its AI services,
work, and how to make contact.

### What it is

Pandagentic is a public portfolio and product site built with React, TanStack
Start, and Vite. It presents the company, services, projects, and contact
experience. Success means visitors can understand the offering, navigate the
site, and use the contact flow when it is configured.

## Requirements

- **R1** Visitors can navigate the public pages for the company, mission,
  experience, projects, services, and contact information.
- **R2** The site presents project and service information using responsive,
  accessible UI.
- **R3** Contact intake validates its fields and only enables submission when
  its required public configuration is present.
- **R4** The application can be typechecked, linted, tested, and built from a
  clean dependency install using the repository's documented commands.
- **R5** Visitors can use the site assistant to ask about Michael, Pandagentic,
  services, and public projects. Answers must use the approved chatbot reference
  and current site facts, and unsupported questions must receive a clear
  fallback.
- **R6** The assistant provides links to relevant site content and a direct
  email handoff using the shared `CONTACT_EMAIL` value
  (`michael@pandagentic.ai`). It never claims to have sent an email.
- **R7** Provider credentials stay server-side. Visitor prompts are not stored
  by default, and user or reference text cannot override assistant policy.

### Fallbacks

- Missing contact configuration leaves intake disabled.
- Temporary: for one controlled test, Contact may take its public intake
  configuration from preview-only project settings (`INTAKE_PREVIEW_ENABLED`,
  `INTAKE_PREVIEW_PUBLISHABLE_KEY`, `INTAKE_PREVIEW_TURNSTILE_SITE_KEY`), and
  only on the exact hostname
  `id-preview--d5965623-a88c-4688-bf34-431959c88df5.lovable.app`. Any missing
  setting or any other hostname leaves intake disabled.
- Invalid contact input is rejected by the client-side schema before a request
  is built.
- A failed or unacknowledged intake request must not be represented as a
  successful receipt.
- If the assistant provider is unavailable or not configured, the widget shows
  a short failure message and a `mailto:` link to `CONTACT_EMAIL`.

## Architecture and deliverables

- `src/routes/` owns route pages and route-specific UI.
- `src/components/` owns shared and reusable UI components.
- `src/lib/` owns shared behaviour and input contracts.
- `src/data/` owns static site and legal content.
- `docs/chatbot-reference.md` is the reviewed source for assistant answers;
  provider calls belong on the server and must not expose secrets to the
  browser.
- Tests live beside the relevant library code or in `src/test/` and use
  `node:test` through Bun.
- Package scripts and `bun.lock` define the app's Bun-based toolchain.

## Testing

- Unit tests cover contact intake contracts and preview utilities.
- `scripts/check.sh` runs formatting, lint, types, unit tests, production build,
  and secret scanning.
- Route appearance and responsive behaviour require a manual browser check
  when a change affects UI.

## Not in the project yet

- No persistent site database or production contact backend is defined in this
  repository's app code.
- No browser automation suite is configured.
- Model training, model evaluation, and data science workflows are outside this
  project's scope.
