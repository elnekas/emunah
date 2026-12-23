# Olam Katan stage books

[Native island and animation instructions](../NATIVE-STAGE-HANDOFF.md) · Start here before changing a stage.

[Character and prop workshop](../../../scripts/olam-assets/README.md) · Build sprites from the native artwork and these stage cues.

Each folder contains seven numbered aliyah files. Start with the reader, then open the relevant aliyah JSON for its script and staging cues. The [island ledger](../ISLAND-LEDGER.md) tracks the separate work of building and testing each island.

| Parsha | Reading copies | Story beats |
|---|---|---:|
| [Vayeshev](09-vayeshev/) | [A1](09-vayeshev/aliyah-1.md) · [EN](09-vayeshev/narration-en.md) / [ES](09-vayeshev/narration-es.md) / [HE](09-vayeshev/narration-he.md) (A2–7) | 49 |
| [Miketz](10-miketz/) | [PDF](10-miketz/Olam-Katan-Miketz-stage-reader.pdf) · [EN](10-miketz/reader-en.md) / [ES](10-miketz/reader-es.md) / [HE](10-miketz/reader-he.md) | 42 |
| [Vayigash](11-vayigash/) | [PDF](11-vayigash/Olam-Katan-Vayigash-stage-reader.pdf) · [EN](11-vayigash/reader-en.md) / [ES](11-vayigash/reader-es.md) / [HE](11-vayigash/reader-he.md) | 42 |
| [Vayechi](12-vayechi/) | [PDF](12-vayechi/Olam-Katan-Vayechi-stage-reader.pdf) · [EN](12-vayechi/reader-en.md) / [ES](12-vayechi/reader-es.md) / [HE](12-vayechi/reader-he.md) | 45 |

Vayeshev's original book begins at aliyah 2. The first aliyah is supplied separately as a formatted copy of the performance manifest and a readable transcript of its captions. Its JSON stores beats under `audio.<language>.beats`. Use the linked visual score for blocking. The other 27 files have a top-level `beats` array with English, Spanish and Hebrew scripts.

Miketz, Vayigash and Vayechi are staging plans. Their timing estimates and scene directions still need production work. Use the native Olam Katan scene and controls as described in the [build guide](../ISLAND-BUILD.md).

The original README files, reports, checksums and production register describe the snapshots when written. Run `sha256sum -c SHA256SUMS.txt` inside each folder to check the original files. The two Vayeshev first-aliyah additions are outside the original checksum list.
