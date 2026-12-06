# Architecture

## Runtime and routing

Next.js App Router 16.5, React 19.3, strict TypeScript and Payload 3.94.2 run together as a Node application. The `(site)` route group contains public SSR pages and enquiry endpoints. `(payload)` owns `/admin` and the CMS REST API. API routes do not use the public layout. Fixed service routes override the generic `[page]` and `[page]/[slug]` editorial handlers. Missing/unpublished dynamic records return 404.

PostgreSQL is the actual development and deployment database. No mock database or browser-only submission store is used. A project-local PostgreSQL 14 cluster is used on this machine; use a currently supported managed PostgreSQL release in production. The database URL is external configuration. Public content queries use request-scoped React caching to avoid duplicate queries while allowing CMS updates immediately; all public HTML is server rendered. Static images are cacheable and responsive. There is no shared cache of user enquiries.

## Content access

`src/lib/content.ts` applies publication filtering. Local preview requires `LOCAL_PREVIEW=true`, a loopback SITE_URL and absence of Vercel deployment context. It may show service, FAQ and customer-page drafts with noindex. Reviews, projects, comparisons, packages, articles and city pages require publication even locally. Nonpreview websites show a neutral contact holding screen until owner/legal launch approval. `SITE_LIVE` separately controls indexing and production form availability.

Collection access checks and `enforcePublication` protect the CMS REST API as well as the UI. Administrators can publish approved records; editors can prepare content but cannot publish or read enquiries; request staff can process enquiries but cannot manage users/content. Only admin can create users, and the seed script creates the first admin before serving an environment. Login uses secure-on-HTTPS, Strict SameSite cookies, a two-hour token lifetime and failed-login locking. User-role escalation is admin-only.

## Enquiries

The browser keeps an unsent quote in memory, validates each step, permits editing, and displays confirmation only after a successful server response. No success is simulated. The server revalidates with Zod, checks Origin, applies a shared PostgreSQL rate limit (12 requests per 15-minute bucket), checks selected services, and verifies Turnstile in production. Request bodies are bounded while streaming, before parsing. Idempotency UUIDs have unique database constraints.

Photos are optional. The browser accepts up to three JPG/PNG/WebP source files at 8 MB each and downsizes them to JPEG at no more than 1 MB each. The server independently checks format, size, image decoding and pixel count, rejects animation, rotates/resizes/re-encodes images, removes metadata and uses random filenames. A total 4 MB body cap stays below Vercel's typical request limit. The CMS `customer-files` collection requires request-staff authorization to read file routes. A private S3 bucket preserves the same access path in production. Failed submissions clean up files; periodic maintenance removes unreferenced uploads older than 24 hours.

Enquiry content is persisted before notification. `after()` is only an immediate best-effort trigger; durable status remains in the database. The maintenance worker retries pending/failed notifications at most five times inside a 23-hour idempotency window. Notification emails contain only a reference and protected CMS link. A `sent` state means provider acceptance, not verified inbox delivery. No external emails were sent during development. New/accepted enquiries are not automatically removed; closed/declined requests are removed after the CMS-configured retention period, measured from their last update. Legal/business retention policy must be approved before scheduling.

## Security and operations

Origin checks prevent cross-site form submission; PostgreSQL atomic upserts enforce the limit across instances. On Vercel the platform's forwarded client address is used; other self-hosted environments currently share the fallback bucket and must provide a trusted-proxy adaptation before production. The IP value is salted and hashed per time window, never stored directly. The custom rate table is registered in Payload's Drizzle schema so development sync preserves it.

React escapes editorial text. HTML is not accepted in the public content body fields. JSON-LD escapes `<`. Public images accept configured local/Payload paths; external navigation URLs are restricted to HTTP(S). CSP permits same-origin assets, inline framework hydration/styles and configured Turnstile; development additionally allows eval. It is not a nonce-only CSP. No nonessential tracking/embeds are included. Errors log event/type/reference only, not submitted personal data. CMS mail fails explicitly when unconfigured rather than logging reset tokens.

## Dependency decisions

Use native accessible controls and bespoke CSS over a visual component template. Tailwind is available for utilities; Lucide supplies icons. Zod is shared between server and forms. React state is sufficient for this form, so React Hook Form, Motion and a shadcn dependency layer were not added. Native details and range inputs provide FAQ/comparison interaction. Sentry is not added without an approved data-processing configuration; structured logs are available. Versions are locked. Sharp is aligned with Next.js. DOMPurify and the legacy esbuild loader have targeted patched overrides; builds and migration commands must remain part of their validation.

Official integration references: [Payload installation](https://payloadcms.com/docs/getting-started/installation), [Payload PostgreSQL](https://payloadcms.com/docs/database/postgres), [Next.js after](https://nextjs.org/docs/app/api-reference/functions/after).
