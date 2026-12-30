# December 30 verified release handoff

The stable production app is [Emunah](https://ani-mamin.base44.app). Use the current Git main as the source of truth; do not restore older Atlas, stage rehearsals, or citation pilots. This handoff describes the public runtime, not private source archives.

| Production checkpoint | Scope |
|---|---|
| `8b402ceb0fe5e9341b38b26b1150722a2c4c2b91` | Six full-class Watch maps R041, R045, R046, R047, R060 and R061; existing recording-source mapping and timing overlays, Calendar Foundations reading, lexicon/lesson associations and visual layout changes. |
| `75b2604e34a4c6385f670a020ba22288349c8f84` | T38 B10 source-clock cues; bilingual A10 source distinction and exact matching runtime correction; Vayeshev A6 Bereshit Rabbah 85:2 reference; warm, evidence-specific chat protocol. |
| `f147ac1d8fa0ebb44597875a2f414d2f6844564d` | Expanded local-edition corpus: 20 sage scopes, 64,625 indexed references including exact source-only entries. Ordinary chat adapters, explicit study scopes and citations; preserve warm normal conversation and main's short follow-up question context. 595/595 integrated tests. |
| `9563b9626f17ae8d84d2fe3cda5b4ddee5a397a1` | Character story/inner narration controls on Adam, character and illustrated Reader profiles, independent of chat. 597/597 integrated tests and build. Published Dec 30 at 12:00 UTC. |

## Don't redo or regress

- Instinct's 350 English aliyah recordings and 42 profile recordings remain unchanged, along with the prior authored recordings and native stage geometry. Full 54-island wheel and Listen exit remain intact.
- The existing 21 canonical character profiles each have two English tracks (story arc and inner narrative), 42 total. Use the same catalog IDs from `public/olam-katan/media/instinct-en/catalog.json`; player `runtime/profile-recordings.js` uses one shared audio ownership lane and exact group-scoped identities, not fuzzy names or chat readiness. Seven decorated Adam labels now map to their canonical ID. Shared dossiers explicitly select a member. The larger Reader directory has 64 actor/group entries; 43 don't have a supplied dedicated recording and must not inherit another person's audio. Do not manufacture a track or claim broader coverage.
- Citation adapters use the supplied named edition and source IDs. The trusted agent instruction constrains authored-source scope; do not substitute other sources or books for an unavailable passage. Clearly distinguish a helpful reflection from documented text. Corpus coverage is not proof of every live model reply, nor that every sage in the roster has been expanded.
- Hold R042 timing until immutable identity of the current hosted recording is verified. Earlier illustrative pilots and local-only/incomplete animation assets are not production release candidates; do not replace the latest authored islands or imply rehearsal/diagram study is a fully narrated animation.

## Verification

`node --test tests/*.test.mjs` 597/597; Vite build passed. Focused native checks cover 54-parsha Adam labels and canonical character IDs, paired choices, exclusive playback lane, navigation carousel and exit/restoration. A separate deterministic lifecycle fixture verified player independence from chat, actor changes, stopping/ambient restoration, page hide and Reader mounting. Physical iPhone/WebGL and authenticated model reply remain independent checks. Test the ordinary Beit Midrash dialogue as a learner; for example, request a precise chapter of Derekh Hashem, ask a short follow-up, and inspect the actual offered citation without confusing personal reflection with text.

## Ramchal retrieval correction — later Dec 30

Production `425b1d9930c84674a815d88901182005a03a1246`, checkpoint `6b34f50d424b0a6bb9e077c4`, deployed at 12:14 UTC; 601/601 tests pass. A broad Creator question was understood conversationally by the model but the old resource selector returned two irrelevant index homographs for “bore” and could retain an unrelated prior reading. The updated selector treats high-confidence EN/ES/HE Creator overview questions as topical intent, supplying the actual six sections of Derekh Hashem I:1; distinct creation-purpose overview supplies I:2 §§1–5. Source-named study keeps the exact work/chapter and contextual follow-ups retain current scope. New self-contained questions may change topic; contextual follow-ups and authentic Hebrew evidence markers remain preserved. This fixes tested cases, not all corpus retrieval. Actual signed-in model response is awaiting learner feedback.
