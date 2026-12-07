# Emunah Curriculum Data & Audio Handoff

This directory contains an exported snapshot of the Emunah curriculum ledger, full lesson articles, verified section audio clips, and the manifest of all 39 full class recordings in Google Drive.

## Contents

- `data/ledger/` — Full JSON exports of Base44 entities:
  - `courses.json` (1 course)
  - `lessons.json` (24 lessons, including `section_visuals_en` and `section_visuals_es`)
  - `teaching_beats.json` (176 teaching beats)
  - `source_transcripts.json` (39 source transcripts)
  - `source_chunks.json` (1,070 source chunks with sentence ranges and lesson/beat routing)
  - `coverage_links.json` (1,070 coverage links)
- `data/lessons/` — Full lesson markdown articles (`<lesson_key>_en.md` and `<lesson_key>_es.md`).
- `data/audio/section_audio.json` — Current `SectionAudio` records (33 verified clips).
- `data/audio/clips/` — Downloaded MP3 files for the 33 verified section clips.
- `data/audio/source_recordings.json` — Complete index of all 39 full class recordings in Google Drive (with `drive_file_id`, `drive_name`, `size_bytes`, `drive_view_url`, and `mapped_lessons`).

## Why full class audio binaries are referenced instead of committed

The 39 full class recordings total ~1.09 GB (with individual files up to 84.5 MB), which exceeds GitHub's recommended repository size and 50 MB file warning threshold and can break Git sync. A local agent can download any needed recording directly from Google Drive using `drive_file_id` in `data/audio/source_recordings.json` (for example via Drive API, `rclone`, or `gdown`).

## SectionAudio Key Convention

Each section clip in the `SectionAudio` entity is keyed by:
`${lesson_key}#s${ordinal}@${lang}`

- `ordinal`: 1-based position of the teaching section in `section_visuals_en` / `section_visuals_es`.
- `lang`: `en` or `es`.
- `status`: must be `verified` to render on the live lesson page.
