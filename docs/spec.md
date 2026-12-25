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

### Fallbacks

- Missing contact configuration leaves intake disabled.
- Invalid contact input is rejected by the client-side schema before a request
  is built.
- A failed or unacknowledged intake request must not be represented as a
  successful receipt.

## Architecture and deliverables

- `src/routes/` owns route pages and route-specific UI.
- `src/components/` owns shared and reusable UI components.
- `src/lib/` owns shared behaviour and input contracts.
- `src/data/` owns static site and legal content.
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
