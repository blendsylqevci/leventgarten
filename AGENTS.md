# Project instructions

- Keep customer-facing copy in natural formal German (`de-DE`).
- Never invent company facts, claims, references, testimonials, or contact details.
- Preserve draft and publication gates. Specialized tree work requires explicit capability approval.
- Concept imagery is not project evidence; retain the visible image disclosure.
- Never simulate a successful request. Confirm only after database persistence.
- Keep uploaded customer photos private, and never expose submissions through the public API.
- Use the project-local Node runtime through npm scripts. Run typecheck, lint, unit tests, relevant Playwright tests, and a build for substantive changes.
- No deployment or outbound test messages without authorization. No direct push to a protected main branch.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
