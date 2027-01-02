# THOTA Coffee Estate Manager

THOTA is a Next.js and Supabase app for managing coffee estate production, blocks, workers, work types, rates, expenses, daily entries, weather, and owner reporting.

## Requirements

- Node.js 20+
- npm
- A Supabase project using `supabase/migrations/001_tables.sql` and later migrations
- Optional: Gemini API key for the owner assistant

## Setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Copy `.env.example` to `.env` and provide:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `GEMINI_API_KEY` only if AI assistant features are needed
   - `GEMINI_MODEL` (defaults to `gemini-helium`)

3. Apply migrations in your Supabase SQL Editor in numerical order.

4. Start the app:

   ```bash
   npm run dev
   ```

## Validation

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Browser tests require test accounts and environment variables:

```bash
OWNER_TEST_EMAIL=...
OWNER_TEST_PASSWORD=...
SUPERVISOR_TEST_EMAIL=...
SUPERVISOR_TEST_PASSWORD=...
npm run test:e2e
```

Keep test credentials in an ignored local env file or CI secrets. Never commit credentials.

## Deployment

Set environment variables in the deployment platform, apply migrations, configure HTTPS, and verify Supabase RLS policies and auth redirect URLs.
