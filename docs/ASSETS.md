# Image assets and generation prompts

The initial six images were created with the built-in `image_gen` tool for this project on 6 December 2026. They are conceptual garden/property imagery, not client-provided project photography. No competitor images or stock images were copied. The generated originals remain in the Codex generated-images directory; optimized final assets are physically copied into `public/images/` and the site does not depend on external asset URLs.

| Local final asset | Concept |
| --- | --- |
| `public/images/hero.webp` | Twilight residential garden, terrace and warm-lit pergola |
| `public/images/garden-care.webp` | Hands trimming a garden hedge; not an actual employee |
| `public/images/garden-day.webp` | Contemporary garden with stone paths and planting |
| `public/images/cleaning.webp` | Terrace pressure washing |
| `public/images/property.webp` | Landscaped residential entrance |
| `public/images/winter.webp` | Cleared winter path |

Encoding: Sharp WebP, quality 88 for hero/care/day and 86 for the remaining assets. Next.js creates responsive WebP/AVIF derivatives. Composition is applied through CSS object positioning; no generated image is represented as a verified project, review or before/after result. The hero and photographic sections include short concept labels and the footer carries the complete disclosure. The logo is a bespoke SVG leaf mark in source code, not an external brand asset.

## Hero prompt

Use case: photorealistic-natural. Create one ultra high resolution wide 16:9 architectural garden photograph to serve as the full width hero background of a premium German landscaping company website. NO text, no logos, no watermark, no graphic design. A beautifully maintained contemporary residential garden in Germany at cinematic blue-hour twilight, photographed from terrace level with a full frame architectural camera, 28mm lens, natural realistic material detail. On the RIGHT HALF a sophisticated small warm-lit timber pergola with understated outdoor lounge furniture, natural travertine patio, low gravel and pale stone pathways, mature multi-stem ornamental tree and clipped evergreen hedges, delicate ornamental grasses. In the center-right the lush beautifully mown lawn and natural planting transition towards a small modern house partially visible in the background. On the LEFT HALF darker mature leafy trees, shaded garden and restrained planting, uncluttered negative space for white headline overlay added separately. Warm integrated landscape lighting and subtle brass path lights contrast with soft cool evening sky. Deep forest tones, restrained natural green, warm limestone, true-to-life vegetation, natural subtle imperfections, quiet sophisticated European landscape architecture magazine photography. Wide cinematic composition, focal point to the right, abundant outdoor garden foreground, no people, no flowers dominating, no oversaturation, no plastic foliage, no fantasy geometry, no excessive glow, no swimming pool. Conceptual garden inspiration, not a real customer project.

## Garden care prompt

Use case: photorealistic-natural. Landscape orientation 3:2 editorial photograph for a premium German garden service website. Close three-quarter view of a professional gardener's gloved hands and forearms carefully clipping a beautifully maintained dark green boxwood hedge with high quality manual hedge shears, natural realistic anatomy, blades clearly in contact with hedge. Face outside the frame, sage grey cotton work shirt. Lush elegant residential garden behind, creamy white hydrangeas and ornamental grasses softly out of focus. Muted forest green, natural warm morning light, authentic materials, tactile leaf detail, shallow depth of field, magazine garden photography, understated, no logos, no text, no watermark, no oversaturated greens. Concept illustration, no claim of a real employee.

## Day garden prompt

Use case: photorealistic-natural. Wide 3:2 luxury architectural garden photograph. Beautiful contemporary northern German residential garden in soft warm late afternoon light: pristine lawn, pale natural limestone stepping stones crossing the garden diagonally, layered muted green shrubs, mature multi stem tree, fine ornamental grasses, restrained white flowers, small warm timber fence and minimalist residential architecture in background. Camera at standing height looking through the space. Elegant natural planting, believable human scale, imperfect natural materials, realistic foliage, restrained colors, architectural magazine photography. No people, no text, no logos, no watermarks, no pool. Concept garden inspiration, not a real customer project.

## Cleaning prompt

Photorealistic editorial photograph, 3:2 landscape. Close view of a professional cleaning a pale grey natural stone residential terrace with a pressure washer wand. Only work boots, gloved hands, lower legs and the slender wand visible at left. Plausible water spray directed downward close to the stone, subtly clean wet paving with natural joints in center and right, out of focus elegant green garden planting behind. Soft diffuse daylight, restrained colors, authentic textures, natural scene, not exaggerated dirt or a before-after comparison, no text, no watermark, no brand. Premium German garden property services website concept image.

## Property prompt

Photorealistic premium architectural photograph, 3:2 landscape. A tasteful contemporary northern German low rise residential property entrance in pale warm brick with black framed glass doors, impeccably maintained ornamental grasses and clipped green shrubs, clean natural stone entrance path and modest landscaped lawn. Natural overcast daylight, restrained natural color grading, elegant architectural magazine composition, mature planting, human scale, no people, no text or signage, no watermark, no logos, no company or client identity. Concept inspiration for a German property maintenance website.

## Winter prompt

Photorealistic editorial landscape 3:2 winter photograph. A cleared pale grey stone walkway leading to a modest modern northern German home, fresh snow neatly alongside the pathway and resting naturally on clipped hedges and leafless branches, subtle warm light at the entrance. Quiet soft winter morning with blue grey shadows and natural muted greens, high quality architectural photograph, true to life textures, no humans, no text, no logos, no watermark. Concept winter property maintenance image, not a real client project.

## Typography

Manrope Variable and Inter Variable are locally served from the installed Fontsource packages. Their license files are retained in the dependency packages. Lucide icons use the package's included ISC license. No remote Google Fonts requests are made.

## Before/after expansion

Ten additional generated assets (five matched pairs) now live in `public/images/comparisons/`. See [BEFORE-AFTER-IMAGES.md](BEFORE-AFTER-IMAGES.md) for all final paths and exact generation/edit prompts. These are clearly labelled KI-Konzeptbilder and remain separate from the real project collection.
