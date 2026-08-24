# Import pandagentic site into this project

Your GitHub repo `MWPerrineJr/pandagentic` is public and reachable. It's a React + Vite + Tailwind site with 7 pages (Home, About, Mission, Experience, Projects, Dashboard, Contact), shared Navbar/Footer/Layout, an AssistantWidget, a DashboardPreview, a few shadcn UI components, and a `src/data/site.ts` content file, plus logo and profile images.

It uses React Router and a `src/pages` structure, which this project's stack (TanStack Start) does not support. So the code gets ported, not copied verbatim.

## What I'll do

1. Download the repo contents into this project.
2. Bring over as-is: `src/data/site.ts`, `src/lib/utils.ts`, all components (Navbar, Footer, AssistantWidget, DashboardPreview, ServiceIcon, UI primitives), and the images in `public/`.
3. Port the design system: merge the repo's Tailwind theme/colors from `tailwind.config.ts` and `index.css` into `src/styles.css` as semantic tokens (this project uses Tailwind v4, no config file).
4. Convert each page into a route file:
   - `/` Home (replaces the placeholder), `/about`, `/mission`, `/experience`, `/projects`, `/dashboard`, `/contact`
   - `App.tsx` + `Layout.tsx` chrome (Navbar/Footer) moves into the root route so it wraps all pages.
   - React Router `Link`/`NavLink`/`useNavigate` swapped for the TanStack Router equivalents.
   - The repo's NotFound page becomes the router's not-found component.
5. Add per-page title/description/social metadata for SEO.
6. Verify every route renders in the preview with no console errors.

## Notes

- Any backend behavior in the contact form or assistant widget (sending mail, calling an AI API) won't work until we wire it up; I'll keep the UI intact and flag exactly what's inert. Tell me if you want that connected in the same pass.
- Repo test files (`App.test.tsx`, vitest config) and `web-files/` (workspace file, PDF, source art) aren't part of the running site; I'll skip them unless you want them.
