# Rebuilding the Vayeshev island

[Native island and animation instructions](NATIVE-STAGE-HANDOFF.md) · Start here before changing a stage.

Start with [the register](ISLAND-LEDGER.md) and [issue #7](https://github.com/elnekas/emunah/issues/7). Claim one row. Keep its number equal to the existing Olam Katan parsha ID. Vayeshev is 09. The app uses the existing Emunah entrance, native Three.js bundle, parsha dataset and Adam model.

## Try the reference

Open `/olam-katan/index.html?inside=1&entry=parsha:9&lang=en` in the Emunah preview. Use the original Adam, Olam and Stage views. Keep the existing reader, phone navigation, Insights panel, labels and character controls. Never redirect the atlas into a separate rehearsal page.

The native Stage view loads Instinct’s GLB, cast and narration from Base44 Assets. Use the same model in the Vayeshev node on the Olam ring and in the two adjoining stage views. Keep the other 53 original islands intact.

### Updating the rotating island

Preserve the Blender origin, Y axis and six bearings. Load the terrain and roots by name and order the sets by their numbered Slice prefixes. Measure the floor from material 1 on the terrain mesh. Sample the projected ground triangles under the actors, excluding roofs and props. Calibrate each set’s foreground depth in `kit.js` and keep the Dotan pit at local x 0 and z −2.45. Hide the cast while the wrong side faces the camera. Check the 54,499 triangles and the pit elevation with `verify-kit.mjs` after extracting the newer pack. Update the Base44 URLs in `hosted.js` when re-exporting. The cast archive contains stored ZIP entries for books, timing, scripts and sprites. Recalculate its SHA-256 and byte offsets on every change. Stream the MP3s separately. Use the shared world coordinates for parsha changes and turn only the deck for set changes.

**Play parsha** starts with the first aliyah and runs all seven with Rupert in English. Tap the scene to pause, seek, resume or exit. The native study controls return on exit. Confirm WebGL and physical phone playback before release.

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
8. **Preserve the world.** Use the atlas cosmosNodes and native camera. In `stage/native-stage.js` transform the neighboring node positions into the current island’s local axes using the native miniature scale. Travel along the shorter arc for parsha changes. Rotate just the island for scenery changes. No extra canvas, camera, world layout or navigation shell.
9. **Time the narration.** Render the English Rupert lines at normal speed, then apply FFmpeg `atempo=1.5` once. Measure decoded durations. Leave time for the action and scene turns. Recompute recording-to-score pairs at sentence starts, beat boundaries and holds. Concatenate the PCM before encoding one master so the phone does not need seven play gestures. Keep the per-aliyah takes for solo playback. Use `audio.currentTime` with `parshaClock` and `translate` in `narration.js`. The master plays at 1× because the speech is already accelerated. The reference is 426.796 seconds. Target 60–90 seconds per aliyah and 420–600 overall.
10. **Test the handoff.** Verify Adam → Olam → Stage, previous and next through the 54/1 boundary, Play, pause, seek to the seventh aliyah, exit, and return to study. Verify the weekly entrance, Reader and character links. Check the native WebGL view in portrait and landscape on a physical phone.
