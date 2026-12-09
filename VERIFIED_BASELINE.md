# Emunah: what is already done

Snapshot from the published Base44 checkpoint `6b1924a92c5c6f5c98c42097` (Dec 9, 2026), plus the public SectionAudio readback. This is a **do-not-redo index**, not a work queue. First read [COORDINATION.md](COORDINATION.md), then check the issue comments for work newer than this snapshot.

| Workstream | Verified or staged already | What to pick up next |
|---|---|---|
| [#2: Full classes](https://github.com/elnekas/emunah/issues/2) | Eight edited recordings live, listed below. Native #39 and Drive Catalog #06 edited and checked, not uploaded. | Do not recut those ten. Verify other original IDs against the catalog before editing. |
| [#3: Visuals](https://github.com/elnekas/emunah/issues/3) | Shared Watch spacing fix is live; Base44’s second overlap pass is ready in private preview, not merged. Earlier tested draft coverage: 48 language editions, 326 rendered figures and 830 step anchors; not a scene-by-scene correctness or mobile signoff. | Report specific remaining problem scenes. Do not duplicate shared layout code while it is in review. |
| [#4: Lesson clips](https://github.com/elnekas/emunah/issues/4) | 286 of 398 live (99 EN, 187 ES); zero verified cuts waiting in this snapshot. The historical ready manifest is provenance, not an import queue. | Use the **open** rows in the [register](https://github.com/elnekas/emunah/blob/audio/ledger-clips/data/audio/REGISTER.md). Gemini claimed 12 ES matches below; 100 EN remain separate. |
| [#5: Torah sources](https://github.com/elnekas/emunah/issues/5) | 81 distinct public references and 84 timestamp links across 14 recording entries; index below. | Grokbot can reuse an already verified reference on a genuinely new occurrence, without recreating its reference record. Exact Hebrew provenance, parallel vs quotation, and distinct actual occurrences are still valuable. |
| [#6: Watch & ledger](https://github.com/elnekas/emunah/issues/6) | 12 recording timelines already drafted; exact IDs below. Reviewed bilingual class applications are live in Lessons 8, 9, 11 and 14. | Extend incomplete exact scenes, don't redo whole timelines. 52 **passage occurrences** have only draft homes and 67 have none in the audited 12; these do not count distinct concepts. |

## Spanish slots Gemini claimed

- Core: `A07#s9@es`, `A09#s2@es`, `A11#s7@es`, `A13#s9@es`.
- Supplemental: `S02#s1@es` through `S02#s7@es`, and `S03#s1@es`.
- Gemini is finding timestamp/chunk matches and drafting a manifest; Sparky verifies and cuts. An English original does not close a Spanish slot.

## Live edited full-class recordings

- `EMU-NATIVE-2026-11-03-R36` · Dáat y emuná: del conocimiento a la certeza de existir
- `EMU-NATIVE-2026-11-04-R38` · Elegir en vez de reaccionar: el impulso, la pausa y el cuerpo
- `EMU-NATIVE-2026-11-03-R35` · La vergüenza de recibir y la cercanía que nace de la teshuvá
- `EMU-DRIVE-CATALOG-48` · El pan de la vergüenza, la pregunta de los ángeles y la misericordia
- `EMU-NATIVE-2026-07-27-R22` · The Three Weeks: From Constriction to Consolation
- `EMU-NATIVE-2026-10-28-R31` · Prayer, Closeness, and the Purpose of Creation
- `EMU-NATIVE-2026-10-14-R26` · Emunah, certainty, and what it means for Hashem to be unlimited
- `EMU-NATIVE-2026-11-04-R37` · Libertad y cooperación entre el cuerpo y la neshamá

## Existing source-order timeline drafts

- `EMU-NATIVE-2026-11-03-R36`
- `EMU-NATIVE-2026-11-04-R38`
- `EMU-NATIVE-2026-11-03-R35`
- `EMU-DRIVE-CATALOG-48`
- `EMU-NATIVE-2026-07-27-R22`
- `EMU-NATIVE-2026-10-28-R31`
- `EMU-NATIVE-2026-10-14-R26`
- `EMU-NATIVE-2026-11-04-R37`
- `EMU-L26-R043`
- `T22`
- `EMU-L26-R054`
- `EMU-L26-R056`

## Already-indexed Torah references

A recording ID below means there is already a source-library association, not necessarily a verbatim oral quotation or an exhaustive set of timestamps. Use the existing citation ID for a new verified occurrence.

| Existing ID | Primary reference | Already associated recording IDs |
|---|---|---|
| `rambam-foundations-1-1-first-being` | [Mishneh Torah, Foundations of the Torah 1:1](https://www.sefaria.org/Mishneh_Torah,_Foundations_of_the_Torah.1.1) | `EMU-NATIVE-2026-11-03-R36` |
| `ramchal-derekh-hashem-intro-wording` | [Derekh Hashem, Introduction 5](https://www.sefaria.org/Derekh_Hashem,_Introduction.5) | `EMU-NATIVE-2026-11-03-R36` |
| `genesis-2-7-human-dust` | [Genesis 2:7](https://www.sefaria.org/Genesis.2.7) | `EMU-NATIVE-2026-11-04-R38` |
| `genesis-2-19-animals-earth` | [Genesis 2:19](https://www.sefaria.org/Genesis.2.19) | `EMU-NATIVE-2026-11-04-R38` |
| `shabbat-10b-gift` | [Shabbat 10b:4–5](https://www.sefaria.org/Shabbat.10b.4-5) | `EMU-NATIVE-2026-11-03-R35` |
| `berakhot-34b-teshuvah` | [Berakhot 34b:22](https://www.sefaria.org/Berakhot.34b.22) | `EMU-NATIVE-2026-11-03-R35` |
| `rambam-gifts-poor-10-8` | [Mishneh Torah, Gifts to the Poor 10:8](https://www.sefaria.org/Mishneh_Torah,_Gifts_to_the_Poor.10.8) | `EMU-NATIVE-2026-11-03-R35` |
| `isaiah-60-21-righteous` | [Isaiah 60:21](https://www.sefaria.org/Isaiah.60.21) | `EMU-DRIVE-CATALOG-48` |
| `lamentations-1-3-straits` | [Lamentations 1:3](https://www.sefaria.org/Lamentations.1.3) | `EMU-NATIVE-2026-07-27-R22` |
| `menachot-43b-tekhelet` | [Menachot 43b:13](https://www.sefaria.org/Menachot.43b.13) | `EMU-NATIVE-2026-07-27-R22` |
| `exodus-32-19-tablets` | [Exodus 32:19](https://www.sefaria.org/Exodus.32.19) | `EMU-NATIVE-2026-07-27-R22` |
| `shabbat-89a-moses-vision` | [Shabbat 89a:6](https://www.sefaria.org/Shabbat.89a.6) | `EMU-NATIVE-2026-07-27-R22` |
| `numbers-13-33-grasshoppers` | [Numbers 13:33](https://www.sefaria.org/Numbers.13.33) | `EMU-NATIVE-2026-07-27-R22` |
| `yoma-9b-baseless-hatred` | [Yoma 9b:8](https://www.sefaria.org/Yoma.9b.8) | `EMU-NATIVE-2026-07-27-R22` |
| `bava-kamma-82a-water-torah` | [Bava Kamma 82a:5](https://www.sefaria.org/Bava_Kamma.82a.5) | `EMU-NATIVE-2026-07-27-R22` |
| `ramchal-derekh-hashem-creation-good` | [Derekh Hashem, Part One, On the Purpose of Creation 1](https://www.sefaria.org/Derekh_Hashem,_Part_One,_On_the_Purpose_of_Creation.1) | `EMU-NATIVE-2026-11-04-R38`, `EMU-NATIVE-2026-10-28-R31` |
| `rambam-foundations-1-9-language` | [Mishneh Torah, Foundations of the Torah 1:9](https://www.sefaria.org/Mishneh_Torah,_Foundations_of_the_Torah.1.9) | `EMU-NATIVE-2026-10-28-R31` |
| `deuteronomy-26-8-hand` | [Deuteronomy 26:8](https://www.sefaria.org/Deuteronomy.26.8) | `EMU-NATIVE-2026-10-28-R31` |
| `genesis-1-5-first-day` | [Genesis 1:5](https://www.sefaria.org/Genesis.1.5) | `EMU-NATIVE-2026-10-28-R31` |
| `genesis-1-14-luminaries` | [Genesis 1:14](https://www.sefaria.org/Genesis.1.14) | `EMU-NATIVE-2026-10-28-R31` |
| `ramchal-derekh-hashem-creator-1` | [Derekh Hashem, Part One, On the Creator 1](https://www.sefaria.org/Derekh_Hashem,_Part_One,_On_the_Creator.1) | `EMU-NATIVE-2026-11-03-R36`, `EMU-NATIVE-2026-10-14-R26` |
| `ramchal-derekh-hashem-creator-2` | [Derekh Hashem, Part One, On the Creator 2](https://www.sefaria.org/Derekh_Hashem,_Part_One,_On_the_Creator.2) | `EMU-NATIVE-2026-10-14-R26` |
| `berakhot-60b-elokai-neshamah` | [Berakhot 60b:4](https://www.sefaria.org/Berakhot.60b.4) | `EMU-NATIVE-2026-11-04-R37` |
| `avodah-zarah-8a-adam-winter` | [Avodah Zarah 8a:8](https://www.sefaria.org/Avodah_Zarah.8a.8) | `EMU-L26-R056`, `EMU-L26-R060` |
| `chullin-91a-small-jars` | [Chullin 91a:22](https://www.sefaria.org/Chullin.91a.22) | `EMU-L26-R056` |
| `yoma-29a-esther-inscribed` | [Yoma 29a:5](https://www.sefaria.org/Yoma.29a.5) | `EMU-L26-R056` |
| `megillat-antiochus-10-three-observances` | [Megillat Antiochus 10](https://www.sefaria.org/Megillat_Antiochus.10) | `EMU-L26-R056`, `EMU-L26-R060` |
| `sanhedrin-11b-intercalation` | [Sanhedrin 11b:5](https://www.sefaria.org/Sanhedrin.11b.5) | `EMU-L26-R056`, `EMU-L26-R060` |
| `deuteronomy-16-1-spring-pesach` | [Deuteronomy 16:1](https://www.sefaria.org/Deuteronomy.16.1) | `EMU-L26-R056` |
| `mishnah-rh-2-6-testimony` | [Mishnah Rosh Hashanah 2:6](https://www.sefaria.org/Mishnah_Rosh_Hashanah.2.6) | `EMU-L26-R056`, `EMU-L26-R060` |
| `mishnah-rh-2-7-declaration` | [Mishnah Rosh Hashanah 2:7](https://www.sefaria.org/Mishnah_Rosh_Hashanah.2.7) | `EMU-L26-R056`, `EMU-L26-R060` |
| `mishnah-rh-2-9-shared-calendar` | [Mishnah Rosh Hashanah 2:9](https://www.sefaria.org/Mishnah_Rosh_Hashanah.2.9) | `EMU-L26-R056` |
| `shabbat-87a-2-added-day` | [Shabbat 87a:2](https://www.sefaria.org/Shabbat.87a.2) | `EMU-L26-R056`, `EMU-L26-R060` |
| `bereshit-rabbah-2-4-horn` | [Bereshit Rabbah 2:4](https://www.sefaria.org/Bereshit_Rabbah.2.4) | `EMU-L26-R056`, `EMU-L26-R060` |
| `shabbat-21b-10-oil` | [Shabbat 21b:10](https://www.sefaria.org/Shabbat.21b.10) | `EMU-L26-R056` |
| `yoma-6b-6-communal-impurity` | [Yoma 6b:6](https://www.sefaria.org/Yoma.6b.6) | `EMU-L26-R056` |
| `rambam-temidin-3-10-lamps` | [Mishneh Torah, Daily Offerings and Additional Offerings 3:10](https://www.sefaria.org/Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings.3.10) | `EMU-L26-R056` |
| `penei-yehoshua-shabbat-21b-favor` | [Penei Yehoshua on Shabbat 21b:6](https://www.sefaria.org/Penei_Yehoshua_on_Shabbat.21b.6) | `EMU-L26-R056` |
| `bava-metzia-59b-2-omens` | [Bava Metzia 59b:2](https://www.sefaria.org/Bava_Metzia.59b.2) | `EMU-L26-R056` |
| `bava-metzia-59b-5-majority` | [Bava Metzia 59b:5](https://www.sefaria.org/Bava_Metzia.59b.5) | `EMU-L26-R056` |
| `bava-metzia-59b-5-my-children` | [Bava Metzia 59b:5](https://www.sefaria.org/Bava_Metzia.59b.5) | `EMU-L26-R056` |
| `deuteronomy-30-12-in-heaven` | [Deuteronomy 30:12](https://www.sefaria.org/Deuteronomy.30.12) | `EMU-L26-R056` |
| `genesis-2-17-do-not-eat` | [Genesis 2:17](https://www.sefaria.org/Genesis.2.17) | `EMU-L26-R043`, `EMU-L26-R060` |
| `genesis-3-3-do-not-touch` | [Genesis 3:3](https://www.sefaria.org/Genesis.3.3) | `EMU-L26-R043` |
| `bereshit-rabbah-19-3-fence` | [Bereshit Rabbah 19:3](https://www.sefaria.org/Bereshit_Rabbah.19.3) | `EMU-L26-R043` |
| `guide-1-2-truth-and-good` | [Guide for the Perplexed I:2 (Ibn Tibbon)](https://www.sefaria.org/Guide_for_the_Perplexed%2C_Part_1.2.5) | `EMU-L26-R043` |
| `sotah-3a-4-folly` | [Sotah 3a:4](https://www.sefaria.org/Sotah.3a.4) | `EMU-L26-R043` |
| `mishnah-shabbat-7-2-labors` | [Mishnah Shabbat 7:2](https://www.sefaria.org/Mishnah_Shabbat.7.2) | `EMU-L26-R054` |
| `shabbat-49b-7-mishkan-labors` | [Shabbat 49b:7](https://www.sefaria.org/Shabbat.49b.7) | `EMU-L26-R060` |
| `shabbat-75b-5-finishing` | [Shabbat 75b:5](https://www.sefaria.org/Shabbat.75b.5) | `EMU-L26-R054` |
| `genesis-2-3-blessed-seventh-day` | [Genesis 2:3](https://www.sefaria.org/Genesis.2.3) | `EMU-L26-R060` |
| `megillah-9a-10-greek` | [Megillah 9a:10](https://www.sefaria.org/Megillah.9a.10) | `EMU-L26-R060` |
| `megillah-9a-11-septuagint` | [Megillah 9a:11](https://www.sefaria.org/Megillah.9a.11) | `EMU-L26-R060` |
| `rosh-hashanah-20a-16-postponement` | [Rosh Hashanah 20a:16](https://www.sefaria.org/Rosh_Hashanah.20a.16) | `EMU-L26-R060` |
| `leviticus-23-16-fifty` | [Leviticus 23:16](https://www.sefaria.org/Leviticus.23.16) | `EMU-L26-R060` |
| `exodus-19-10-11-preparation` | [Exodus 19:10-11](https://www.sefaria.org/Exodus.19.10-11) | `EMU-L26-R060` |
| `shabbat-86b-5-sinai-dispute` | [Shabbat 86b:5](https://www.sefaria.org/Shabbat.86b.5) | `EMU-L26-R060` |
| `i-kings-6-4-temple-windows` | [I Kings 6:4](https://www.sefaria.org/I_Kings.6.4) | `EMU-L26-R060` |
| `rashi-kings-6-4-outward-windows` | [Rashi on I Kings 6:4](https://www.sefaria.org/Rashi_on_I_Kings.6.4) | `EMU-L26-R060` |
| `shabbat-21b-8-door-window` | [Shabbat 21b:8](https://www.sefaria.org/Shabbat.21b.8) | `EMU-L26-R060` |
| `rashi-genesis-24-67-sarah-tent` | [Rashi on Genesis 24:67:1](https://www.sefaria.org/Rashi_on_Genesis.24.67.1) | `EMU-L26-R060` |
| `isaiah-49-6-light-to-nations` | [Isaiah 49:6](https://www.sefaria.org/Isaiah.49.6) | `EMU-L26-R060` |
| `rambam-helek-thirteen` | [Rambam on Mishnah Sanhedrin 10:1:15](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.15) | `EMU-L26-R057`, `EMU-L26-R058` |
| `rambam-helek-denial` | [Rambam on Mishnah Sanhedrin 10:1:30](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.30) | `EMU-L26-R057` |
| `albo-ikkarim-three` | [Sefer HaIkkarim, Maamar 1 13:1](https://www.sefaria.org/Sefer_HaIkkarim,_Maamar_1.13.1) | `EMU-L26-R057` |
| `rambam-helek-creator` | [Rambam on Mishnah Sanhedrin 10:1:16](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.16) | `EMU-L26-R057`, `EMU-L26-R058` |
| `rambam-helek-unity` | [Rambam on Mishnah Sanhedrin 10:1:17](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.17) | `EMU-L26-R057`, `EMU-L26-R058` |
| `rambam-helek-incorporeal` | [Rambam on Mishnah Sanhedrin 10:1:18](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.18) | `EMU-L26-R057`, `EMU-L26-R058` |
| `genesis-1-27-image` | [Genesis 1:27](https://www.sefaria.org/Genesis.1.27) | `EMU-L26-R057` |
| `rambam-helek-priority` | [Rambam on Mishnah Sanhedrin 10:1:19](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.19) | `EMU-L26-R057`, `EMU-L26-R058` |
| `rambam-helek-worship` | [Rambam on Mishnah Sanhedrin 10:1:20](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.20) | `EMU-L26-R057`, `EMU-L26-R058` |
| `rambam-helek-knowledge` | [Rambam on Mishnah Sanhedrin 10:1:27](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.27) | `EMU-L26-R057`, `EMU-L26-R058` |
| `chagigah-12a-15-enough` | [Chagigah 12a:15](https://www.sefaria.org/Chagigah.12a.15) | `EMU-L26-R058` |
| `dayenu-giving-torah` | [Pesach Haggadah, Magid, Dayenu 13](https://www.sefaria.org/Pesach_Haggadah,_Magid,_Dayenu.13) | `EMU-L26-R058` |
| `exodus-19-9-sinai-witness` | [Exodus 19:9](https://www.sefaria.org/Exodus.19.9) | `EMU-L26-R058` |
| `deuteronomy-34-10-moses` | [Deuteronomy 34:10](https://www.sefaria.org/Deuteronomy.34.10) | `EMU-L26-R058` |
| `rambam-helek-moses` | [Rambam on Mishnah Sanhedrin 10:1:22](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.22) | `EMU-L26-R058` |
| `exodus-20-16-speak` | [Exodus 20:16](https://www.sefaria.org/Exodus.20.16) | `EMU-L26-R058` |
| `makkot-24a-1-first-two` | [Makkot 24a:1](https://www.sefaria.org/Makkot.24a.1) | `EMU-L26-R058` |
| `rambam-helek-torah-heaven` | [Rambam on Mishnah Sanhedrin 10:1:25](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.25) | `EMU-L26-R058` |
| `rambam-helek-no-addition` | [Rambam on Mishnah Sanhedrin 10:1:26](https://www.sefaria.org/Rambam_on_Mishnah_Sanhedrin.10.1.26) | `EMU-L26-R058` |
