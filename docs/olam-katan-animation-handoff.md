# Olam Katan animation — recovery and continuation handoff

**Status: 22 December 2026, 13:42 Jerusalem.** This is a reproducible work register for Emunah contributors, not a claim that the animation is deployed. Start at [COORDINATION.md](../COORDINATION.md). The native [Olam Katan](https://ani-mamin.base44.app/olam-katan/index.html) is the only current Atlas implementation.

## Product requirements

- Animate the characters on the actual existing 3D parsha/aliyah stages, adapting scenery/props only where choreography needs it. The earlier video capture is a prototype, not the intended experience.
- Keep the Adam → Olam → stage/character zooms, illustrated Reader, Insights and original character chat. User can tap actual artwork. Keep the camera, click targets and navigation; don't add another standalone Atlas or overlay video.
- Preserve native visual style (rounded 3/4 isometric artwork, canonically appropriate costume, stable feet/pivots, full bodies, no floating head tags). Flat usable props are fine. Walk/idle/gestures/sit/sleep or riding and scene-specific actions as appropriate.
- All narration follows sourced Torah narrative, with any interpretive material separately sourced. Use Hashem; do not invent dialogue or commentary. Spoken narration EN/ES (KittenTTS 2 Pico) and HE (BlueV3); prebaked audio is the timing controller, not frame counts. Pause, scrub, replay and language switch must preserve the correct beat. Preserve the existing ambience/music setting and mobile layout.
- Keep separate counts for actor costume variants, persons, props, and mefarshim. Existing sprites: **36/36 original native costume variants, 38 packed atlases/303 frames including camel and sheaf props**. 618/618 native actor placement resolutions across 378 aliyah states verified in offline checks. 2,619 texture/anchor/action checks in the initial pack. Levi, Gad and Asher gait still need polish; Dan walk refinement produced separately and needs integration recheck. 33 Reader entries lack dedicated art (including composite entries); backlog distinguishes them and commentators. Don't regenerate existing sprites or pretend all 54 portions are choreographed.
- Independent review before release. Real iPhone interaction and audio playback are still outstanding. No public animation release yet.

## Current production baseline (do not overwrite)

Main Base44 app: Emunah / Ani Mamin. Published [main](https://ani-mamin.base44.app) at checkpoint `6b2a60c6fc9204138df17519`, commit `2a88a4604034ac07b99f9d09a646551ac1a117a5`, 13:37 Jerusalem. The new weekly entry uses browser civil date and Israel/Diaspora setting, preserves explicit links, handles holidays and doubled portions. 125 tests and build passed; exact public runtime assets verified; public entry resolves Vayechi this week. It is separate from animation. Native chat citation fixes and the existing Emunah Watch production data must remain intact.

Working branch: **Base44 `olam-native-stage-animation`**, created from that exact checkpoint. It is private and not merged. Scope Vayeshev first (parsha 9, first aliyah stage, Genesis 37:5–8); public baseline deep link: https://ani-mamin.base44.app/olam-katan/index.html?inside=1&entry=parsha%3A9 . Native floor/scenery remain; replace young Yosef's existing in-scene cutout rather than displaying a separate demo. Existing Three runtime entry files are `public/olam-katan/runtime/open.js`, `part-6NYE7JF7.js`, `part-4MVUQFOT.js`. Avoid modifying generated chunks broadly: check exact original hash/anchor, add a small explicit adapter and protect original rendering when no animation is active.

## Pilot media transfer — completed, private staging only

The media-only ZIP was uploaded to the app media library with user approval. Public course asset: [Olam-Katan-Vayeshev-media.zip](https://media.base44.com/files/public/6a538c6ad7d66ed159a69707/25374b72acfd8fd705ae67dfab671742_Olam-Katan-Vayeshev-media.zip).

- Archive 795,108 bytes; SHA256 `ab23b2b51c97d667894caf6309bb04b588c9f62815b681a50160264f8bdfb668`.
- Exactly five files below; ZIP CRC, SHA, size, safe regular-file paths and signatures verified. Extracted into **private working branch** at `public/olam-katan/assets/animation/vayeshev/`, not yet wired to main. A contributor should check whether these files already exist and match before importing again; do not duplicate the media asset.

| Relative filename | bytes | SHA-256 |
|---|---:|---|
| yosef-coat.webp | 76600 | 023f87e6c83734ee39759ad6c7f3a7b70ff06d0452194f84dd3e0fb59db495b6 |
| dream-sheaf.webp | 137712 | c5e742e3785cf63002f9c3e759b5a5df6bca3cc575e7d8e17b7305f1bb37fcc7 |
| audio/en-pilot-narration.mp3 | 167372 | 7bd9e10107096aff529e22381037481cf675fcfedd6e5148d8d011dc0cbc979f |
| audio/es-pilot-narration.mp3 | 205964 | 8f0e23eb9d34230265a9d220e72ba5dd0a9e81444fdee8135592b469aaa100fc |
| audio/he-pilot-narration.mp3 | 206828 | af537d1b40af5f79c12335b4a84c6770fb214bc4abb9b835cba009fc4e1787b3 |

Narration pilot lengths EN 13.87s, ES 17.07s, HE ~17.14s; all existing MP3s contain audio. Subject: dream sheaves rising and bowing, not a historical scene in a field outside the dream. English video demo decoded AAC at -16.4 LUFS and was delivered separately as an MP4; standalone MP3s and stereo version also delivered after iPhone playback appeared silent. Do not mistake the silent full-cast motion rehearsal for a narrated scene.

## Build and verification workflow

1. Check branch current head and `git status --short`; preserve unrelated newer changes, including weekly landing. Check exact changed paths. Use one writer and publisher; do not export sign-in tokens, credentials or private links.
2. Complete the native renderer adapter, choreography/timing manifest, and visible in-stage play/pause/seek controller. Native Vayeshev stage has Yaakov and young Yosef's coat, existing scenery; do not blend dream props into non-dream scenes at other aliyot. Verify integration uses only native scene graph and actual sprite atlases. Release assets, code, and tests together or not at all. The code patch is being assembled separately and is not yet applied as of this handoff.
3. Execute `node --test tests/*.test.mjs` and `npm run build` against a scratch copy of the branch before integrating exact files. Check sprite atlas bounds/alpha/feet, actual Three constructor, per-language audio timing, stage exit/reset, no fetch every frame, and all native entry/zoom/Reader/chat regression tests.
4. Open ordinary Base44 editor preview for the branch. No signed preview link or account credential export. If preview cannot be independently tested, mark it pending; don't claim released. Owner test on iPhone: enter Vayeshev; play EN, ES and HE; pause mid-bow; tap Yosef; open and close Insights; resume; scrub back; verify stable feet, no narration drift, camera/scene stability, and that selecting another stage resets/cleans up the animation. Test Reader fallback and explicit parsha/character routes. Branch preview is not production.
5. After authorized release verify current main merge diff against latest main and public actual playback; update this handoff with checkpoint, commit, exact scene coverage and what's left. If unavailable, preserve working branch and notes; choose another independent task instead of rolling back unrelated work.

## Recovery and next steps

- Native-stage adapter/cue team is working now. Next handoff should include exact file list, script command, keys/timestep and test result. No more standalone movie design.
- Complete Vayeshev in-world pilot first, then scene-by-scene cover the rest of the actual aliyot; prioritize current weekly parsha once pilot is verified. Continue missing art separately by claim. Do not mark a scene complete merely from having actors.
- Broader cast-pack (38 atlases) is offline/packaged, and task owner should archive actual reusable textures and manifests in Git or a stable approved project asset store before wider rollout. Keep source and media provenance, rights and audio model attribution. The five-file pilot archive is independently recoverable now.
- The existing weekly-entry feature is already live. No changes to chat/local corpus or other courses are needed for this animation lane.

## 13:47 Jerusalem — private native animation integrated

Private Base44 branch `olam-native-stage-animation`: checkpoint `6b2a62f12f294c4f1edcc9f0`, commit `dc35365f7c9492bf0586654575e5da8272686b7e`. Readback confirms exactly the 5 media files, manifest, 3 new native runtime modules, guarded original renderer hook, implementation doc, 4 scripts/locks and app regression test. 126 app tests/build, 21 native-host fixture assertions using real Three geometry, and 303 formation phases with verified obstacle clearance passed. Mobile transport relocation and three-language audio clock tested in fixtures. Actual iPhone interaction/audio and WebGL rendering still need owner verification. Anonymous branch preview returns HTTP 401; owner has ordinary editor-branch preview instructions. **Production unchanged since weekly-entry release; do not publish as a workaround for private preview authentication.**

### Complete cloneable recovery code

[recovery-files.json](olam-katan-animation/native-vayeshev/recovery-files.json) at commit `f9d8cb0227201fea8ed29b7f31f388d9b8c40c93` is the complete portable 14-file UTF-8 recovery kit: exact source text map, native hook installer, media/integrity locks, mobile and rollback instructions, independent tests, roster retrieval instructions. SHA256 `2109f45e73f91baf624f071c824608346b8f216231343074b37e263b12ae9341` (89,244 bytes). Reconstructed from original app source and weekly module, tested twice and verified all 5 media. To recover from the Git checkout:

```sh
python3 - <<'PY'
import json, pathlib
source=pathlib.Path('docs/olam-katan-animation/native-vayeshev/recovery-files.json')
root=pathlib.Path('native-vayeshev-recovery')
for name, content in json.loads(source.read_text()).items():
    rel=pathlib.PurePosixPath(name)
    assert not rel.is_absolute() and '..' not in rel.parts
    out=root.joinpath(*rel.parts)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(content, encoding='utf-8')
PY
cd native-vayeshev-recovery
# APP is an existing private Emunah integration checkout; MEDIA_ZIP is the approved archive above.
node recover-source.mjs "$APP"             # dry-run locked source checks
node recover-source.mjs "$APP" --apply     # idempotent install
python3 verify-extract-media.py "$MEDIA_ZIP" "$APP/public/olam-katan/assets/animation/vayeshev"
node verify-media.mjs "$APP/public/olam-katan/assets/animation/vayeshev" media-lock.json
node run-regression.mjs "$APP"
```

If media already exists, verify in place rather than re-extract. Full broader roster pack `Olam-Katan-native-sprite-pack.zip`, 7,671,285 bytes SHA256 `f84458d22be0596bf3691cfd1bf559e47cbe69fed150aaa57aff2508091f0445`, is in the owner's project Library; direct project archive remains a separate task. Preserve current 36 costume variants, do not regenerate them; next chapter begins after the owner tests the actual native scene.

## 13:55 Jerusalem — Vayechi next native cue, preproduction only

[Portable Vayechi source and design plan](olam-katan-animation/native-vayechi/preproduction-docs.json) (8 text files; commit `a6f07962f297a24430475de1e685275edd294efe`, SHA256 `d96fd5567a143de19a915198587c7d856c8f2914e0af9694ce159f6b0dc3a3e6`). Use the same JSON unpacking procedure above. Exact source Genesis 48:13–14, Vayechi native stage 12:2 (aliyah index 1). Yaakov's right hand on Ephraim, left on Menashe; do not move the sons or preempt Yosef's objection in 48:17–22 (aliyah 3). EN/ES/HE four-beat narration draft, existing Egyptian viceroy Yosef, reference-derived Yaakov crossing and reaching poses, two distinct adult-proportioned sons' provisional designs and grounded bedside support. Static contact and intermediate pose visual tests passed; continuous motion and final narration recordings not done. Existing viceroy walk contacts too similar, so begin scene already arranged; don't slide figures. Owner's Library portable source/art ZIP `Olam-Katan-Vayechi-source-and-art-candidates.zip` 1,155,411 bytes (40 files), SHA256 `e67ad714206bafdd1e466c4846032450b7cfe40555c196eaa0c68bdc3f6b8cc2`. Use this instead of regenerating the artwork. No Base44 branch or production edits for Vayechi. The user reports Base44 preview and direct public Olam Katan freezing on their device; public site/assets, branch status and independent public Reader were healthy from cloud. Device Reader test pending; don't assume an outage or ship a workaround without actual verification.

## 14:04 Jerusalem — Vayechi trilingual audition and audio clocks recorded

[Audio recovery docs](olam-katan-animation/native-vayechi/audio-recovery-docs.json) (8 files, commit `66d73d51b16d9d74951176453ab07cceb0c8776d`, 52,372 bytes SHA256 `566a0408f7f29b276abb70e0acd68231d39fd2eb4ab2b53ee28cb25d8916d907`), includes selected takes, actual sample-clock and motion-timing manifests, ASR review, reproducible assembly/derived timing scripts. Unpack the same way as other portable doc maps. Owner Library recovery kit exact filename `Olam-Katan-Vayechi-three-voice-audition-and-clock.zip`, 3,819,795 bytes SHA256 `4c26b907b3ab26eec01b5036354914a21e4cdb564e44a913a7cbdca2cf1f1115` includes 12 beat masters. EN Eleanor 19.17s, ES Pablo 18.62s, HE David 21.51s; all 12 beat source/track hashes checked, final files decode with headroom, clean-temp regeneration byte-identical without models. ASR did not find any right/left reversal but phonetic proper names need listener review; HE opener and “firstborn” require native review before release. Keep original masters, no generic synthetic quote or invented dialogue; preserve locale's own time and switch by beat fraction. These are auditions only. Review actual chosen voice, native actor contact, phone playback and applicable model/voice attribution/licenses before any release; no bundled model weights, no Base44 changes. Technology works locally on CPU; no paid calls made.

## 14:09 Jerusalem — owner test and revised scope (latest)

The owner could open the actual private Vayeshev pilot; interface/focus, missing brothers, insufficient apparent sprite animation, and short duration were not accepted. The complete new [full-aliyah cinematic production contract](olam-katan-animation/FULL-ALIYAH-PRODUCTION.md) is now the authority (Git `173315ba564407803c72f5c879828a9cce7d7def`). Full summary first (1–1.5 minutes per aliyah, 7–10 minutes/parsha), extract cast/locations/props/actions; construct actual native stage scenarios and use script-driven actors and props; on Play center and clear interface; rotate stage toward meaningful new setting; restore controls on exit. First revise all Vayeshev 37:1–11 with brothers present, both dreams and responses. Team active across scripture/script, native camera/HUD, family cast/actions, locales/audio, and independent QA; no further Base44 writes yet. Previous short pilot is rollback reference, not accepted completion; Vayechi assets preserved but not next release. Maintain app's current three-zoom experience and weekly setting; no publish until revised scoped test.

## 14:30 Jerusalem — full Vayeshev aliyah 1 revision privately staged

Source: Genesis 37:1–11; eight sourced beats (family, pasture/report, coat, brothers' response, sheaves and celestial dreams, father/brothers response). Actual native 3D director temporarily clears HUD, centers/frames scene, transitions settings, uses appropriate cast and sheep/props, restores stage/camera/controls on exit. 21 media files (18 WebPs + 3 MP3s), EN 72.205s / ES 70.260s / HE 77.757s. Media-only project asset was approved and imported: [Vayeshev full aliyah media ZIP](https://media.base44.com/files/public/6a538c6ad7d66ed159a69707/def1f9e5055acfb99a047d03a2c81989_Olam-Katan-Vayeshev-full-aliyah-media.zip), 4,547,481 bytes SHA256 `ba92850ef02e4b5bb354fda7d67cb25b056f9a5fec3ab27b3a1242789cef7e76`. Do not re-upload. Private branch `olam-native-stage-animation`, runtime checkpoint `6b2a6bf939541c61155a2f81` / `7bf3b12d5d2f9476520aa1bd89163fc84606401a`; final independent test checkpoint `6b2a6c67fce4620dc8fcfebd` / `b56d1e9b47a367e0b6dc42f496db6a366ddd4ed2`. Installer dry run and two idempotent installs, all 21 media digests, 132 full app tests, production scratch build and 576 actual Three fixture states passed (3,192 projected sprite bounds, zero clipping, min 16px margin and no pair-overlap warning over 28% on tested layouts). This is fixture and projection QA, not verified real iPhone/GPU playback. Owner sent private preview link; wait for actual owner verdict. No production publish. Three outer asset-query cache keys were invalidated without changing loader behavior. The seven dedicated full host tests replace the old pilot's 14-second fixture; do not expect both at once.

Complete 25-file locked recovery bundle is preserved in owner Library (saved filename `recovery-files.json`, 279,275 bytes; SHA256 `e55614bea6ca98221e8766d158584dde462bf419440c78fa2d3e3af52148b8fb`). It includes source map, manifest/locks, installer and cache chain verifier, original and translated scripts, actual audio clock, tests/rollback instructions, rights/credits, QA and 378-row next-agent register. The first full aliyah is a private candidate, Vayechi only prep, remaining alyiot not completed. Public Git has recovery notes/contract; the complete unpublished implementation bundle has NOT been published to Git main pending explicit approval. Recover from the owner-held backup and exact private checkpoint. Keep ongoing public notes in place, preserve private bundle and do not re-author the prototype. Main Olam weekly release and Emunah Watch are untouched.
