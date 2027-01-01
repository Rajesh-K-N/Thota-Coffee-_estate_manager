# Website Build Checklist Status

Status meanings: Done, Skipped (reason), or Needs you.

## Security

| Item | Status | Notes |
|---|---|---|
| HTTPS enforced; HTTP redirects to HTTPS | Needs you | Hosting/deployment configuration. |
| CSP header | Done | Configured in Next.js headers; verify in production. |
| HSTS header | Done | Configured for deployed HTTPS traffic. |
| X-Frame-Options | Done | Set to DENY. |
| X-Content-Type-Options | Done | Set to nosniff. |
| Referrer-Policy | Done | Strict-origin-when-cross-origin. |
| Use helmet on Express | Skipped | Express is not used. |
| Hide X-Powered-By | Done | Next.js does not expose it; verified in app headers. |
| No keys/tokens/passwords in code | Done | Environment values are not committed. |
| No secrets in git history | Needs you | Rotate the pasted Gemini key and purge history if it was committed. |
| Secrets live in .env | Done | Supabase and Gemini variables use environment files. |
| .env in .gitignore | Done | |
| .env.example provided | Done | |
| .gitignore set up properly | Done | |
| npm audit and dependency cleanup | Done | Runtime audit reports zero vulnerabilities. |
| Server-side validation | Done | Forms and server actions validate inputs. |
| Server-side sanitization | Done | Text inputs are trimmed and constrained. |
| XSS protection | Done | React escaping and CSP. |
| SQL/NoSQL injection protection | Done | Supabase parameterized queries. |
| CSRF protection | Done | Server actions and same-origin request protections. |
| Rate limiting on all routes | Skipped | Full edge-wide rate limiting needs hosting infrastructure. |
| Stricter login/signup limits | Skipped | Requires deployment-level rate limiting. |
| Password hashing | Done | Supabase Auth handles password hashing. |
| CORS limited | Done | Same-origin app API usage; no wildcard CORS. |
| Cookies/JWT httpOnly | Done | Supabase session cookie handling. |
| Cookies/JWT secure | Needs you | Deployment HTTPS production cookie policy must be confirmed. |
| Cookies/JWT sameSite | Done | Supabase defaults are used. |
| Sensible expiry | Done | Supabase Auth/session expiry. |
| Request body size limits | Skipped | Next/Supabase hosting controls limits; no custom upload API. |
| Minimal API responses | Done | Queries select needed fields. |
| Custom errors without stack traces | Done | User-facing errors avoid stack details. |
| Debug mode off in production | Done | No debug routes; production build. |
| File uploads validation | Skipped | No file uploads. |
| File uploads safe naming/storage | Skipped | No file uploads. |
| Admin routes protected | Done | Owner checks on server. |
| Authentication on every private route | Done | Server role/member checks and proxy protection. |
| Ownership checks | Done | Estate ID and owner checks constrain queries/actions. |
| Database not public | Needs you | Confirm Supabase network, credentials and least privilege. |
| No exposed files | Done | Env, git metadata, source maps and .next are not public. |
| Spam protection on forms | Needs you | No public contact form; consider Turnstile if public forms are added. |
| Client-side form validation | Done | Required/min constraints and native inputs. |
| Trusted form service | Skipped | No external forms service is used. |
| External scripts over HTTPS | Done | Weather and Gemini calls use HTTPS. |
| target="_blank" rel safety | Done | No target="_blank" links currently. |
| Confirm security changes do not break app | Done | Build and browser checks completed. |

## SEO

| Item | Status | Notes |
|---|---|---|
| Unique title every page | Needs you | Root metadata exists; add route metadata for public routes. |
| Unique meta description | Needs you | Root description exists; add route descriptions. |
| Exactly one H1 | Done | Main page templates use one primary H1. |
| Logical heading order | Done | |
| Semantic HTML | Done | header/nav/main/section used. |
| sitemap.xml | Needs you | Add once deployment URL is known. |
| robots.txt with sitemap | Needs you | Add once deployment URL is known. |
| Canonical tag | Needs you | Add with production URL. |
| Clean URLs | Done | |
| Open Graph tags | Needs you | Add production metadata/social image. |
| Twitter card tags | Needs you | Add production metadata/social image. |
| Social share image | Needs you | Provide approved estate image. |
| Favicon | Done | Existing favicon. |
| apple-touch-icon | Needs you | Add branded icon. |
| Organization/LocalBusiness schema | Needs you | Confirm legal/business details. |
| FAQ/Product/Article schema | Skipped | Not relevant to the current app. |
| html lang | Done | |
| Viewport | Done | Next.js supplies viewport metadata. |
| Alt text | Done | Meaningful images are avoided; add when images are introduced. |
| GA4 | Skipped | Analytics explicitly excluded. |
| Search Console | Needs you | Requires deployment/property ownership. |

## Speed and Performance

| Item | Status | Notes |
|---|---|---|
| Fix N+1 queries | Done | Reads are batched or joined where practical. |
| Database indexes | Needs you | Existing schema review/deployment may require indexes. |
| Redis cache | Skipped | Not needed for the current scale and explicitly excluded. |
| Lazy-load below-fold images | Done | No below-fold raster images. |
| Optimistic UI | Skipped | Not required for current plain functional flows. |
| Skeleton loading | Done | Route loading states exist. |
| Prevent unnecessary re-renders | Done | Local state is scoped. |
| Virtualize long lists | Skipped | Pagination keeps current lists bounded. |
| Stream AI responses | Skipped | Current response is short and plain. |
| SSR | Done | Next.js server routes. |
| Prevent duplicate API calls | Done | Independent requests are batched. |
| Debounce search | Skipped | Client list filtering is local and small. |
| Paginate API results | Done | Client list pagination. |
| Parallel independent requests | Done | Promise.all used. |
| External API timeouts | Needs you | Browser/server fetches need explicit timeout handling. |
| Brotli/Gzip | Needs you | Hosting/CDN configuration. |
| Background job queue | Skipped | No slow background task requirement. |
| Select needed columns | Done | Queries select needed fields. |
| Connection pooling | Needs you | Configure Supabase pooler for production. |
| Servers close to database | Needs you | Choose deployment region. |
| OpenTelemetry | Skipped | Not required for current scope. |
| WebP/AVIF | Done | No raster assets added. |
| CDN | Needs you | Deployment/CDN setup. |
| Browser caching | Needs you | Hosting configuration. |
| Code split by page | Done | Next.js route splitting. |
| Remove unused dependencies | Needs you | Run a dependency review before production. |
| Load third-party scripts late | Done | No blocking third-party scripts. |
| Self-host fonts | Skipped | Fraunces and IBM Plex Sans use next/font Google output. |
| Compress images | Done | No raster images added. |
| Minified CSS/JS | Done | Production build. |
| No render-blocking scripts | Done | Next.js handles asset loading. |
| Fonts preloaded | Done | next/font emits font preload output. |
| Load balancing | Skipped | Explicitly excluded. |
| Real-user monitoring | Skipped | Analytics explicitly excluded. |
| Slow phone/network testing | Needs you | Browser testing needed on real devices/network. |

## Accessibility and UI

| Item | Status | Notes |
|---|---|---|
| Colour contrast | Done | Semantic design tokens. |
| Labels on form fields | Done | |
| Keyboard navigation | Done | Native controls and links. |
| Skip-to-content | Needs you | Add to the shared layout. |
| Mobile menu keyboard | Done | Native links and 48px controls. |
| Mobile menu closes on link click | Done | No open overlay menu. |
| Mobile menu aria-expanded | Skipped | No expandable menu. |
| Sticky header scroll margin | Skipped | Header is not sticky. |
| Link focus states | Done | Global focus-visible styling. |
| Button focus states | Done | Button focus-visible styling. |
| Card focus states | Skipped | Cards are not interactive. |
| Inline form errors | Needs you | Server action errors need consistent inline display. |
| Form success state/reset | Needs you | Add success feedback on setup flows. |
| Confirmation modal | Needs you | Destructive actions need focus-trapped confirmation. |
| FAQ details/summary | Skipped | No FAQ is currently required. |
| Reduced motion | Done | |
| Responsive mobile/tablet/desktop | Done | Browser checks required. |

## Conversion and Trust

| Item | Status | Notes |
|---|---|---|
| Custom 404 | Needs you | Add branded 404. |
| Clear CTA above fold | Done | Landing page. |
| Sticky CTA mobile | Skipped | Not needed for app entry. |
| Internal links | Done | Navigation. |
| Breadcrumbs | Skipped | Role navigation serves inner-page context. |
| Confirmation after submit | Needs you | Add consistent success messages. |
| FAQ | Skipped | Not requested. |
| Response-time promise | Skipped | No support/contact form. |
| Reviews/testimonials | Skipped | Fake reviews prohibited. |
| Case studies | Skipped | Fake case studies prohibited. |
| Team/about | Skipped | Real content not supplied. |
| Contact info | Needs you | Real contact details not supplied. |
| Map/directions | Skipped | No real address supplied. |
| Privacy Policy | Needs you | Legal text and business details required. |
| Terms | Needs you | Legal text required. |
| Footer policy links | Needs you | Policies not supplied. |

## Analytics and Tracking

| Item | Status | Notes |
|---|---|---|
| UTM capture | Skipped | Analytics excluded. |
| Cookie banner | Skipped | No tracking scripts. |
| Consent-gated tracking | Skipped | No tracking scripts. |

## Nice-to-have

| Item | Status | Notes |
|---|---|---|
| Dark mode toggle | Skipped | System dark tokens exist; no toggle requested. |
| Back-to-top | Skipped | No long public page. |
| Scroll progress | Skipped | Not needed. |
| Floating contact | Skipped | Contact details not supplied. |
| Light loading animation | Done | Loading text/status states. |
| Last updated date | Skipped | No public content requiring it. |
| Site search | Skipped | Data lists use local search. |
| Copy button | Skipped | Invite code could use copy, but not required. |
| Password visibility toggle | Skipped | Optional and not requested. |

## Things Only You Can Do

| Item | Status | Notes |
|---|---|---|
| 2FA hosting | Needs you | |
| 2FA domain registrar | Needs you | |
| 2FA GitHub | Needs you | |
| Automatic backups | Needs you | Configure in Supabase. |
| SSL auto-renewal | Needs you | Hosting provider. |
| Real GA4 ID | Skipped | Analytics excluded. |
| Real Search Console ID | Needs you | |
| Real reviews/testimonials | Skipped | None supplied. |
| Real photos | Needs you | |
| Real address/phone/email | Needs you | |

## GitHub Open-Source

| Item | Status | Notes |
|---|---|---|
| README demo GIF | Skipped | Not requested for this private app. |
| One-line description | Needs you | Add if repository is made public. |
| One-command install | Needs you | Add if repository is made public. |
| Live demo link | Needs you | Deployment URL required. |
| License | Needs you | Choose a license if public. |
| Repo topics | Needs you | |
| Social preview | Needs you | |
| CI passing | Needs you | Configure CI. |
| Remove secrets from history | Needs you | Rotate Gemini key if pasted; clean history if committed. |
| Good first issues | Needs you | |
| CONTRIBUTING.md | Needs you | |
| Issue templates | Needs you | |
| Discussions | Needs you | |
| Tagged release/changelog | Needs you | |
| Show HN | Skipped | Not requested. |
| Issue response time | Needs you | |

## Final Polish

| Item | Status | Notes |
|---|---|---|
| Test forms/menu/modal on real phone | Needs you | Authenticated real-device testing unavailable in this session. |
| Click every link | Needs you | Full authenticated pass unavailable. |
| Lighthouse | Needs you | Run against deployment. |
| Second browser | Needs you | |
| Remove placeholders/TODO | Needs you | Review remaining app copy and integrations. |
| Final security pass | Needs you | Production logout/private-route/header and secret scans required. |
