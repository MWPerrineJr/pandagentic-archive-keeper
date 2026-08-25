# Pull in the new Stock Analysis Dashboard

Your GitHub repo has a commit (`b29dfdd0`) titled *“added a new dashboard”* that introduces a **Stock Analysis Dashboard** alongside the existing sales, churn, and fraud dashboards. The local Lovable project is on its own edit branch and is not up to date with that push.

## What I’ll do

1. Download the latest state of the `MWPerrineJr/pandagentic` repo so I can inspect the exact changes.
2. Port the new dashboard content into this TanStack Start project:
   - Add `stockDashboard` and `stockDashboardSource` links to `src/data/site.ts`.
   - Append the new `stocks` entry to the `dashboards` array.
   - Add the new “Stock Analysis Dashboard” card to `featuredProjects`.
3. Port any new preview visuals from the updated `src/components/DashboardPreview.tsx` so the static preview matches the new dashboard (e.g., price/technical charts, portfolio weights, Monte Carlo).
4. Update `src/routes/dashboard.tsx` if the source `src/pages/Dashboard.tsx` changed its layout or copy.
5. Verify the `/dashboard` route renders correctly with the new fourth section and that all routes still build without errors.

## Notes

- I will not change the contact form or assistant widget behavior unless you ask.
- I will keep the existing TanStack Router structure; only the data and preview component content change.
