# Native stages 10–12

Use the existing atlas and select Miketz, Vayigash or Vayechi. Play starts at the selected aliyah and continues to seven. Keep the original Chris clocks. Miketz A2 uses the recovered AAC recording. The stage controller shares a single audio element and camera. Vayeshev retains its own continuous Rupert track.

## Updating a stage

1. Verify the handoff checksums and preimages. Use only the runtime overlay, keeping the shared native-stage.js and playback.js in this repo. Compare the adapter before merging. Keep each island's relative asset paths intact. The -local suffix is historical. No query flags are needed.
2. Reuse the atlas island, adjacent miniature and selected stage hooks. Keep the existing orbit and original mesh restoration. Register a lazy adapter in native-stage.js and enable its id in installed.js only once media is present. Keep the Three.js license with the scene bundles.
3. Check the scene book, cues and audio hashes together. Run node --test tests/olam-*.test.mjs after npm install and node scripts/olam-island/ledger.mjs. Check desktop and iPhone from Adam through Olam to stage. Verify neighbors, all six transitions, an individual late start, pause, seek, Escape, return to study and replay. Check Miketz A2 cattle and grain, Vayigash Beer Sheva night and Vayechi A2–3 crossed hands. Preserve orientation.
4. Keep issue 7 open until device evidence is attached. To disable a faulty stage remove its id from installed.js and verify the native fallback.

## Audio inventory

Parsha | Aliyah | Seconds | Destination | SHA-256
---|---|---|---|---
Miketz | 1 | 59.280 | public/olam-katan/stage/miketz-local/a1-media/459353b2b86d-chris-a1.m4a | 459353b2b86d5356018ee5b5a943672284a491fb803c11c68074ea858b1b6d89
Miketz | 2 | 69.937 | public/olam-katan/stage/miketz-local/a2-media/260a8c73e2ce-chris-a2.m4a | 260a8c73e2ce6618506b74e1d119f595ed10a8364132e704766ba542aadedf29
Miketz | 3 | 60.912 | public/olam-katan/stage/miketz-local/a3-media/48001b914ccf-chris-a3.mp3 | 48001b914ccf2c64d465f06b65efa4b330c2210e92af0ce361a69804c11bff9e
Miketz | 4 | 64.512 | public/olam-katan/stage/miketz-local/a4-media/62c9ed98421b-chris-a4.mp3 | 62c9ed98421b9557eba4132cf26ebd281ca0836b9509a9acc0ec86ff733ceae0
Miketz | 5 | 76.512 | public/olam-katan/stage/miketz-local/a5-media/e8b01e34d207-chris-a5.mp3 | e8b01e34d207b4ef15b175c915f36a49f1c9bbecb0b37a6d462dbddae54dd21e
Miketz | 6 | 57.144 | public/olam-katan/stage/miketz-local/a6-media/98951c846145-chris-a6.mp3 | 98951c84614553fc07e78fa47c315d87a03ed7ad924f6b0c5b341a33de9141e4
Miketz | 7 | 77.640 | public/olam-katan/stage/miketz-local/a7-media/e269e11fc222-chris-a7.mp3 | e269e11fc222c31eb4f38362a5c9bc041faa4e2d16073142211fcde32987b292
Vayigash | 1 | 61.944 | public/olam-katan/stage/vayigash-local/source/vayigash/voice/a1-chris.mp3 | 426abbb990a22828bd7f9f42b2de7b3a557b379fad411950899d653ba7a16f5d
Vayigash | 2 | 68.760 | public/olam-katan/stage/vayigash-local/source/vayigash/voice/a2-chris.mp3 | de86c79f49e577500f06b4ce4d99d9be14fe4b94367e14a25931eb79589a72cd
Vayigash | 3 | 56.904 | public/olam-katan/stage/vayigash-local/source/vayigash/voice/a3-chris.mp3 | c53f00194b817dd3eb1c30d228fab9727c65441e9dc7bb5dc5d90bef49fc59ea
Vayigash | 4 | 57.960 | public/olam-katan/stage/vayigash-local/source/vayigash/voice/a4-chris.mp3 | 91377d495f0cea1120d71574f75c06e0cf703bb2ea184c87665988fa33a825ed
Vayigash | 5 | 65.472 | public/olam-katan/stage/vayigash-local/source/vayigash/voice/a5-chris.mp3 | 65ea34daf22213cffb77a020555a04d35ebeb6f3c053dab4566dd98192d71e79
Vayigash | 6 | 65.640 | public/olam-katan/stage/vayigash-local/source/vayigash/voice/a6-chris.mp3 | 3bca6a4757fe0be46813d17304bd621304339f390841b6bbe0367123f4033dfe
Vayigash | 7 | 72.984 | public/olam-katan/stage/vayigash-local/source/vayigash/voice/a7-chris.mp3 | f489095182d62a829b09eae5f3ac047c35d650f1c9136b8aaf07d8639119f238
Vayechi | 1 | 59.712 | public/olam-katan/stage/vayechi-local/source/vayechi/voice/a1-chris.mp3 | a1a848dc69b99626a3b4f67d126a1ef5f973f76a630cbe5bae458d0f5b2b7c8f
Vayechi | 2 | 57.240 | public/olam-katan/stage/vayechi-local/source/vayechi/voice/a2-chris.mp3 | 6a89f01f8e0a87efa3d22147d7a37c6d08e6182b9b4230358913c23e69dd96a0
Vayechi | 3 | 61.320 | public/olam-katan/stage/vayechi-local/source/vayechi/voice/a3-chris.mp3 | b6720cd75ae2608e1ddfc01ca629b6cb00541e7af61f83e5d50929a715f57da6
Vayechi | 4 | 61.632 | public/olam-katan/stage/vayechi-local/source/vayechi/voice/a4-chris.mp3 | 3828ad3cb9e7c232a40c04e2432aebe4b6396b130d1bbdb860acfd8225487f34
Vayechi | 5 | 62.832 | public/olam-katan/stage/vayechi-local/source/vayechi/voice/a5-chris.mp3 | 54ee57aa31555b94938bbf526c64bd619aff9e92dfd08d209ac2fdb6bc55ff7a
Vayechi | 6 | 73.320 | public/olam-katan/stage/vayechi-local/source/vayechi/voice/a6-chris.mp3 | 562795284a248817c4672589b47dbfbe1d9c82dc965ccc22f0857d981951ae7d
Vayechi | 7 | 59.880 | public/olam-katan/stage/vayechi-local/source/vayechi/voice/a7-chris.mp3 | 1fd3bd667ec4b83bfec996ed128ca964a69451fb4f9a8332b4ec96f8597cbcb3
