# Levent Garten

A custom German website and Payload administration system for Levent Garten, built from an empty workspace. The local preview includes all eight requested service categories and a real PostgreSQL enquiry workflow. **This is not approved for public launch.** Business capabilities, legal details and production services still require configuration and verification.

## Local use

The current machine has an isolated PostgreSQL cluster in `.local/postgres`, listening only on `127.0.0.1:55432`. The application listens only on `127.0.0.1:3000`.

```sh
# If PostgreSQL is stopped on this machine:
/opt/homebrew/opt/postgresql@14/bin/pg_ctl -D .local/postgres -l .local/postgres.log -o '-p 55432 -h 127.0.0.1 -k /private/tmp' start
npm run dev
```

Open [the local website](http://127.0.0.1:3000) or [the CMS](http://127.0.0.1:3000/admin). Local admin credentials are in the ignored, mode-600 `.env.local` file as `ADMIN_EMAIL` / `ADMIN_PASSWORD`. These are development credentials, not company contact details. No secret is stored in the documentation.

On a new machine, use Node 24.22.3 or a compatible supported runtime, run `npm ci`, copy `.env.example` to `.env.local`, supply a dedicated PostgreSQL database and a random secret, set strong admin credentials, then `npm run seed` and `npm run dev`. The project-local Node package is used by npm scripts; it does not replace the machine's Node installation. In development Payload synchronizes its schema. For deployment use committed migrations, not development schema push.

## Included

- Original responsive design, local Manrope/Inter fonts, labelled concept photography, accessible navigation and eight service pages.
- Customer segment pages, company/contact/area pages, legal draft pages, scalable subservice routes, references, articles, local pages, and keyboard/touch before-and-after comparisons.
- Nine-stage quote workflow with review/edit, image preparation and upload progress, actual private file storage, server validation, PostgreSQL persistence, status management, and idempotent submissions.
- Contact form, private CMS, administrator/editor/request-staff roles, draft/publication guards, verified-content gating and configurable retention.
- Resend notification integration and persistent delivery status; S3 storage and Turnstile integration; maintenance/retry endpoint. External delivery has not been activated.
- German metadata, canonical URLs, conditional structured data, sitemap/robots, security headers, origin checks and atomic rate limiting.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` / `npm start` | Build and serve production mode locally |
| `npm run seed` | Idempotent initial content and first administrator |
| `npm run typecheck` / `npm run lint` | Static checks |
| `npm test` | Validation and publication tests |
| `npm run test:e2e` | Real Chromium tests against the running local server |
| `npm run cms:types` / `npm run cms:importmap` | Regenerate CMS artifacts |
| `npm run cms:migrate` | Apply committed PostgreSQL migrations |
| `npm run maintenance` | Read-only retention/retry dry run |
| `npm run maintenance -- --execute` | Execute approved notification retries and retention |
| `npm run launch:check` | Explain outstanding launch configuration; nonzero exit while blocked |

Browser tests create explicitly labelled local test enquiries and delete successful fixtures. Do not run the test suite against a customer production database. The protected server does not send email without configured credentials and recipients.

## Confirmed facts and remaining decisions

The user supplied: Stormarnstraße 45, 22926 Ahrensburg, Germany; +49 176 36153157; Monday–Friday 08:00–17:30, Saturday 09:00–15:00, Sunday closed; the Google Maps link in the company record. Ahrensburg is the confirmed **business location**, not a confirmed service radius.

Outstanding: legal business name/entity/representative, company email, domain, service availability and individual activities, specialist qualifications/equipment, geographic coverage, package contents/frequencies, genuine project/review/photo permissions, legal review, production database/storage, verified email sender/recipient, Turnstile and operational monitoring/backup ownership.

The referenced design screenshot was not attached. The implementation follows the written art direction; no screenshot-match claim is made. Generated photography is conceptual and is never seeded as a real project or before/after pair.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Design system](docs/DESIGN-SYSTEM.md)
- [Content and publication](docs/CONTENT-STRUCTURE.md)
- [SEO](docs/SEO-STRATEGY.md)
- [Deployment and operational configuration](docs/DEPLOYMENT.md)
- [Image provenance and prompts](docs/ASSETS.md)
- [Verification evidence](docs/VERIFICATION.md)
- [Discovery and implementation plan](docs/IMPLEMENTATION-PLAN.md)
