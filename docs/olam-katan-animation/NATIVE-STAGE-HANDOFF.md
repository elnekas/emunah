# Olam Katan · native island and animation handoff

Use this guide to update Vayeshev or add a new parsha to the existing Emunah atlas. Verified against Git main at [530c708](https://github.com/elnekas/emunah/commit/530c708dbf7e95457c485af792458b4836edbdca). The restored native integration and camera are in [0597059](https://github.com/elnekas/emunah/tree/0597059c0ba53ec7569a69af3a191610ed724fa9/public/olam-katan). Check current main for later work before editing.

**Preserve the existing design.** Keep one atlas, one renderer, one camera and the original controls. A standalone rehearsal demonstrates assets and timing only. Never route the weekly entry to a rehearsal, introduce another zoom mode, embed a replacement player, or replace the other islands. Design changes require their own request.

## 1. Start from the actual app

1. Read [coordination](../../COORDINATION.md), [issue #7](https://github.com/elnekas/emunah/issues/7), the [island ledger](ISLAND-LEDGER.md) and [stage books](stage-books/README.md). Check who owns the row and which assets already exist. Record parsha ID, branch, baseline SHA and files in scope. Preserve concurrent edits. Base44 edits may sync automatically to GitHub. Check both heads before writing or pushing a second copy.
2. Run the checks in section 8 before editing. Open the original weekly entrance, Adam, Olam, the intended stage, both neighbors, Insights, Reader and character focus. Capture the current phone and desktop views. Use the existing preview origin with `/olam-katan/index.html?inside=1&entry=parsha:9&lang=en` for Vayeshev. Test the ordinary weekly route separately.
3. Keep a rollback point. Separate media, runtime changes and publication. Uploading a Base44 asset creates a public URL. Check release scope before exposing new media. Never include credentials, local work directories or unrelated recordings.
4. A model-only change usually touches [kit.js](../../public/olam-katan/stage/kit.js), the hosted asset map and fixtures. A cue change belongs in the score, directions or location mapping. A parsha-specific change should leave the global launcher, HTML, CSS and camera code alone.

## 2. Write the seven parts before making the scenery

Use the native parsha ID (1–54). An aliyah file is numbered 1–7. The native selected index is 0–6. The ring uses `cosmosNodes[parshaId - 1]`.

- Verify each aliyah's verse bounds. Write the whole spoken summary in order. Keep optional interpretation separate. For each beat record a stable ID, verse reference, location, onscreen cast with costume variants, props, physical action, entrances, exits and holds. Compare the three language scripts by beat ID. Never infer who should appear from the entire parsha inventory.
- Derive the set list from those beats. Group repeated visits to the same physical location. Separate a wardrobe change, dream or temporary dressing from a new location. A single location can use one full island. Egypt and Canaan may need two sectors. Only rotate for a location change.
- Use the [character and prop workshop](../../scripts/olam-assets/README.md) with the original art. Verify identity and pose visually. A name match does not establish the correct age or clothing. Keep held props separate if their position changes. Check for printed labels, mirrored text, clipped edges and slipping feet.
- The stage books are production inputs. Build the runtime manifests separately. Vayeshev A1 already has a performance manifest. Other stage-book JSONs have editorial beats. Do not substitute those directly for the runtime books.

## 3. Inspect and calibrate the GLB

Keep Y up, the rotation origin at the island axis, and the full island in a shared coordinate system. Bake transforms or implement them explicitly. Inspect the exported node names, material assignments, index component types, accessor offsets, strides, texture embedding and bounds. A GLB rendering correctly in a general viewer does not guarantee this custom loader can read it.

The following are **Vayeshev reference values only**.

| Part | Current implementation |
|---|---|
| Asset | `readKit('story')` resolves `kit/Instinct.glb` through the hosted map. The older painted model is a separate path. |
| Identity | 4,519,892 bytes, 54,499 triangles, SHA-256 `789c95f779de291f39aab5238a40086fe3c8c7a0986ad1c08bd356383917f75b` |
| Node order | Match `Vayeshev_Island_Terrain`, numbered `Slice_01_` … `Slice_06_` prefixes, then `Island_Roots_And_Shards`. Blender export order can differ. |
| Geometry | Packed float32 position, RGB, normal and UV data where present, uint16 indices. The reader assumes embedded data, tightly packed accessors and baked geometry. Convert unsupported inputs or extend and test the loader. |
| Floor | Select the terrain primitive with material index 1. Check the actual walkable surface after every export. Roofs, walls, foliage and roots must stay out of floor sampling. |
| Placement | Puppet scale 0.36. Local apron Z by set is Hebron −1.49, Dotan −1.54, Enaim −1.52, Nile −1.32, Potiphar −1.44, prison −1.40. |

In `storyLayout`, give each set a stable key, numbered mesh and measured ground anchor. The current inward-facing sets use `atan2(anchorX, anchorZ) + π`. Check the sign against the actual doors and entrances. In `assemble()`, convert the actor's local X/Z through apron scale, depth and rotation. The terrain grid tests projected triangles and returns the highest intersecting floor divided by puppet scale. The current fallback height of 0.22 can conceal missing geometry. Inspect unexpected flat patches instead of accepting finite values alone.

For a different island, replace the six-slice count, eight-mesh assumption, equal widths, depth table and name rules **in its own adapter**. Count geometry separately from actor groups. Supply explicit bearings and widths for unequal sectors. Measure the floor at feet, thresholds, water edges and wells. Check all bearings from above and in the actual camera.

## 4. Attach at the native scene boundary

Paths below are relative to [public/olam-katan](../../public/olam-katan/). The existing runtime bundle is generated and minified. Locate the named functions and verify their call sites after any bundle refresh. Avoid wholesale reformatting or replacing the bundle.

| Hook | Responsibility |
|---|---|
| `runtime/open.js` and `runtime/part-6NYE7JF7.js` | Preserve weekly entry, tour, language, Reader routing and the WebGL fallback. |
| `runtime/part-4MVUQFOT.js` | Connect the native world once after viewfinder setup. Call `detach()` before `loadParsha` clears groups and `frame()` before the existing renderer draws. |
| [native-stage.js](../../public/olam-katan/stage/native-stage.js) | Native neighbor transforms, camera transitions and lazy activation. |
| [vayeshev.js](../../public/olam-katan/stage/vayeshev.js) | `prepare(world)` loads the assets, makes the rig, attaches the model and returns `{frame, detach}`. It also controls the performance lifecycle. |
| [theatre.js](../../public/olam-katan/stage/theatre.js) | Turntable, visibility, texture loading, sprite poses, pivots, floor contact and temporary dressing. |

**The current connector supports one story.** For the next parsha, extend the connector with a keyed registry or equivalent dispatch. Keep a single active playback owner. Do not copy the entire Vayeshev controller for each island.

1. Register a lazy loader keyed by native parsha ID. For example, Miketz is ID 10, ring index 9, neighbors 9 and 11. Handle the 54/1 wrap. Preserve Vayeshev ID 9, ring index 8 and neighbors 8 and 10. Current preload triggers on Olam or stages 8–10. Avoid preloading 54 full performances when Olam opens.
2. Separate lightweight model instances from heavy cast and audio. In Olam copy the original miniature's scale and position. Keep the first native child available for camera measurement. Supply picking metadata `cosmosParsha` with the correct ID. In the adjacent view use `neighborParsha`, ID and direction. Restore the native fallback if loading fails.
3. Add one active model root to the existing `world.stageGroup`. Hide only the replaced low-poly set after the new model is ready. Preserve the native walker, character picking, aliyah controls and study overlays while idle. Release previous attachments before native cleanup disposes geometry. Avoid disposing assets still shared by miniatures.
4. Parameterize every Vayeshev-specific dependency. Search for `[8,9,10]`, `cosmosNodes[8]`, `id===9`, `wheel(p,9,kit)`, `slice(0,8)`, court props, the idle location array, media keys, script imports and the English master filename. Scope media maps and caches by story so two different `1.json` files cannot collide. Protect async completion against a user traveling away mid-load.
5. Keep just one pair of native Play buttons and one set of playback listeners. Own them centrally or unregister them when changing stories. Repeated visits must not accumulate listeners, pause bars or duplicate audio.

## 5. Move through Olam and turn the stage

- **Adam → Olam → Stage.** Keep native level switching. Use `aim` after spotlighting the selected node. The selected island rises and scales. `framing` uses its actual transform. `land` synchronizes current and target camera values. `leaveStage` starts at the selected node before pulling back.
- **Neighbors.** `relativeNode` subtracts the two real ring positions, rotates the displacement into the selected island's local axes and divides by the native miniature scale (0.215). Relative yaw is the difference in node bearings. Keep the existing labels and pick targets. Do not add fixed decorative neighbors.
- **Parsha → parsha.** `fromStage` locks concurrent flights, enters Olam, follows the shorter angular arc using `atan2(sin Δ, cos Δ)`, adjusts zoom along the arc and lands before the destination callback. Same-node and reduced-motion travel skip the flight. Confirm both directions across 54 ↔ 1.
- **Within a parsha.** Use `deck.face(location, nowMs, instant)` to turn the existing root on Y. Keep the map stationary. The current turn takes 735 ms plus 265 ms per radian. Frame the wider island during the turn, hide actors while the wrong set faces the audience, then tighten on the active acting area. `deck.illuminate` lowers occluding inactive sets. Use instantaneous placement on a paused seek or reduced motion.

## 6. Animate from the narration

The live path is `audio.currentTime → parshaClock.at → direction → stageCue → show.paint`. The audio clock is in seconds. The turntable uses monotonic milliseconds. A frame counter cannot replace the audio clock.

1. Package numbered books with `actors`, `props` and `audio[language].beats`. Each asset needs an ID, resolvable URL, sheet dimensions and named rectangles with tile-local pivots and visible bounds. Each beat needs an ID, caption, source reference, speech start/end and visual start/end. Keep references and action IDs stable across files.
2. In [directions.js](../../public/olam-katan/stage/directions.js), resolve the beat and progress, then emit the required assets, pose names, positions, height, facing, lift and lean. The first six Vayeshev aliyot import separate cinematic scores. The seventh uses the director in this file. Ensure every emitted asset and pose resolves, including incidental props.
3. Map semantic locations to actual set keys in `stageCue`. Vayeshev goes through Hebron, Dotan, the Nile, Enaim, Potiphar and prison according to the script. A7 temporarily dresses Potiphar as the court. A3's `stripped-and-cast` eases Yosef toward X 0 and the measured pit. His score Z reaches −2.79 before the renderer multiplies by 0.90. Check the opening around local Z −2.5. Verify that no brother or prop inadvertently sinks there.
4. For the current English reference, Rupert's speed adjustment is already in the audio. Apply `atempo=1.5` once to unadjusted speech if reproducing that workflow. Keep runtime playback at 1×. Measure decoded takes, include pauses and turns, join PCM before the final encode and record per-aliyah pairs of [recording seconds, score seconds] in `rupert.json`. Start each at zero. Check monotonic marks and each chapter end. The seven-part master is about 426.796 seconds. Target 60–90 seconds per aliyah and 7–10 minutes total.
5. [narration.js](../../public/olam-katan/stage/narration.js) maps master time to the local score. Play always starts at aliyah 1. A paused seek must show the correct set and cast even after skipping several chapters. The current native playback is English. Translated scripts or guide files alone do not establish a finished translated performance.
6. On Play, save camera view offset, visible native children and ambience mute state. Suppress all study UI, labels, markers, neighbors and conflicting input. Center on the cast using the shared camera. Pause on tap or app backgrounding. On exit, end, error or departure restore previous visibility, input, ambience and study framing. Check the selected aliyah and Insights still work.

## 7. Rebuild and verify the media package

[hosted.js](../../public/olam-katan/stage/hosted.js) maps logical paths to Base44 URLs. [media.js](../../public/olam-katan/stage/media.js) verifies the cast ZIP and opens each file by byte range. The GLB and MP3s stream separately. The native player does **not** prompt for a ZIP. The legacy `acceptPack` function is for recovery tools.

For a cue-only change with unchanged assets, leave hosted media untouched. For a new package, work outside the repository in a clean directory containing only the intended numbered runtime books, recording draft, timing file and final sprite sheets. Use this Vayeshev recipe from that directory. Substitute a new story's keys and filenames as needed.

```sh
python3 - <<'PY'
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile, ZIP_STORED
import json
files = [Path(f'{i}.json') for i in range(1,8)]
files += [Path('recording.json'), Path('rupert.json')]
files += sorted(p for p in Path('art').glob('*') if p.suffix in ('.png','.webp'))
out = Path('cast.zip')
with ZipFile(out,'x',compression=ZIP_STORED) as z:
    for p in sorted(files):
        assert p.is_file() and not p.is_symlink()
        z.write(p,p.as_posix())
data = out.read_bytes()
entries = {}
with ZipFile(out) as z:
    assert z.testzip() is None
    for info in z.infolist():
        h = info.header_offset
        assert info.compress_type == ZIP_STORED
        n = int.from_bytes(data[h+26:h+28],'little')
        extra = int.from_bytes(data[h+28:h+30],'little')
        start = h + 30 + n + extra
        assert data[start:start+info.file_size] == z.read(info)
        entries[info.filename] = [start,info.file_size]
print(json.dumps(dict(size=len(data),sha256=sha256(data).hexdigest(),entries=entries),indent=2))
PY
```

Use the printed size, digest and entries with the **same exact uploaded bytes** and the returned cast URL. Never reuse offsets after re-zipping. Check all referenced sheet paths and that each audio alias resolves. The reference cast has 68 files and 3,443,420 bytes. Different packing metadata can change the digest. Check CORS and downloads from the actual preview. Keep the previous asset map for rollback.

## 8. Run the handoff checks

From the repository root with dependencies installed and Node 24, run

```sh
node --test tests/olam*.mjs scripts/olam-assets/check.test.mjs
node scripts/olam-island/ledger.mjs
node scripts/olam-island/check-hosted-vayeshev.mjs
npm run build
```

The [hosted reference check](../../scripts/olam-island/check-hosted-vayeshev.mjs) needs network access to Base44. It verifies the cast digest through the loader, model hash, geometry, pit, chapter boundaries, master availability, six set keys, sprite references and sampled poses. The reference run sampled 3,416 English performance frames. This checks data and math. It cannot verify that a texture decodes on a phone, that the sound plays, or that nobody is obscured. Add independent fixtures for new parshiyot. Keep the Vayeshev regression checks intact.

### Manual acceptance

- Compare before and after at identical widths. Check welcome, weekly Israel/Chul selection, Adam, Olam, Stage, character detail, Insights, Reader and return. Preserve the original WebGL-unavailable fallback. A Reader fallback is not a successful 3D test.
- Enter Vayeshev from the ring and directly. Visit 8 → 9 → 10 and reverse. Check both miniatures and click targets. Cross 54 ↔ 1, try a distant jump and repeat with reduced motion.
- Select aliyah 4, press Play and verify the first story opens. Check the brothers, the pit drop, the caravan, the prison dreams and the temporary court. Seek forward and backward across a turn. Pause, background and resume. Check end and early exit. Replay after visiting another parsha.
- Test real WebGL on desktop and physical iPhone, portrait and landscape. Check framing, audio, touch, controls, memory and restoration. Record browser, device, actual evidence and any untested cases. Physical iPhone approval remains pending for the reference until documented.
- Check the final diff. Record the Git SHA, Base44 branch or checkpoint, media hashes, verification output and remaining issues in the handoff. Keep unfinished islands open. A Git commit or Base44 preview does not establish production publication.

### Troubleshooting and rollback

| Symptom | First check |
|---|---|
| Wrong interface or missing study tools | Check the launcher and zoom picker against the native baseline. Remove any rehearsal redirect. |
| Correct island, wrong set | Compare the cue key, numbered node prefix, anchor angle and idle selection. |
| Floating feet, buried props or missing brothers | Check beat-level cast, pose rectangles, pivot, material assignment, apron depth, Z multiplier and active set visibility. |
| Jump on zoom or mirrored neighbors | Check spotlight scaling, native model transform, local axes, angle wrapping and measured viewport. |
| Play missing or silent | Inspect loader warnings, ZIP digest, sheet aliases, audio URL, gesture timing and preload readiness. |
| Study UI fails to return | Check the stop path, saved visibility, camera view, ambience, input capture and detach order. |

If a regression appears, restore the prior asset mapping or revert only the responsible change on top of current work. Preserve other contributors' commits. Re-run the checks and report what remains unverified.
