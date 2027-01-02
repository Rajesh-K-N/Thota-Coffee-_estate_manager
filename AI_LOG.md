# AI Change Log

## 2027-01-02

- Started the `ui-corbel-style` branch and adapted shared navigation, dashboard charts, and database tables toward a soft card-based visual system.
- Used Corbel by Code and Chill as visual inspiration for desktop dock, phone bottom navigation, rounded cards, chart cards, filter tabs, and detail-panel patterns. No Corbel code, data, branding, or disallowed feature concepts were copied.
- Built the role-aware estate app using existing Supabase tables and RLS policies.
- Added owner and supervisor navigation, daily entry, setup forms/lists, expenses, dashboard metrics, weather, and the owner assistant.
- Fixed Add Block, server-side role checks, logout/session handling, and supervisor dashboard redirects.
- Added Tailwind design tokens, next/font headings, responsive layouts, back controls, and hidden navbar scrollbars.
- Added GCCP live consumer-price data and a live USD→INR conversion.
- Fixed the assistant greeting/reply handling and visible loading/error states.
- Optimized dashboard query fan-out and Blocks initial loading.
- Added `003_performance_indexes.sql`; it was not confirmed applied in the database.
- Added unit/component tests, Playwright browser tests, CI, README setup, testing report, and submission-readiness checks.
- Removed confirmed-unused input/select components, browser Supabase client, and unused packages.
- Reviewed delete-confirmation and role-check code: delete confirmations use native forms/details; role checks remain server-side.
- Security review found no secret-like values in tracked Git history. The Gemini key previously shared in chat should still be rotated and never reused.
- Added Vitest coverage for full/half-day, per-unit, travel/food, and missing-rate cost calculations.
- Ran all 4 Chromium Playwright tests successfully after configuring test-account env loading.
