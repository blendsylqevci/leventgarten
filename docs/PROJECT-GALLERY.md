# Project photographs and videos

`/referenzen` is the **Unsere Arbeiten** gallery. The URL is retained as its single canonical address. It supports service and media filters (`kategorie` and `format=fotos|videos`). Each published project has a detail page at `/referenzen/[slug]` with original photographs, optional native video players and an optional genuine before/after comparison.

No project, customer image or video has been fabricated or seeded. Until original material is available, the gallery explains what will appear here and offers a project enquiry. Generated concept imagery is shown separately as inspiration; it is never accepted as a project photograph.

## Publishing a real project

1. Upload original photographs to **Mediathek**, enter a useful German alternative text and the source/rights evidence, and turn **Konzeptbild** off. The rights record should reflect any necessary permission to show people or identifying property details. Do not publish a private customer enquiry attachment directly.
2. Create a draft under **Referenzprojekte** with the project title, summary, description, original cover image and relevant services. Add images and individual captions under **Projektfotos**.
3. For a genuine comparison, create a **Vorher & Nachher** record using original photographs of the same property. Confirm its provenance and rights, verify and publish it as an administrator, then link it to the project.
4. Add videos using the workflow below. Video publication happens before project publication.
5. Confirm the real project and image rights, mark the content verified, and publish as an administrator. Publication rejects concept images or videos that have not been approved and published.

## Publishing a video

Use **Projektvideos** for short, web-optimized original clips. The current upload limit is **8 MB per file**, shared with the existing CMS upload limit. MP4 and WebM containers are supported; H.264 video with AAC audio in MP4 is a practical broad-compatibility export. Longer footage should be edited and compressed before upload. The site does not transcode video.

Each video requires a title, short description, original preview photograph, source/rights record and a text description of its visible sequence and spoken content. Confirm that the clip shows a real company project and that required video/music rights and permissions exist. If the video contains speech, enable **Video enthält Sprache** and provide German captions as WebVTT. Example:

```vtt
WEBVTT

00:00.000 --> 00:04.000
Die Aufnahme zeigt den Ausgangszustand der Terrasse.

00:04.000 --> 00:08.000
Anschließend wird die gereinigte Oberfläche gezeigt.
```

The administrator verifies and publishes the video, then selects it in a project's **Projektvideos** field. Editing a draft does not make it public. Anonymous access is restricted to published, verified entries; the caption endpoint additionally requires real-project and rights confirmations. Uploads check the MP4/WebM container signature in addition to the selected MIME type. These checks validate the container, not the compatibility of every internal codec.

## Playback and storage

Videos use native browser controls, inline playback, a reserved 16:9 area, an original poster and `preload="metadata"`. Playback is user-initiated. German caption tracks and an expandable text description are provided; no third-party video iframe or tracking player is loaded. Original gallery photos can be opened in a new tab.

Local curated video files live in `.local/project-videos`. The configured S3 storage adapter uses the `project-videos` prefix and retains Payload access checks. Public project media and private enquiry attachments remain separate. The private `customer-files` collection is unchanged.

The new collection, version tables, relations and Payload document locks require a generated database migration and regenerated `src/payload-types.ts` before production rollout. No rollout is performed by this change.
