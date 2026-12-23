# Ledger visual coverage

**Priority:** first. **Owner:** Sparky. **Workstream:** [GitHub #6](https://github.com/elnekas/emunah/issues/6). The recurring task produces and verifies visuals; it is not a status-only reminder.

## What counts

- A teaching point is the unit of work. Its original recording, if available, establishes what was taught and in what order. Locate the actual lesson section by heading and meaning; **beat number is not section ordinal**.
- Choose what teaches the idea: an explanatory diagram, a concrete illustration, or both. A title, decorative artwork, a list of labels, or a timed slide alone does not count for an explanation. Reuse an existing visual only after checking that it explains this specific point.
- Check the reading lesson, Lesson Watch, and each applicable full-class Watch occurrence. Use actual spoken anchors and the recording's edit map for highlights, never made-up equal intervals. Verify the public views and both language renderings where offered. If a display is not applicable, explain why; don't mark missing audio, missing art, missing homes or unreviewed intervals as done.
- One conceptual visual may serve multiple points or appearances if each match is separately checked. If a recording contains a distinct teaching idea absent from the ledger, add a stable key and lesson home first, then its visual; don't merge it away. Inventory-only, interlude, dialogue gaps and repeated passages must be classified rather than quietly counted as visual coverage.
- For each pass, check ownership on #6, pick unclaimed keys, then record here: point key, the concept explained, asset, matching lesson/section, source ID and original times, test evidence, and remaining appearances. Never include raw transcript dumps, participant information, unpublished private links, or credentials. Keep unclaimed independent points moving when another is blocked.

## Verified so far (December 11)

| Key | Visual and checked appearances | Still open |
| --- | --- | --- |
| `A04.B03` / `NV26.B31` | Full cup, water beyond the rim, and why Shalem is not a larger container. Lesson 4 §3 reading view and Lesson Watch; [Native #26 playback](https://ani-mamin.base44.app/?view=sources&source=EMU-NATIVE-2026-10-14-R26&t=2053.71) at ~33:08 edited; eight original-clock cue anchors. | Audit other occurrences before closing the point. |
| `NV22.b16` | The spies' self-image → assumed judgment → response, with feedback loop. Lesson 12 application and [Native #22 playback](https://ani-mamin.base44.app/?view=sources&source=EMU-NATIVE-2026-07-27-R22&t=1374.42) at ~22:53 edited. | Confirm all applicable appearances and localized UI before closing. |
| `NV22.b17` | Feeling unworthy → fending for oneself → hostility. Lesson 12 application and the following Native #22 Watch scene, verified via navigation. | Confirm all applicable appearances and localized UI before closing. |

An unchecked row means the complete audit is open, **not** that the point lacks any artwork. The baseline is a ledger snapshot, not a declaration that every recording has been indexed. Add new keys without removing unresolved rows.


## Current handoff (December 11)

- The historical first pass below was not design-approved. The course author supplied 215 Gemini diagrams and 102 illustrations for A01–A20. The bulk import uses the returned art and editable EN/ES labels. Scheduled follow-up focuses on missing live placement or recording cues, not regenerating the art.
- Track a returned asset by its brief ID (such as `A01-S02-D01`). Keep **received**, **quality checked**, and **verified live** separate. A match to a lesson section is not a claim that it fits a full-class recording; verify each relevant spoken example on its own.
- Start with Lesson 1. Review the exact bilingual meaning, check that the visual teaches the relationship without its heading, and test phone layout in the reading page and applicable Watch views. Maintain separate timing for lesson excerpts and full classes.

## Bulk return

- 153 canonical diagrams, 102 canonical illustrations, and 62 diagrams for existing class applications. All files are keyed by the public visual brief IDs.
- Canonical lessons reuse the art in reading and Lesson Watch by exact bilingual heading. Source Watch reuses the art on exact timed passages and mapped scenes, not broad topic-only title cards. Application diagrams go to their matching concept keys.
- Original media timelines are unchanged. Existing highlight IDs are not reused on different diagrams. The owner's bulk rollout did not require editorial reapproval of each drawing; matching and file checks are distinct from a full occurrence audit.

### Production-data wiring audit (December 11)

The audit loaded the current English and Spanish published articles and resolved **306/306** localized diagram placements, **204/204** localized illustration placements, and **62/62** application diagrams. There were zero heading or asset mismatches. Run `node scripts/audit-returned-art-wiring.mjs public-lessons.json` to repeat.

- **292 of 325** identified teaching scenes in the 12 drafted source-order timelines resolve to one of the imported diagrams.
- **209 of 261** exact timed passages in the other source timelines resolve to one of the imported diagrams. These are display occurrences, not unique assets or independently reviewed phrase cues.
- Next reconciliation priorities: Native #37 has nine known teaching placements without lesson homes; Native #22 has three, plus two unreviewed windows. Some correctly mapped passages use existing illustrations or other visual forms, so not having a returned diagram does not itself mean a missing lesson home.

## Returned artwork: verified trial

All 215 diagram IDs and 102 illustration IDs match the course manifest. The counts include 62 class-application diagrams. Matching a filename is not a completed review.

| Asset | Verified public views | More to check |
| --- | --- | --- |
| `A01-S01-I01` | Lesson 1 §1 reading page: portrait illustration decoded. | Original class use is not independently verified. |
| `A01-S02-D01` | Lesson 1 §2 English and Spanish reading, English Lesson Watch, and [T25 Spanish class](https://ani-mamin.base44.app/?view=sources&source=T25&t=887.9), where the audio advanced from 887.90 seconds and the figure decoded. | No phrase-level synchronization claimed; other original recordings remain open. |

## Historical first pass: 15 teaching points

- A04.B01–B02, B04–B08 (7 points).
- A03.B01–B08 (8 points). A03.B07 and B08 are taught with the same tree in Lesson 3 §7: the author’s complete branching map vs. the reader genuinely taking one branch. Confirm both ideas and all appearances rather than counting that drawing twice.
- Existing A04.B03 cup/ocean is not counted again. First pass prepares 14 distinct bilingual diagrams for 15 points. Matching full-class scenes can inherit these only if their exact canonical heading is verified. No new within-scene highlights are claimed until the narration is checked; not marked complete here.

**Live first pass (Dec 11):** All 14 new figures rendered on the public English reading pages. English Lesson Watch and Native #26 B30 were spot-checked; [B30 audio playback](https://ani-mamin.base44.app/?view=sources&source=EMU-NATIVE-2026-10-14-R26&t=1990) played at 32:05 edited with the action/essence diagram. Bilingual heading linkage passed tests; remaining localized/browser and recording-occurrence checks and phrase timing remain open.

## Ledger teaching points (176)

- [ ] `A01.B01`
- [ ] `A01.B02`
- [ ] `A01.B03`
- [ ] `A01.B04`
- [ ] `A01.B05`
- [ ] `A01.B06`
- [ ] `A01.B07`
- [ ] `A01.B08`
- [ ] `A02.B01`
- [ ] `A02.B02`
- [ ] `A02.B03`
- [ ] `A02.B04`
- [ ] `A02.B05`
- [ ] `A02.B06`
- [ ] `A02.B07`
- [ ] `A02.B08`
- [ ] `A03.B01`
- [ ] `A03.B02`
- [ ] `A03.B03`
- [ ] `A03.B04`
- [ ] `A03.B05`
- [ ] `A03.B06`
- [ ] `A03.B07`
- [ ] `A03.B08`
- [ ] `A04.B01`
- [ ] `A04.B02`
- [ ] `A04.B03` (first placement verified)
- [ ] `A04.B04`
- [ ] `A04.B05`
- [ ] `A04.B06`
- [ ] `A04.B07`
- [ ] `A04.B08`
- [ ] `A05.B01`
- [ ] `A05.B02`
- [ ] `A05.B03`
- [ ] `A05.B04`
- [ ] `A05.B05`
- [ ] `A05.B06`
- [ ] `A05.B07`
- [ ] `A05.B08`
- [ ] `A06.B01`
- [ ] `A06.B02`
- [ ] `A06.B03`
- [ ] `A06.B04`
- [ ] `A06.B05`
- [ ] `A06.B06`
- [ ] `A06.B07`
- [ ] `A06.B08`
- [ ] `A07.B01`
- [ ] `A07.B02`
- [ ] `A07.B03`
- [ ] `A07.B04`
- [ ] `A07.B05`
- [ ] `A07.B06`
- [ ] `A07.B07`
- [ ] `A07.B08`
- [ ] `A07.B09`
- [ ] `A08.B01`
- [ ] `A08.B02`
- [ ] `A08.B03`
- [ ] `A08.B04`
- [ ] `A08.B05`
- [ ] `A08.B06`
- [ ] `A08.B07`
- [ ] `A08.B08`
- [ ] `A09.B01`
- [ ] `A09.B02`
- [ ] `A09.B03`
- [ ] `A09.B04`
- [ ] `A09.B05`
- [ ] `A09.B06`
- [ ] `A09.B07`
- [ ] `A09.B08`
- [ ] `A10.B01`
- [ ] `A10.B02`
- [ ] `A10.B03`
- [ ] `A10.B04`
- [ ] `A10.B05`
- [ ] `A10.B06`
- [ ] `A10.B07`
- [ ] `A10.B08`
- [ ] `A11.B01`
- [ ] `A11.B02`
- [ ] `A11.B03`
- [ ] `A11.B04`
- [ ] `A11.B05`
- [ ] `A11.B06`
- [ ] `A11.B07`
- [ ] `A11.B08`
- [ ] `A12.B01`
- [ ] `A12.B02`
- [ ] `A12.B03`
- [ ] `A12.B04`
- [ ] `A12.B05`
- [ ] `A12.B06`
- [ ] `A12.B07`
- [ ] `A12.B08`
- [ ] `A12.B09`
- [ ] `A12.B10`
- [ ] `A13.B01`
- [ ] `A13.B02`
- [ ] `A13.B03`
- [ ] `A13.B04`
- [ ] `A13.B05`
- [ ] `A13.B06`
- [ ] `A13.B07`
- [ ] `A13.B08`
- [ ] `A13.B09`
- [ ] `A14.B01`
- [ ] `A14.B02`
- [ ] `A14.B03`
- [ ] `A14.B04`
- [ ] `A14.B05`
- [ ] `A14.B06`
- [ ] `A14.B07`
- [ ] `A14.B08`
- [ ] `A15.B01`
- [ ] `A15.B02`
- [ ] `A15.B03`
- [ ] `A15.B04`
- [ ] `A15.B05`
- [ ] `A15.B06`
- [ ] `A15.B07`
- [ ] `A15.B08`
- [ ] `A15.B09`
- [ ] `A15.B10`
- [ ] `A16.B01`
- [ ] `A16.B02`
- [ ] `A16.B03`
- [ ] `A16.B04`
- [ ] `A16.B05`
- [ ] `A16.B06`
- [ ] `A16.B07`
- [ ] `A16.B08`
- [ ] `A17.B01`
- [ ] `A17.B02`
- [ ] `A17.B03`
- [ ] `A17.B04`
- [ ] `A17.B05`
- [ ] `A17.B06`
- [ ] `A17.B07`
- [ ] `A17.B08`
- [ ] `A17.B09`
- [ ] `A18.B01`
- [ ] `A18.B02`
- [ ] `A18.B03`
- [ ] `A18.B04`
- [ ] `A18.B05`
- [ ] `A18.B06`
- [ ] `A18.B07`
- [ ] `A18.B08`
- [ ] `A18.B09`
- [ ] `A18.B10`
- [ ] `A18.B11`
- [ ] `A19.B01`
- [ ] `A19.B02`
- [ ] `A19.B03`
- [ ] `A19.B04`
- [ ] `A19.B05`
- [ ] `A19.B06`
- [ ] `A19.B07`
- [ ] `A19.B08`
- [ ] `A19.B09`
- [ ] `A19.B10`
- [ ] `A20.B01`
- [ ] `A20.B02`
- [ ] `A20.B03`
- [ ] `A20.B04`
- [ ] `A20.B05`
- [ ] `A20.B06`
- [ ] `A20.B07`
- [ ] `A20.B08`
- [ ] `A20.B09`
- [ ] `A20.B10`
- [ ] `A20.B11`
- [ ] `A20.B12`

## Additional lesson applications (63 placements)

- [ ] `NV22.b07` in A01
- [ ] `NV22.b08` in A01
- [ ] `NV22.b11` in A01
- [ ] `NV26.B05` in A01
- [ ] `DAAT.E02` in A02
- [ ] `DAAT.R01` in A02
- [ ] `NV26.B19` in A03
- [ ] `NV26.B21` in A03
- [ ] `NV26.B22` in A03
- [ ] `NV26.B16` in A04
- [ ] `NV26.B27` in A04
- [ ] `NV26.B31` in A04 (first placement verified)
- [ ] `NV26.B33` in A04
- [ ] `NV26.B35` in A04
- [ ] `DAAT.E01` in A05
- [ ] `Native-36.v07` in A05
- [ ] `R56.C01` in A05
- [ ] `R56.C07` in A05
- [ ] `R56.C08` in A05
- [ ] `R43.C04` in A06
- [ ] `Catalog-48.v05` in A08
- [ ] `Catalog-48.v08` in A08
- [ ] `Native-35.v10` in A08
- [ ] `Native-35.v14` in A08
- [ ] `Native-35.v15-gift` in A08
- [ ] `Native-35.v21` in A09
- [ ] `Native-38.v07` in A09
- [ ] `Native-38.v09` in A09
- [ ] `Native-38.v16` in A09
- [ ] `Native-38.v18` in A09
- [ ] `R56.C10` in A11
- [ ] `R56.C12` in A11
- [ ] `R56.C13` in A11
- [ ] `NV22.b16` in A12 (first placement verified)
- [ ] `NV22.b17` in A12 (first placement verified)
- [ ] `R56.C11` in A13
- [ ] `R54.C01` in A14
- [ ] `R54.C02` in A14
- [ ] `R54.C03` in A14
- [ ] `R54.C04` in A14
- [ ] `R54.C05` in A14
- [ ] `R54.C06` in A14
- [ ] `R54.C07` in A14
- [ ] `R54.C08` in A14
- [ ] `R54.C09` in A14
- [ ] `R56.C03` in A14
- [ ] `R56.C04` in A14
- [ ] `R56.C05` in A14
- [ ] `R56.C06` in A14
- [ ] `R56.C09` in A14
- [ ] `Catalog-48.v07` in A15
- [ ] `Catalog-48.v17` in A15
- [ ] `Catalog-48.v18` in A15
- [ ] `Catalog-48.v19` in A15
- [ ] `Native-35.v18` in A15
- [ ] `Native-35.v19` in A15
- [ ] `NV22.b15` in A15
- [ ] `R43.C01` in A16
- [ ] `R43.C02` in A16
- [ ] `R43.C03` in A16
- [ ] `T22.C01` in A18
- [ ] `T22.C02` in A18
- [ ] `R56.C02` in S01

## Source Library occurrence audit (68 catalogue rows)

Close a recording only when all teaching scenes are accounted for and tested. T14 shares audio with T13 and still needs a display check.

- [ ] `T01` — needs full spoken-order audit
- [ ] `T02` — needs full spoken-order audit
- [ ] `T03` — needs full spoken-order audit
- [ ] `T04` — needs full spoken-order audit
- [ ] `T05` — needs full spoken-order audit
- [ ] `T06` — needs full spoken-order audit
- [ ] `T07` — needs full spoken-order audit
- [ ] `T08` — needs full spoken-order audit
- [ ] `T09` — needs full spoken-order audit
- [ ] `T10` — needs full spoken-order audit
- [ ] `T11` — needs full spoken-order audit
- [ ] `T12` — needs full spoken-order audit
- [ ] `T13` — needs full spoken-order audit
- [ ] `T14` — needs full spoken-order audit
- [ ] `T15` — needs full spoken-order audit
- [ ] `T16` — needs full spoken-order audit
- [ ] `T17` — needs full spoken-order audit
- [ ] `T18` — needs full spoken-order audit
- [ ] `T19` — needs full spoken-order audit
- [ ] `T20` — needs full spoken-order audit
- [ ] `T21` — needs full spoken-order audit
- [ ] `T22` — spoken-order draft: 27 identified teaching scenes
- [ ] `T23` — 37 linked scenes through 29:59; remainder open
- [ ] `T24` — 66 linked scenes through the full runtime; exact citations and flagged passages still open
- [ ] `T25` — needs full spoken-order audit
- [ ] `T26` — needs full spoken-order audit
- [ ] `T27` — needs full spoken-order audit
- [ ] `T28` — needs full spoken-order audit
- [ ] `T29` — chronological diagram map published; three discussion windows remain flagged
- [ ] `T30` — spoken-order visual map published; three discussion windows remain flagged
- [ ] `T31` — 31 linked scenes across the runtime; 9 windows still open
- [ ] `T32` — 48 linked scenes across the runtime; 6 windows still open
- [ ] `T33` — 84 linked scenes across the runtime; uncertain discussion held
- [ ] `T34` — needs full spoken-order audit
- [ ] `T35` — needs full spoken-order audit
- [ ] `T36` — needs full spoken-order audit
- [ ] `T37` — needs full spoken-order audit
- [ ] `T38` — needs full spoken-order audit
- [ ] `T39` — needs full spoken-order audit
- [ ] `EMU-NATIVE-2026-11-03-R36` — spoken-order draft: 19 identified teaching scenes
- [ ] `EMU-NATIVE-2026-11-04-R38` — spoken-order draft: 19 identified teaching scenes
- [ ] `EMU-NATIVE-2026-11-03-R35` — spoken-order draft: 21 identified teaching scenes
- [ ] `EMU-DRIVE-CATALOG-48` — spoken-order draft: 18 identified teaching scenes
- [ ] `EMU-NATIVE-2026-07-27-R22` — spoken-order draft: 20 identified teaching scenes
- [ ] `EMU-NATIVE-2026-10-28-R31` — spoken-order draft: 19 identified teaching scenes
- [ ] `EMU-NATIVE-2026-10-14-R26` — spoken-order draft: 34 identified teaching scenes
- [ ] `EMU-NATIVE-2026-11-04-R37` — spoken-order draft: 39 identified teaching scenes
- [ ] `EMU-L26-R040` — needs full spoken-order audit
- [ ] `EMU-L26-R041` — needs full spoken-order audit
- [ ] `EMU-L26-R042` — needs full spoken-order audit
- [ ] `EMU-L26-R043` — spoken-order draft: 35 identified teaching scenes
- [ ] `EMU-L26-R044` — needs full spoken-order audit
- [ ] `EMU-L26-R045` — needs full spoken-order audit
- [ ] `EMU-L26-R046` — needs full spoken-order audit
- [ ] `EMU-L26-R047` — needs full spoken-order audit
- [ ] `EMU-L26-R049` — needs full spoken-order audit
- [ ] `EMU-L26-R050` — needs full spoken-order audit
- [ ] `EMU-L26-R051` — needs full spoken-order audit
- [ ] `EMU-L26-R052` — needs full spoken-order audit
- [ ] `EMU-L26-R053` — needs full spoken-order audit
- [ ] `EMU-L26-R054` — spoken-order draft: 36 identified teaching scenes
- [ ] `EMU-L26-R055` — needs full spoken-order audit
- [ ] `EMU-L26-R056` — spoken-order draft: 38 identified teaching scenes
- [ ] `EMU-L26-R057` — needs full spoken-order audit
- [ ] `EMU-L26-R058` — needs full spoken-order audit
- [ ] `EMU-L26-R059` — needs full spoken-order audit
- [ ] `EMU-L26-R060` — needs full spoken-order audit
- [ ] `EMU-L26-R061` — needs full spoken-order audit

### Native #22: consolation sequence
- Native #22 B20 (original 1901.12–1989.20 s) has a bilingual A12 §10 application. The repeated step stays the same height even when the viewer stops noticing it; setting a reference line makes the mismatch visible again.
- Native #22 B19 (original 1581.62–1901.12 s) has a bilingual A18 §2 application. The diagram keeps one reward fixed while changing the other, illustrating unequal treatment without presenting the class example as laboratory evidence.
- Native #22 B21 (original 1989.20–2136.70 s, edited 1988.16–2135.66 s) has a bilingual A12 §10 application. Its illustrated detour, pause and recalculation reuse the teacher’s actual GPS metaphor without claiming phrase-level timing.
- Native #22 B18 (original 1522.26–1554.10 s) has a Lesson 12 §10 application reusing A01 §7’s validated direct-awareness figure. The student’s translation question is retained in B18b (1554.10–1574.00 s) and mapped to A01 §7. B18c (1574.00–1581.62 s) remains unreviewed; the split does not change the known placement backlog.
- `NV22.b23`, original 37:58.10–39:19.94 (edited 37:57.06–39:18.90), is assigned to a bilingual Lesson 12 §10 application and shared diagram. It separates wrong turns from the continuing relationship that makes returning possible.
- [Vehi She’amda](https://www.sefaria.org/Pesach_Haggadah,_Magid,_In_the_Beginning_Our_Fathers_Were_Idol_Worshipers.5) has a source cue at 38:46.00 original / 38:44.96 edited. It starts at the English lead-in, not at the exact beginning of the Hebrew. The panel contains a checked Hebrew excerpt and independent translations, not a transcript of the class.

### Native #37: quieting a signal versus listening
- B23 (original 1221.94–1235.18 s) shows forced yielding distinct from trust, in a bilingual A09 §7 application. B23b (1235.18–1372.10 s), B25b and B26 (1497.22–1568.06 s) retain audio but are held as historical context, without lesson-diagram links. B30 remains the independently matched moral-compass passage; no instructional coverage is credited for the held windows.
- B19 (original 927.64–999.38 s) has an A09 §6 bilingual application on different ends behind similar actions. The jump begins after the Adam/earth setup at 936.50 s. The hiking metaphor is editorial; it neither retells B21 nor endorses general claims about animals.
- B33 (original 1909.54–1973.04 s) has a bilingual A09 §7 piano application: skill can be visible while fear is not. It covers the class’s practice example, not a second instance of B25’s comparison or advice on physical training.
- B25 (original 1397.44–1475.24 s) has a bilingual A09 §7 application. Identical climbs show the difference between forcing compliance and supporting effort. B25b (1475.24–1497.22 s) is a separately held transition into a historical digression; no audio is removed and no timing of figure highlights is inferred.
- B21 (original 1099.50–1183.22 s) has a bilingual A09 §6 application on embodiment and changing the material world. Its clay image is an editorial metaphor, not a claimed class quote. The earlier B19 passage is still independent.
- B12b (original 607.00–628.64 s) now has a separate A16 §5 figure: capacity to act against an impulse and the moral stakes of the choice are two lenses, not successive stages. B12 still covers the moving frontier.
- B40 (original 2399.58–2436.12 s) has a bilingual A09 §7 application using the existing horse/rider partnership diagram. This is the teacher’s reading of the morning blessing; the actual quotation remains earlier at 2392.34 s. The earlier Adam/adama passages remain independent.
- B36 (original 2089.76–2116.74 s) has a bilingual Lesson 9 §7 application and a shared branching diagram. It distinguishes three ways of shutting down a signal from the listening in B37 and the distinction between relief and care in B38.

### Source Library discovery
- Native #37 is listed under A16 for the two free-choice applications in §5. Native #22 is listed under A18 for the unfairness example in §2. These catalogue associations supplement the specific timestamp links; neither changes audio or scene timing.

### Audit counting rule
- The recording audit uses the same occurrence-binding rules as Watch and accepts either a shipped explanatory figure or its associated class artwork. A draft home, an unresolved span and missing canonical-scene verification stay separate. This is not a production playback check.

### Native #38: recap of choice through a book and a chessboard
- Split the former B06 at 454.00, 476.90 and 506.72 original-clock seconds after checking the edited audio transcript against its 191.40 s opening cut. The branching book (A03 §7) and conditional consequences (A03 §5) reuse their matching Gemini diagrams. The short opening recap and invitation to the students stay in the audio without a newly assigned visual. Added A03 to the recording catalogue.

### Native #31: spatial distance is not the question
- Independent listening of the public edit (15.55 s removed before this interval) puts the recap through original 1446.39 and the start of the answer at 1492.47. Between them, B13 asks what closeness could mean if Hashem has no location. A08 §3 anchors the bilingual two-rulers visual at original 1455.70, without assigning Hashem a place or preempting the answer in B14.

### Native #36: the two verbs and the sustaining stage
- Checked the three pending windows on the approved edit, with 32.30 seconds removed at the opening. B03 reuses A01 §7 around the teacher’s question about Ramchal’s paired verbs; the existing Hebrew citation stays at its original cue. B21 reuses A05 §5 for awareness of continuous support, B21c uses A02 §7 for the three dimensions in a next stage, and B23 uses A05 §8 for pausing the scene to notice present dependence. Two intervals of student exchange remain open, including the final gestation analogy; they are not counted as reconciled.
- B23d draws the closing gestation comparison separately (original 3237.94–3256.22, lesson A05 §8 jump 3241.50). The artwork distinguishes support from recognizing support; it does not endorse an etymology. B23b now ends before the explicit metaphor and remains open for its dialogue.
- In the two dialogue windows, B21b now shows the two views of the theater (original 2809.56–2825.40, A05 §5, jump 2816.32), and B23b shows trust tested by a new situation (3189.28–3218.30, A13 §8, jump 3213.9). The student prompts and adjacent, less clear exchanges play without forced links. Three residual dialogue intervals are flagged; they are not counted as completed teaching placements.

### T30: chronological timeline with explicit review holds
- The opening through original 937.27 s has 14 teaching scenes and one interlude. Existing excerpt and approximate topic timings remain after this cutoff until reviewed; unlike the opening, that tail is not counted as reviewed scene by scene.

- Extended the detailed map through original 1950.10 s (32:30): 25 linked teaching scenes so far, including 4 application occurrences. The two friends’ pact (A16 §7, jump 1253.10) and bowling impact versus precisely timed piano keys (A10 §5, jump 1824.20) have shared recording/lesson diagrams. The flavor versus commitment (A09 §5 at 1455.86) and skill versus direction (A09 §7 at 1657.00) reuses link back to A09. The opening question about cruelty is not treated as answered at 1122.77; the later portion still uses earlier excerpt cues.

- Mapped the final 19 minutes on the original audio clock. The boulder-to-dust substitution is in A03 §2 at 2074.13 and returns at 2343.42; the single selected piano key uses A04 §7 and the later distinction between cruelty and absent compassion reuses A04 §3 at 2554.70. A10 shows the ray and the enabling boundary separately. Final Q&A uses A04 §6 from 2999.02 to distinguish change within the relationship from revision of the source. Three windows, including the initial question, are marked explicitly (1122.77–1173.94; 2678.71–2728.99; 2934.14–2999.02); no speculative attribution or verse reference was added.

### T29: inner theater and how to hear a fear
- Reviewed the original clock through 953.78 seconds (15:54): 15 mapped teaching scenes, one classroom exchange awaiting further review, and one opening interlude. The three pulls (A17 §5, at 67.05) use the verified Pirkei Avot 4:21 excerpt, without treating the later psychological model as the wording of the Mishnah. One alarm in two settings (A16 §8, at 629.83 and 918.38) uses the same bilingual visual in both places; no treatment advice or statistical claim is reproduced. The latter portion keeps its prior cue map.

- Extended to the end of T29 with 15 more linked teaching scenes, for 30 total. B19/B27 (belonging and envy), B20/B26 (recognition versus monopolizing the stage), B24 (the teacher’s three axes), and B31 (varying the same coffee routine) have new shared lesson/recording graphics. The two Torah phrases cue at original 1392.85 and 1410.73; their class interpretation is marked separately from the verse text. Kept three discussion windows visible as unreviewed rather than turning clinical asides or a halachic discussion into advice or a ruling.

### T28: the imagined elephant and its maker
- Mapped 13 opening teaching scenes to existing A01, A02 and A04 visual sections through the transition to the Ramchal reading (original 1139.65 s). Distinguishes the world created for an elephant, the nested search through tree/forest/planet, and the author's appearance within the story. No classroom identities or historical judgments are added to the visuals. Two exchange/aside windows are held, and the earlier timing map remains available after the cutoff. Transcript-led mapping; later scenes and exact primary-source timings still need review.
- Mapped the remaining T28 material to 21 more teaching scenes, giving 34 across the class, including the A01 §1 loan-repayment application (original jump 1444.17), Ramchal’s opening words (1154.19), and the distinction between the stage, the observer and the theater that holds them. Six windows across the class remain explicitly unreviewed. No attribution inferred in the closing Q&A. Original class audio unchanged.

### T27: stained glass, “here” at different scales, and what numbers describe
- Opening through 1204.58 seconds has 14 teaching scenes mapped to existing A01, A02 and A07 assets. The Ramchal opening begins near 327.64; distinguish the class's reading of sham from the primary quotation. The clear-lens metaphor explains different clarity of reception, not a depiction of the divine source. The number example distinguishes a concept from one of its physical representations. Three earlier asides remain unreviewed and the tail retains its earlier excerpt cues.
- Extended T27 to the end: 20 additional teaching scenes, for 34 total, with eight discussion/uncertain intervals clearly marked. The cup changing owners reuses the existing A07 §8 distinction between the same object and a changed relationship (shared mechanism, not a second diagram). Brain signal vs lived thought maps to A17 §3 without treating correlation as proof. Present awareness maps separately from memory; A02 §7 presents the teacher’s application of the three dimensions; A05 §5 and A03 §§1–2 distinguish continuing creation and the class’s discussion of before/after. No unsupported biological, legal, or textual claim is extracted from the later discussion.

### T26 (Spanish): Avraham, the palace and making room
- Mapped the full class timeline without changing its audio. A20 §7 shares the new two-reading palace illustration; the verified Bereshit Rabbah 39:1 text jumps to original 1108.50. Its Hebrew term and the teacher's response to the fire are kept distinct. The scientific discussion, unverified simulation and parable attribution, and two classroom exchanges are held without on-screen claims.

### T31: the sea, the strait and a child's first limits
- Reviewed the opening to original 1002.46 s (16:42). Sixteen teaching windows use the existing A12 §1, §2, §4 and §5 assets; the English labels distinguish the literal journey from the teacher’s inner reading. Six intervals are flagged or marked as opening/transition, including the speculative timeline and a longer classroom exchange. The original audio is unchanged; no coverage credit for the unreviewed tail.
- Extended T31 from 16:42 to the end, with 15 more linked teaching scenes. The imagined chair has an exact A17 §4 home, the number and pen examples use A07 §7–8, and the terminal analogy is paired with A17 §2 without presenting it as neuroscience. The final theological source question stays open; the original audio is unchanged.
- T31 B28 and A17 §4 share a bilingual illustration of the chair passing from a drawing to a workbench to a physical object; the lesson links back to original 1222.10 s. This replaces the temporary text-only sequence and changes no timing or audio.

### T32: from Avraham and Sarah to Yosef and his brothers
- The opening 1123.23 seconds have 18 original-clock teaching scenes linked to A12 §1 and §§4–8. The course imagery follows the class from the narrowed horizon to the pit, then from the reluctant descent to a place where belonging can feel like comfort. The wide framing and extended discussion aren't treated as verified lesson placements. Retain previously published cues beyond the reviewed prefix; no audio changes.
- Extended T32 through original 2043.77 s (34:04): 16 more scenes use A12 §7–10 and A13 §4. The class moves from fitting a role to losing the purpose behind practical obligations, then to the pause that lets someone reflect. The traditional and historical examples requiring attribution stay open. Previously published cues after the cutoff are preserved.
- Reviewed the final stretch through the closing discussion. Fourteen further scenes link to A12 §8–9 and A13 §1–7. Two original-clock source jumps pair the teacher’s paraphrases with Sotah 11b:3 (1241.69) and 37a:3 (2369.16). The forced-work account and the sea account are distinguished from the teacher’s interpretation; the closing exchange about Avraham is not counted as a resolved match.

### T33: The Gift of Existence and the Work of Choosing
- Reviewed the opening through original 1469.06 s (24:29). 22 scene intervals link A02 §4, A04 §§1/3/7, A05 §§1/3/5/6 and A07 §§2/3/5/6. The progression follows the domino example, the independence of the sustaining source, the parts and stages involved in seeing, and the difference between a copyable landmark and absolute unity.
- Hold the naming discussion, brute-fact distinction and closing questions for further review. The tail retains previously published timings and is not counted as reviewed. No audio edit or new timed Torah attribution.

- Extended T33 to original 2434.33 s (40:34): 21 more scenes, 43 total. The bowling/piano contrast reuses the A10 limit figure. The sea-in-a-bottle comparison uses A08 §6 for the souvenir and §3 for connection to its source. Distinguish closeness by likeness from travel to a place. No new audio, no new attributed quotations; the later cues remain available.

- Extended T33 to original 3434.33 s (57:14): 20 additional scenes, 63 total. The sequence distinguishes dependent creation from the impossibility of granting independence, then uses the bread-of-shame story as a teaching parable, not an exact oral source citation. Keep the last part's prior cues available. No audio changes.

- Reviewed the final stretch of T33: 21 additional scenes, 84 total. A03 §7 illustrates the branching book at original 4496.33 s; A06 separates changed position from changed plan. Health, hardship, the Exodus attribution, and later reincarnation discussion remain open. No audio changes.

### T24: Panim, the portable sanctuary, and the two sets of tablets
- First 25 teaching scenes through original 1216.62 s (20:17). Same-language A14 §2 and A15 §§1–5 show the difference between direct encounter and seeing an essence, the threshold of waiting, the keruvim parallel, and the broken and second tablets. Traditional chronology, disputed interpretive details, and noisy student exchanges are held without claiming attribution. Existing timing remains after the cutoff. No audio changes.

- T24: 26 additional teaching scenes (51 total) through original 2165 s (36:05). The garment points to a role without exhausting the person (A15 §5); the imagined character cannot find its author by searching its world (A15 §7); the canceled flight demonstrates recognizing effects in retrospect (A15 §8). A15 §§9–10 show sustaining another and leaving room to return. This pass does not assign causes to hardship, promise liturgical outcomes, or assert exact textual attributions. The following section retains earlier cues.

- T24: reviewed the final nine minutes and linked 15 more teaching scenes (66 total). A08 §§5–6 illustrate participation and the bread of shame; A15 §§9–10 illustrate the angels’ objection, mercy beyond a transaction, and the distinction between understanding a relationship and predicting an outcome. A15 §1 recalls the opening question about seeing. No exact oral attribution was inferred from paraphrase. The translation aside and indistinct closing stay unmapped. No audio changes.

### T23: The Torah as a blueprint and the inner meaning of Egypt
- The first 19 teaching scenes follow the original through 1016.2 s (16:56). A11 maps person, cosmos and Torah; the plumbing example illustrates how the blueprint helps diagnose what cannot be seen. A12 shows a strait against the open horizon and the way harder work crowds out reflection. A16 and A09 illustrate the teacher’s symbolic and ethical readings without turning the aside into a general rule. Three passages are held; prior cues remain after the cutoff. No audio changes or new exact oral attributions.

- Extended T23 to 1799.19 s (29:59), adding 18 scenes (37 total). The outline of a vessel gives fluid a local shape; looking across the sea suggests, rather than proves, boundlessness. The bottled-water comparison, far shore, Pharaoh’s posture of self-sufficiency, and parking parable follow the recording. Menachot 43b:13 (paraphrase of tekhelet → sea → sky → Throne) and Ezekiel 29:3 (Pharaoh’s phrase) have timed references; the water/Torah contrast and tekhelet sequence need their own visuals. No audio changes. The remainder keeps older cues.

- Extended T23 to original 2608.57 s (43:29), adding 21 teaching scenes (58 total). A12 §§4–8 track the astronaut example, a difficulty mistaken for a verdict, Yosef from the pit to governor and provider, and comfort hardening into identity. A13 §1 separates daily setbacks from deeper crisis. The retelling and its inner reading remain distinct; personal asides and uncertain passages are not illustrated. No audio changes or new attributed quotations.

- T23 was reviewed to the end (55:16). The closing sequence shows how routine can preserve action while losing intention, prayer makes room for reflection, and the sea changes from barrier to passage. For the mappable lesson points, A12 §§1, 5, 7–10 and A13 §§1–2, 4, 6–8 now follow the spoken order. Uncertain asides and attributions remain explicit holds. No audio changes.

### T21: Purim and the Hidden Direction of History
- Reviewed the Spanish opening through 1049.45 s (17:29). The calendar contrast, two Eden questions, inverted letter order, spies’ self-image, and the familiar mall are illustrated in spoken order. A11 covers the architectural analogy, A15 the encounter with a limit, and S01 the two scriptural echoes and loss of orientation. A historical aside, leaders’ motives, and an uncertain etymological claim are held. Prior cues remain after the cutoff. No audio changes.

- Extended T21 through 1694.68 s (28:15), adding 21 timed teaching scenes, 43 total. S01 §§2–3 distinguish a shifted frame of reference from a change in identity. The visible crown and veiled arch illustrate Ester's public position and undisclosed identity. The differentiation does not dismiss actual external harm or imply that teshuvá and prayer are irrelevant. Prior cues remain after the cutoff. No audio changes.

- Reviewed T21 through the closing (36:51). The final 19 teaching scenes contrast loss of home with loss of a sense of identity, trace the change in perspective at a joke's punchline, and distinguish responsibility from control over the outcome. The same event positions in both panels make it clear what the ending changes. No audio changes or new timed source attributions.

### T25: The Inner Stage and the Sanctuary in Time
- The first 23 mapped teaching scenes extend through 1131.89 s (18:52). A01 distinguishes an object from what sustains it, conditional trust from verified repayment, the outer scene from its voice-over, and sensations from processed knowledge. The final rice example distinguishes judging by sight from calculating with quantities already known. No authorship claim is made from the language aside, no exact Torah excerpt is newly attributed, and no audio changes were made. Prior cues remain beyond the cutoff.

- Extended T25 through 1955.11 s (32:35), adding 23 A01 teaching scenes. The class moves from limits of the senses to three ways a conclusion can go wrong, then clears the inner stage to distinguish its changing contents from awareness of being present. Earlier artwork is reused. Sensitive examples and claims about bodily location are held. No audio changes or new attributed quotations.

- Reviewed T25 through 44:02. The final 26 timed scenes connect Hamakom and the inner stage (A01) to A14's sanctuaries in space, time, and person, then to the portable sanctuary and the pause before prayer. The separate discussion of bereavement remains unillustrated rather than framed as a generic lesson. The quoted Exodus fragment near 2609.36 is a source-review candidate, not newly attributed in this release. No audio changes.

### T19: Presencia humana y el ascenso del alma
- Reviewed the first 17:47 of the Spanish recording. Twenty-one mapped scenes follow S04 §§1–4: a shared corporate provider, redirected motion on a belt, projected surroundings, a delegated avatar, access loss and a parallel community. Seven custom diagrams show the mechanisms in the explicitly fictional dream, not predictions. The physical scene persists when digital visibility is lost. Speculative dialogue is held; older cues remain after 1067.27 s. No audio changes.

- Extended T19 through 32:00.75 (21 additional mapped scenes, 42 total). S04 §§4–6 connect the discussion of mediated access to a second dream, differentiating physical intensity, restraint, the boundary and invitation to cross, and melodic communication. Six scene-specific diagrams depict the dream; it is not presented as prediction, clinical guidance, or an attributed Torah account. Prior cues remain after 1920.75 s. No audio changes.

- T19 reviewed through 52:06.45 (65 mapped total). The closing S04 §§6–8 scenes show how the intermediary crosses in both directions, how a trait is moderated in the dream, and how an ordinary errand reconnects two people. Berakhot 34b:22 is timed to the Spanish paraphrase at 2248.57 s; the dream reading is distinguished from the Gemara. Unclear attribution and later speculation remain held. No audio changes.

### T18: Exile, practiced responses and the clay vessel
- Reviewed to 26:41.46; 27 timed scenes in S03 §§2–4. Seven diagrams cover diaspora as two paths, growth directed by intention, coordinated construction, repetitions turning into habit, asking forgiveness, clay fixed by firing, and the capacity of different vessels. Mishnah Yoma 8:9 is timed to the oral paraphrase at 1116.48 s; exact sources for the anger remarks remain held. Opening historical and geopolitical claims are not presented as verified; the future setting is explicitly a dream. No audio changes.

### T17: Seeing more than what we criticize
- Reviewed through 24:45.55; 37 mapped in A09, A12 and S03. Three new diagrams cover responding within limits, giving and receiving care, and testing labels. This retelling reuses T18 dream diagrams at independently timed points. Leviticus 19:18 is timed; exact Ramchal and anger references remain unconfirmed. No audio changes.

### T16: How Giving Becomes Love
- Opening through 1116.81 s; 26 scenes in A20 §§1–2. Six diagrams distinguish restraint from action and show the first four tablet pairings as the teacher’s framework. Shabbat 31a:6 and Lev. 19:18 timed to the spoken renderings. Abarbanel and later sensitive asides are held; older cues remain past the cutoff. No audio change.

- Extended T16 through 38:45.86, 55 mapped total. A20 §§1–2, 4–5: fifth pairing, same cup before and after the request, envy versus wanting something similar, five protected aspects of dignity, and giving rather than receiving as the route to love in this class. Six new diagrams and verified Kiddushin 31a:11 at the Hebrew quotation. Family/legal specifics, etymology, and older audio remain untouched; legacy cues continue after the cutoff.

- T16 reviewed through 51:55.43 (82 mapped total). A20 §§2–8 and 12 distinguish exchange from a freely offered gift; reciprocity belongs to the ongoing relationship, not a debt entered for each coffee. The conclusion separates doing something to produce a result from knowing it may have a result. Five diagrams; unresolved story attribution withheld. No new source attributions or audio changes.

### T15: Ten Commandments, Five Kinds of Dignity
- Reviewed through 34:37.61 (40 mapped in A20 §§1–2). Reuses the related class’s five-pair framework with independently matched timestamps, plus three drawings for the Creation symbols, the car example, and actively protecting a neighbor. Four verified primary sources are timed to their spoken cues. Specific rulings and contemporary discussion remain held. No audio change.

### T11: A Vast Universe and a Personal Mission
- Opening to 14:39.14 (19 mapped in A08 §8 and A02 §§2–3). Six diagrams separate functional importance from size, distinguish scarcity from use, and frame apparent vastness without asserting scientific quantities. The unfinished tail retains older cues. No new Torah attribution or audio changes.

- **Dec 23 15:02 Jerusalem reconciliation (native current source, not a new release):** T11 now has 52 contiguous intervals covering 0–1677.55 s in `src/data/recording-t11.js` (44 mapped, 3 noninstructional, 5 unreviewed). Existing 10 concept keys all resolve to checked tracked SVG files. Later passages include B38–B43 filtered revelation with physical optics correctly framed as analogy (A02 §4), B44 knowledge of gifts versus essence (A05 §7), B45–B48 receiving versus reflecting/emitting/contributing (A08 §§3,7), B49/B51 mission and responsibility (A08 §8). Exact bilingual A02 red-car and A08 light-paths/benefit applications already exist; do not redraw them or duplicate mapping. Compared public ledger source chunks T11-C010–C014 with those teaching concepts. Current Base44 source HEAD `33569c1cccfe053d557cb2155213d4d48b944650`, 26 targeted coverage/recording-first tests passed, all 10 paths exist. This is a code/evidence reconciliation, not a fresh hosted or audible playback test. Five unreviewed intervals remain explicitly open; source timings and raw audio unchanged.

### Dec 23 15:30 Jerusalem — effective recording-to-lesson gap census
Current native source HEAD `33569c1cccfe053d557cb2155213d4d48b944650`; existing source films export 58 catalog keys, including T14's explicit duplicate timeline of T13. 3,106 raw beat rows: 2,456 mapped, 175 `ledger-gap`, 338 `unreviewed`, 137 other/noninstructional. Reproduced the exact runtime reviewed-application key logic in `src/lib/recording-first.js` using `lessonLedgerAdditions` plus `additionalOccurrences` with source/beat/concept and source-clock validation. All 175 raw gap rows now resolve to reviewed application homes in current code. Do not treat raw gaps as 175 still-unwritten lessons or automatically mark all their visual/playback QA complete. There are still unresolved audio spans, canonical heading and actual learner coverage checks, and source videos lacking a full film. The 26 focused existing tests pass.

**Next full-film review set, distinct from the above:** T03 and T07 (English recap/dialogue-like recordings in legacy ledger; verify their source type before describing them as teacher-led original lessons); R041, R042, R045, R046, R047, R059, R060, R061. These ten catalogue IDs have no complete `recordingFilms` entry. R059 has two explicit existing source-aware cue refinement modules, and R060 already has an existing source-clock A14 §6 window at 3059.48–3134.24; do not recreate those. The other eight lack entries in `sourceWatchTiming`, but may have ordinary lesson topic/fallback views. This is not a claim of no visible art. Prioritize next teacher-led recording with accessible original/ASR; preserve source audio and exact timestamps. R061's class overview is not enough for full timed reconstruction. Verify original source availability first, and no repeat public upload while the Lexicon publisher is blocked. All figures remain in current private source code; no new deploy/playback was claimed here.
