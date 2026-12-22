# Olam Katan character and prop workshop

Build a portable HTML editor using Node 20 or later. From the repository root run

~~~sh
node scripts/olam-assets/build.mjs ~/Desktop/Olam-Katan-Builder.html
~~~

Pick an unused output filename. Open that file in a modern browser. Everything runs locally. No package install, credentials or Base44 connection are needed. Rebuild when new stage books or art land in Git. The builder reads the [stage books](../../docs/olam-katan-animation/stage-books/), [characters](../../public/olam-katan/assets/cast/) and [props](../../public/olam-katan/assets/props/). It skips redundant mirrored PNGs.

## Make an asset

1. Choose a parsha, aliyah and beat. A dot indicates a matching asset name, allowing spaces, underscores or hyphens. Check the actual costume and context. Vayeshev A1 uses its whole inventory because its source manifest lists assets at the aliyah level.
2. Pick an item in the cue list to filter the gallery and prepare an art brief. Select the image itself to add it. For new designs, use the brief with an artist or illustration tool and import transparent PNG or WebP layers. The editor does not generate illustrations.
3. For example, find **yosef_viceroy** in the full gallery. Add **silver_cup**, then drag it by the hand. Select the correct layer before moving it. Original label trims are adjustable. Check the smoke above Ketoret especially. For a prop on its own, start a new asset.
4. Set a distinct ID and pivot. Character feet default to (128,238) in a 256 px tile. Check that both feet stay anchored when switching poses. Use Centre for floating objects. Add poses, change individual layers, give poses unique English names matching the score and preview the loop. Import separately drawn poses as needed. Flat source images have no joint rig.
5. Save the project before closing. Open project restores a saved JSON file. Export the ZIP for review. The 512 px PNG option exports just the current pose.

## Stage integration

Each ZIP has an editable project, art brief, transparent sprite atlas and manifest. Images are WebP with PNG fallback. Each manifest entry records a relative art URL, SHA-256, tile frames, local visible bounds and pivots. Verify the poses, ID and narrative source before registering the asset. Merge the selected entry into the correct book's actors or props map, resolve its URL through the media loader, and reference the named frames in the existing score. Keep the original artwork and stage controls intact. Exporting never edits the app or publishes assets.

Run checks with `node --test scripts/olam-assets/check.test.mjs`.
