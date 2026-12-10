# Emunah lesson-audio register

Live record snapshot: **2026-12-10** (public record readback; both new English clips tested on the lesson pages).

**398** section-language slots · **288** verified live records · **0** ready to import · **110** not cut yet.

## Handoff for the Base44 agent

**No pending imports in this snapshot.** The linked manifest records earlier cuts and is not a list of clips to import again.

1. Use [the queue manifest](ready/manifest.json) as input. Match by the exact section key, not by heading text alone. Check the live lesson heading and language before writing. Do not substitute the full Drive recording.
2. Check whether the earlier audio workflow is still active. Use one writer at a time. Skip verified rows already present, and flag duplicates, drafts, or changed headings rather than replacing them.
3. Import one ready clip first using [the import instructions](ready/README.md). Verify the uploaded audio, the exact live row, and playback from the student lesson page in the correct language. Then finish the queue and report any exceptions.
4. Export the resulting live SectionAudio rows and regenerate this register with the export as `--live` and its UTC date as `--as-of`. Do not mark a clip live just because its MP3 is present in Git.

See [audio matching notes](REVIEW_NOTES.md) for known source gaps and cautions.

## Cut and paired

The two Dec 10 T30 clips below are already live, not part of the historical import manifest.

| Section key | Lesson heading | Audio | Source and exact excerpt | Duration (s) | Status |
| --- | --- | --- | --- | --- | --- |
| A01#s1@es | Palabras familiares y la búsqueda de claridad | [A01_s1@es.mp3](ready/A01_s1@es.mp3) | T01 0:18.280–1:36.750 (T01-C001) | 78.528 | Live — verified record |
| A01#s2@es | Cómo Daat construye un mundo lógico | [A01_s2@es.mp3](ready/A01_s2@es.mp3) | T25 14:47.900–17:27.400 (T25-C010, T25-C011, T25-C012) | 159.552 | Live — verified record |
| A01#s3@es | Las vulnerabilidades ocultas dentro de nuestra arquitectura cognitiva | [A01_s3@es.mp3](ready/A01_s3@es.mp3) | T25 20:36.000–23:31.340 (T25-C014, T25-C015) | 175.392 | Live — verified record |
| A01#s7@es | La Emunah es una conciencia fundacional directa, no una prueba | [A01_s7@es.mp3](ready/A01_s7@es.mp3) | T25 6:48.270–8:51.700 (T25-C005, T25-C006) | 123.480 | Live — verified record |
| A01#s8@es | Viviendo dentro del espacio infinito de Hamakom | [A01_s8@es.mp3](ready/A01_s8@es.mp3) | T04 33:08.570–34:38.600 (T04-C022) | 90.096 | Live — verified record |
| A02#s2@en | The Search for the Creator: A Fundamental Error | [A02_s2@en.mp3](ready/A02_s2@en.mp3) | T28 6:25.500–7:55.660 (T28-C005) | 90.216 | Live — verified record |
| A02#s3@en | Defining the Infinite: The Danger of Finite Terms | [A02_s3@en.mp3](ready/A02_s3@en.mp3) | T27 8:41.080–9:51.080 (T27-C006) | 70.056 | Live — verified record |
| A02#s4@en | Revelation as a Filtered Expression | [A02_s4@en.mp3](ready/A02_s4@en.mp3) | T28 12:16.560–13:24.000 (T28-C009) | 67.488 | Live — verified record |
| A02#s6@en | Understanding 'Sham' as Beyond the Coordinate | [A02_s6@en.mp3](ready/A02_s6@en.mp3) | T27 9:51.120–11:09.850 (T27-C006, T27-C007) | 78.792 | Live — verified record |
| A02#s8@en | Dependence Without Divinization | [A02_s8@en.mp3](ready/A02_s8@en.mp3) | T28 9:45.810–10:55.220 (T28-C007, T28-C008) | 69.480 | Live — verified record |
| A02#s1@es | Creando al personaje y al mundo: El experimento mental | [A02_s1@es.mp3](ready/A02_s1@es.mp3) | T01 17:38.030–18:15.250 (T01-C012) | 37.272 | Live — verified record |
| A02#s2@es | La búsqueda del Creador: Un error fundamental | [A02_s2@es.mp3](ready/A02_s2@es.mp3) | T01 18:59.400–20:12.500 (T01-C013) | 73.152 | Live — verified record |
| A02#s3@es | Definiendo lo infinito: El peligro de los términos finitos | [A02_s3@es.mp3](ready/A02_s3@es.mp3) | T01 20:43.190–22:18.330 (T01-C014, T01-C015) | 95.208 | Live — verified record |
| A02#s4@es | La revelación como una expresión filtrada | [A02_s4@es.mp3](ready/A02_s4@es.mp3) | T01 22:18.310–23:39.100 (T01-C015) | 80.856 | Live — verified record |
| A02#s5@es | Poniendo a prueba la presencia de Hashem | [A02_s5@es.mp3](ready/A02_s5@es.mp3) | T01 1:52.280–3:36.550 (T01-C002, T01-C003) | 104.328 | Live — verified record |
| A02#s6@es | Entendiendo 'Sham' como más allá de la coordenada | [A02_s6@es.mp3](ready/A02_s6@es.mp3) | T02 1:15.230–1:56.180 (T02-C002) | 41.016 | Live — verified record |
| A02#s8@es | Dependencia sin divinización | [A02_s8@es.mp3](ready/A02_s8@es.mp3) | T02 2:51.270–3:18.780 (T02-C002, T02-C003) | 27.576 | Live — verified record |
| A03#s1@en | The Flawed Language of Divine Knowledge | [A03_s1@en.mp3](ready/A03_s1@en.mp3) | T27 41:17.240–41:35.980 (T27-C026) | 18.792 | Live — verified record |
| A03#s2@en | Hashem Existing Outside the Temporal Framework | [A03_s2@en.mp3](ready/A03_s2@en.mp3) | T27 40:45.390–41:12.460 (T27-C025) | 27.120 | Live — verified record |
| A03#s3@en | Power Defined by Perfect Eternal Will | [A03_s3@en.mp3](ready/A03_s3@en.mp3) | T30 34:24.480–35:38.030 (T30-C021, T30-C022) | 73.608 | Live — verified record |
| A03#s4@en | Boundaries and the Choice of Self-Limitation | [A03_s4@en.mp3](ready/A03_s4@en.mp3) | T30 20:33.460–24:09.500 (T30-C012, T30-C013, T30-C014, T30-C015) | 216.096 | Live — verified record |
| A03#s5@en | Conditional Decisions and a Unified Reality | [A03_s5@en.mp3](ready/A03_s5@en.mp3) | T33 74:26.220–74:56.080 (T33-C046, T33-C047) | 29.928 | Live — verified record |
| A03#s6@en | The Temporal Error of Already Knowing | [A03_s6@en.mp3](ready/A03_s6@en.mp3) | T33 74:59.250–76:03.970 (T33-C047) | 64.776 | Live — verified record |
| A03#s7@en | Divine Knowledge and Genuine Human Agency | [A03_s7@en.mp3](ready/A03_s7@en.mp3) | T30 39:16.440–40:35.270 (T30-C025) | 78.888 | Live — verified record |
| A03#s1@es | El lenguaje defectuoso del conocimiento divino | [A03_s1@es.mp3](ready/A03_s1@es.mp3) | T02 3:18.760–4:21.420 (T02-C003) | 62.712 | Live — verified record |
| A03#s2@es | Hashem existiendo fuera del marco temporal | [A03_s2@es.mp3](ready/A03_s2@es.mp3) | T01 4:48.720–6:13.000 (T01-C004) | 84.336 | Live — verified record |
| A03#s4@es | Límites y la elección de la autolimitación | [A03_s4@es.mp3](ready/A03_s4@es.mp3) | T09 7:00.120–9:17.130 (T09-C006) | 137.064 | Live — verified record |
| A03#s5@es | Decisiones condicionales y una realidad unificada | [A03_s5@es.mp3](ready/A03_s5@es.mp3) | T01 15:39.310–16:14.050 (T01-C011) | 34.800 | Live — verified record |
| A03#s6@es | El error temporal de saber ya | [A03_s6@es.mp3](ready/A03_s6@es.mp3) | T01 7:20.650–7:46.200 (T01-C005) | 25.608 | Live — verified record |
| A03#s7@es | Conocimiento divino y agencia humana genuina | [A03_s7@es.mp3](ready/A03_s7@es.mp3) | T01 7:58.330–9:29.420 (T01-C006, T01-C007) | 91.152 | Live — verified record |
| A04#s1@en | Angles on a Singular Reality | [A04_s1@en.mp3](ready/A04_s1@en.mp3) | T33 14:28.420–15:19.710 (T33-C008, T33-C009) | 51.360 | Live — verified record |
| A04#s2@en | The Vocabulary of Action Versus Essence | [A04_s2@en.mp3](ready/A04_s2@en.mp3) | T33 24:09.160–25:39.340 (T33-C015, T33-C016) | 90.240 | Live — verified record |
| A04#s3@en | Shalem: The Affirmative Center | [A04_s3@en.mp3](ready/A04_s3@en.mp3) | T33 28:54.720–29:50.450 (T33-C018, T33-C019) | 55.800 | Live — verified record |
| A04#s4@en | The Implications of Change and Limitation | [A04_s4@en.mp3](ready/A04_s4@en.mp3) | T30 38:03.530–38:57.040 (T30-C024) | 53.568 | Live — verified record |
| A04#s6@en | Consequence, Not Caprice: The Mechanics of Interaction | [A04_s6@en.mp3](ready/A04_s6@en.mp3) | T33 68:48.810–69:15.430 (T33-C042, T33-C043) | 26.688 | Live — verified record |
| A04#s7@en | Divine Will as Complete from the Outset | [A04_s7@en.mp3](ready/A04_s7@en.mp3) | T33 27:23.620–28:17.020 (T33-C018) | 53.448 | Live — verified record |
| A04#s8@en | Preparing the Ground for Purpose and Creation | [A04_s8@en.mp3](ready/A04_s8@en.mp3) | T33 22:29.450–23:13.940 (T33-C014) | 44.544 | Live — verified record |
| A04#s9@en | Synthesis | [A04_s9@en.mp3](ready/A04_s9@en.mp3) | T33 20:44.090–21:27.770 (T33-C013) | 43.728 | Live — verified record |
| A04#s1@es | Ángulos sobre una realidad singular | [A04_s1@es.mp3](ready/A04_s1@es.mp3) | T02 0:16.590–0:40.480 (T02-C001) | 23.952 | Live — verified record |
| A04#s2@es | El vocabulario de la acción frente a la esencia | [A04_s2@es.mp3](ready/A04_s2@es.mp3) | T02 10:09.480–11:01.100 (T02-C008) | 51.672 | Live — verified record |
| A04#s3@es | Shalem: El centro afirmativo | [A04_s3@es.mp3](ready/A04_s3@es.mp3) | T09 2:00.990–3:38.600 (T09-C002, T09-C003) | 97.680 | Live — verified record |
| A04#s4@es | Las implicaciones del cambio y la limitación | [A04_s4@es.mp3](ready/A04_s4@es.mp3) | T09 12:55.190–13:34.320 (T09-C009) | 39.192 | Live — verified record |
| A04#s5@es | Más allá del temperamento secuencial | [A04_s5@es.mp3](ready/A04_s5@es.mp3) | T01 16:15.260–17:15.460 (T01-C011, T01-C012) | 60.264 | Live — verified record |
| A04#s6@es | Consecuencia, no capricho: La mecánica de la interacción | [A04_s6@es.mp3](ready/A04_s6@es.mp3) | T09 28:24.230–29:48.620 (T09-C019, T09-C020) | 84.456 | Live — verified record |
| A04#s7@es | La voluntad divina como completa desde el principio | [A04_s7@es.mp3](ready/A04_s7@es.mp3) | T09 13:35.300–13:57.230 (T09-C009) | 21.984 | Live — verified record |
| A04#s8@es | Preparando el terreno para el propósito y la creación | [A04_s8@es.mp3](ready/A04_s8@es.mp3) | T02 12:14.210–13:12.050 (T02-C009, T02-C010) | 57.888 | Live — verified record |
| A04#s9@es | Síntesis | [A04_s9@es.mp3](ready/A04_s9@es.mp3) | T09 1:15.950–2:14.280 (T09-C001, T09-C002) | 58.392 | Live — verified record |
| A05#s1@en | The Necessary Reality | [A05_s1@en.mp3](ready/A05_s1@en.mp3) | T33 6:50.980–8:01.700 (T33-C004) | 70.776 | Live — verified record |
| A05#s3@en | Beyond the Domino Effect | [A05_s3@en.mp3](ready/A05_s3@en.mp3) | T33 3:13.890–4:52.290 (T33-C001, T33-C002) | 98.448 | Live — verified record |
| A05#s6@en | Divine independence: everything depends on Hashem while He depends on nothing | [A05_s6@en.mp3](ready/A05_s6@en.mp3) | T33 5:46.910–6:34.970 (T33-C003) | 48.120 | Live — verified record |
| A05#s8@en | The Pulse of the Present: Emunah as Constant Connection | [A05_s8@en.mp3](ready/A05_s8@en.mp3) | T30 4:23.220–5:22.510 (T30-C003) | 59.352 | Live — verified record |
| A05#s1@es | La Realidad Necesaria | [A05_s1@es.mp3](ready/A05_s1@es.mp3) | T02 13:22.990–13:59.260 (T02-C010) | 36.336 | Live — verified record |
| A05#s2@es | La realidad requiere una fuente | [A05_s2@es.mp3](ready/A05_s2@es.mp3) | T09 19:08.280–20:00.140 (T09-C013) | 51.912 | Live — verified record |
| A05#s3@es | Más allá del efecto dominó | [A05_s3@es.mp3](ready/A05_s3@es.mp3) | T02 13:59.270–14:30.390 (T02-C010, T02-C011) | 31.176 | Live — verified record |
| A05#s4@es | La corriente constante del ser | [A05_s4@es.mp3](ready/A05_s4@es.mp3) | T02 14:30.440–14:54.560 (T02-C011) | 24.168 | Live — verified record |
| A05#s5@es | El pulso ininterrumpido de la creación | [A05_s5@es.mp3](ready/A05_s5@es.mp3) | T02 9:35.810–10:09.390 (T02-C008) | 33.648 | Live — verified record |
| A05#s6@es | Independencia Divina: todo depende de Hashem mientras Él no depende de nada | [A05_s6@es.mp3](ready/A05_s6@es.mp3) | T02 14:54.650–15:10.840 (T02-C011) | 16.248 | Live — verified record |
| A05#s7@es | El regalo de la existencia | [A05_s7@es.mp3](ready/A05_s7@es.mp3) | T02 22:24.480–23:33.600 (T02-C016) | 69.168 | Live — verified record |
| A05#s8@es | El pulso del presente: Emuná como conexión constante | [A05_s8@es.mp3](ready/A05_s8@es.mp3) | T09 20:07.000–20:40.730 (T09-C013) | 33.792 | Live — verified record |
| A06#s1@en | The Immutability of the Divine Plan | [A06_s1@en.mp3](ready/A06_s1@en.mp3) | T33 74:01.700–74:24.630 (T33-C046) | 22.992 | Live — verified record |
| A06#s2@en | The Illusion of the Divine Suggestion Box | [A06_s2@en.mp3](ready/A06_s2@en.mp3) | T30 50:11.900–50:42.050 (T30-C031) | 30.216 | Live — verified record |
| A06#s4@en | Aligning Requests with Our Unique Mission | [A06_s4@en.mp3](ready/A06_s4@en.mp3) | T33 71:00.240–71:19.290 (T33-C044) | 19.104 | Live — verified record |
| A06#s5@en | A changed person occupies a different relation to the same divine plan. | [A06_s5@en.mp3](ready/A06_s5@en.mp3) | T33 72:38.380–73:09.030 (T33-C045) | 30.720 | Live — verified record |
| A06#s6@en | Preventive Tefilah and Internal Awakening | [A06_s6@en.mp3](ready/A06_s6@en.mp3) | T33 73:10.770–73:31.930 (T33-C045) | 21.216 | Live — verified record |
| A06#s7@en | Prayer as Real Speech and Internal Movement | [A06_s7@en.mp3](ready/A06_s7@en.mp3) | T33 70:31.010–71:00.140 (T33-C043) | 29.184 | Live — verified record |
| A06#s8@en | Validating Experience in Prayer | [A06_s8@en.mp3](ready/A06_s8@en.mp3) | T33 76:13.740–76:40.750 (T33-C048) | 27.072 | Live — verified record |
| A06#s1@es | La inmutabilidad del Plan Divino | [A06_s1@es.mp3](ready/A06_s1@es.mp3) | T02 15:38.440–16:36.320 (T02-C012) | 57.936 | Live — verified record |
| A06#s2@es | La ilusión del buzón de sugerencias divino | [A06_s2@es.mp3](ready/A06_s2@es.mp3) | T02 17:21.230–17:45.440 (T02-C013) | 24.264 | Live — verified record |
| A06#s3@es | La naturaleza reflexiva de la Tefilah | [A06_s3@es.mp3](ready/A06_s3@es.mp3) | T01 29:36.340–29:54.070 (T01-C016, T01-C017) | 17.784 | Live — verified record |
| A06#s4@es | Alinear nuestras peticiones con nuestra misión única | [A06_s4@es.mp3](ready/A06_s4@es.mp3) | T08 15:11.760–17:09.170 (T08-C010) | 117.480 | Live — verified record |
| A06#s5@es | Una persona transformada ocupa una relación distinta frente al mismo plan divino. | [A06_s5@es.mp3](ready/A06_s5@es.mp3) | T01 31:14.610–32:21.130 (T01-C018, T01-C019) | 66.576 | Live — verified record |
| A06#s7@es | La oración como discurso real y movimiento interno | [A06_s7@es.mp3](ready/A06_s7@es.mp3) | T02 18:21.890–19:06.160 (T02-C014, T02-C015) | 44.328 | Live — verified record |
| A06#s8@es | Validating Experience in Prayer | [A06_s8@es.mp3](ready/A06_s8@es.mp3) | T02 23:34.550–23:56.890 (T02-C016, T02-C017) | 22.392 | Live — verified record |
| A07#s1@en | The Complexity of Human Perception | [A07_s1@en.mp3](ready/A07_s1@en.mp3) | T33 11:59.090–13:28.990 (T33-C007) | 89.952 | Live — verified record |
| A07#s2@en | The Intricate Architecture of Human Experience | [A07_s2@en.mp3](ready/A07_s2@en.mp3) | T33 13:30.400–14:13.740 (T33-C008) | 43.392 | Live — verified record |
| A07#s3@en | Pshitut: Hashem’s Absolute Simplicity | [A07_s3@en.mp3](ready/A07_s3@en.mp3) | T33 15:38.730–17:15.940 (T33-C009, T33-C010) | 97.272 | Live — verified record |
| A07#s5@en | The Necessity of Unity | [A07_s5@en.mp3](ready/A07_s5@en.mp3) | T33 17:39.530–18:47.730 (T33-C011) | 68.256 | Live — verified record |
| A07#s8@en | Distinguishing Realms: Physical, Spiritual, and the Divine Source | [A07_s8@en.mp3](ready/A07_s8@en.mp3) | T27 30:19.440–32:11.900 (T27-C019, T27-C020) | 112.512 | Live — verified record |
| A07#s1@es | La complejidad de la percepción humana | [A07_s1@es.mp3](ready/A07_s1@es.mp3) | T02 28:04.090–29:02.580 (T02-C020) | 58.560 | Live — verified record |
| A07#s2@es | La intrincada arquitectura de la experiencia humana | [A07_s2@es.mp3](ready/A07_s2@es.mp3) | T12 13:26.720–14:18.000 (T12-C009) | 51.336 | Live — verified record |
| A07#s3@es | Pshitut: La simplicidad absoluta de Hashem | [A07_s3@es.mp3](ready/A07_s3@es.mp3) | T02 29:02.580–30:13.540 (T02-C020, T02-C021) | 71.016 | Live — verified record |
| A07#s4@es | La unidad del pensamiento y la creación | [A07_s4@es.mp3](ready/A07_s4@es.mp3) | T12 14:48.620–16:36.810 (T12-C010) | 108.240 | Live — verified record |
| A07#s5@es | La Necesidad de la Unidad | [A07_s5@es.mp3](ready/A07_s5@es.mp3) | T12 19:38.750–20:10.870 (T12-C013) | 32.184 | Live — verified record |
| A07#s6@es | La Singularidad más allá de la Limitación | [A07_s6@es.mp3](ready/A07_s6@es.mp3) | T12 20:10.930–20:23.260 (T12-C014) | 12.384 | Live — verified record |
| A07#s7@es | Definiendo el reino de lo no físico | [A07_s7@es.mp3](ready/A07_s7@es.mp3) | T22 39:45.550–40:47.140 (T22-C030) | 61.656 | Live — verified record |
| A08#s1@en | The Absolute Self-Sufficiency of Hashem | [A08_s1@en.mp3](ready/A08_s1@en.mp3) | T33 25:44.480–26:53.120 (T33-C016, T33-C017) | 68.688 | Live — verified record |
| A08#s2@en | Creation is for the recipient's good. | [A08_s2@en.mp3](ready/A08_s2@en.mp3) | T33 37:02.150–37:48.530 (T33-C024) | 46.440 | Live — verified record |
| A08#s3@en | The Highest Good is Closeness and Likeness to the Giver, Not Endless Passive Pleasure | [A08_s3@en.mp3](ready/A08_s3@en.mp3) | T33 37:52.620–39:31.100 (T33-C024, T33-C025, T33-C026) | 98.544 | Live — verified record |
| A08#s4@en | Why not create the person already perfected? | [A08_s4@en.mp3](ready/A08_s4@en.mp3) | T33 53:09.580–54:16.580 (T33-C034) | 67.056 | Live — verified record |
| A08#s5@en | The Architecture of Human Development: A Divine Design | [A08_s5@en.mp3](ready/A08_s5@en.mp3) | T33 55:31.030–57:20.960 (T33-C034, T33-C035) | 109.992 | Live — verified record |
| A08#s6@en | The Bread of Shame: Why Free Gifts Can Feel Empty | [A08_s6@en.mp3](ready/A08_s6@en.mp3) | T33 49:54.190–50:54.180 (T33-C032, T33-C033) | 60.048 | Live — verified record |
| A08#s7@en | Earned Development Changes What the Receiver Is | [A08_s7@en.mp3](ready/A08_s7@en.mp3) | T33 57:22.020–58:59.230 (T33-C035) | 97.272 | Live — verified record |
| A08#s1@es | La autosuficiencia absoluta de Hashem | [A08_s1@es.mp3](ready/A08_s1@es.mp3) | T12 9:33.550–10:02.850 (T12-C006) | 29.352 | Live — verified record |
| A08#s2@es | La creación es para el bien del receptor. | [A08_s2@es.mp3](ready/A08_s2@es.mp3) | T12 10:46.140–11:16.190 (T12-C007) | 30.120 | Live — verified record |
| A08#s3@es | El bien supremo es la cercanía y la semejanza con el Dador, no un placer pasivo e infinito | [A08_s3@es.mp3](ready/A08_s3@es.mp3) | T12 41:57.420–43:49.940 (T12-C027, T12-C028) | 112.584 | Live — verified record |
| A08#s4@es | ¿Por qué no crear a la persona ya perfecta? | [A08_s4@es.mp3](ready/A08_s4@es.mp3) | T12 48:36.580–50:21.850 (T12-C028) | 105.336 | Live — verified record |
| A08#s5@es | La arquitectura del desarrollo humano: un diseño divino | [A08_s5@es.mp3](ready/A08_s5@es.mp3) | T12 50:21.850–51:02.520 (T12-C028, T12-C029) | 40.728 | Live — verified record |
| A08#s6@es | El pan de la vergüenza: Por qué los regalos gratuitos pueden sentirse vacíos | [A08_s6@es.mp3](ready/A08_s6@es.mp3) | T12 34:08.650–34:49.880 (T12-C025, T12-C026) | 41.280 | Live — verified record |
| A08#s7@es | El desarrollo ganado cambia lo que el receptor es | [A08_s7@es.mp3](ready/A08_s7@es.mp3) | T12 51:02.770–51:24.500 (T12-C029) | 21.792 | Live — verified record |
| A09#s1@en | The Impossibility of a Granted Independence | [A09_s1@en.mp3](ready/A09_s1@en.mp3) | T33 45:03.420–46:25.810 (T33-C029, T33-C030) | 82.440 | Live — verified record |
| A09#s2@en | The Hollow Echo of Compulsion | [A09_s2@en.mp3](ready/A09_s2@en.mp3) | T33 81:23.530–81:51.780 (T33-C051) | 28.320 | Live — verified record |
| A09#s4@en | The possibility of self-damage is not incidental to agency | [A09_s4@en.mp3](ready/A09_s4@en.mp3) | T33 61:18.590–62:51.100 (T33-C037, T33-C038) | 92.568 | Live — verified record |
| A09#s5@en | Choosing Construction When Destruction is Possible | [A09_s5@en.mp3](ready/A09_s5@en.mp3) | T33 64:57.470–65:42.720 (T33-C039) | 45.312 | Live — verified record |
| A09#s1@es | La Imposibilidad de una Independencia Otorgada | [A09_s1@es.mp3](ready/A09_s1@es.mp3) | T12 53:39.340–54:27.000 (T12-C030) | 47.712 | Live — verified record |
| A09#s4@es | La posibilidad del auto-daño no es incidental a la agencia | [A09_s4@es.mp3](ready/A09_s4@es.mp3) | T12 51:25.340–52:04.370 (T12-C029) | 39.096 | Live — verified record |
| A09#s5@es | Elegir la construcción cuando la destrucción es posible | [A09_s5@es.mp3](ready/A09_s5@es.mp3) | T12 52:05.340–52:49.990 (T12-C029, T12-C030) | 44.712 | Live — verified record |
| A09#s6@en | Instincts: Directed Energy, Not Evil | [Published MP3](https://media.base44.com/files/public/6a538c6ad7d66ed159a69707/b2cd6431924357e6463f0ac3290c536a_A09_s6_en.mp3) | T30 27:13.770–27:45.200 | 31.478 | Live — verified record |
| A09#s6@es | Instintos: Energía dirigida, no maldad | [A09_s6@es.mp3](ready/A09_s6@es.mp3) | T17 0:00.000–0:26.050 (T17-C001) | 26.112 | Live — verified record |
| A09#s7@es | El cuerpo y la Neshama requieren una amistad protectora y guiada | [A09_s7@es.mp3](ready/A09_s7@es.mp3) | T13 26:21.490–26:57.660 (T13-C014) | 36.240 | Live — verified record |
| A09#s8@es | Tu propio mejor amigo: El fundamento de la misión | [A09_s8@es.mp3](ready/A09_s8@es.mp3) | T13 34:49.480–35:57.790 (T13-C020) | 68.376 | Live — verified record |
| A10#s3@en | A finite world requires measured revelation. | [A10_s3@en.mp3](ready/A10_s3@en.mp3) | T33 32:23.120–33:13.650 (T33-C021) | 50.592 | Live — verified record |
| A10#s4@en | The Architecture of Divine Will | [A10_s4@en.mp3](ready/A10_s4@en.mp3) | T33 26:53.330–27:20.020 (T33-C017) | 26.760 | Live — verified record |
| A10#s5@en | Limits can give form rather than merely deprive. | [A10_s5@en.mp3](ready/A10_s5@en.mp3) | T33 28:16.770–28:30.100 (T33-C018) | 13.392 | Live — verified record |
| A10#s6@en | The Inner Architecture of Hospitality | [A10_s6@en.mp3](ready/A10_s6@en.mp3) | T33 65:49.240–66:44.030 (T33-C040) | 54.840 | Live — verified record |
| A10#s7@en | Ethical Tzimtzum: Creating Space for Others | [A10_s7@en.mp3](ready/A10_s7@en.mp3) | T33 66:58.400–67:36.020 (T33-C040, T33-C041) | 37.680 | Live — verified record |
| A10#s1@es | El patrón de la presencia | [A10_s1@es.mp3](ready/A10_s1@es.mp3) | T26 12:07.030–13:19.170 (T26-C009) | 72.192 | Live — verified record |
| A10#s2@en | The Art of Sacred Withdrawal | [Published MP3](https://media.base44.com/files/public/6a538c6ad7d66ed159a69707/47eaa1645f2916b08a2555cafc27ba74_A10_s2_en.mp3) | T30 47:20.900–48:36.200 | 75.337 | Live — verified record |
| A10#s2@es | El arte del retiro sagrado | [A10_s2@es.mp3](ready/A10_s2@es.mp3) | T12 5:45.150–6:25.750 (T12-C004, T12-C005) | 40.656 | Live — verified record |
| A10#s3@es | Un mundo finito requiere una revelación medida. | [A10_s3@es.mp3](ready/A10_s3@es.mp3) | T38 10:24.480–11:54.360 (T38-C008, T38-C009) | 89.928 | Live — verified record |
| A10#s4@es | La arquitectura de la voluntad divina | [A10_s4@es.mp3](ready/A10_s4@es.mp3) | T38 11:59.410–13:10.430 (T38-C010) | 71.088 | Live — verified record |
| A10#s7@es | Tzimtzum Ético: Creando Espacio para los Demás | [A10_s7@es.mp3](ready/A10_s7@es.mp3) | T26 30:18.930–30:41.230 (T26-C020, T26-C021) | 22.368 | Live — verified record |
| A10#s8@es | Espacio saludable: Limitación, no borrado | [A10_s8@es.mp3](ready/A10_s8@es.mp3) | T26 34:58.540–36:04.020 (T26-C023) | 65.544 | Live — verified record |
| A11#s1@es | El microcosmos humano: Adam como Olam Katan | [A11_s1@es.mp3](ready/A11_s1@es.mp3) | T23 2:28.040–2:48.340 (T23-C002) | 20.352 | Live — verified record |
| A11#s2@es | Olam como Adam Gadol | [A11_s2@es.mp3](ready/A11_s2@es.mp3) | T23 2:49.000–3:08.500 (T23-C002) | 19.560 | Live — verified record |
| A11#s3@es | El Plan Maestro del Arquitecto Divino | [A11_s3@es.mp3](ready/A11_s3@es.mp3) | T23 3:10.000–3:26.950 (T23-C002, T23-C003) | 17.016 | Live — verified record |
| A11#s4@es | La arquitectura de la existencia: La Torá como código subyacente | [A11_s4@es.mp3](ready/A11_s4@es.mp3) | T23 3:28.230–4:14.380 (T23-C003) | 46.200 | Live — verified record |
| A11#s6@es | El Mapa Interior de la Parashá | [A11_s6@es.mp3](ready/A11_s6@es.mp3) | T23 1:19.790–2:20.750 (T23-C001, T23-C002) | 61.008 | Live — verified record |
| A11#s8@es | Mapeando el diseño interior | [A11_s8@es.mp3](ready/A11_s8@es.mp3) | T23 7:51.150–8:34.000 (T23-C006) | 42.912 | Live — verified record |
| A11#s1@en | The Human Microcosm: Adam as Olam Katan | [A11_s1@en.mp3](ready/A11_s1@en.mp3) | EMU-L26-R054 8:56.600–9:24.440 (EMU-L26-R054-C002) | 27.840 | Live — verified record |
| A12#s1@en | The Straits of the Soul: Metzar Yam | [A12_s1@en.mp3](ready/A12_s1@en.mp3) | T31 0:50.130–1:38.380 (T31-C001, T31-C002) | 48.312 | Live — verified record |
| A12#s2@en | The Ocean: Our First Glimpse of the Infinite | [A12_s2@en.mp3](ready/A12_s2@en.mp3) | T31 0:22.160–0:43.590 (T31-C001) | 21.480 | Live — verified record |
| A12#s4@en | The Childhood Encounter with Limitation | [A12_s4@en.mp3](ready/A12_s4@en.mp3) | T31 7:34.130–10:32.270 (T31-C005, T31-C006, T31-C007) | 178.200 | Live — verified record |
| A12#s5@en | The Weight of Names and the Fragility of Vision | [A12_s5@en.mp3](ready/A12_s5@en.mp3) | T32 5:18.560–5:40.230 (T32-C003) | 21.720 | Live — verified record |
| A12#s7@en | The Allure of Limitation | [A12_s7@en.mp3](ready/A12_s7@en.mp3) | T32 16:54.490–18:44.390 (T32-C009, T32-C010, T32-C011) | 109.968 | Live — verified record |
| A12#s8@en | The Architecture of Self-Identification | [A12_s8@en.mp3](ready/A12_s8@en.mp3) | T32 18:46.500–20:27.280 (T32-C012, T32-C013) | 100.848 | Live — verified record |
| A12#s9@en | The Inversion of Purpose: When Mitzvot Become Mere Routine | [A12_s9@en.mp3](ready/A12_s9@en.mp3) | T32 25:57.320–26:44.400 (T32-C016, T32-C017) | 47.136 | Live — verified record |
| A12#s10@en | The Necessity of Conscious Breath | [A12_s10@en.mp3](ready/A12_s10@en.mp3) | T32 23:09.800–23:41.800 (T32-C015) | 32.064 | Live — verified record |
| A12#s3@es | La doble ilusión del Faraón: La arquitectura de la limitación | [A12_s3@es.mp3](ready/A12_s3@es.mp3) | T23 23:57.420–25:00.050 (T23-C016) | 62.688 | Live — verified record |
| A12#s4@es | El encuentro infantil con la limitación | [A12_s4@es.mp3](ready/A12_s4@es.mp3) | T23 30:48.320–32:57.830 (T23-C020, T23-C021) | 129.576 | Live — verified record |
| A12#s5@es | El peso de los nombres y la fragilidad de la visión | [A12_s5@es.mp3](ready/A12_s5@es.mp3) | T17 23:43.530–24:25.170 (T17-C017) | 41.688 | Live — verified record |
| A12#s6@es | Yosef y sus hermanos: El exilio del soñador | [A12_s6@es.mp3](ready/A12_s6@es.mp3) | T23 33:13.100–36:38.540 (T23-C022, T23-C023, T23-C024) | 205.488 | Live — verified record |
| A12#s7@es | El atractivo de la limitación | [A12_s7@es.mp3](ready/A12_s7@es.mp3) | T23 40:53.800–41:32.660 (T23-C026, T23-C027) | 38.928 | Live — verified record |
| A12#s8@es | La arquitectura de la autoidentificación | [A12_s8@es.mp3](ready/A12_s8@es.mp3) | T23 41:41.720–43:01.240 (T23-C027) | 79.584 | Live — verified record |
| A12#s9@es | La inversión del propósito: cuando las mitzvot se convierten en simple rutina | [A12_s9@es.mp3](ready/A12_s9@es.mp3) | T23 43:58.220–45:49.700 (T23-C028, T23-C029) | 111.528 | Live — verified record |
| A12#s10@es | La necesidad de la respiración consciente | [A12_s10@es.mp3](ready/A12_s10@es.mp3) | T23 9:16.440–10:25.910 (T23-C006, T23-C007) | 69.528 | Live — verified record |
| A13#s1@en | The Collapse of the Constructed Self | [A13_s1@en.mp3](ready/A13_s1@en.mp3) | T32 36:19.930–37:30.140 (T32-C025) | 70.272 | Live — verified record |
| A13#s2@en | The Pain of Shedding a False Skin | [A13_s2@en.mp3](ready/A13_s2@en.mp3) | T32 37:40.060–38:11.350 (T32-C026) | 31.344 | Live — verified record |
| A13#s4@en | Internal Revolution Through Prayer | [A13_s4@en.mp3](ready/A13_s4@en.mp3) | T32 38:22.160–38:58.880 (T32-C026) | 36.768 | Live — verified record |
| A13#s5@en | The Terror of Transformation | [A13_s5@en.mp3](ready/A13_s5@en.mp3) | T32 39:52.360–40:29.670 (T32-C027) | 37.368 | Live — verified record |
| A13#s6@en | Entering the Sea: The Courage to Let Go | [A13_s6@en.mp3](ready/A13_s6@en.mp3) | T32 39:11.980–39:37.610 (T32-C027) | 25.680 | Live — verified record |
| A13#s7@en | The Sea as a Threshold of Infinite Grace | [A13_s7@en.mp3](ready/A13_s7@en.mp3) | T32 40:46.880–41:47.830 (T32-C028) | 61.008 | Live — verified record |
| A13#s9@en | The Architecture of Trust: Strategy, Effort, and Prayer | [A13_s9@en.mp3](ready/A13_s9@en.mp3) | T32 46:42.890–47:36.080 (T32-C033) | 53.256 | Live — verified record |
| A13#s1@es | El colapso del yo construido | [A13_s1@es.mp3](ready/A13_s1@es.mp3) | T23 46:49.130–48:12.660 (T23-C031) | 83.592 | Live — verified record |
| A13#s2@es | El dolor de desprenderse de una piel falsa | [A13_s2@es.mp3](ready/A13_s2@es.mp3) | T23 49:53.910–51:15.100 (T23-C032, T23-C033) | 81.240 | Live — verified record |
| A13#s3@es | El camino de la minoría: Despertar y elección | [A13_s3@es.mp3](ready/A13_s3@es.mp3) | T23 51:15.100–51:43.580 (T23-C033) | 28.536 | Live — verified record |
| A13#s4@es | Revolución interna a través de la oración | [A13_s4@es.mp3](ready/A13_s4@es.mp3) | T23 48:27.350–48:50.550 (T23-C032) | 23.256 | Live — verified record |
| A13#s5@es | El terror de la transformación | [A13_s5@es.mp3](ready/A13_s5@es.mp3) | T23 49:53.910–50:34.390 (T23-C033) | 40.536 | Live — verified record |
| A13#s6@es | Adentrándose en el mar: El coraje de dejar ir | [A13_s6@es.mp3](ready/A13_s6@es.mp3) | T23 54:01.020–54:23.390 (T23-C035) | 22.440 | Live — verified record |
| A13#s7@es | El mar como umbral de la gracia infinita | [A13_s7@es.mp3](ready/A13_s7@es.mp3) | T23 51:50.750–53:22.450 (T23-C034, T23-C035) | 91.752 | Live — verified record |
| A14#s4@en | Shabbat: Sanctuary in Time | [A14_s4@en.mp3](ready/A14_s4@en.mp3) | EMU-L26-R054 10:47.040–11:22.100 (EMU-L26-R054-C001) | 35.060 | Live — verified record |
| A14#s1@es | Más allá de la salida: encontrando nuestro centro | [A14_s1@es.mp3](ready/A14_s1@es.mp3) | T29 35:46.740–37:12.610 (T29-C025) | 85.920 | Live — verified record |
| A14#s3@es | Olam: La geografía de la presencia | [A14_s3@es.mp3](ready/A14_s3@es.mp3) | T25 40:42.800–41:05.470 (T25-C027) | 22.728 | Live — verified record |
| A14#s5@es | Nefesh: El santuario interior | [A14_s5@es.mp3](ready/A14_s5@es.mp3) | T25 41:06.430–41:49.690 (T25-C027) | 43.320 | Live — verified record |
| A14#s6@es | El aliento y la quietud: El santuario interior | [A14_s6@es.mp3](ready/A14_s6@es.mp3) | T25 43:36.230–43:48.610 (T25-C028) | 12.432 | Live — verified record |
| A14#s6@en | Breath and Stillness: The Inner Sanctuary | [A14_s6@en.mp3](ready/A14_s6@en.mp3) | EMU-L26-R060 50:59.480–52:14.240 (EMU-L26-R060-C001) | 74.760 | Live — verified record |
| A14#s7@es | Coreografiando la conciencia: El teatro de la vida interior | [A14_s7@es.mp3](ready/A14_s7@es.mp3) | T29 13:20.560–14:23.500 (T29-C009) | 63.000 | Live — verified record |
| A14#s8@es | Un santuario en movimiento | [A14_s8@es.mp3](ready/A14_s8@es.mp3) | T25 42:21.930–43:17.940 (T25-C028) | 56.064 | Live — verified record |
| A15#s1@es | La paradoja de la presencia: ver y vivir | [A15_s1@es.mp3](ready/A15_s1@es.mp3) | T24 25:19.600–26:14.060 (T24-C018, T24-C019) | 54.528 | Live — verified record |
| A15#s3@es | El momento del colapso: la impaciencia en el umbral | [A15_s3@es.mp3](ready/A15_s3@es.mp3) | T24 11:37.070–12:26.990 (T24-C009, T24-C010, T24-C011, T24-C012) | 49.968 | Live — verified record |
| A15#s4@es | Las tablas rotas como recipiente de esperanza | [A15_s4@es.mp3](ready/A15_s4@es.mp3) | T24 15:27.000–17:03.080 (T24-C012, T24-C013) | 96.144 | Live — verified record |
| A15#s5@es | Panim y Kavod: Esencia y Expresión | [A15_s5@es.mp3](ready/A15_s5@es.mp3) | T24 20:39.900–22:02.140 (T24-C015, T24-C016) | 82.296 | Live — verified record |
| A15#s6@es | La visibilidad de la soberanía divina | [A15_s6@es.mp3](ready/A15_s6@es.mp3) | T24 27:40.720–28:28.000 (T24-C020) | 47.328 | Live — verified record |
| A15#s7@es | Perspectiva más allá del participante | [A15_s7@es.mp3](ready/A15_s7@es.mp3) | T24 24:33.000–25:19.910 (T24-C018) | 46.968 | Live — verified record |
| A15#s8@es | La sabiduría de mirar hacia atrás: Achorai | [A15_s8@es.mp3](ready/A15_s8@es.mp3) | T24 32:19.830–33:37.640 (T24-C022, T24-C023) | 77.880 | Live — verified record |
| A15#s9@es | La lógica viva de la compasión | [A15_s9@es.mp3](ready/A15_s9@es.mp3) | T24 30:05.400–30:46.000 (T24-C021) | 40.656 | Live — verified record |
| A15#s10@es | Rachamim: El corazón interior del amor divino | [A15_s10@es.mp3](ready/A15_s10@es.mp3) | T24 29:14.120–30:05.390 (T24-C020, T24-C021) | 51.336 | Live — verified record |
| A16#s1@es | La sinfonía del ser interno | [A16_s1@es.mp3](ready/A16_s1@es.mp3) | T29 4:01.670–4:44.120 (T29-C003) | 42.504 | Live — verified record |
| A16#s2@es | Los personajes dramáticos del alma | [A16_s2@es.mp3](ready/A16_s2@es.mp3) | T35 0:00.000–1:22.180 (T35-C001) | 82.248 | Live — verified record |
| A16#s5@es | Interrumpiendo el piloto automático | [A16_s5@es.mp3](ready/A16_s5@es.mp3) | T35 5:22.470–6:13.700 (T35-C004) | 51.288 | Live — verified record |
| A16#s6@es | Identificando la voz antes de la elección | [A16_s6@es.mp3](ready/A16_s6@es.mp3) | T35 11:54.640–12:35.520 (T35-C009, T35-C010) | 40.944 | Live — verified record |
| A16#s7@es | Navegando el coro de demandas en conflicto | [A16_s7@es.mp3](ready/A16_s7@es.mp3) | T35 13:37.960–14:48.990 (T35-C010) | 71.088 | Live — verified record |
| A16#s8@es | El santuario de la pausa | [A16_s8@es.mp3](ready/A16_s8@es.mp3) | T29 14:26.100–15:58.020 (T29-C010) | 91.968 | Live — verified record |
| A17#s2@en | Neshama, Intellect, and the Physical Interface | [A17_s2@en.mp3](ready/A17_s2@en.mp3) | EMU-L26-R044 34:05.300–36:40.580 (EMU-L26-R044-C001) | 155.280 | Live — verified record |
| A17#s1@es | Mapeando el mundo interior: alma, conciencia y cuerpo | [A17_s1@es.mp3](ready/A17_s1@es.mp3) | T39 6:23.110–7:14.840 (T39-C004) | 51.792 | Live — verified record |
| A17#s2@es | Neshama, intelecto y la interfaz física | [A17_s2@es.mp3](ready/A17_s2@es.mp3) | T39 7:15.060–9:31.850 (T39-C005, T39-C006) | 136.848 | Live — verified record |
| A17#s3@es | Distinguiendo la correlación de la causalidad | [A17_s3@es.mp3](ready/A17_s3@es.mp3) | T39 9:53.880–11:31.990 (T39-C008, T39-C009) | 98.160 | Live — verified record |
| A17#s4@es | La arquitectura de la imaginación: Aprovechando el Dimyon | [A17_s4@es.mp3](ready/A17_s4@es.mp3) | T39 14:56.160–15:22.220 (T39-C011, T39-C012) | 26.112 | Live — verified record |
| A17#s5@es | La arquitectura de nuestro reino interior | [A17_s5@es.mp3](ready/A17_s5@es.mp3) | T39 16:46.730–18:26.840 (T39-C013) | 100.176 | Live — verified record |
| A17#s6@es | Desorden de abajo hacia arriba: Reacción, Emoción y Excusas Intelectuales | [A17_s6@es.mp3](ready/A17_s6@es.mp3) | T39 57:51.320–58:14.110 (T39-C042) | 22.848 | Live — verified record |
| A17#s7@es | El Orden Melech: Moach, Lev, Kaved | [A17_s7@es.mp3](ready/A17_s7@es.mp3) | T39 57:36.190–57:51.290 (T39-C042) | 15.168 | Live — verified record |
| A17#s8@es | Escuchar los estratos inferiores: Pasar de la reacción a la gobernanza | [A17_s8@es.mp3](ready/A17_s8@es.mp3) | T39 34:43.760–35:08.550 (T39-C026) | 24.840 | Live — verified record |
| A17#s9@es | La arquitectura de la justificación retrospectiva | [A17_s9@es.mp3](ready/A17_s9@es.mp3) | T39 58:14.230–58:57.520 (T39-C043) | 43.344 | Live — verified record |
| A18#s2@en | The Dual Nature of Pain: Deficiency Versus Diminishment | [A18_s2@en.mp3](ready/A18_s2@en.mp3) | T30 13:02.180–13:43.560 (T30-C007) | 41.448 | Live — verified record |
| A18#s11@en | Rediscovering Buried Strengths | [A18_s11@en.mp3](ready/A18_s11@en.mp3) | T33 23:16.980–24:16.780 (T33-C015) | 59.856 | Live — verified record |
| A18#s1@es | El niño interior: semillas de estabilidad | [A18_s1@es.mp3](ready/A18_s1@es.mp3) | T39 21:37.320–23:51.580 (T39-C016, T39-C017) | 134.328 | Live — verified record |
| A18#s2@es | La naturaleza dual del dolor: Deficiencia frente a disminución | [A18_s2@es.mp3](ready/A18_s2@es.mp3) | T36 15:40.790–17:30.770 (T36-C010, T36-C011) | 110.040 | Live — verified record |
| A18#s3@es | Diálogo imaginativo y justicia: El juicio interno | [A18_s3@es.mp3](ready/A18_s3@es.mp3) | T39 44:08.310–45:22.990 (T39-C032, T39-C033) | 74.736 | Live — verified record |
| A18#s4@es | Las explicaciones adultas no pueden reemplazar el reconocimiento al nivel donde se formó el dolor | [A18_s4@es.mp3](ready/A18_s4@es.mp3) | T39 33:36.360–34:46.450 (T39-C025, T39-C026) | 70.152 | Live — verified record |
| A18#s5@es | Reclamando nuestro espacio interno | [A18_s5@es.mp3](ready/A18_s5@es.mp3) | T39 53:32.080–54:22.440 (T39-C039) | 50.424 | Live — verified record |
| A18#s6@es | Más allá de la culpa: Abrazar la responsabilidad como capacidad de acción | [A18_s6@es.mp3](ready/A18_s6@es.mp3) | T36 17:41.480–18:18.160 (T36-C011) | 36.744 | Live — verified record |
| A18#s7@es | El Reshimu: Aceptando su pieza de rompecabezas única | [A18_s7@es.mp3](ready/A18_s7@es.mp3) | T38 19:10.230–20:57.610 (T38-C014, T38-C015, T38-C016) | 107.448 | Live — verified record |
| A18#s8@es | Honrando su diseño: Aceptación, responsabilidad y propósito | [A18_s8@es.mp3](ready/A18_s8@es.mp3) | T38 23:56.930–24:51.070 (T38-C018, T38-C019) | 54.192 | Live — verified record |
| A18#s9@es | La arquitectura del esfuerzo: Más allá de las apariencias superficiales | [A18_s9@es.mp3](ready/A18_s9@es.mp3) | T38 15:47.230–16:46.470 (T38-C013, T38-C014) | 59.304 | Live — verified record |
| A18#s10@es | Reentrenando la lente: Más allá del hábito de la crítica | [A18_s10@es.mp3](ready/A18_s10@es.mp3) | T22 23:59.260–24:59.740 (T22-C018, T22-C019) | 60.528 | Live — verified record |
| A18#s11@es | Redescubriendo fortalezas ocultas | [A18_s11@es.mp3](ready/A18_s11@es.mp3) | T38 51:48.810–53:07.930 (T38-C037, T38-C038) | 79.176 | Live — verified record |
| A19#s1@es | La realidad de la justicia humana | [A19_s1@es.mp3](ready/A19_s1@es.mp3) | T38 0:23.890–0:43.270 (T38-C001) | 19.440 | Live — verified record |
| A19#s2@es | Las ondas expansivas de la agencia humana | [A19_s2@es.mp3](ready/A19_s2@es.mp3) | T38 1:25.300–2:09.950 (T38-C002) | 44.712 | Live — verified record |
| A19#s3@es | Los ecos heredados de la elección | [A19_s3@es.mp3](ready/A19_s3@es.mp3) | T38 2:23.600–2:55.220 (T38-C002, T38-C003) | 31.680 | Live — verified record |
| A19#s4@es | Los límites de la justicia y la necesidad del propósito divino | [A19_s4@es.mp3](ready/A19_s4@es.mp3) | T38 2:55.560–3:26.060 (T38-C003) | 30.552 | Live — verified record |
| A19#s5@es | La necesidad del ocultamiento divino | [A19_s5@es.mp3](ready/A19_s5@es.mp3) | T38 4:30.050–5:34.360 (T38-C004, T38-C005) | 64.368 | Live — verified record |
| A19#s6@es | El despliegue del propósito divino | [A19_s6@es.mp3](ready/A19_s6@es.mp3) | T38 6:50.300–8:28.430 (T38-C006, T38-C007) | 98.184 | Live — verified record |
| A19#s7@es | La Interacción Armoniosa de Dos Modelos de Gobierno | [A19_s7@es.mp3](ready/A19_s7@es.mp3) | T38 28:23.750–29:25.920 (T38-C022) | 62.232 | Live — verified record |
| A19#s8@es | La naturaleza transformadora del Guehinom | [A19_s8@es.mp3](ready/A19_s8@es.mp3) | T38 6:16.490–6:43.020 (T38-C005) | 26.592 | Live — verified record |
| A19#s9@es | Alinearse con la revelación a través de la tefilah y la acción | [A19_s9@es.mp3](ready/A19_s9@es.mp3) | T21 24:25.050–25:47.220 (T21-C016) | 82.224 | Live — verified record |
| A19#s10@es | Retornando a la raíz: El ocultamiento como gobierno divino | [A19_s10@es.mp3](ready/A19_s10@es.mp3) | T21 30:11.170–30:43.920 (T21-C019) | 32.808 | Live — verified record |
| A20#s1@es | Cinco Pilares de la Dignidad: Mapeando los Mandamientos | [A20_s1@es.mp3](ready/A20_s1@es.mp3) | T22 2:15.280–5:07.060 (T22-C002, T22-C003, T22-C004) | 171.840 | Live — verified record |
| A20#s2@es | Del Límite a la Benevolencia: Protegiendo el Núcleo Humano | [A20_s2@es.mp3](ready/A20_s2@es.mp3) | T22 8:34.610–9:59.360 (T22-C007) | 84.816 | Live — verified record |
| A20#s3@es | Honrar al ser como fundamento del amor | [A20_s3@es.mp3](ready/A20_s3@es.mp3) | T22 11:51.270–13:02.210 (T22-C008, T22-C009) | 70.992 | Live — verified record |
| A20#s4@es | Más allá del principio del placer | [A20_s4@es.mp3](ready/A20_s4@es.mp3) | T16 37:18.530–38:46.420 (T16-C017, T16-C018) | 87.960 | Live — verified record |
| A20#s5@es | La alquimia de dar | [A20_s5@es.mp3](ready/A20_s5@es.mp3) | T16 38:46.720–39:13.570 (T16-C018, T16-C019) | 26.904 | Live — verified record |
| A20#s6@es | Más allá del acto de dar | [A20_s6@es.mp3](ready/A20_s6@es.mp3) | T16 39:13.620–39:33.020 (T16-C019) | 19.464 | Live — verified record |
| A20#s7@es | Tzimtzum: Hacer espacio para el otro | [A20_s7@es.mp3](ready/A20_s7@es.mp3) | T26 28:00.170–29:41.850 (T26-C019, T26-C020) | 101.736 | Live — verified record |
| A20#s8@es | Más allá del libro contable: Dar sin llevar la cuenta | [A20_s8@es.mp3](ready/A20_s8@es.mp3) | T16 43:39.020–44:16.030 (T16-C022) | 37.080 | Live — verified record |
| A20#s9@es | Compartiendo el horizonte de la realidad | [A20_s9@es.mp3](ready/A20_s9@es.mp3) | T22 4:54.330–6:44.790 (T22-C004, T22-C005) | 110.520 | Live — verified record |
| A20#s10@es | El registro viviente: Entendiendo nuestra Neshama superior | [A20_s10@es.mp3](ready/A20_s10@es.mp3) | T22 41:16.770–42:41.800 (T22-C031, T22-C032) | 85.080 | Live — verified record |
| A20#s11@es | Gan Eden, Gehinom y la consciencia expandida de nuestras acciones | [A20_s11@es.mp3](ready/A20_s11@es.mp3) | T22 43:12.480–44:06.840 (T22-C032) | 54.408 | Live — verified record |
| A20#s12@es | La arquitectura de tu retorno | [A20_s12@es.mp3](ready/A20_s12@es.mp3) | T16 47:49.590–49:04.530 (T16-C025, T16-C026) | 75.000 | Live — verified record |
| S01#s1@es | El eco diagnóstico: De Eicha a Purim | [S01_s1@es.mp3](ready/S01_s1@es.mp3) | T21 5:06.340–7:09.220 (T21-C004, T21-C005) | 122.928 | Live — verified record |
| S01#s2@es | La anatomía del desplazamiento: Eijá y la ilusión de un mundo roto | [S01_s2@es.mp3](ready/S01_s2@es.mp3) | T21 20:47.180–21:08.950 (T21-C013) | 21.840 | Live — verified record |
| S01#s3@es | La crisis del ocultamiento: Más allá del desplazamiento físico | [S01_s3@es.mp3](ready/S01_s3@es.mp3) | T21 26:52.400–28:10.340 (T21-C017, T21-C018) | 78.000 | Live — verified record |
| S01#s4@es | La revelación de la risa | [S01_s4@es.mp3](ready/S01_s4@es.mp3) | T21 30:44.080–31:43.170 (T21-C019) | 59.160 | Live — verified record |
| S02#s1@en | The Path of the Just: Foundation for Growth | [S02_s1@en.mp3](ready/S02_s1@en.mp3) | T34 0:41.600–1:33.560 (T34-C001) | 52.008 | Live — verified record |
| S02#s2@en | The Qualities of Zirizut | [S02_s2@en.mp3](ready/S02_s2@en.mp3) | T34 7:41.730–8:25.570 (T34-C005, T34-C006) | 43.896 | Live — verified record |
| S02#s3@en | The Trap of Bodily Comfort | [S02_s3@en.mp3](ready/S02_s3@en.mp3) | T34 13:12.360–14:03.860 (T34-C008, T34-C009) | 51.552 | Live — verified record |
| S02#s4@en | The Weight of Excessive Comfort | [S02_s4@en.mp3](ready/S02_s4@en.mp3) | T34 17:15.710–18:33.940 (T34-C011, T34-C012) | 78.288 | Live — verified record |
| S02#s5@en | The Trap of Irrational Fear | [S02_s5@en.mp3](ready/S02_s5@en.mp3) | T34 24:15.840–25:19.690 (T34-C016) | 63.912 | Live — verified record |
| S02#s6@en | Navigating the Threshold of Growth: Recklessness versus Discomfort | [S02_s6@en.mp3](ready/S02_s6@en.mp3) | T34 27:05.370–27:57.270 (T34-C017, T34-C018) | 51.960 | Live — verified record |
| S02#s7@en | The Fruit of Choosing Challenge | [S02_s7@en.mp3](ready/S02_s7@en.mp3) | T34 40:44.310–41:18.350 (T34-C025, T34-C026) | 34.104 | Live — verified record |
| S03#s2@es | La cuna de nuestro exilio: Babilonia y la Diáspora | [S03_s2@es.mp3](ready/S03_s2@es.mp3) | T18 5:30.330–5:56.810 (T18-C003, T18-C004) | 26.544 | Live — verified record |
| S03#s3@es | La arquitectura de nuestra realidad futura | [S03_s3@es.mp3](ready/S03_s3@es.mp3) | T18 6:34.970–8:55.850 (T18-C005, T18-C006, T18-C007) | 140.928 | Live — verified record |
| S03#s4@es | El vaso viviente: moldeando nuestra alma antes del horno | [S03_s4@es.mp3](ready/S03_s4@es.mp3) | T18 23:28.850–24:01.110 (T18-C015) | 32.328 | Live — verified record |
| S04#s1@es | La arquitectura del control total: La vida bajo el gobierno corporativo | [S04_s1@es.mp3](ready/S04_s1@es.mp3) | T19 0:13.990–2:15.000 (T19-C001, T19-C002) | 121.080 | Live — verified record |
| S04#s2@es | La presencia delegada: La IA y la ilusión de la conexión | [S04_s2@es.mp3](ready/S04_s2@es.mp3) | T19 2:56.850–3:56.620 (T19-C003) | 59.832 | Live — verified record |
| S04#s3@es | La desconexión de la realidad | [S04_s3@es.mp3](ready/S04_s3@es.mp3) | T19 10:39.390–12:39.700 (T19-C008, T19-C009) | 120.360 | Live — verified record |
| S04#s4@es | Más allá del horizonte corporativo: La realidad fracturada | [S04_s4@es.mp3](ready/S04_s4@es.mp3) | T19 14:09.680–15:49.250 (T19-C010, T19-C011) | 99.624 | Live — verified record |
| S04#s5@es | La arquitectura de los niveles ascendentes del alma | [S04_s5@es.mp3](ready/S04_s5@es.mp3) | T19 21:29.350–22:50.770 (T19-C013, T19-C014) | 81.480 | Live — verified record |
| S04#s6@es | Ascendiendo a la Radiantez: La Experiencia de las Esferas Superiores | [S04_s6@es.mp3](ready/S04_s6@es.mp3) | T19 29:23.520–30:26.820 (T19-C018, T19-C019) | 63.360 | Live — verified record |
| S04#s7@es | El puente entre mundos: El papel del intermediario | [S04_s7@es.mp3](ready/S04_s7@es.mp3) | T19 37:36.350–38:35.640 (T19-C024) | 59.352 | Live — verified record |
| S04#s8@es | El ascenso del alma: Propósito en el plano físico | [S04_s8@es.mp3](ready/S04_s8@es.mp3) | T19 45:05.900–45:46.360 (T19-C027, T19-C028) | 40.512 | Live — verified record |

## Remaining coverage by lesson

The numbers under Open are teaching-section ordinals. Not all open slots necessarily have a suitable original excerpt.

| Lesson | Language | Verified / Ready / Open / Review | Open section ordinals |
| --- | --- | --- | --- |
| A01 | en | 8 / 0 / 0 / 0 | — |
| A01 | es | 8 / 0 / 0 / 0 | — |
| A02 | en | 8 / 0 / 0 / 0 | — |
| A02 | es | 8 / 0 / 0 / 0 | — |
| A03 | en | 7 / 0 / 0 / 0 | — |
| A03 | es | 7 / 0 / 0 / 0 | — |
| A04 | en | 9 / 0 / 0 / 0 | — |
| A04 | es | 9 / 0 / 0 / 0 | — |
| A05 | en | 7 / 0 / 1 / 0 | 7 |
| A05 | es | 8 / 0 / 0 / 0 | — |
| A06 | en | 8 / 0 / 0 / 0 | — |
| A06 | es | 8 / 0 / 0 / 0 | — |
| A07 | en | 7 / 0 / 2 / 0 | 4, 9 |
| A07 | es | 8 / 0 / 1 / 0 | 9 |
| A08 | en | 7 / 0 / 1 / 0 | 8 |
| A08 | es | 8 / 0 / 0 / 0 | — |
| A09 | en | 5 / 0 / 3 / 0 | 3, 7, 8 |
| A09 | es | 7 / 0 / 1 / 0 | 2 |
| A10 | en | 6 / 0 / 2 / 0 | 1, 8 |
| A10 | es | 8 / 0 / 0 / 0 | — |
| A11 | en | 1 / 0 / 7 / 0 | 2, 3, 4, 5, 6, 7, 8 |
| A11 | es | 7 / 0 / 1 / 0 | 7 |
| A12 | en | 9 / 0 / 1 / 0 | 3 |
| A12 | es | 10 / 0 / 0 / 0 | — |
| A13 | en | 7 / 0 / 2 / 0 | 3, 8 |
| A13 | es | 8 / 0 / 1 / 0 | 9 |
| A14 | en | 2 / 0 / 6 / 0 | 1, 2, 3, 5, 7, 8 |
| A14 | es | 8 / 0 / 0 / 0 | — |
| A15 | en | 0 / 0 / 10 / 0 | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| A15 | es | 10 / 0 / 0 / 0 | — |
| A16 | en | 0 / 0 / 8 / 0 | 1, 2, 3, 4, 5, 6, 7, 8 |
| A16 | es | 8 / 0 / 0 / 0 | — |
| A17 | en | 1 / 0 / 8 / 0 | 1, 3, 4, 5, 6, 7, 8, 9 |
| A17 | es | 9 / 0 / 0 / 0 | — |
| A18 | en | 2 / 0 / 9 / 0 | 1, 3, 4, 5, 6, 7, 8, 9, 10 |
| A18 | es | 11 / 0 / 0 / 0 | — |
| A19 | en | 0 / 0 / 10 / 0 | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| A19 | es | 10 / 0 / 0 / 0 | — |
| A20 | en | 0 / 0 / 12 / 0 | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 |
| A20 | es | 12 / 0 / 0 / 0 | — |
| S01 | en | 0 / 0 / 4 / 0 | 1, 2, 3, 4 |
| S01 | es | 4 / 0 / 0 / 0 | — |
| S02 | en | 7 / 0 / 0 / 0 | — |
| S02 | es | 0 / 0 / 7 / 0 | 1, 2, 3, 4, 5, 6, 7 |
| S03 | en | 0 / 0 / 4 / 0 | 1, 2, 3, 4 |
| S03 | es | 3 / 0 / 1 / 0 | 1 |
| S04 | en | 0 / 0 / 8 / 0 | 1, 2, 3, 4, 5, 6, 7, 8 |
| S04 | es | 8 / 0 / 0 / 0 | — |

## Live record baseline

| Section key | Lesson heading | Live status |
| --- | --- | --- |
| A01#s1@en | Familiar Words and the Search for Clarity | Live — verified record |
| A01#s2@en | How Daat Builds a Logical World | Live — verified record |
| A01#s3@en | The Hidden Vulnerabilities Within Our Cognitive Architecture | Live — verified record |
| A01#s4@en | Axioms: The Foundation of Our Mental World | Live — verified record |
| A01#s5@en | Placing Known Objects on the Stage of Consciousness | Live — verified record |
| A01#s6@en | Ani b'metziut: The Awareness of Existing | Live — verified record |
| A01#s7@en | Emunah Is Direct Foundational Awareness Not Proof | Live — verified record |
| A01#s8@en | Living Within the Infinite Space of Hamakom | Live — verified record |
| A01#s1@es | Palabras familiares y la búsqueda de claridad | Live — verified record |
| A01#s2@es | Cómo Daat construye un mundo lógico | Live — verified record |
| A01#s3@es | Las vulnerabilidades ocultas dentro de nuestra arquitectura cognitiva | Live — verified record |
| A01#s4@es | Axiomas: Los cimientos de nuestro mundo mental | Live — verified record |
| A01#s5@es | Colocar objetos conocidos en el escenario de la conciencia | Live — verified record |
| A01#s6@es | Ani b'metziut: La conciencia de existir | Live — verified record |
| A01#s7@es | La Emunah es una conciencia fundacional directa, no una prueba | Live — verified record |
| A01#s8@es | Viviendo dentro del espacio infinito de Hamakom | Live — verified record |
| A02#s1@en | Creating the Character and the World: The Thought Experiment | Live — verified record |
| A02#s2@en | The Search for the Creator: A Fundamental Error | Live — verified record |
| A02#s3@en | Defining the Infinite: The Danger of Finite Terms | Live — verified record |
| A02#s4@en | Revelation as a Filtered Expression | Live — verified record |
| A02#s5@en | Pressure-Testing the Presence of Hashem | Live — verified record |
| A02#s6@en | Understanding 'Sham' as Beyond the Coordinate | Live — verified record |
| A02#s7@en | The Frame of Reality: Olam, Shanah, and Nefesh | Live — verified record |
| A02#s8@en | Dependence Without Divinization | Live — verified record |
| A02#s1@es | Creando al personaje y al mundo: El experimento mental | Live — verified record |
| A02#s2@es | La búsqueda del Creador: Un error fundamental | Live — verified record |
| A02#s3@es | Definiendo lo infinito: El peligro de los términos finitos | Live — verified record |
| A02#s4@es | La revelación como una expresión filtrada | Live — verified record |
| A02#s5@es | Poniendo a prueba la presencia de Hashem | Live — verified record |
| A02#s6@es | Entendiendo 'Sham' como más allá de la coordenada | Live — verified record |
| A02#s7@es | El marco de la realidad: Olam, Shaná y Nefesh | Live — verified record |
| A02#s8@es | Dependencia sin divinización | Live — verified record |
| A03#s1@en | The Flawed Language of Divine Knowledge | Live — verified record |
| A03#s2@en | Hashem Existing Outside the Temporal Framework | Live — verified record |
| A03#s3@en | Power Defined by Perfect Eternal Will | Live — verified record |
| A03#s4@en | Boundaries and the Choice of Self-Limitation | Live — verified record |
| A03#s5@en | Conditional Decisions and a Unified Reality | Live — verified record |
| A03#s6@en | The Temporal Error of Already Knowing | Live — verified record |
| A03#s7@en | Divine Knowledge and Genuine Human Agency | Live — verified record |
| A03#s1@es | El lenguaje defectuoso del conocimiento divino | Live — verified record |
| A03#s2@es | Hashem existiendo fuera del marco temporal | Live — verified record |
| A03#s3@es | Poder definido por la voluntad eterna perfecta | Live — verified record |
| A03#s4@es | Límites y la elección de la autolimitación | Live — verified record |
| A03#s5@es | Decisiones condicionales y una realidad unificada | Live — verified record |
| A03#s6@es | El error temporal de saber ya | Live — verified record |
| A03#s7@es | Conocimiento divino y agencia humana genuina | Live — verified record |
| A04#s1@en | Angles on a Singular Reality | Live — verified record |
| A04#s2@en | The Vocabulary of Action Versus Essence | Live — verified record |
| A04#s3@en | Shalem: The Affirmative Center | Live — verified record |
| A04#s4@en | The Implications of Change and Limitation | Live — verified record |
| A04#s5@en | Beyond Sequential Temperament | Live — verified record |
| A04#s6@en | Consequence, Not Caprice: The Mechanics of Interaction | Live — verified record |
| A04#s7@en | Divine Will as Complete from the Outset | Live — verified record |
| A04#s8@en | Preparing the Ground for Purpose and Creation | Live — verified record |
| A04#s9@en | Synthesis | Live — verified record |
| A04#s1@es | Ángulos sobre una realidad singular | Live — verified record |
| A04#s2@es | El vocabulario de la acción frente a la esencia | Live — verified record |
| A04#s3@es | Shalem: El centro afirmativo | Live — verified record |
| A04#s4@es | Las implicaciones del cambio y la limitación | Live — verified record |
| A04#s5@es | Más allá del temperamento secuencial | Live — verified record |
| A04#s6@es | Consecuencia, no capricho: La mecánica de la interacción | Live — verified record |
| A04#s7@es | La voluntad divina como completa desde el principio | Live — verified record |
| A04#s8@es | Preparando el terreno para el propósito y la creación | Live — verified record |
| A04#s9@es | Síntesis | Live — verified record |
| A05#s1@en | The Necessary Reality | Live — verified record |
| A05#s2@en | Reality Requires a Source | Live — verified record |
| A05#s3@en | Beyond the Domino Effect | Live — verified record |
| A05#s4@en | The Constant Current of Being | Live — verified record |
| A05#s5@en | The Unbroken Pulse of Creation | Live — verified record |
| A05#s6@en | Divine independence: everything depends on Hashem while He depends on nothing | Live — verified record |
| A05#s8@en | The Pulse of the Present: Emunah as Constant Connection | Live — verified record |
| A05#s1@es | La Realidad Necesaria | Live — verified record |
| A05#s2@es | La realidad requiere una fuente | Live — verified record |
| A05#s3@es | Más allá del efecto dominó | Live — verified record |
| A05#s4@es | La corriente constante del ser | Live — verified record |
| A05#s5@es | El pulso ininterrumpido de la creación | Live — verified record |
| A05#s6@es | Independencia Divina: todo depende de Hashem mientras Él no depende de nada | Live — verified record |
| A05#s7@es | El regalo de la existencia | Live — verified record |
| A05#s8@es | El pulso del presente: Emuná como conexión constante | Live — verified record |
| A06#s1@en | The Immutability of the Divine Plan | Live — verified record |
| A06#s2@en | The Illusion of the Divine Suggestion Box | Live — verified record |
| A06#s3@en | The Reflexive Nature of Tefilah | Live — verified record |
| A06#s4@en | Aligning Requests with Our Unique Mission | Live — verified record |
| A06#s5@en | A changed person occupies a different relation to the same divine plan. | Live — verified record |
| A06#s6@en | Preventive Tefilah and Internal Awakening | Live — verified record |
| A06#s7@en | Prayer as Real Speech and Internal Movement | Live — verified record |
| A06#s8@en | Validating Experience in Prayer | Live — verified record |
| A06#s1@es | La inmutabilidad del Plan Divino | Live — verified record |
| A06#s2@es | La ilusión del buzón de sugerencias divino | Live — verified record |
| A06#s3@es | La naturaleza reflexiva de la Tefilah | Live — verified record |
| A06#s4@es | Alinear nuestras peticiones con nuestra misión única | Live — verified record |
| A06#s5@es | Una persona transformada ocupa una relación distinta frente al mismo plan divino. | Live — verified record |
| A06#s6@es | Tefilah preventiva y despertar interno | Live — verified record |
| A06#s7@es | La oración como discurso real y movimiento interno | Live — verified record |
| A06#s8@es | Validating Experience in Prayer | Live — verified record |
| A07#s1@en | The Complexity of Human Perception | Live — verified record |
| A07#s2@en | The Intricate Architecture of Human Experience | Live — verified record |
| A07#s3@en | Pshitut: Hashem’s Absolute Simplicity | Live — verified record |
| A07#s5@en | The Necessity of Unity | Live — verified record |
| A07#s6@en | The Singularity Beyond Limitation | Live — verified record |
| A07#s7@en | Defining the Realm of the Nonphysical | Live — verified record |
| A07#s8@en | Distinguishing Realms: Physical, Spiritual, and the Divine Source | Live — verified record |
| A07#s1@es | La complejidad de la percepción humana | Live — verified record |
| A07#s2@es | La intrincada arquitectura de la experiencia humana | Live — verified record |
| A07#s3@es | Pshitut: La simplicidad absoluta de Hashem | Live — verified record |
| A07#s4@es | La unidad del pensamiento y la creación | Live — verified record |
| A07#s5@es | La Necesidad de la Unidad | Live — verified record |
| A07#s6@es | La Singularidad más allá de la Limitación | Live — verified record |
| A07#s7@es | Definiendo el reino de lo no físico | Live — verified record |
| A07#s8@es | Distinguiendo reinos: el físico, el espiritual y la Fuente Divina | Live — verified record |
| A08#s1@en | The Absolute Self-Sufficiency of Hashem | Live — verified record |
| A08#s2@en | Creation is for the recipient's good. | Live — verified record |
| A08#s3@en | The Highest Good is Closeness and Likeness to the Giver, Not Endless Passive Pleasure | Live — verified record |
| A08#s4@en | Why not create the person already perfected? | Live — verified record |
| A08#s5@en | The Architecture of Human Development: A Divine Design | Live — verified record |
| A08#s6@en | The Bread of Shame: Why Free Gifts Can Feel Empty | Live — verified record |
| A08#s7@en | Earned Development Changes What the Receiver Is | Live — verified record |
| A08#s1@es | La autosuficiencia absoluta de Hashem | Live — verified record |
| A08#s2@es | La creación es para el bien del receptor. | Live — verified record |
| A08#s3@es | El bien supremo es la cercanía y la semejanza con el Dador, no un placer pasivo e infinito | Live — verified record |
| A08#s4@es | ¿Por qué no crear a la persona ya perfecta? | Live — verified record |
| A08#s5@es | La arquitectura del desarrollo humano: un diseño divino | Live — verified record |
| A08#s6@es | El pan de la vergüenza: Por qué los regalos gratuitos pueden sentirse vacíos | Live — verified record |
| A08#s7@es | El desarrollo ganado cambia lo que el receptor es | Live — verified record |
| A08#s8@es | El alcance infinito de una misión singular | Live — verified record |
| A09#s1@en | The Impossibility of a Granted Independence | Live — verified record |
| A09#s2@en | The Hollow Echo of Compulsion | Live — verified record |
| A09#s4@en | The possibility of self-damage is not incidental to agency | Live — verified record |
| A09#s5@en | Choosing Construction When Destruction is Possible | Live — verified record |
| A09#s1@es | La Imposibilidad de una Independencia Otorgada | Live — verified record |
| A09#s3@es | La arquitectura del ser interior | Live — verified record |
| A09#s4@es | La posibilidad del auto-daño no es incidental a la agencia | Live — verified record |
| A09#s5@es | Elegir la construcción cuando la destrucción es posible | Live — verified record |
| A09#s6@es | Instintos: Energía dirigida, no maldad | Live — verified record |
| A09#s7@es | El cuerpo y la Neshama requieren una amistad protectora y guiada | Live — verified record |
| A09#s6@en | Instincts: Directed Energy, Not Evil | Live — verified record |
| A09#s8@es | Tu propio mejor amigo: El fundamento de la misión | Live — verified record |
| A10#s3@en | A finite world requires measured revelation. | Live — verified record |
| A10#s4@en | The Architecture of Divine Will | Live — verified record |
| A10#s5@en | Limits can give form rather than merely deprive. | Live — verified record |
| A10#s7@en | Ethical Tzimtzum: Creating Space for Others | Live — verified record |
| A10#s2@en | The Art of Sacred Withdrawal | Live — verified record |
| A10#s1@es | El patrón de la presencia | Live — verified record |
| A10#s2@es | El arte del retiro sagrado | Live — verified record |
| A10#s3@es | Un mundo finito requiere una revelación medida. | Live — verified record |
| A10#s4@es | La arquitectura de la voluntad divina | Live — verified record |
| A10#s5@es | Los límites pueden dar forma en lugar de solo privar. | Live — verified record |
| A10#s6@es | La arquitectura interna de la hospitalidad | Live — verified record |
| A10#s7@es | Tzimtzum Ético: Creando Espacio para los Demás | Live — verified record |
| A10#s8@es | Espacio saludable: Limitación, no borrado | Live — verified record |
| A11#s1@es | El microcosmos humano: Adam como Olam Katan | Live — verified record |
| A11#s2@es | Olam como Adam Gadol | Live — verified record |
| A11#s3@es | El Plan Maestro del Arquitecto Divino | Live — verified record |
| A11#s4@es | La arquitectura de la existencia: La Torá como código subyacente | Live — verified record |
| A11#s5@es | El mapa arquitectónico de la existencia | Live — verified record |
| A11#s6@es | El Mapa Interior de la Parashá | Live — verified record |
| A11#s8@es | Mapeando el diseño interior | Live — verified record |
| A12#s1@en | The Straits of the Soul: Metzar Yam | Live — verified record |
| A12#s2@en | The Ocean: Our First Glimpse of the Infinite | Live — verified record |
| A12#s4@en | The Childhood Encounter with Limitation | Live — verified record |
| A12#s5@en | The Weight of Names and the Fragility of Vision | Live — verified record |
| A12#s6@en | Yosef/Brothers: The Exile of the Dreamer | Live — verified record |
| A12#s7@en | The Allure of Limitation | Live — verified record |
| A12#s8@en | The Architecture of Self-Identification | Live — verified record |
| A12#s9@en | The Inversion of Purpose: When Mitzvot Become Mere Routine | Live — verified record |
| A12#s10@en | The Necessity of Conscious Breath | Live — verified record |
| A12#s1@es | Los estrechos del alma: Metzar Yam | Live — verified record |
| A12#s2@es | El océano: Nuestro primer vistazo a lo infinito | Live — verified record |
| A12#s3@es | La doble ilusión del Faraón: La arquitectura de la limitación | Live — verified record |
| A12#s4@es | El encuentro infantil con la limitación | Live — verified record |
| A12#s5@es | El peso de los nombres y la fragilidad de la visión | Live — verified record |
| A12#s6@es | Yosef y sus hermanos: El exilio del soñador | Live — verified record |
| A12#s7@es | El atractivo de la limitación | Live — verified record |
| A12#s8@es | La arquitectura de la autoidentificación | Live — verified record |
| A12#s9@es | La inversión del propósito: cuando las mitzvot se convierten en simple rutina | Live — verified record |
| A12#s10@es | La necesidad de la respiración consciente | Live — verified record |
| A13#s1@en | The Collapse of the Constructed Self | Live — verified record |
| A13#s2@en | The Pain of Shedding a False Skin | Live — verified record |
| A13#s4@en | Internal Revolution Through Prayer | Live — verified record |
| A13#s5@en | The Terror of Transformation | Live — verified record |
| A13#s6@en | Entering the Sea: The Courage to Let Go | Live — verified record |
| A13#s7@en | The Sea as a Threshold of Infinite Grace | Live — verified record |
| A13#s9@en | The Architecture of Trust: Strategy, Effort, and Prayer | Live — verified record |
| A13#s1@es | El colapso del yo construido | Live — verified record |
| A13#s2@es | El dolor de desprenderse de una piel falsa | Live — verified record |
| A13#s3@es | El camino de la minoría: Despertar y elección | Live — verified record |
| A13#s4@es | Revolución interna a través de la oración | Live — verified record |
| A13#s5@es | El terror de la transformación | Live — verified record |
| A13#s6@es | Adentrándose en el mar: El coraje de dejar ir | Live — verified record |
| A13#s7@es | El mar como umbral de la gracia infinita | Live — verified record |
| A13#s8@es | La arquitectura de la confianza: conectando Emuná y Bitajón | Live — verified record |
| A14#s2@es | Un santuario de encuentro | Live — verified record |
| A14#s3@es | Olam: La geografía de la presencia | Live — verified record |
| A14#s4@es | Shabat: Santuario en el tiempo | Live — verified record |
| A14#s5@es | Nefesh: El santuario interior | Live — verified record |
| A14#s6@es | El aliento y la quietud: El santuario interior | Live — verified record |
| A14#s7@es | Coreografiando la conciencia: El teatro de la vida interior | Live — verified record |
| A14#s8@es | Un santuario en movimiento | Live — verified record |
| A15#s1@es | La paradoja de la presencia: ver y vivir | Live — verified record |
| A15#s2@es | La arquitectura de la espera: Del Edén al Sinaí | Live — verified record |
| A15#s3@es | El momento del colapso: la impaciencia en el umbral | Live — verified record |
| A15#s4@es | Las tablas rotas como recipiente de esperanza | Live — verified record |
| A15#s5@es | Panim y Kavod: Esencia y Expresión | Live — verified record |
| A15#s6@es | La visibilidad de la soberanía divina | Live — verified record |
| A15#s7@es | Perspectiva más allá del participante | Live — verified record |
| A15#s8@es | La sabiduría de mirar hacia atrás: Achorai | Live — verified record |
| A15#s9@es | La lógica viva de la compasión | Live — verified record |
| A15#s10@es | Rachamim: El corazón interior del amor divino | Live — verified record |
| A16#s1@es | La sinfonía del ser interno | Live — verified record |
| A16#s2@es | Los personajes dramáticos del alma | Live — verified record |
| A16#s3@es | Los ecos de nuestra crianza | Live — verified record |
| A16#s4@es | El director del teatro interior | Live — verified record |
| A16#s5@es | Interrumpiendo el piloto automático | Live — verified record |
| A16#s6@es | Identificando la voz antes de la elección | Live — verified record |
| A16#s7@es | Navegando el coro de demandas en conflicto | Live — verified record |
| A16#s8@es | El santuario de la pausa | Live — verified record |
| A17#s1@es | Mapeando el mundo interior: alma, conciencia y cuerpo | Live — verified record |
| A17#s2@es | Neshama, intelecto y la interfaz física | Live — verified record |
| A17#s3@es | Distinguiendo la correlación de la causalidad | Live — verified record |
| A17#s4@es | La arquitectura de la imaginación: Aprovechando el Dimyon | Live — verified record |
| A17#s5@es | La arquitectura de nuestro reino interior | Live — verified record |
| A17#s6@es | Desorden de abajo hacia arriba: Reacción, Emoción y Excusas Intelectuales | Live — verified record |
| A17#s7@es | El Orden Melech: Moach, Lev, Kaved | Live — verified record |
| A17#s8@es | Escuchar los estratos inferiores: Pasar de la reacción a la gobernanza | Live — verified record |
| A17#s9@es | La arquitectura de la justificación retrospectiva | Live — verified record |
| A18#s2@en | The Dual Nature of Pain: Deficiency Versus Diminishment | Live — verified record |
| A18#s11@en | Rediscovering Buried Strengths | Live — verified record |
| A18#s1@es | El niño interior: semillas de estabilidad | Live — verified record |
| A18#s2@es | La naturaleza dual del dolor: Deficiencia frente a disminución | Live — verified record |
| A18#s3@es | Diálogo imaginativo y justicia: El juicio interno | Live — verified record |
| A18#s4@es | Las explicaciones adultas no pueden reemplazar el reconocimiento al nivel donde se formó el dolor | Live — verified record |
| A18#s5@es | Reclamando nuestro espacio interno | Live — verified record |
| A18#s6@es | Más allá de la culpa: Abrazar la responsabilidad como capacidad de acción | Live — verified record |
| A18#s7@es | El Reshimu: Aceptando su pieza de rompecabezas única | Live — verified record |
| A18#s8@es | Honrando su diseño: Aceptación, responsabilidad y propósito | Live — verified record |
| A18#s9@es | La arquitectura del esfuerzo: Más allá de las apariencias superficiales | Live — verified record |
| A18#s10@es | Reentrenando la lente: Más allá del hábito de la crítica | Live — verified record |
| A18#s11@es | Redescubriendo fortalezas ocultas | Live — verified record |
| A19#s1@es | La realidad de la justicia humana | Live — verified record |
| A19#s2@es | Las ondas expansivas de la agencia humana | Live — verified record |
| A19#s3@es | Los ecos heredados de la elección | Live — verified record |
| A19#s4@es | Los límites de la justicia y la necesidad del propósito divino | Live — verified record |
| A19#s5@es | La necesidad del ocultamiento divino | Live — verified record |
| A19#s6@es | El despliegue del propósito divino | Live — verified record |
| A19#s7@es | La Interacción Armoniosa de Dos Modelos de Gobierno | Live — verified record |
| A19#s8@es | La naturaleza transformadora del Guehinom | Live — verified record |
| A19#s9@es | Alinearse con la revelación a través de la tefilah y la acción | Live — verified record |
| A19#s10@es | Retornando a la raíz: El ocultamiento como gobierno divino | Live — verified record |
| A20#s1@es | Cinco Pilares de la Dignidad: Mapeando los Mandamientos | Live — verified record |
| A20#s2@es | Del Límite a la Benevolencia: Protegiendo el Núcleo Humano | Live — verified record |
| A20#s3@es | Honrar al ser como fundamento del amor | Live — verified record |
| A20#s4@es | Más allá del principio del placer | Live — verified record |
| A20#s5@es | La alquimia de dar | Live — verified record |
| A20#s6@es | Más allá del acto de dar | Live — verified record |
| A20#s7@es | Tzimtzum: Hacer espacio para el otro | Live — verified record |
| A20#s8@es | Más allá del libro contable: Dar sin llevar la cuenta | Live — verified record |
| A20#s9@es | Compartiendo el horizonte de la realidad | Live — verified record |
| A20#s10@es | El registro viviente: Entendiendo nuestra Neshama superior | Live — verified record |
| A20#s11@es | Gan Eden, Gehinom y la consciencia expandida de nuestras acciones | Live — verified record |
| S01#s1@es | El eco diagnóstico: De Eicha a Purim | Live — verified record |
| S01#s2@es | La anatomía del desplazamiento: Eijá y la ilusión de un mundo roto | Live — verified record |
| S01#s3@es | La crisis del ocultamiento: Más allá del desplazamiento físico | Live — verified record |
| S01#s4@es | La revelación de la risa | Live — verified record |
| S02#s1@en | The Path of the Just: Foundation for Growth | Live — verified record |
| S02#s2@en | The Qualities of Zirizut | Live — verified record |
| S02#s3@en | The Trap of Bodily Comfort | Live — verified record |
| S02#s4@en | The Weight of Excessive Comfort | Live — verified record |
| S02#s5@en | The Trap of Irrational Fear | Live — verified record |
| S02#s6@en | Navigating the Threshold of Growth: Recklessness versus Discomfort | Live — verified record |
| S02#s7@en | The Fruit of Choosing Challenge | Live — verified record |
| S03#s2@es | La cuna de nuestro exilio: Babilonia y la Diáspora | Live — verified record |
| S03#s3@es | La arquitectura de nuestra realidad futura | Live — verified record |
| S03#s4@es | El vaso viviente: moldeando nuestra alma antes del horno | Live — verified record |
| S04#s1@es | La arquitectura del control total: La vida bajo el gobierno corporativo | Live — verified record |
| S04#s2@es | La presencia delegada: La IA y la ilusión de la conexión | Live — verified record |
| S04#s3@es | La desconexión de la realidad | Live — verified record |
| S04#s4@es | Más allá del horizonte corporativo: La realidad fracturada | Live — verified record |
| S04#s5@es | La arquitectura de los niveles ascendentes del alma | Live — verified record |
| S04#s6@es | Ascendiendo a la Radiantez: La Experiencia de las Esferas Superiores | Live — verified record |
| S04#s7@es | El puente entre mundos: El papel del intermediario | Live — verified record |
| S04#s8@es | El ascenso del alma: Propósito en el plano físico | Live — verified record |
