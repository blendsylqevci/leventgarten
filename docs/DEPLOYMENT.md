# Deployment and operations

The production domain is connected to Vercel and the production database has been initialized. The owner authorized the contact-only website launch on 7 December 2026 while client legal information remains pending. Website visibility follows the CMS `launchApproved` setting; search indexing additionally requires `SITE_LIVE=true`. Legal review remains separately recorded and is not implied by publication. Run `npm run launch:check` for outstanding full-launch requirements. Local browser success does not verify external mail delivery, S3 permissions, Turnstile hostname configuration, production capacity, legal compliance or recovery procedures.

## Current launch scope

The first launch uses telephone, email links and WhatsApp. Set `FORMS_ENABLED=false` explicitly: the contact and quote pages show these direct contact options, and both submission APIs reject requests. Resend, Turnstile and customer photo uploads are deferred. Unapproved CMS records remain unpublished. Pending legal pages show a factual availability notice, remain non-indexable and are excluded from the sitemap; generated legal drafts are visible only in local preview. See `docs/CLIENT-LAUNCH-INPUTS.md` for the client information still needed.

Before enabling online forms later, complete the mail, private storage, anti-spam and maintenance setup below and verify the full request flow. Then set `FORMS_ENABLED=true`. Adding credentials alone does not activate forms. Never use a public bucket for customer photos.

## Provision and configure

1. Confirm the actual domain, legal provider, email address, services, coverage, legal text and operational owner. Obtain reviewed privacy/legal content; do not publish the draft legal pages.
2. Provision a private PostgreSQL database, preferably in an approved EU region with TLS, pooling, backups and restore procedures. Do not use the local development cluster or its trust authentication in production.
3. Before enabling uploads, provision a private S3-compatible bucket. Block anonymous bucket access, scope credentials to the required prefixes, enable encryption and choose a reviewed storage region. Keep Payload access control enabled for customer files. Public editorial images are served through Payload's media routes; do not expose the request prefix through a CDN.
4. Before enabling online forms, configure a verified Resend sender/domain (SPF, DKIM and DMARC), internal recipient, API key and EMAIL_FROM. The website's public contact email is separately set in CMS. Test sender authentication and actual mailbox receipt with authorized recipients before enabling forms. Provider acceptance is not delivery proof.
5. Before enabling online forms, configure Cloudflare Turnstile for the exact hostname. Set both site/secret keys, verify the action `enquiry`, review its privacy treatment and disclosure. There is no production bypass.
6. Set a long random PAYLOAD_SECRET and CRON_SECRET, exact HTTPS SITE_URL, `LOCAL_PREVIEW=false`, and initially `SITE_LIVE=false`. Set bootstrap administrator credentials only for provisioning; remove bootstrap secrets from the hosting environment afterward.

## Build and migrate

Use Node 24.22.3+ within Payload's supported ranges. Dependencies are pinned in package-lock.json. `npm ci` then `npm run cms:types`, `npm run cms:importmap`, `npm run build`. Apply `NODE_ENV=production npm run cms:migrate` to the dedicated target database as a release step. Never run migration down, schema reset or seed against an existing customer database without a reviewed migration plan. The seed command is idempotent and creates content as drafts, but is intended for first-time setup.

The initial migration covers the initial CMS tables. The project-video-gallery migration adds curated project videos, versions and project relations. The additional custom migration creates the atomic rate-limit table, also registered in the Drizzle schema to preserve it during development. Development schema push and production migrations are different workflows; do not use both on the same database. Back up before every production schema change.

The app is compatible with a Node server or Vercel's Node runtime. Configure the platform's supported Node runtime and max duration. It is not a static export. Vercel uploads require durable S3-compatible storage because local filesystem writes are ephemeral; until it is configured, use the bundled site images and do not upload files through the production CMS. Customer photo uploads are capped below 4 MB after browser optimization. Curated CMS project videos currently accept up to 8 MB per MP4/WebM file; ensure the deployment proxy/function body limit supports this, or reduce the cap before publication. Ensure body/proxy limits are consistent. For a self-hosted proxy, implement and verify trusted client-IP extraction; the default non-Vercel fallback intentionally uses a shared rate bucket.

## Operational jobs

Schedule an authenticated GET to `/api/maintenance` with `Authorization: Bearer <CRON_SECRET>` every 10 minutes, or run `npm run maintenance -- --execute` on a trusted job runner. `npm run maintenance` defaults to a read-only dry run. Scheduling has not been activated. The endpoint has a PostgreSQL advisory lock; pending/failed notifications are retried only within 23 hours, at most five attempts. Older failures need a manual operator decision. Monitor failed/unconfigured statuses and logs. No delivered status is asserted without a provider delivery event/inbox check.

Retention removes closed/declined enquiries whose last update is older than the CMS-configured number of days (default development proposal: 180), related photos, unreferenced photos older than 24 hours, and expired rate buckets. Agree on a legal retention/deletion policy before activating this job. Open and accepted requests require a separate operator review; backups must follow their own approved retention schedule.

## Publication and acceptance

Publish only confirmed CMS records. Review hero/general claims against the set of confirmed services. Set CMS `launchApproved` only after explicit publication authorization, then set `SITE_LIVE=true` for search indexing after domain verification. A nonpreview deployment shows the contact holding screen only while `launchApproved` is false. Keep `legalApproved` false until legal review is actually complete; it remains required for online forms. The full `launch:check` also reports legal and content requirements that are still pending for this contact-only release. Verify anonymous access cannot read enquiries/photos or CMS drafts. Before enabling online forms, verify admin role boundaries, reset email, origin/rate/Turnstile rejection, upload abuse protection, notification failure recovery, retention, TLS, backups, restore and real production Lighthouse/Web Vitals.

No analytics or nonessential scripts load by default; therefore no marketing consent banner is added. If analytics, embedded maps, reviews or other optional third parties are introduced, implement the consent/disclosure requirements determined by legal review before loading them. The CSP intentionally permits framework inline scripts/styles; review nonce-based tightening as a deployment enhancement.
