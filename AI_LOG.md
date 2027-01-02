# AI Change Log

## 2027-01-02

- Added owner-only Work Types, Workers, and Estate Rates pages.
- Reused the existing table/form layout and semantic design tokens.
- Added server-side estate owner checks for page reads and mutations.
- Work Types validates day/unit pay, unit names, and unit rates.
- Workers are deactivated rather than deleted.
- Estate Rates validates non-negative values and explains that changes apply only to new entries.
- Added loading, empty, error, and validation test states.
- Added tests for work type, worker, and estate-rate validation.

## 2027-01-02 - Working application base

- Fixed the broken Add Block flow by moving block reads/writes to a browser Supabase client inside the client page and removing invalid server-client imports.
- Fixed owner/supervisor dashboard separation by reading `profiles.role` on the server; supervisors are redirected to Daily Entry and cannot see dashboard or invite-code controls.
- Added role-aware navigation: owner pages for dashboard, daily entry, blocks, work types, workers, rates, and expenses; supervisor navigation contains Daily Entry only.
- Added Daily Entry for date, block, picking/work/other, unit quantity, casual counts, contract attendance, and per-date workers from afar.
- Added owner expense add, list, edit, delete, search, sort, and pagination.
- Added owner dashboard date filtering, kg, cost, cost/kg, yield/acre, per-block metrics, pending-cost handling, and invite-code generation.
- Kept all money data owner-only and used existing tables/policies without database changes.
- Added loading, empty, error, and retry states across the new pages.
- Added search, filter, sort, and pagination controls to setup and expense lists.
- Completed core app: conditional Daily Entry fields, server validation, owner weather with Open-Meteo geolocation/town search, and owner AI assistant using server-only Gemini API key.
- Fixed Blocks add flow to use a server action with owner/estate validation.
- Verified the pasted Gemini key against the configured Gemini endpoint and model; it is valid. Restarted Next.js because environment changes are loaded at server startup. Added provider status/error detail to assistant failures.
- Replaced invalid server-to-client render-prop children with data-only list props and client-side table rendering.
- Fixed AI assistant silent replies: greetings now receive an immediate local friendly response, Gemini response parsing accepts all text parts, failures remain visible, and loading status is announced.
- Improved UI with Fraunces heading font, estate-themed landing page, back controls on inner pages, hidden navbar scrollbars, owner dashboard market-price status card, and security headers.
- Documented the Website Build Checklist with done/skipped/needs-you statuses; Coffee Board live price automation could not be verified and was not integrated.
- Integrated the public GCCP coffee-consumer-price API on the owner dashboard with a 10-second timeout, no-store fetching, attribution, timestamps, and explicit unavailable/error states. It provides global consumer prices, not Arabica/Robusta parchment/cherry farm-gate prices.
- Converted live GCCP USD consumer prices to INR using the Frankfurter live USD→INR endpoint; failures show unavailable and never use stale values.
- Performance baseline measured production build and Lighthouse: home 99, login 97, preview 99. Identified dashboard query fan-out and missing estate/date indexes; added an unapplied migration and parallelized independent market-data requests.
- Continued performance work: consolidated duplicate owner/member auth wrappers, moved Blocks initial loading to the server, and reduced client hydration work. Lighthouse improved to home 100, login 97, preview 100; route navigation timings were measured at 1.74s for Daily Entry and 3.33s for Blocks in the local production session.
- Removed confirmed-unused input/select components and browser Supabase client, plus unused @radix-ui/react-label, cva, and lucide-react packages. AlertDialog and lib/auth were retained pending review of current delete-confirmation and role-check behavior.
- 003_performance_indexes.sql was applied manually by the project owner in the Supabase SQL Editor; it was not run by the app or CLI.
- Verified owner and supervisor browser sessions using provided test accounts. Owner sees dashboard and invite controls; supervisor is redirected to Daily Entry and receives only Daily Entry navigation. Fixed the dashboard self-redirect loop for supervisors.
- Fixed authenticated setup-route blocking prerender errors by marking work types, workers, rates, and expenses as request-time blocking routes.
- Blocks CRUD feature: full page with search, sort, filter, pagination; add/edit/delete modals with validation; delete confirmation with harvest entries explanation; Vitest + React Testing Library tests (2 passed); production build verified. (User request: "Run tests and npm run build, verify in browser, add short entry to AI_LOG.md")
