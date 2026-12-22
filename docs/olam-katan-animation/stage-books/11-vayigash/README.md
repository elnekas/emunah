# Olam Katan | Vayigash production reader

**Private, source-checked preproduction, not an animated film or a website release.** The seven readings here run from Genesis 44:18 through 47:27. Each has six narrative beats, with complete English, Spanish and Hebrew scripts. Verse-linked narration and optional inner course interpretation stay separate. The new short titles are editorial: the native registry contains aliyah numbers, not these titles.

Start with **Olam-Katan-Vayigash-stage-reader.pdf** (22 pages, bookmarked, Hebrew RTL). The editable, small-screen text editions are **reader-en.md**, **reader-es.md**, **reader-he.md** and **stage-reader.html**.

## Source locks and stage use

| Aliyah | Torah range | What happens in this reading |
|---|---|---|
| 1 | 44:18–30 | Yehudah approaches the viceroy. His description of the father, the lost brother and the food journeys is a recollection, not a second journey onstage. |
| 2 | 44:31–45:7 | He offers to remain as a slave instead of Binyamin. Once attendants leave, Yosef identifies himself to his brothers, names the sale and speaks of preserving life. |
| 3 | 45:8–18 | Yosef asks them to bring their father. He and Binyamin weep together; then Yosef weeps over his other brothers. Pharaoh's instruction to load their animals comes here, but the wagons are not ordered yet. |
| 4 | 45:19–27 | The wagons and gifts go to Canaan. Seeing them is part of what revives Yaakov's spirit. His decision to go is not until A5. |
| 5 | 45:28–46:27 | Yaakov leaves for Egypt, stops at Be'er Sheva, receives reassurance at night, and sets out with the family. The list distinguishes 66 traveling descendants from the house of 70. Binyamin already has ten named sons. Do not render him as a young child. |
| 6 | 46:28–47:10 | Yosef travels to Goshen in his chariot. He embraces his father; five unnamed brothers later appear before Pharaoh. At 130, Yaakov blesses Pharaoh on arrival and departure. |
| 7 | 47:11–27 | The family settles; famine in Egypt brings successive exchanges of silver, livestock, land and service. Separate the priestly lands, the recurring one-fifth levy and Israel's growth in Goshen. No present Exodus or invented ethical verdict. |

**Native scene, not an unrelated replacement.** The 42 rows of **stage-cue-routing.csv** connect actual Torah beats to eleven proposed configurations of the existing parsha 11 stage. See **REUSE.md** for actual native roots, variant and age limits, legacy objects to hide and details of the main asset gaps. Plain wagons carrying households (A4–5) are not the chariot in which Yosef meets his father (A6). The native silver cup is decorative legacy material in this parsha: it does not become a new action. Names and free-form cast/props in the story drafts are production descriptions, **not** loadable Three.js asset keys. Resolve identity, pose, support and occlusion against the 24-record native/art inventory before implementing. No scene or new art has been rendered.

**Narrative ≠ interpretation.** The Torah does not narrate a Nile miracle in the audience at 47:7–10, a practical lesson on eglah arufah while the wagons arrive, an exact route or a cause-effect theory for the later enslavement of Israel. Keep exact Rashi, Ramban, Bereshit Rabbah and Mishnah references on their separate reading cards. Nine optional Yehudah readings are indexed by individual author and segment in **references/yehudah-secondary-reading.json**, never as the character's own unsourced dialogue. Generic native bibliography to Zohar/Maor VaShemesh, Sfat Emet or Rav Moshe Shapira is explicitly not a verified exact quote. **qa/source-gates.md** records the seven Hebrew ranges and staging guardrails; **qa/script-audit.json** locks the final bytes, verse continuity and language checks.

**Actual class vs future narration.** The existing Spanish class **PAR-R067** is 37:10 (2230.037 seconds). Its *own* Watch should follow the teacher's order and exact original audio. A separate intake identified 27 candidate visual intervals; this package neither changes nor publishes them. **references/teacher-recording-relationship.json** connects four teacher-class references without copying audio or private class transcripts. Do not use those timestamps as film captions or record synthetic lines in the teacher’s name.

**Timing** is planned, not synthesized. Full seven-aliyah estimates from prior Vayeshev voice clocks: English 7:53; Spanish 7:36; Hebrew 8:30. Individual planned performances approximate 62–80 seconds. **beat-planning.json** includes a local script and rough speech fraction for each semantic beat; audio clocks deliberately remain null. A3/A4 Spanish need intentional holds, while A7 Hebrew should avoid long unmotivated pauses. Time actual audio before trying to lock animation. No original audio or new voice recording is part of this kit. A prior Vayeshev A1 private device verdict is still pending; this preparation changes no branch or deployment.

## Verify or rebuild locally
- Extract, then check the included hashes using **sha256sum -c SHA256SUMS.txt**.
- **aliyah-1.json** through **aliyah-7.json** are the approved scripts, staging descriptions, discrete source anchors and source notes. **native-and-assets.json** is the frozen native-source digest plus production constraints; the exact source course text is distinct from our more detailed scripts.
- To regenerate from this copy: **python compile-stage-book.py**, **python qa/audit.py**, **python print-edition.py**, **python qa/pdf-audit.py**, **python pack-private.py**. The PDF scripts require PyMuPDF + Pillow; the remaining scripts use the standard library. PDF metadata IDs may vary on regeneration; verify the archived artifact's exact digest before editing.
- On future implementation: confirm age/garment versions and make ordinary wagon vs chariot and actual contact poses; stage on native roots, with hidden controls and camera/selection restored on exit. Render language clocks with actual TTS only after production approval; test each beat under pause, seeking, exit, pronunciation and a real iPhone. A written plan or artwork is never an integration test.
