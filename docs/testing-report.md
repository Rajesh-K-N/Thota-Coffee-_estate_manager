# Testing Report

Generated 2027-01-02.

## Automated checks

| Check | Result | Evidence |
|---|---|---|
| Unit/component tests | Pass | Vitest: 13 tests passed |
| TypeScript | Pass | `npx tsc --noEmit` |
| Production build | Pass | Next.js build completed successfully |
| npm audit | Pass | 0 runtime vulnerabilities |
| ESLint | Pass | No errors or warnings |
| Playwright discovery | Pass | 4 tests discovered |
| Lighthouse `/` | Pass | Performance 99/100 baseline; 100 after optimization |
| Lighthouse `/login` | Pass | Performance 97/100 |
| Lighthouse `/design-preview` | Pass | Performance 99/100 baseline; 100 after optimization |

## Security

- Supabase auth and server-side role checks are present.
- RLS policies are defined in migrations.
- Server actions validate inputs and constrain writes by estate.
- AI requests are server-only and limited by input length and per-user request throttling.
- Security headers include CSP, frame denial, MIME sniffing protection, referrer policy, HSTS, and permissions policy.
- `.env` is ignored and no secret-like values were found in tracked history.
- The Gemini key previously pasted in chat should be rotated because secrets shared in chat should not be reused.

## Browser flows

| Flow | Result |
|---|---|
| Owner login to dashboard | Pass |
| Owner invite-code control present | Pass |
| Supervisor login to Daily Entry | Pass |
| Supervisor dashboard blocked | Pass |
| Supervisor-only navigation | Pass |
| Login logout and dashboard re-entry protection | Pass |
| Playwright suite | Not run | Test account secrets were not available in this environment |

## Not tested

- Authenticated Playwright suite against a CI environment was not run because test account secrets were not supplied to CI.
- Real-device mobile testing and second-browser testing were not completed.
- A production deployment/header scan was not completed.
- The 003 performance migration was not confirmed as applied. A read-only Supabase catalog check returned no matching index rows.
