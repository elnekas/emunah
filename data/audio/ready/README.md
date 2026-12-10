# Reviewed lesson clips ready for Base44

This queue contains reviewed original-class excerpts. See the [audio register](../REGISTER.md) for current counts, completed lessons, and missing sections. Clips are **not live** until attached in Base44. The snapshot in `../section_audio.json` is a record of live data at export time, not a queue.

`manifest.json` identifies each clip by the existing `lesson_key#sordinal@lang` key. It records the final teaching heading, display label, recording language, ledger chunk IDs, exact source start/end times (seconds), measured MP3 duration, and SHA-256. The original recordings remain in Drive; only the excerpts are in this directory.

## Import (one operator at a time)

Run the dry run from the repository root (Node 20+ and ffprobe required):

```sh
node scripts/import-section-audio.mjs
node --test scripts/import-section-audio.test.mjs
```

For the authorized Emunah app admin, install the repo dependencies and set `BASE44_APP_ID` and `BASE44_ADMIN_TOKEN` securely in the process environment. Use an app **user** token with the admin role, not a public key or a service-role credential; never paste it into an issue, chat, code, or a shell history. Then run:

```sh
node scripts/import-section-audio.mjs --apply
```

Alternatively, use the existing authenticated Base44 project agent: give it this folder as input, ask it to upload each excerpt and insert the corresponding `SectionAudio` record under the manifest's exact key, with the direct HTTPS media URL as `clip_url` and status `verified`. Skip any existing key; flag duplicate or draft rows for review. Never use an entire Drive recording as a section URL.

The importer checks all live headings before the first write, skips existing verified records, refuses to replace drafts or duplicates, checks the uploaded audio before linking, and reads every new record back. If a media upload succeeds but linking fails, an unused asset may remain; inspect that asset and the section key before retrying. Do not run a second import concurrently or while the Base44 agent is attaching the same keys. After importing, open A01 in Spanish and A02–A03 in both languages and play the newly attached excerpts on the lesson page. No changes to the player or publication settings are required.

## Continuing the work

Use [the register](../REGISTER.md) for the current coverage. Open slots are not a claim that a suitable original excerpt exists for each one. Use teaching beats and coverage links to find candidates, match against the actual section heading, and verify the spoken language and both clip boundaries. Beat numbers alone are not reliable attachment keys.
