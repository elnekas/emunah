# Rebuilding the Vayeshev island

Start with [the register](ISLAND-LEDGER.md) and [issue #7](https://github.com/elnekas/emunah/issues/7). Claim one row. Keep its number equal to the existing Olam Katan parsha ID. Vayeshev is 09. The app uses the existing Emunah entrance, native Three.js bundle, parsha dataset and Adam model.

## Try the reference

Open `/olam-katan/index.html?atlas=islands&entry=parsha:9&lang=en` in the Emunah preview. **Study** goes to the native study tools. The study zoom menu includes **Islands**. An explicit Reader, character, object, faculty or commentator link keeps its original handler.

The default stage loads Instinct’s original GLB, the cast and the narration from Base44 Assets. No ZIP selection is necessary. For a local rehearsal add `&media=local` and select `Vayeshev-Instinct.zip`. The earlier `Vayeshev-stage-media.zip` also works with its original model. Neither pack is uploaded by the browser.

### Updating the rotating island

Preserve the Blender origin, Y axis and six bearings. Load the terrain and roots by name and order the sets by their numbered Slice prefixes. Measure the floor from material 1 on the terrain mesh. Sample the projected ground triangles under the actors, excluding roofs and props. Calibrate each set’s foreground depth in `kit.js` and keep the Dotan pit at local x 0 and z −2.45. Hide the cast while the wrong side faces the camera. Check the 54,499 triangles and the pit elevation with `verify-kit.mjs` after extracting the newer pack. Update the Base44 URLs in `hosted.js` when re-exporting. The cast archive contains stored ZIP entries for books, timing, scripts and sprites. Recalculate its SHA-256 and byte offsets on every change. Stream the MP3s separately. Use the shared world coordinates for parsha changes and turn only the deck for set changes.

**Play parsha** starts at 1 even after selecting 4. **Aliyah 4 only** plays only the selection. Tap the stage to pause, seek, resume or exit. During playback hide navigation, markers and inactive scenery. English has Rupert across all seven. The inherited Spanish and Hebrew guides have audio for 1–6 and captions for 7. A timing test does not establish pronunciation or sign-off on a physical iPhone.

## Rebuild the earlier painted model

Use Node 24 and FFmpeg with MJPEG support. Work on a private scratch copy. Source paint and the earlier models remain in the rehearsal pack. For the full model test, extract the newer pack as well. Do not commit the unpacked media without permission for public release.

From the repository root, with the pack stored one directory above it, run

```sh
node scripts/olam-island/ledger.mjs
node --test tests/olam-island.test.mjs tests/olam-weekly-entry.test.mjs
node scripts/olam-island/verify-pack.mjs ../Vayeshev-stage-media.zip
unzip -n ../Vayeshev-stage-media.zip -d public/olam-katan/stage
cp public/olam-katan/stage/materials/*.jpg scripts/olam-island/
(cd scripts/olam-island && node compile.mjs)
(cd public/olam-katan/stage && node check.mjs && node verify-kit.mjs && node verify-landscape.mjs)
sha256sum public/olam-katan/stage/kit/Vayeshev.glb
```

The reference has 30,563 triangles and eight named groups. SHA-256 was `88e0838816edb5d64532390e8b8853000de31490aa899254f749abe569eaf948` on the reference build. Different JPEG encoders can change the bytes. The hash in the original sector JSON identifies the earlier unpainted GLB. Leave it intact. To inspect your rebuilt GLB in a private local checkout, set `data-media="installed"` on the island-stage template in `public/olam-katan/index.html` and run the local app. Restore the template before sharing any code-only build.

## Build the next island

1. **Write the seven summaries first.** Use the existing parsha and verse ranges. Check the text and distinguish commentary from pshat. Give each narrative beat an ID, verse range, localized caption, entry and exit, setting, cast and costume, prop state, action and framing. For an example, study the A1–A6 score modules and A7 in `directions.js`. The pit requires actual brothers in the shot. A dream can change the action without moving the entire island.
2. **Group beats by place.** Choose the number of sets from the story. Vayeshev uses Hebron, Dotan, Enaim, the Nile route, Potiphar’s estate and prison. A court dressing shares the Egyptian set. Miketz can start with Egypt and Canaan, while one Sinai setting can use the whole disk if the script supports it. The provisional sectors are in `locations.js`. Use `2π × weight / sum(weights)` for each width and cumulative centers for the anchors. Replace the six-set checks, fixed π/3 widths, index-specific builders, and model names in a new adapter for the next parsha. Register the new ID in `world.js` and the controller. Keep Vayeshev as a regression fixture.
3. **Sculpt one continuous land mass.** In `stage/illuminated.js`, start from a deterministic seed and one height field. Vayeshev uses 35 radial intervals and 144 rim samples. Vary the edge, step the terraces, carve the shore down to water level, wind paths across the boundaries and leave a clearing for actors. Keep grass and sand continuous across sectors. Check a silhouette from above and the side before decorating.
4. **Give the underside depth.** Build three staggered courses of broken rock over a darker recessed core. Vary the position of each split face, taper toward the bottom, overlap the grass lip and break the outline with roots, small stones and hanging plants. Leave gaps of differing lengths. Avoid a uniform skirt of identical rocks.
5. **Compose for a moving audience.** Place trees in uneven clusters. Tilt side buildings toward the clearing, stagger palms, add tent edging and pegs, and reserve high contrast for the action. Use the same ground sampler for props, feet and contact shadows. Keep each set grouped separately so the nearest set can yield during a close shot. Turn the entire island about Y by the shortest angle and pull back during the turn.
6. **Paint and bake.** The stone sheet is a 2×2 atlas of cliff, grass, sand and masonry. The second sheet covers leaves, wood, cloth and water. Keep matching borders and a small sampling inset. The compiler uses material tags and separate UVs. `surface.mjs` blends the ground into one 2048² map using the same bank, noise and path coordinates as the sculpt. `compile.mjs` bakes occlusion from 44 sky and 12 sun directions into vertex colors. Export unlit glTF so the lighting is not applied twice. Inspect a moving close-up for seams and tent, water and foliage scale.
7. **Place the cast on the mesh.** `kit.js` transforms each acting position into island space and finds the highest ground triangle under the feet by barycentric interpolation. Vayeshev uses a 0.36 actor scale and an apron at local Z −1.63. Tune these for the new set. Anchor each sprite to its own foot pivot. Keep walk cycles, gestures and changes of costume separate. Turn on only the props called for by the current beat.
8. **Preserve the world.** `world.js` keeps all 54 nodes on radius 76, separated by π/27. The camera moves from Adam through Olam to the selected node. Travel wraps between 54 and 1. Do not draw imitation neighbors. Change only the local island bearing when the setting changes. Keep nearby detail visible until the close-up.
9. **Time the narration.** Render the English Rupert lines at normal speed, then apply FFmpeg `atempo=1.5` once. Measure decoded durations. Leave time for the action and scene turns. Recompute recording-to-score pairs at sentence starts, beat boundaries and holds. Concatenate the PCM before encoding one master so the phone does not need seven play gestures. Keep the per-aliyah takes for solo playback. Use `audio.currentTime` with `parshaClock` and `translate` in `narration.js`. The master plays at 1× because the speech is already accelerated. The reference is 426.796 seconds. Target 60–90 seconds per aliyah and 420–600 overall.
10. **Test the handoff.** Exercise a later selection → full play, solo, pause around 0:59, resume through the boundary, seek to 6:55 and back, exit, reduced motion, portrait and landscape. Check for floating feet, obscured faces and leftover UI. Test both WebGL and the software painter. Visit the weekly entrance, explicit Reader and character links. Record what ran in a real browser, what ran on a phone and what is still pending.
