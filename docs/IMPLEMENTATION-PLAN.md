# Levent Garten — implementation plan

## Discovery — 6 December 2026

- The provided workspace is empty: no application, Git repository, existing functionality, assets, or CMS to preserve.
- The supplied attachment is a detailed written brief. Its referenced screenshot is not attached. Visual verification can assess the written direction, but cannot claim a screenshot match.
- The competitor is a content-organization reference only. No competitor text, customer reviews, photography, or business information will be copied.
- Company identity beyond the trade name, contact details, operating region, legal details, credentials, actual services, projects, reviews, and packages remain unverified.

## 1. Foundation

Use Next.js App Router, strict TypeScript, React, custom Tailwind/CSS design tokens, Lucide icons, and Payload CMS. Choose compatible pinned dependencies against current package metadata. Use PostgreSQL for deployment and a separately documented local database only if PostgreSQL cannot run here. Host fonts and conceptual imagery locally. Add environment validation, private submission storage, role-based CMS permissions, and draft publication gates from the outset.

## 2. Visual implementation

Create an original architectural leaf mark, Manrope/Inter typography, an immersive garden hero with its focal point on the right, four refined benefits, and a dark contact strip. Follow with asymmetric service photography, an editorial company introduction, customer segments, quality principles, a numbered process, FAQ, final photographic CTA, and a substantial footer. Reference/review/comparison/package sections only appear with verified published records. Concept imagery must be identified as inspiration, never as completed work.

## 3. Content and routing

Provide all eight category routes, unique category text and details, segment pages, company/contact/quote pages, CMS-driven references, before/after, cities, articles, subservices, and legal pages. Empty dynamic slugs return 404; incomplete pages use noindex and never enter the sitemap. Local preview can render draft services while the production site cannot. Add CMS management for every requested content area, branding, homepage copy/visibility, business hours, SEO, and legal approval.

## 4. Functional systems

Build the nine-stage quote flow with accessible controls, validation per step, editable review, actual server persistence, controlled image upload with progress, and an honest confirmation only after the database accepts the request. Add a real contact endpoint. Validate inputs on the server, limit requests, verify optional/required-by-environment Turnstile, strip image metadata through re-encoding, keep submitted photos private, and integrate Resend delivery with explicit delivery state and retry support. No outgoing email to unconfirmed addresses.

## 5. SEO, security, and privacy

Implement German metadata, canonical URLs, sitemap, robots, Open Graph, breadcrumbs, and only verified organization/local/service structured data. Self-host assets; do not load analytics or external embeds by default. Add CSP and security headers, form origin checking, authenticated admin, role restrictions, configurable retention, and launch-readiness validation. Legal drafts are clearly distinguished from reviewed production text.

## 6. Verification and refinement

Run TypeScript, lint, meaningful validation/access/publication tests, production build, and browser end-to-end tests. Verify desktop/mobile navigation, all published links, form validation and success/error flows, private upload access, CMS authentication/publication, no mobile horizontal overflow, and keyboard behavior. Capture and inspect desktop/mobile screenshots, run automated accessibility and performance checks where available, and correct observed issues. Report actual measured results and unverified external dependencies separately.

## 7. Handoff

Create README, AGENTS, architecture/design/content/SEO/deployment documentation, environment template, asset provenance, and a verification report. Leave a runnable local website. Do not deploy, invent missing facts, or claim production readiness while legal/business approvals and production services are outstanding.
