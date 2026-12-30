# Instinct English narration: release and continuation

The complete source delivery for Olam Katan contains the following two products. Publication may proceed in verified batches. The checked-in catalog, not this inventory description, determines exactly which recordings are active in a given release. The first batch is Shemot, Vaera, Bo and Beshalach plus all 42 individual study recordings.
- One recording per aliyah for the 50 parshiyot other than Vayeshev, Miketz, Vayigash and Vayechi. Those four retain their existing narration and playback. Never route an English clip as an unlabelled Hebrew or Spanish recording.
- Two study recordings per supported individual character or group: the story arc and the inner reading. A shared archetype does not give one individual's recording to their partner. These are not character dialogue replacements or animation sprites.

The runtime inventory is `public/olam-katan/media/instinct-en/catalog.json`: a numbered parsha and aliyah identify a narration file, and the native profile ID plus `story` or `inner` identify a character file. `src` is relative to that inventory; durations are measured seconds, and SHA-256 is of the finished MP3 bytes. Keep recordings as delivered. Some are longer than the original design target. Do not truncate, change voice, or promise time-aligned visual actions without a checked score.

## When adding or correcting a delivery

1. Match the asset by parsha number and aliyah (1–7), or by individual profile and mode. Preserve existing authored stage art, narration, translations and playback where a new file is not a verified replacement. Do not use English as an automatic fallback in another language.
2. Compare original source checksums with the delivered MP3 files; check format, decode the complete track, and measure its actual duration. Add only final runtime files; never publish source archives, generators' account notes, editorial drafts, or private signed links.
3. Update the catalog. Check there is one asset per key, every relative path stays inside the media directory, SHA-256 matches the served bytes, and no duplicate track has been assigned to different people.
4. In the live entry point, try Shemot A1, another aliyah and a character profile with both recordings. Confirm playback stops when switching audience/character/parsha or starting another player, and that the older Miketz/Vayigash/Vayechi/Vayeshev experiences are still accessible. Exercise phone layouts and the Hebrew/Spanish language indication.
5. Spoken recording and synchronized animation are separate milestones. Do not invent movement or time cues from duration percentages. Match future cues to the actual spoken line within the correct aliyah before enabling them.
