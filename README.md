# Pandagentic

Portfolio and product site for Pandagentic, sharing AI services, projects, and contact options.

## Quick start

```sh
bun install --frozen-lockfile --no-env-file
bun run dev
```

## Usage

Run `bun run dev` and open the local URL printed by Vite.

## Project structure

- `src/` contains routes, components, and shared application code.
- `docs/` contains the living spec, status, and per-change plans.
- `ai-native/` contains the SDLC playbook and working checklist.
- `ai-native-template/` contains the reusable source template.

## Configuration

Set `OPENAI_API_KEY` in a local `.env` file for development and as a server-side
secret in production. `OPENAI_CHATBOT_MODEL` is optional and defaults to
`gpt-5.4-mini`. Never expose the API key through a `VITE_` variable. Other
configuration names are listed in `.env.example`.
