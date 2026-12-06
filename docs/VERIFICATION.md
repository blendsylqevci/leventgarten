# Verification — 6 December 2026

## Content, company story and portfolio expansion

The 6 December follow-up adds eight detailed service guides, four audience guides, the supplied Levent Abduallahu / seven-person team story, five generated comparison pairs and an original photo/video portfolio. Ten new WebP files are local and explicitly identified as AI concept illustrations. No real client projects were fabricated or seeded.

Current validation: TypeScript, ESLint with zero warnings, 33 unit tests and production build passed. All 17 unique browser checks passed across the regression run and focused reruns. The eight new content checks cover each service, audience pages, founder/team facts, comparison keyboard/pointer controls, separation from genuine projects, four axe audits (zero violations), responsive layouts and image loading. The video lifecycle test creates a labelled temporary WebM and PNG test fixture, verifies draft file/caption privacy, publication rules, actual playback, captions, filtering and mobile layout, then deletes only its own fixture IDs.

Visual inspection found a zero-width secondary photo in the stacked mobile service layout. The shared photo container now has an explicit width; a rendered-width assertion and fresh mobile screenshot verify the correction. An initial parallel test-artifact collision was resolved by isolated output directories; the affected homepage test passed on repeat. The local database was backed up before development schema synchronization; the additive video migration also passed on the isolated migration-check database. Only the CMS aboutText was updated with the owner-supplied story.

Latest screenshots: `output/playwright/expanded-{service,about,comparisons}-{mobile,desktop}.png`. Original records/media remain absent until provided by the business. New detailed editorial guides are source-managed; the existing CMS introduction, primary benefits and FAQs remain editable. See CONTENT-STRUCTURE.md and PROJECT-GALLERY.md. Performance figures below are the earlier baseline and were not remeasured after this content expansion.

## Result and limits

The application is implemented and locally verified. It is **not approved for public launch**. The local production build is available at `http://127.0.0.1:3000`; CMS at `/admin`. Unconfirmed service/category content remains in draft. The production publication gate remains closed, and no public deployment or external email was performed.

The written brief was the visual direction. No reference screenshot was attached, so an exact visual comparison against it could not be performed. Original generated imagery is disclosed as conceptual. There are no fabricated client projects, reviews, ratings, qualifications or service regions.

## Static and build checks

| Check | Observed result |
| --- | --- |
| TypeScript strict check | Passed |
| ESLint | Passed, zero warnings in final run |
| Vitest | 33 tests passed after expansion |
| Next.js production build | Passed; SSR public routes, Payload admin and API routes compiled |
| Production dependency audit | 0 reported vulnerabilities after targeted patches |
| Clean PostgreSQL migrations | All three migrations applied successfully to `levent_garten_migration_check`; custom rate-limit table present |

The transient native Sharp version mismatch was corrected by aligning Sharp with Next.js. The initial development-sync issue with the custom rate table was corrected by registering that table in Payload's Drizzle schema. Small-text contrast and the logo's accessible-name spacing were corrected based on actual browser/Lighthouse findings.

## Browser and integration checks

Eight Chromium/Playwright checks cover:

1. Atomic 12-request rate limit and rejection of the thirteenth request.
2. Idempotent persistence on retry, rejected disguised image bytes and unavailable service slugs.
3. German document, hero content, mega menu, Escape handling, FAQ, draft-only sections, and automated accessibility.
4. All eight category routes and required static routes, unknown project/city/article/service 404s, service-prefilled enquiry, empty draft sitemap and blocked robots.
5. Layout widths 320, 390, 768, 1920 and 3840 pixels with no horizontal overflow; mobile dialog navigation and accessibility.
6. Full quote workflow, missing-service error, selected frequency, real image preparation/upload, review/edit preservation, actual database record and private photo access denial. Test records/photos are removed afterward.
7. Contact submission, anonymous enquiry access denial, German CMS login, eight draft service records, and refusal to publish unverified content. Local contact test fixtures are removed afterward.
8. Missing origin, malformed input, oversized body and anonymous draft-service API denial.

The final accessibility runs include WCAG 2 A/AA and WCAG 2.1 A/AA tags and report zero axe violations on desktop and mobile homepages. This is automated coverage, not an accessibility certification. Keyboard Escape, native FAQ controls and mobile modal behavior are exercised. The native range comparison now has keyboard and pointer browser coverage using clearly labelled conceptual pairs. Genuine project comparisons remain hidden until original approved assets are supplied.

The header's settled scrolled background was separately inspected: `rgba(16, 26, 18, 0.96)` with `is-scrolled`. Captured desktop/mobile homepage, service, company, quote-review and CMS screenshots were inspected. Clean section-only captures hide fixed page chrome for inspection; the complete homepage captures retain the actual page UI.

## Earlier performance baseline (before content expansion)

Lighthouse 13.7.0 against the local **production build**, simulated mobile and desktop. These are lab results on this machine, not deployed-network guarantees or field Core Web Vitals.

| Metric | Mobile, final | Desktop |
| --- | ---: | ---: |
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 69 | 69 |
| Largest Contentful Paint | 0.94 s | 0.7 s |
| Cumulative Layout Shift | 0.0044 | 0.009 |
| Total Blocking Time | 14.5 ms | 0 ms |

SEO is intentionally reduced by noindex/blocked crawling while the site is unapproved. Do not remove this protection to improve a preview score. The final mobile report confirms the accessible-name issue is resolved. Desktop performance was measured before the final semantic whitespace-only logo correction; the final desktop axe check was rerun afterward. INP requires interaction/field measurement and was not established by these navigation audits. Production domain, CDN/cache behavior and real mobile network measurements remain to be performed after deployment approval.

Reports: `output/lighthouse/mobile-final.report.html`, `output/lighthouse/mobile-final.report.json`, `output/lighthouse/desktop.report.html`, and the Playwright report under `output/playwright/report/`.

## Publication and operational checks

A second loopback instance with local preview disabled showed the neutral contact holding page and blocked unconfigured form submission with HTTP 503. Anonymous CMS access did not return draft service records or private enquiries/photos. The main preview retains the user-supplied address, phone and opening hours.

The retention worker was verified in read-only dry-run mode: zero eligible closed records, zero pending notifications, zero old files and zero changed records. The CLI now defaults to dry run; actual execution requires `--execute`. Automatic approval review correctly prevented a deletion-capable run against existing data. No retention deletion or email retry was executed. Deletion behavior with production backup/retention policies remains an operational acceptance item.

`launch:check` correctly returns nonzero and lists missing legal business name/email, reviewed legal pages, capability publication, owner/legal approval, HTTPS domain, production Resend/S3/Turnstile/cron configuration and disabling LOCAL_PREVIEW. External Resend inbox delivery, S3 access/region policy, Turnstile challenge verification, scheduled maintenance, production backups/restores and genuine project/media/review publication remain unverified because their credentials/confirmed assets were not supplied.

## Review artifacts

- `output/playwright/home-desktop.png`
- `output/playwright/home-desktop-full.png`
- `output/playwright/home-mobile.png`
- `output/playwright/home-mobile-full.png`
- `output/playwright/services-desktop.png`
- `output/playwright/about-desktop.png`
- `output/playwright/service-desktop.png`
- `output/playwright/quote-review.png`
- `output/playwright/cms-dashboard.png`

The workspace was empty and is not a Git repository. No commit, push, protected-branch change or deployment occurred.

## Form, privacy and legal preparation update — 6 December 2026

The quote wizard now has eight editable steps and a separate persisted confirmation. Browser coverage exercises every customer/property/frequency option, native dropdown keyboard selection, empty/past/specific dates before the privacy acknowledgement, image removal/re-upload, all review edit buttons, and direct navigation to completed steps. A deliberately lost server response is retried with the same request ID: exactly one stored record and private image remain. Neither form confirms a response without a valid persisted reference. An ambiguous response freezes the submitted values while allowing a safe retry. Phone is optional; entered values still receive validation.

The menu uses 14px/600 desktop labels and an opaque dark background. Navigation bounds were checked at 1112, 1280 and 1440px. WhatsApp links use the confirmed `https://wa.me/4917636153157`; contact retains a separate telephone link. No WhatsApp message was sent.

Consent tests verify zero external requests before consent/after rejection, equal initial accept/reject controls, the 180-day choice cookie, reload persistence, expiry/version rejection, cross-tab withdrawal, and removal of map frames. Additional axe and keyboard tests cover the banner and modal at 390/1112px, including forward/backward focus wrapping and Escape. The homepage/service-area map columns also pass at 768px. The Google business CID/coordinates were verified from the owner's supplied Maps URL. Automated consent tests intercept Google requests; they do not establish real 3D rendering or regional mesh coverage. Genuine 3D is prepared behind an absent restricted Google Maps API key and remains inactive.

Impressum/Datenschutz have tailored draft sections and four editable CMS tabs for later completion. The new nullable/default-false database fields were backed up before local schema sync. Migration `20261206_153407_legal_configuration` passed on the separate migration-check database. `npm run legal:prepare` prepared both unreviewed CMS drafts without publication. CMS navigation tests verify blank unknown facts and unchecked approvals. Local previews now read saved company drafts; reviewed/published legal documents remain separate and are never silently replaced by the draft-preparation command.

Verification completed:

- `npm run typecheck`: passed.
- `npm run lint`: passed with no warnings.
- `npm test`: 63 tests passed in 6 files.
- `npm run build`: passed using the project-local Node runtime.
- 31 distinct Playwright checks passed across the final full run and a targeted correction rerun. The full run passed 30; its remaining CMS test assumed the first tab despite Payload remembering the administrator's last selected tab. Explicitly choosing the actual tab made that check pass (1/1) without a product change.
- `launch:check`: correctly remains unsuccessful because legal operator/email, verified providers/retention/transfer arrangements, production integrations and publication approvals are missing.
- Database confirmation: `launchApproved`, `legalApproved`, `legalDetailsConfirmed` and `processorArrangementsConfirmed` remain false.

The already-authorized temporary phone preview was checked with mobile login, reload, menu, service images and comparison controls. Admin/private API/optimizer bypasses remain blocked and form POSTs return 405. The login page now explains the Cloudflare transport and necessary session cookie. Its original expiry is unchanged; this is a read-only preview, not production hosting. Local forms persist test data; outgoing email remains unconfigured and no outbound test messages were sent.

Additional artifacts: `output/playwright/contact-navigation-1112.png`, `privacy-banner-{390,1112}.png`, `privacy-preferences-{390,1112}.png`, `location-map-{home,areas}-768.png`, and `privacy-mobile.png`. Missing legal facts and the professional content review are documented in `docs/LEGAL-REVIEW.md`; passing technical tests is not a legal or accessibility certification.

## Categorized owner-supplied project media — 6 December 2026

Imported ten original photographs into four Außenreinigung project drafts (Steinstreifen, Pflasterweg, Terrasse, Fassade) and the supplied garden video into one Baum & Hecke project draft. The video poster is a cover, not an extra photo in the photo filter. Project cards, category/media filters, project details and the matching service pages use these associations. Confirmed pairs remain IMG_0540 → IMG_0539 and IMG_0564 → IMG_0590; the six new images remain galleries. Embedded image labels/logos and full photo proportions are retained.

The source files in `Levent Punimet` remain unchanged. The private optimized bundle contains WebP/AVIF alternatives, mobile variants, an H.264/AAC 720p MP4 with fast-start, a poster and a categorized standalone preview. Ten photo originals total 32,692,623 bytes; large WebP copies total 5,427,192 bytes, AVIF alternatives 2,912,012 bytes, mobile WebP copies 1,328,196 bytes. The video is reduced from 82,509,796 to 7,502,732 bytes, retaining its complete approximately 38.8-second duration and audio. Payload re-encodes static WebP on upload; the importer therefore records both input and saved-file hashes and validates saved dimensions, full decoding and removed metadata. Video upload remains byte-identical.

A fresh local database backup preceded import. The create-only importer saved 19 owned records: 11 media including poster, one video, two comparisons, five projects. A repeat run reused all 19 with zero duplicates. Record ownership and checksums are recorded in `.local/project-media-import.json`; editorial verification, rights and publication flags remain false. Only exact whitelisted drafts can appear in local preview. The fixed-file local video route supports seeking and rejects public/forwarded hosts, live environments and arbitrary file parameters. CMS draft APIs and customer upload privacy remain unchanged. Same-origin CMS image URLs now use local paths for Next image optimization without enabling remote hosts or local-IP fetching.

Final verification:

- `npm run typecheck`, `npm run lint`, `npm run build`: passed.
- `npm test`: 88 tests passed across 9 files.
- `npm run test:e2e -- tests/e2e/imported-portfolio.spec.ts tests/e2e/portfolio.spec.ts tests/e2e/content-expansion.spec.ts`: 12/12 passed after correcting same-origin CMS image URLs.
- Browser checks cover correct category/media filtering, matching service pages, ten decoded uncropped gallery photos, confirmed comparison order, on-demand video loading, playback/seeking, private draft APIs, publication/withdrawal gates, accessibility and mobile overflow.
- The standalone preview separately passed all ten image decodes, mobile sizing, video playback/seeking and zero external requests.

The updated local server is bound to `127.0.0.1:3000`. No deployment, outbound message or extension of the previous temporary Cloudflare preview occurred. Rights/content review and publication approval remain pending.

## iCode attribution and WhatsApp contact widget — 6 December 2026

Added the footer credit “Website von iCode L.L.C” linking to `https://www.icode-ks.com`. The link remains visible at responsive breakpoints. Replaced generic chat icons in the homepage, contact page and footer with the locally rendered WhatsApp symbol sourced from the official website; see `docs/WHATSAPP-BRAND.md`. Corrected footer phone/link spacing and stacked the explanatory label below the number.

The fixed contact widget shows a dismissible German welcome after the visitor finishes the cookie choice, including rejection of optional content. It opens a nonmodal panel with a labelled message field and a 1,500-character limit. The owner explicitly chose click-to-chat: “In WhatsApp weiter” opens the confirmed number `4917636153157` with the typed message prefilled. Sending occurs in WhatsApp; the website does not claim delivery or send through the Business API. Draft text stays only in React memory, survives closing/reopening the panel and clears on reload. No message cookies, browser storage, analytics, remote widgets or automatic WhatsApp connection were added. The privacy text now describes this actual handoff.

Verification:

- Typecheck, lint and production build passed.
- 97 unit tests passed, including international number validation and correct encoding of Unicode, line breaks and URL-sensitive characters.
- 18 relevant browser checks passed: all seven new WhatsApp checks, all seven map/privacy checks, contact-link navigation, legal drafts, homepage accessibility and the existing eight-stage quote flow.
- New browser checks verified cookie-banner priority, welcome dismissal, empty-message validation, no external requests/writes/storage changes before explicit navigation, encoded recipient/message, Escape/focus handling, reload clearing, and responsive accessibility at 320/390/1112px.
- WhatsApp popup navigation was intercepted locally during testing. No real WhatsApp message or outbound test notification was sent.
- Desktop and mobile screenshots were visually reviewed: `output/playwright/whatsapp-chat-{320,390,1112}.png`.

The updated preview is running on `http://127.0.0.1:3000`. No deployment or publication gate changes occurred.

Small-screen follow-up: visual review at 320×568px showed the page header overlapping the top of the chat. The mobile panel now reserves space below the header, with a sticky internal header so its close control remains available while scrolling. The production build and all three responsive WhatsApp checks passed again after this CSS adjustment; the updated 320px screenshot was visually checked.

## iPhone-style WhatsApp panel — 6 December 2026

Restyled the existing contact panel with a light header, green back control, warm conversation wallpaper, an incoming welcome bubble and a compact bottom composer. The wallpaper is a locally encoded decorative SVG. A three-row grid keeps the header and composer visible while the conversation scrolls; the 16px textarea grows up to 104px. Close and continuation controls are 44×44px. The visible handoff explanation and privacy link remain beside the input. No fabricated status, timestamps, delivery receipts or inactive attachment/call controls were added.

The confirmed click-to-chat behavior, cookie-choice gating, local draft handling and publication gates are unchanged. Typecheck, lint, all 97 unit tests and the production build passed. Eight relevant Playwright checks passed: all seven WhatsApp checks plus homepage navigation/accessibility. The updated screenshots at 320×568, 390×844 and 1112×844 were visually reviewed; the panel clears the page header, its composer remains visible and there is no horizontal overflow. WhatsApp navigation was intercepted during tests, with no outbound message. The rebuilt local preview remains available at `http://127.0.0.1:3000`.

Avatar follow-up: the chat now uses the existing Levent leaf mark on the brand's dark green circular background. The exact header/footer mark is shared through `BrandMark`; WhatsApp destination icons remain in place. Typecheck, lint, 97 unit tests, the production build and the same eight relevant browser checks passed again. The 390px avatar screenshot was visually reviewed.
