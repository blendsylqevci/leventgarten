# SEO strategy

Public pages are server-rendered with `de-DE`, one H1, descriptive German headings and meaningful internal links. Metadata includes individual titles/descriptions, canonicals, Open Graph image/locale and consistent brand suffixes. Service, article, city, project and customer-page SEO can be edited in Payload. Media requires German alt text.

Indexing remains disabled while `SITE_LIVE` is false or owner/legal approval is missing, and always in local preview. `robots.txt` blocks the entire preview and the XML sitemap is empty. Once approved, sitemap entries include only eligible published records; drafts and missing slugs are excluded. Administration and API routes are disallowed. Empty gallery/article/comparison overviews remain noindex. Eligibility updates automatically when genuine verified records are published.

BreadcrumbList is emitted for page hierarchy. Organization/LocalBusiness appears only after launch approval, with supplied name/phone/address; no fabricated rating, founding date, staff count or radius. Service JSON-LD requires a verified published capability. Do not add review schema until provenance and eligibility are independently checked.

Editorial keywords follow the actual confirmed service: Gartenpflege, Gartenservice, Grünanlagenpflege, Außenreinigung, Objektpflege and the relevant subservices. Ahrensburg is a confirmed location. Other city combinations need confirmed coverage and unique, useful local information. No mass city generation or doorway pages is included. Overlapping subservices have one canonical record with parent/related links.

Before launch: replace SITE_URL with the real HTTPS domain, finish legal/business approval, confirm actual services, review metadata in the CMS, verify sitemap/canonical URLs on that domain, submit Search Console ownership/sitemap, and measure representative production pages. Performance and SEO scores from an intentionally noindex localhost preview are not production ranking claims.
