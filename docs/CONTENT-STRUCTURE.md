# Content and publication

## Administration

Open `/admin` and authenticate using an administrator account. The company global manages confirmed contact details, hours, social links, logo, homepage hero, introduction, section visibility, retention and launch/legal approvals. No social URL, email, rating, business statistic or certificate is invented.

| Collection | Purpose / publication conditions |
| --- | --- |
| Services | Eight categories and optional canonical subservice pages; verified + capability confirmed |
| Pages | Four customer segments and additional editorial pages |
| Projects | Real projects, photo/video galleries, linked services, optional comparison; verified original imagery/rights |
| Project videos | Draft MP4/WebM uploads; real-project/rights approvals, original poster, transcript and captions for speech |
| Comparisons | Real before/after of the same property; verified imagery/rights |
| Packages | Confirmed scope/frequency; no fixed prices seeded |
| Testimonials | Genuine wording, display name and source/permission |
| Areas | Confirmed cities/postal codes/radius and unique useful content |
| Articles | Reviewed gardening articles with dates and SEO |
| FAQs | Questions, answers, category relation and ordering |
| Legal pages | Owner and professional review, verification and version required |
| Media | Image library with German alt text, source/rights and conceptual flag |
| Quote requests / Contact messages | Private records, workflow and notification status |
| Customer files | Private request photographs |
| Users | Admin, editor and enquiry-staff roles |

Every editorial record has draft/published state and version history. To publish a service, confirm actual capability, select only confirmed individual activities, mark the text verified, and publish as an administrator. Specialized tree work additionally requires qualifications, equipment and legal-condition confirmations. Unconfirmed specialist subservices are hidden even in the local preview.

No projects, testimonials, comparisons, articles or city pages are seeded. Four proposed maintenance packages are seeded as drafts and remain hidden. Eight FAQs are drafts whose answers use conditional language instead of inventing policies. Only service/page/FAQ drafts are visible in the loopback preview. The public REST API never exposes these drafts anonymously.

## Routes

Categories: `/leistungen/gartenpflege`, `/gartengestaltung`, `/aussenreinigung`, `/baum-und-heckenpflege`, `/garten-und-landschaftsbau`, `/gebaeudereinigung`, `/winterdienst`, `/objektpflege` under the `/leistungen` prefix. A service with a `parent` remains at one canonical `/leistungen/[slug]` URL; related categories link to it instead of duplicating pages.

Segments: `/privatkunden`, `/gewerbekunden`, `/hausverwaltungen`, `/wohnanlagen`.

Editorial: `/referenzen/[slug]`, `/ratgeber/[slug]`, `/einsatzgebiete/[slug]`; their overview routes, `/vorher-nachher`, `/ueber-uns`, `/kontakt`, `/angebot-anfragen`, `/impressum`, `/datenschutz` are implemented. Missing/unpublished records return 404. Empty overview pages are noindex. Legal drafts visibly explain what is missing.

## Enquiry management

Statuses: Neu → In Bearbeitung → Kontakt aufgenommen → Angebot erstellt → Angenommen / Abgelehnt → Abgeschlossen. Staff can add internal notes and update status. Photos require a logged-in authorized user. Notification status is separate: pending, provider-accepted, unconfigured, failed. No success state means an email was necessarily delivered; it means the enquiry was saved.

## Confirmed source

The user supplied address, telephone, opening hours and the [Google Maps location](https://maps.app.goo.gl/eeWc8kqG8rXDyxca9) on 6 December 2026. The company trade name comes from the brief. An address does not prove an operating radius, and the listing name is not treated as a legal entity statement. Do not infer additional cities or services from the competitor.

## Expanded editorial content

Eight service guides in `src/lib/service-guides.ts` supplement the CMS introduction with approximately 630–680 German words each: detailed benefits, distinct working methods, maintenance rationale, care/planning considerations, preparation and four additional FAQs. CMS introduction, subservices, primary benefits and FAQs remain editable in the admin. The additional guide sections are source-managed; edit the module to change them. Service publication and specialist approval gates still apply.

The four audience guides in `src/lib/audience-guides.ts` explain private, commercial, property-management and shared-residential needs. `src/lib/company-story.ts` contains only the supplied founder story (Levent Abduallahu, independent beginning, team of seven) and clearly framed working values. `scripts/update-company-story.ts` updates only the CMS company introduction and is idempotent. The user supplied these company facts on 6 December 2026; no dates, qualifications or project figures were inferred.

Five source-managed concept comparison pairs are defined in `src/lib/concept-examples.ts`, displayed on each related service page, on the homepage and at `/vorher-nachher`. They carry explicit AI/concept labels and are never seeded as genuine projects. `/referenzen` is labelled **Unsere Arbeiten** in navigation and supports real photo/video portfolios with category/media filters. See [PROJECT-GALLERY.md](PROJECT-GALLERY.md) for the CMS upload workflow.
