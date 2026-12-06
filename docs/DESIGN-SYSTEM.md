# Design system

The visual direction is a quiet architectural garden editorial: immersive twilight photograph, left-aligned typography, clear geometry, fine rules, and warm light/dark alternation. The written brief is the reference because no screenshot was supplied.

| Token | Value / use |
| --- | --- |
| Primary | `#557D2C`, solid buttons |
| Accent | `#91B84A`, dark-surface accents |
| Forest | `#17251A`, dark panels |
| Dark | `#10150F`, cinematic backgrounds |
| Paper | `#F7F7F2`, main light canvas |
| Beige | `#E8E7DF`, secondary surfaces |
| Ink | `#202820`, main text |
| Muted | `#5E685B`, contrast-adjusted body text |
| Small green text | `#416221`, measured-contrast refinement |

Manrope Variable is used for headings and Inter Variable for body text. Fonts are served locally from Fontsource packages under their included OFL licenses. Headings use restrained tracking and responsive sizing. The hero scales up to 92px; mobile typography and composition are separate CSS rules. Maximum editorial width is 1280px, expanding to 1500px on very large displays. Desktop gutters are 56px and mobile gutters 20px.

Buttons have 2px corners, green fill, directional icons and a small hover movement. Service cards are photographic and rectangular, with two large opening tiles and six smaller tiles. Benefits, customer sections, workflow and quality sections use different compositions. Body content alternates paper, soft green, forest and full-width imagery. The SVG leaf mark is original code, replaceable with a company logo through the CMS.

All imagery is concept imagery with explicit disclosure. Responsive Next Image output uses WebP/AVIF and lazy loading below the fold. The hero has eager/high-priority loading. Animations are restricted to hover/menu transitions and respect reduced motion. No parallax, autoplay, tracking or decorative carousel is included.

Accessibility: semantic landmarks, German document language, visible keyboard focus, skip link, native details FAQs, keyboard-operable range comparison, modal mobile dialog, labelled fields, aria-live errors/success, reduced-motion support and minimum comfortable controls. Automated contrast findings are corrected rather than waived. Visual screenshots and test results are recorded in VERIFICATION.md.
