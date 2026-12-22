# Vayechi · seven aliyot · private production book

**Complete as text and staging preparation, not as seven films.** All seven traditional aliyot (Genesis 47:28–50:26, 85 verses) are written as English, Spanish and Hebrew narrative scripts. The 45 beats have verse ranges, actions, settings, cast and prop requirements. The optional inner reading for each aliyah is separate from narration. The PDF and the individual language markdown files are convenient reading copies.

## Use these files

- **Olam-Katan-Vayechi-stage-reader.pdf**: a cover plus 21 sections; tap verse labels for the passage. Each aliyah appears in EN, ES and HE. **stage-reader.html**, **reader-en.md**, **reader-es.md** and **reader-he.md** provide equivalent accessible text.
- **stage-book.json**: seven canonical ranges and frozen SHA-256 authoring records. **aliyah-1.json** through **aliyah-7.json** are authoritative narrations and plain-text scene directions.
- **stage-cue-routing.csv** maps all beats to the seven canonical setting configuration IDs in **native-and-assets.json**. Multiple IDs on A6's travel beat mark real changes of place, not a claim about a precise geographical route. The families share sets, e.g. Yaakov’s bedside recurs; a section of blessing poetry should not suddenly turn the household into a wildlife landscape.
- **native-and-assets.json** includes the original English native ledger as-is, the actual native cast and prop entries and inspected mesh facts, 24 cast/asset inventory records, reusable set candidates and precise gaps. Raw ledger quotations retain their original wording; all audience-facing material observes Hashem terminology. Translations and staging details are original and do not claim to document historical costumes or architecture.
- **timing-estimates.json**: central planning targets for the 21 future full-length clips, not rendered durations. The independent QA estimate shows a wider range with variation in performance. Measured pace was calibrated from a different sample, Vayeshev A1. Use natural beat-specific breathing and scene gestures, not arbitrary padding to hit a target.
- **existing-a2-cue.json**, **references/timing-crossing.json**, **references/previous-audition-review.md**: exact reuse map for the existing three-voice crossed-hands sample. All 12 single-language beat captions match the new full A2 script. Only that short 48:13–14 excerpt already has prepared audio: EN 19.17s / ES 18.62s / HE 21.51s. These are not A2 full-track timings. Hear a native listener's judgment before releasing HE; names and the original offscreen opening still need care. Do not duplicate the earlier renders.
- **qa/** includes primary Hebrew source/schedule comparisons, independent editorial corrections and verse-coverage checks, separate staging/timing limits, all script hashes and PDF layout verification.

## Preserve the story between cuts

1. Late-life Yaakov is in Egypt. Rachel’s roadside burial and the earlier encounter at Luz are recollections, not new scenes happening in the present. Machpelah is named later, not in the first oath.
2. In A2, Yosef's older sons are not toddlers. Yaakov's own **right** hand crosses to younger Ephraim; his **left** to firstborn Menashe. The sons stay put. The orientation is anatomical regardless of camera or RTL. In A3 Yosef tries to change this; Yaakov refuses. The existing private art and narration remain a starting point, not a device-accepted composite.
3. Keep family and narrator visible as appropriate in A4–6; the animal comparisons belong to blessing language, not actual attacks or transformations. Source-specific readings are attributed in separate commentary. The exact Sfat Emet citation in the existing ledger is **still unlocated**; do not imply a direct quote or verified work section.
4. Keep the 40/70/7 mourning periods distinct; do not sum them. The procession travels via Goren HaAtad and the sons bury Yaakov in Machpelah, then return to Egypt. In A6, the brothers *report* a message from their father. A7 contains Yosef's promise of support. His closed coffin is left in Egypt at the end of the book. No earlier Exodus or burial in Canaan.
5. Where assets are missing, show a grounded, respectful alternate or hold the shot. No age regressions, stock Ark standing in for Yosef’s coffin, or unapproved costuming. Preserve current native zoom levels, timeline, reader and HUD/camera/visibility when playback exits.

## Recovery and next gates

Earlier private archives are unchanged:
- Olam-Katan-Vayechi-source-and-art-candidates.zip · SHA-256 e67ad714206bafdd1e466c4846032450b7cfe40555c196eaa0c68bdc3f6b8cc2
- Olam-Katan-Vayechi-three-voice-audition-and-clock.zip · SHA-256 4c26b907b3ab26eec01b5036354914a21e4cdb564e44a913a7cbdca2cf1f1115

This archive contains no new rendered narration, film, game code, or publication. Keep A1 Vayeshev owner feedback and the public site's state separate. When integration is authorized, resolve portrait/cast gaps, lock the full-language voice tracks and align them to the corresponding beat IDs, then test performance, depth, titles, sound, framing and restoration on the existing native stages on iPhone. Use matched evidence rather than guessed timestamps.

Validate the complete private recovery set using `sha256sum -c SHA256SUMS.txt`. Source checks: `python qa/audit.py`; rebuild stage books: `python compile-stage-book.py`; rebuild reader (PyMuPDF) `python print-edition.py`; render QA (Pillow + PyMuPDF) `python qa/pdf-audit.py`; repackage `python pack-private.py`. Source files are read locally; there is no app deployment or voice call in these steps.
