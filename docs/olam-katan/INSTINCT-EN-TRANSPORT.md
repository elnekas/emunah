# Instinct English narration transport

Initial checkpoint: 70 tracks (four full portions and 21 double-track profiles). Final: 392.
Each group is a complete set of seven aliyot per listed portion, together with its complete cumulative catalog. No group relies on a subsequent commit; the four existing Genesis audio routes are never overwritten.
Stage the listed finalized MP3 blobs. Check expected previous catalog SHA256 and fresh main; make one non-forced commit containing those files and that catalog. Sync that exact commit in the platform before pushing the next batch. Verify staged Git blob IDs, output files and catalog checksum for each group; run scripts/verify-instinct-media.py (pass --complete on the last group). Stop if prior catalog differs. Resume from the last matching catalog, not from a remembered group number. Revert by reverting only the affected commit(s) in reverse order.

| Batch | Portions | New | Cumulative | Bytes incl. catalog | Expected previous catalog SHA256 | Result SHA256 |
|---|---|---:|---:|---:|---|---|
| 01 | 1, 2, 3, 4 | 28 | 98 | 32697426 | ab00c7f737e1caa21240f3d12a54ba1c6fc501eafb1228fa4f487eea3510ec0e | c4a703201cdf47fbda69e911ebf2490ba4510dd72c5a6a7066e82a676df189a3 |
| 02 | 5, 6, 7, 8, 17 | 35 | 133 | 35190076 | c4a703201cdf47fbda69e911ebf2490ba4510dd72c5a6a7066e82a676df189a3 | 7971425d485cd40c64b1ad543c589abda53b5f54e8c8b4de73b7eef46869ed2a |
| 03 | 18, 19, 20, 21, 22 | 35 | 168 | 33580905 | 7971425d485cd40c64b1ad543c589abda53b5f54e8c8b4de73b7eef46869ed2a | ca82359bff3389338b36a45cd1eb2f5bf3ea0529430fd3d2a0735b494a7c5548 |
| 04 | 23, 24, 25, 26, 27, 28 | 42 | 210 | 34333334 | ca82359bff3389338b36a45cd1eb2f5bf3ea0529430fd3d2a0735b494a7c5548 | 297c33debd8977fa9c8869eb0d47ca5c3561f590b43e4c7979272ff3addabde5 |
| 05 | 29, 30, 31, 32, 33, 34 | 42 | 252 | 33331909 | 297c33debd8977fa9c8869eb0d47ca5c3561f590b43e4c7979272ff3addabde5 | d6b5877d56ef8573d8402b01ba2b1e16490e875ff302cbe399054536757d231c |
| 06 | 35, 36, 37, 38 | 28 | 280 | 31868727 | d6b5877d56ef8573d8402b01ba2b1e16490e875ff302cbe399054536757d231c | 806f4ba6557e5906862330315eb4d813138b78bcf948f8bc51ac572deddd8b49 |
| 07 | 39, 40, 41, 42, 43 | 35 | 315 | 34761886 | 806f4ba6557e5906862330315eb4d813138b78bcf948f8bc51ac572deddd8b49 | 078b870906d886eb787b0555500a6618e3eef54d98009825f3a97366102dbebf |
| 08 | 44, 45, 46, 47 | 28 | 343 | 31771272 | 078b870906d886eb787b0555500a6618e3eef54d98009825f3a97366102dbebf | c11ced2ae46fc654380e8102ed89bb77342c71173e6928cd5e4f4cd40b1d0a88 |
| 09 | 48, 49, 50, 51, 52, 53, 54 | 49 | 392 | 33947681 | c11ced2ae46fc654380e8102ed89bb77342c71173e6928cd5e4f4cd40b1d0a88 | 3260be3ebf8ee8756bc77de8f3eb33ad132e01b2505bade604bb37e7af52df3e |

## Release result — December 30, 2026

All nine batches completed. Production deployment `678d6e6d708e6a6bfe5744ca1c0a5abae29008e9` serves all 392 unique MP3 URLs with HTTP 206/audio/mpeg. Every source file passed local SHA-256 and decode checks and the production checkout passed `verify-instinct-media.py --complete`. Final complete app suite: 175/176; sole failure was independently reproduced on the pre-release parent, an unrelated native-ledger prompt wording assertion. Vite build passed. Shemot and Beshalach genuine runtime islands, stage labels and five manual Beshalach illustrated poses are included; they are not a fully synchronized animated film. Existing Genesis narrators remain unchanged. Physical iPhone/Safari and all-content listening are not certified.

## Navigation follow-up — December 30, 2026

- `c9574634ac28edb42ae6e73e9e981d04881542c1`: restored the direct localized Olam Katan homepage hero link; preserve the existing six portal cards.
- `2bf27dccd4623ccda5ed3932721f24a0fff6f2d6`: Listen has persistent accessible Exit/Pause while playing, a scrubber/Resume while paused, and Exit during the queued next-aliyah handoff. Stop restores study state, camera crop and ambience. Authored Play remains separate.
- `4dea6ad07a819aeeb89d822243df0a43f74129f0`: published stage wheel revision. The existing native hero and two neighbors retain their art; 51 distant stations use batched meshes derived from the corresponding Olam models (geometry and vertex/material colors, not full textured closeups). The wheel is a scene sibling, so disposing a focused stage cannot dispose the distant art. Stage navigation moves through one eased angular phase, preserves camera orbit/pitch, cancels input while traveling, prewarms installed geometry with a bounded wait, and masks only the focal handoff. The native Olam and Adam representations are unchanged. Do not replace authored islands or reintroduce two sequential camera jumps. Source: `stage/island-travel.js`, `stage/native-stage.js`, native runtime module; cache chain `wheel2`, playback `listen-exit1`.

Production published at 08:08 UTC; 32 focused tests pass and 181/182 whole-suite tests (same unrelated preexisting ledger assertion), Vite build passes. Native model geometry/scene checks included 54 stations across adjacent and distant jumps, 54/1 seam, repeat input, reduced motion and mode changes. Live scripts, catalog and sampled GLBs/MP3 responded and matched or retained the expected content. Physical iPhone/Safari 3D visual QA remains pending; the available cloud browser fell back to the illustrated reader because its WebGL context was disabled. No new media or animation timings were created in this patch.

## Later release — Dec 30 14:00 Jerusalem

See [the complete verified release handoff](DEC30-RELEASE.md) for the merged Watch/Calendar and 20-sage ledger, profile recording controls, and current verification. Both original Instinct media and native stage navigation are preserved.
