import { batch4Catalog, batch4Films, batch4Playback, batch4Citations, batch4Mentions } from './edited-classes-2026-12-08-batch4.js';
import { batch3Catalog, batch3Films, batch3Playback, batch3Citations, batch3Mentions } from './edited-classes-2026-12-08-batch3.js';
import { batch2Catalog, batch2Films, batch2Playback, batch2Citations, batch2Mentions } from './edited-classes-2026-12-08-batch2.js';
// Editorial cuts: timelines and visual beats are on the original recording clock.
export const editedClassCatalog = [
  ...batch4Catalog,
  ...batch3Catalog,
  ...batch2Catalog,
  {
    "key": "EMU-NATIVE-2026-10-14-R26",
    "n": 26,
    "lang": "en",
    "date": "2026-10-14",
    "seconds": 2341.0,
    "title": "Emunah, certainty, and what it means for Hashem to be unlimited",
    "lessons": [
      "A01",
      "A03",
      "A05",
      "A04"
    ],
    "exact": [],
    "description": "An English class on the opening of the Ramchal’s Derekh Hashem. Thought experiments about perception, time, and boundaries distinguish the certainty of our present experience from what the senses tell us, then explore Hashem as the ongoing source of reality and why created limits do not apply to Him."
  },
  {
    "key": "EMU-NATIVE-2026-11-04-R37",
    "n": 37,
    "lang": "es",
    "date": "2026-11-04",
    "seconds": 2330.706,
    "title": "Libertad y cooperación entre el cuerpo y la neshamá",
    "lessons": [
      "A09",
      "A08",
      "A16"
    ],
    "exact": [],
    "description": "Esta clase distingue entre actuar por imposición y elegir por convicción. La imagen del jinete y el caballo muestra cómo el cuerpo y la neshamá pueden aprender a colaborar. La clase termina con una lectura de la bendición matutina Elokai Neshamá."
  }
];
export const editedClassFilms = {
  ...batch4Films,
  ...batch3Films,
  ...batch2Films,
  "EMU-NATIVE-2026-10-14-R26": {
    "sourceKey": "EMU-NATIVE-2026-10-14-R26",
    "language": "en",
    "duration": 2409.28,
    "beats": [
      {
        "start": 0.0,
        "end": 55.5,
        "title": "Transition",
        "status": "noninstructional",
        "id": "EMU-NATIVE-2026-10-14-R26-B01"
      },
      {
        "start": 55.5,
        "end": 163.5,
        "title": "Six descriptions, one question",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B02",
        "labels": [
          "Six vantage points",
          "One subject"
        ],
        "lesson": "A04",
        "ordinal": 1,
        "canonicalHeading": "Angles on a Singular Reality",
        "concept": "A04.s1",
        "kind": "group"
      },
      {
        "start": 163.5,
        "end": 230.5,
        "title": "The two verbs in the opening of Derekh Hashem",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B03",
        "labels": [
          "Have emunah",
          "Know"
        ],
        "lesson": "A01",
        "ordinal": 7,
        "canonicalHeading": "Emunah Is Direct Foundational Awareness Not Proof",
        "concept": "A01.s7",
        "kind": "contrast"
      },
      {
        "start": 230.5,
        "end": 300.5,
        "title": "Why a familiar translation can mislead",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B04",
        "labels": [
          "Confidence about an outcome",
          "Foundational awareness"
        ],
        "lesson": "A01",
        "ordinal": 1,
        "canonicalHeading": "Familiar Words and the Search for Clarity",
        "concept": "A01.s1",
        "kind": "contrast"
      },
      {
        "start": 300.5,
        "end": 350.5,
        "title": "When trust becomes knowledge: the repaid loan",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-10-14-R26-B05",
        "labels": [
          "Before: confidence",
          "After: the outcome is known"
        ],
        "kind": "contrast",
        "concept": "NV26.B05"
      },
      {
        "start": 350.5,
        "end": 391.5,
        "title": "Ordinary knowledge is built from experience and thought",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B06",
        "labels": [
          "Experience",
          "Information",
          "Interpretation"
        ],
        "lesson": "A01",
        "ordinal": 2,
        "canonicalHeading": "How Daat Builds a Logical World",
        "concept": "A01.s2",
        "kind": "chain"
      },
      {
        "start": 391.5,
        "end": 470.5,
        "title": "I am here now",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B07",
        "labels": [
          "What is present",
          "What I infer about it"
        ],
        "lesson": "A01",
        "ordinal": 6,
        "canonicalHeading": "Ani b'metziut: The Awareness of Existing",
        "concept": "A01.s6",
        "kind": "contrast"
      },
      {
        "start": 470.5,
        "end": 589.5,
        "title": "What a simulation would and would not change",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B08",
        "labels": [
          "External picture could be wrong",
          "An experience is occurring"
        ],
        "lesson": "A01",
        "ordinal": 7,
        "canonicalHeading": "Emunah Is Direct Foundational Awareness Not Proof",
        "concept": "A01.s7",
        "kind": "contrast"
      },
      {
        "start": 589.5,
        "end": 632.5,
        "title": "New evidence can change the picture, not the act of experiencing",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B09",
        "labels": [
          "Revisable story",
          "Present experience"
        ],
        "lesson": "A01",
        "ordinal": 6,
        "canonicalHeading": "Ani b'metziut: The Awareness of Existing",
        "concept": "A01.s6",
        "kind": "contrast"
      },
      {
        "start": 632.5,
        "end": 713.5,
        "title": "I am in relation to a reality I receive",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B10",
        "labels": [
          "Reality",
          "The signals we receive",
          "The present observer"
        ],
        "lesson": "A01",
        "ordinal": 6,
        "canonicalHeading": "Ani b'metziut: The Awareness of Existing",
        "concept": "A01.s6",
        "kind": "chain"
      },
      {
        "start": 713.5,
        "end": 785.48,
        "title": "The teacher names that relationship Hamakom",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B11",
        "labels": [
          "Awareness",
          "Interpretation",
          "Jewish theological language"
        ],
        "lesson": "A01",
        "ordinal": 8,
        "canonicalHeading": "Living Within the Infinite Space of Hamakom",
        "concept": "A01.s8",
        "kind": "group"
      },
      {
        "start": 785.48,
        "end": 876.48,
        "title": "The fictional character cannot account for its own frame",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B12",
        "labels": [
          "Character",
          "World of the story",
          "Author"
        ],
        "lesson": "A02",
        "ordinal": 1,
        "canonicalHeading": "Creating the Character and the World: The Thought Experiment",
        "concept": "A02.s1",
        "kind": "hierarchy"
      },
      {
        "start": 876.48,
        "end": 977.48,
        "title": "Space, time, and the dimension of being",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B13",
        "labels": [
          "Olam: space",
          "Shanah: time",
          "Nefesh: being"
        ],
        "lesson": "A02",
        "ordinal": 7,
        "canonicalHeading": "The Frame of Reality: Olam, Shanah, and Nefesh",
        "concept": "A02.s7",
        "kind": "group"
      },
      {
        "start": 977.48,
        "end": 1044.48,
        "title": "Rishon, Kadmon, Nitzchi: three readings side by side",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-10-14-R26-B14",
        "labels": [
          "Being",
          "Space",
          "Time"
        ],
        "kind": "group",
        "concept": "DAAT.R01"
      },
      {
        "start": 1044.48,
        "end": 1143.48,
        "title": "There is not one more place beyond the galaxies",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B15",
        "labels": [
          "Room",
          "Galaxy",
          "Created frame"
        ],
        "lesson": "A02",
        "ordinal": 6,
        "canonicalHeading": "Understanding 'Sham' as Beyond the Coordinate",
        "concept": "A02.s6",
        "kind": "hierarchy"
      },
      {
        "start": 1143.48,
        "end": 1195.48,
        "title": "El Shaddai and the world’s limits",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-10-14-R26-B16",
        "concept": "NV26.B16",
        "kind": "contrast",
        "labels": ["A thing as we encounter it", "The limits that shape it"],
        "note": "Chagigah offers a rabbinic interpretation of the name. It is not a claim about its linguistic origin."
      },
      {
        "start": 1195.48,
        "end": 1210.48,
        "title": "The maker of time does not inhabit it",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B17",
        "labels": [
          "Boundaries of creation",
          "Source not bound by them"
        ],
        "lesson": "A03",
        "ordinal": 2,
        "canonicalHeading": "Hashem Existing Outside the Temporal Framework",
        "concept": "A03.s2",
        "kind": "contrast"
      },
      {
        "start": 1210.48,
        "end": 1313.48,
        "title": "The stone question hides two moments",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B18",
        "labels": [
          "Moment A: make the stone",
          "Moment B: try to move it"
        ],
        "lesson": "A03",
        "ordinal": 3,
        "canonicalHeading": "Power Defined by Perfect Eternal Will",
        "concept": "A03.s3",
        "kind": "contrast"
      },
      {
        "start": 1313.48,
        "end": 1374.48,
        "title": "Early light and the limits of the analogy",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-10-14-R26-B19",
        "concept": "NV26.B19",
        "kind": "contrast",
        "labels": ["Early light meets today’s observer", "There is no photon viewpoint"],
        "note": "Science note: the microwave background was released about 380,000 years after the Big Bang, and relativity has no photon rest frame. See the linked Lesson 3 example."
      },
      {
        "start": 1374.48,
        "end": 1411.48,
        "title": "Creation includes this very moment",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B20",
        "labels": [
          "Not a distant launch alone",
          "Existence continually received"
        ],
        "lesson": "A05",
        "ordinal": 5,
        "canonicalHeading": "The Unbroken Pulse of Creation",
        "concept": "A05.s5",
        "kind": "chain"
      },
      {
        "start": 1411.48,
        "end": 1493.48,
        "title": "Tense and the traditional reading of the Name",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-10-14-R26-B21",
        "concept": "NV26.B21",
        "kind": "contrast",
        "labels": ["What tenses do", "What the reading points to"],
        "note": "A traditional interpretation, not a grammatical derivation."
      },
      {
        "start": 1493.48,
        "end": 1572.48,
        "title": "The Name in writing and speech",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-10-14-R26-B22",
        "concept": "NV26.B22",
        "kind": "contrast",
        "labels": ["The Name as written", "How we refer to it"],
        "note": "The classroom exchange is not a practical ruling on pronunciation."
      },
      {
        "start": 1572.48,
        "end": 1617.48,
        "title": "The first principle: source, not inhabitant",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B23",
        "labels": [
          "The dimensions we can know",
          "The source beyond them"
        ],
        "lesson": "A02",
        "ordinal": 6,
        "canonicalHeading": "Understanding 'Sham' as Beyond the Coordinate",
        "concept": "A02.s6",
        "kind": "contrast"
      },
      {
        "start": 1617.48,
        "end": 1667.48,
        "title": "A limited being cannot exhaustively comprehend the source",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B24",
        "labels": [
          "Knowing that",
          "Comprehending what"
        ],
        "lesson": "A02",
        "ordinal": 3,
        "canonicalHeading": "Defining the Infinite: The Danger of Finite Terms",
        "concept": "A02.s3",
        "kind": "contrast"
      },
      {
        "start": 1667.48,
        "end": 1734.48,
        "title": "Shalem: the affirmative center",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B25",
        "labels": [
          "Complete",
          "Lacking nothing"
        ],
        "lesson": "A04",
        "ordinal": 3,
        "canonicalHeading": "Shalem: The Affirmative Center",
        "concept": "A04.s3",
        "kind": "group"
      },
      {
        "start": 1734.48,
        "end": 1768.48,
        "title": "A boundary gives a created thing its shape",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B26",
        "labels": [
          "A thing that has a limit",
          "The claim about what establishes limits"
        ],
        "lesson": "A04",
        "ordinal": 3,
        "canonicalHeading": "Shalem: The Affirmative Center",
        "concept": "A04.s3",
        "kind": "contrast"
      },
      {
        "start": 1768.48,
        "end": 1861.48,
        "title": "Sea wall and waves: making the analogy explicit",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-10-14-R26-B27",
        "labels": [
          "Water",
          "Boundary",
          "Limit of the metaphor"
        ],
        "kind": "contrast",
        "concept": "NV26.B27"
      },
      {
        "start": 1861.48,
        "end": 1910.48,
        "title": "The ultimate source is not one more bounded item",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B28",
        "labels": [
          "Limited entities",
          "What the framework depends on"
        ],
        "lesson": "A07",
        "ordinal": 6,
        "canonicalHeading": "The Singularity Beyond Limitation",
        "concept": "A07.s6",
        "kind": "contrast"
      },
      {
        "start": 1910.48,
        "end": 1980.48,
        "title": "The domain of being includes matter and thought",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B29",
        "labels": [
          "Matter",
          "Ideas",
          "Feelings"
        ],
        "lesson": "A02",
        "ordinal": 7,
        "canonicalHeading": "The Frame of Reality: Olam, Shanah, and Nefesh",
        "concept": "A02.s7",
        "kind": "group"
      },
      {
        "start": 1980.48,
        "end": 2041.48,
        "title": "A revealed quality need not describe the source's essence",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B30",
        "labels": [
          "Qualities in a person",
          "A limit on what shows through"
        ],
        "lesson": "A04",
        "ordinal": 2,
        "canonicalHeading": "The Vocabulary of Action Versus Essence",
        "concept": "A04.s2",
        "kind": "contrast"
      },
      {
        "start": 2041.48,
        "end": 2149.48,
        "title": "A full cup is not all the water",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-10-14-R26-B31",
        "labels": [
          "Full relative to capacity",
          "Complete without qualification"
        ],
        "kind": "contrast",
        "concept": "NV26.B31"
      },
      {
        "start": 2149.48,
        "end": 2189.48,
        "title": "Two principles brought together",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B32",
        "labels": [
          "Source of existence",
          "Complete without lack"
        ],
        "lesson": "A04",
        "ordinal": 3,
        "canonicalHeading": "Shalem: The Affirmative Center",
        "concept": "A04.s3",
        "kind": "group"
      },
      {
        "start": 2189.48,
        "end": 2268.48,
        "title": "A stone and a sponge show different limits",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-10-14-R26-B33",
        "labels": [
          "Different material properties",
          "What an analogy does not define"
        ],
        "kind": "contrast",
        "concept": "NV26.B33"
      },
      {
        "start": 2268.48,
        "end": 2344.48,
        "title": "A quality can be expressed here and not there",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-10-14-R26-B34",
        "labels": [
          "What is revealed",
          "What is not expressed"
        ],
        "lesson": "A04",
        "ordinal": 7,
        "canonicalHeading": "Divine Will as Complete from the Outset",
        "concept": "A04.s7",
        "kind": "contrast"
      },
      {
        "start": 2344.48,
        "end": 2395.48,
        "title": "Recognizing a lack by contrast",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-10-14-R26-B35",
        "concept": "NV26.B35",
        "kind": "contrast",
        "labels": ["A good we know", "Its absence here"],
        "note": "The contrast does not discount suffering or explain why it occurs."
      },
      {
        "start": 2395.48,
        "end": 2409.28,
        "title": "Transition",
        "status": "noninstructional",
        "id": "EMU-NATIVE-2026-10-14-R26-B36"
      }
    ]
  },
  "EMU-NATIVE-2026-11-04-R37": {
    "sourceKey": "EMU-NATIVE-2026-11-04-R37",
    "language": "es",
    "duration": 2440.576,
    "beats": [
      {
        "start": 0.0,
        "end": 91.86,
        "title": "Transición",
        "status": "noninstructional",
        "id": "EMU-NATIVE-2026-11-04-R37-B01"
      },
      {
        "start": 91.86,
        "end": 159.92,
        "title": "El propósito de dar el mayor bien",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B02",
        "labels": [
          "Creación",
          "Bien del receptor",
          "Propósito"
        ],
        "lesson": "A08",
        "ordinal": 2,
        "canonicalHeading": "La creación es para el bien del receptor.",
        "concept": "A08.s2",
        "kind": "group"
      },
      {
        "start": 159.92,
        "end": 188.8,
        "title": "El bien se expresa como cercanía",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B03",
        "labels": [
          "Bien recibido",
          "Apego",
          "Semejanza"
        ],
        "lesson": "A08",
        "ordinal": 3,
        "canonicalHeading": "El bien supremo es la cercanía y la semejanza con el Dador, no un placer pasivo e infinito",
        "concept": "A08.s3",
        "kind": "chain"
      },
      {
        "start": 188.8,
        "end": 236.74,
        "title": "No se puede imponer la independencia",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B04",
        "labels": [
          "Resultado impuesto",
          "Herramientas ofrecidas",
          "Elección propia"
        ],
        "lesson": "A09",
        "ordinal": 1,
        "canonicalHeading": "La Imposibilidad de una Independencia Otorgada",
        "concept": "A09.s1",
        "kind": "contrast"
      },
      {
        "start": 236.74,
        "end": 285.82,
        "title": "La libertad incluye alternativas reales",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B05",
        "labels": [
          "Construcción posible",
          "Rechazo posible",
          "Elección genuina"
        ],
        "lesson": "A09",
        "ordinal": 4,
        "canonicalHeading": "La posibilidad del auto-daño no es incidental a la agencia",
        "concept": "A09.s4",
        "kind": "branch"
      },
      {
        "start": 285.82,
        "end": 323.72,
        "title": "Un desarrollo que no se recibe terminado",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B06",
        "labels": [
          "Dependencia inicial",
          "Participación",
          "Crecimiento propio"
        ],
        "lesson": "A08",
        "ordinal": 7,
        "canonicalHeading": "El desarrollo ganado cambia lo que el receptor es",
        "concept": "A08.s7",
        "kind": "chain"
      },
      {
        "start": 323.72,
        "end": 377.7,
        "title": "La posibilidad de rechazar abre otra relación",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B07",
        "labels": [
          "Elección",
          "Perdón",
          "Misericordia"
        ],
        "concept": "Native-35.v18",
        "kind": "branch"
      },
      {
        "start": 377.7,
        "end": 415.9,
        "title": "Vergüenza, fachada y cercanía",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B08",
        "labels": [
          "Lo que muestro",
          "Lo que escondo",
          "Ser conocido"
        ],
        "lesson": "A08",
        "ordinal": 6,
        "canonicalHeading": "El pan de la vergüenza: Por qué los regalos gratuitos pueden sentirse vacíos",
        "concept": "A08.s6",
        "kind": "levels"
      },
      {
        "start": 415.9,
        "end": 465.24,
        "title": "La misma palabra cambia según quién escucha",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B09",
        "labels": [
          "Confianza familiar",
          "Público ajeno",
          "Fachada expuesta"
        ],
        "concept": "Native-35.v10",
        "kind": "contrast"
      },
      {
        "start": 465.24,
        "end": 517.98,
        "title": "La pregunta por un conocimiento fuera del tiempo",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B10",
        "labels": [
          "Nuestro antes y después",
          "Conocimiento divino",
          "Elección"
        ],
        "lesson": "A03",
        "ordinal": 6,
        "canonicalHeading": "El error temporal de saber ya",
        "concept": "A03.s6",
        "kind": "chain"
      },
      {
        "start": 517.98,
        "end": 586.88,
        "title": "Un mapa de opciones no decide por quien elige",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B11",
        "labels": [
          "Ramas posibles",
          "Posición presente",
          "Ruta tomada"
        ],
        "lesson": "A06",
        "ordinal": 5,
        "canonicalHeading": "Una persona transformada ocupa una relación distinta frente al mismo plan divino.",
        "concept": "A06.s5",
        "kind": "branch"
      },
      {
        "start": 586.88,
        "end": 607.00,
        "title": "La elección activa tiene un frente móvil",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B12",
        "labels": [
          "Hábito consolidado",
          "Conflicto activo",
          "Capacidad aún no adquirida"
        ],
        "concept": "NV37.frontier",
        "kind": "levels"
      },
      {
        "start": 607.00,
        "end": 628.64,
        "title": "Otras formas de identificar una elección libre",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B12b",
        "labels": ["Poder actuar contra el impulso", "Una decisión con peso moral"],
        "concept": "NV37.frontier-recap",
        "kind": "contrast"
      },
      {
        "start": 628.64,
        "end": 675.64,
        "title": "Una elección puede cambiar el camino y el destino",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B13",
        "labels": [
          "Rutas posibles",
          "Cómo llego",
          "Adónde llego"
        ],
        "lesson": "A03",
        "ordinal": 5,
        "canonicalHeading": "Decisiones condicionales y una realidad unificada",
        "concept": "A03.s5",
        "kind": "branch"
      },
      {
        "start": 675.64,
        "end": 738.12,
        "title": "Cuerpo y alma: una tensión antes de la elección moral",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B14",
        "labels": [
          "Necesidad física",
          "Deseo intelectual",
          "Bien y mal es otro eje"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "contrast"
      },
      {
        "start": 738.12,
        "end": 800.82,
        "title": "Un deseo no físico no es bueno por definición",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B15",
        "labels": [
          "Honor",
          "Reconocimiento",
          "Valoración moral separada"
        ],
        "lesson": "A07",
        "ordinal": 7,
        "canonicalHeading": "Definiendo el reino de lo no físico",
        "concept": "A07.s7",
        "kind": "contrast"
      },
      {
        "start": 800.82,
        "end": 816.6,
        "title": "Una necesidad corporal no es una falta",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B16",
        "labels": [
          "Necesidad de comer",
          "Objeto elegido",
          "Cómo se satisface"
        ],
        "lesson": "A09",
        "ordinal": 6,
        "canonicalHeading": "Instintos: Energía dirigida, no maldad",
        "concept": "A09.s6",
        "kind": "group"
      },
      {
        "start": 816.6,
        "end": 896.34,
        "title": "No reducir el bien al alma ni el mal al cuerpo",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B17",
        "labels": [
          "Cuerpo no equivale a mal",
          "Intelecto no equivale a bien",
          "Ambos requieren dirección"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "contrast"
      },
      {
        "start": 896.34,
        "end": 927.64,
        "title": "El jinete puede ejercer disciplina",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B18",
        "labels": [
          "Energía del caballo",
          "Orientación del jinete",
          "Capacidad de actuar juntos"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "analogy"
      },
      {
        "start": 927.64,
        "end": 999.38,
        "title": "La misma conducta puede tener fines distintos",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B19",
        "labels": [
          "Conducta visible",
          "Una necesidad inmediata",
          "Búsqueda de reconocimiento"
        ],
        "concept": "NV37.climb-aims",
        "kind": "branch"
      },
      {
        "start": 999.38,
        "end": 1099.5,
        "title": "Lo no físico puede tener efectos reales",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B20",
        "labels": [
          "Certificado como objeto",
          "Reconocimiento compartido",
          "Efecto social"
        ],
        "lesson": "A07",
        "ordinal": 7,
        "canonicalHeading": "Definiendo el reino de lo no físico",
        "concept": "A07.s7",
        "kind": "contrast"
      },
      {
        "start": 1099.5,
        "end": 1183.22,
        "title": "Un ser corporal puede actuar en lo material",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B21",
        "labels": [
          "Capacidad interior",
          "Acción corporal",
          "Transformación del entorno"
        ],
        "concept": "NV37.working-earth",
        "kind": "chain"
      },
      {
        "start": 1183.22,
        "end": 1221.94,
        "title": "La cuerda representa fuerzas que tiran juntas",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B22",
        "labels": [
          "Tendencias en conflicto",
          "Conducirlas",
          "Después, decidir qué hacer"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "contrast"
      },
      {
        "start": 1221.94,
        "end": 1235.18,
        "title": "Someter no es lo mismo que enseñar",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B23",
        "labels": [
          "Presión del jinete",
          "El caballo cede",
          "Obediencia sin confianza"
        ],
        "concept": "NV37.yield-not-trust",
        "kind": "contrast"
      },
      {
        "start": 1235.18,
        "end": 1372.1,
        "title": "Comparación histórica sin visual didáctico",
        "status": "unreviewed",
        "id": "EMU-NATIVE-2026-11-04-R37-B23b",
        "labels": []
      },
      {
        "start": 1372.1,
        "end": 1397.44,
        "title": "Dos maneras de conseguir cooperación",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B24",
        "labels": [
          "Miedo",
          "Entregar lo necesario",
          "Trabajo compartido"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "branch"
      },
      {
        "start": 1397.44,
        "end": 1475.24,
        "title": "Un mismo esfuerzo puede surgir de un trato distinto",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B25",
        "labels": [
          "Exigir castigándose",
          "Cuidar una necesidad",
          "Construir una práctica"
        ],
        "concept": "NV37.same-effort",
        "kind": "contrast"
      },
      {
        "start": 1475.24,
        "end": 1497.22,
        "title": "Transición hacia una comparación histórica",
        "status": "unreviewed",
        "id": "EMU-NATIVE-2026-11-04-R37-B25b",
        "labels": []
      },
      {
        "start": 1497.22,
        "end": 1568.06,
        "title": "Continuación de la comparación histórica",
        "status": "unreviewed",
        "id": "EMU-NATIVE-2026-11-04-R37-B26",
        "labels": []
      },
      {
        "start": 1568.06,
        "end": 1665.02,
        "title": "Ganar confianza exige responder a la necesidad",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B27",
        "labels": [
          "Cuidado",
          "Confianza",
          "Esfuerzo compartido"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "chain"
      },
      {
        "start": 1665.02,
        "end": 1710.26,
        "title": "El vínculo sostiene un esfuerzo que el miedo no sostiene",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B28",
        "labels": [
          "Guía confiable",
          "Capacidad del cuerpo",
          "Acción compartida"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "analogy"
      },
      {
        "start": 1710.26,
        "end": 1773.2,
        "title": "La confianza no elimina los límites",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B29",
        "labels": [
          "Cuidado",
          "Límite comprensible",
          "Relación segura"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "contrast"
      },
      {
        "start": 1773.2,
        "end": 1813.34,
        "title": "Estar convencido no vuelve bueno cualquier fin",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B30",
        "labels": [
          "Convicción adquirida",
          "Objetivo perseguido",
          "Examen moral"
        ],
        "concept": "Native-38.v18",
        "kind": "branch"
      },
      {
        "start": 1813.34,
        "end": 1857.76,
        "title": "La primera tarea es formar un equipo",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B31",
        "labels": [
          "Piezas distintas",
          "Vínculo",
          "Coordinación"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "chain"
      },
      {
        "start": 1857.76,
        "end": 1909.54,
        "title": "Temer al guía no equivale a confiar",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B32",
        "labels": [
          "Control frágil",
          "Confianza duradera",
          "Ayuda cuando el control falla"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "contrast"
      },
      {
        "start": 1909.54,
        "end": 1973.04,
        "title": "La exigencia desmedida puede parecer disciplina",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B33",
        "labels": [
          "Una meta",
          "Un método impuesto",
          "Cuidado frente a agotamiento"
        ],
        "concept": "NV37.practice-under-threat",
        "kind": "contrast"
      },
      {
        "start": 1973.04,
        "end": 2041.02,
        "title": "La cooperación empieza por escuchar",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B34",
        "labels": [
          "Señal corporal",
          "Necesidad legítima",
          "Respuesta que cuida"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "chain"
      },
      {
        "start": 2041.02,
        "end": 2089.76,
        "title": "Placer y necesidad no siempre señalan lo mismo",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B35",
        "labels": [
          "Sensación agradable",
          "Necesidad real",
          "Beneficio"
        ],
        "lesson": "A09",
        "ordinal": 6,
        "canonicalHeading": "Instintos: Energía dirigida, no maldad",
        "concept": "A09.s6",
        "kind": "contrast"
      },
      {
        "start": 2089.76,
        "end": 2116.74,
        "title": "Evitar las tres respuestas automáticas",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B36",
        "labels": [
          "Criticar",
          "Castigar",
          "Ignorar"
        ],
        "concept": "NV37.need",
        "kind": "branch"
      },
      {
        "start": 2116.74,
        "end": 2221.54,
        "title": "Sustituir sin privar al cuerpo de lo necesario",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B37",
        "labels": [
          "Escuchar",
          "Encontrar una alternativa",
          "Repetir el trato protector"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "chain"
      },
      {
        "start": 2221.54,
        "end": 2296.94,
        "title": "Una solución aparente puede esconder otra necesidad",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B38",
        "labels": [
          "Señal",
          "Alivio inmediato",
          "Causa que aún pide atención"
        ],
        "concept": "NV37.diagnosis",
        "kind": "chain"
      },
      {
        "start": 2296.94,
        "end": 2399.58,
        "title": "El cuerpo es el aliado con el que eliges",
        "status": "mapped",
        "id": "EMU-NATIVE-2026-11-04-R37-B39",
        "labels": [
          "Cuerpo y neshama juntos",
          "Alternativa moral",
          "Actuar en equipo"
        ],
        "lesson": "A09",
        "ordinal": 7,
        "canonicalHeading": "El cuerpo y la Neshama requieren una amistad protectora y guiada",
        "concept": "A09.s7",
        "kind": "contrast"
      },
      {
        "start": 2399.58,
        "end": 2436.12,
        "title": "La oración final devuelve dignidad al cuerpo",
        "status": "ledger-gap",
        "id": "EMU-NATIVE-2026-11-04-R37-B40",
        "labels": [
          "Cuerpo que recibe",
          "Neshama recibida",
          "Una persona entera"
        ],
        "concept": "NV37.blessing-partnership",
        "kind": "chain"
      },
      {
        "start": 2436.12,
        "end": 2440.576,
        "title": "Transición",
        "status": "noninstructional",
        "id": "EMU-NATIVE-2026-11-04-R37-B41"
      }
    ]
  }
};
export const editedClassPlayback = {
  ...batch4Playback,
  ...batch3Playback,
  ...batch2Playback,
  "EMU-NATIVE-2026-10-14-R26": {
    "revision": "editorial-2026-12-08-v1",
    "mediaUrl": "https://media.base44.com/videos/public/6a538c6ad7d66ed159a69707/6aa064c28c97caed5bea4f6898115539_Emunah-Class-26.mp4",
    "sourceDuration": 2409.28,
    "keptSpans": [
      {
        "start": 54.7,
        "end": 80.34
      },
      {
        "start": 88.5,
        "end": 954.51
      },
      {
        "start": 955.28,
        "end": 1085.81
      },
      {
        "start": 1087.1,
        "end": 2391.46
      },
      {
        "start": 2394.82,
        "end": 2409.28
      }
    ]
  },
  "EMU-NATIVE-2026-11-04-R37": {
    "revision": "editorial-2026-12-08-v1",
    "mediaUrl": "https://media.base44.com/videos/public/6a538c6ad7d66ed159a69707/0c7210127fcc4289f49c9694f57fd76f_Emunah-Class-37.mp4",
    "sourceDuration": 2440.576,
    "keptSpans": [
      {
        "start": 108.3,
        "end": 501.45
      },
      {
        "start": 503.02,
        "end": 2440.576
      }
    ]
  }
};
export const editedClassCitations = {
  ...batch4Citations,
  ...batch3Citations,
  ...batch2Citations,
  "ramchal-derekh-hashem-creator-1": {
    "ref": "Derekh Hashem, Part One, On the Creator 1",
    "url": "https://www.sefaria.org/Derekh_Hashem,_Part_One,_On_the_Creator.1",
    "he": "כל איש מישראל צריך שיאמין וידע שיש שם מצוי ראשון קדמון ונצחי והוא שהמציא וממציא כל מה שנמצא במציאות",
    "en": "Every Jew should believe and know that there is a first, primordial, and eternal Being, who brought into being and continues to bring into being everything that exists.",
    "es": "Todo judío debe creer y saber que existe un Ser primero, primordial y eterno, que dio existencia y sigue dando existencia a todo cuanto existe.",
    "titles": {
      "en": "The source of all existence",
      "es": "La fuente de toda existencia"
    }
  },
  "ramchal-derekh-hashem-creator-2": {
    "ref": "Derekh Hashem, Part One, On the Creator 2",
    "url": "https://www.sefaria.org/Derekh_Hashem,_Part_One,_On_the_Creator.2",
    "he": "אין אמתת מציאותו מושגת לזולתו כלל ורק זה נודע בו שהוא מצוי שלם בכל מיני שלימות ולא נמצא בו חסרון כלל",
    "en": "The truth of His existence is not grasped by anyone other than Him. What is known is that He is perfect in every respect, without any deficiency.",
    "es": "Nadie fuera de Él puede comprender la verdad de Su existencia. Lo que sí se sabe es que Su ser es perfecto en todo sentido y no tiene carencia alguna.",
    "titles": {
      "en": "Divine perfection and the limits of knowledge",
      "es": "La perfección divina y los límites del conocimiento"
    }
  },
  "berakhot-60b-elokai-neshamah": {
    "ref": "Berakhot 60b:4",
    "url": "https://www.sefaria.org/Berakhot.60b.4",
    "he": "אֱלֹהַי, נְשָׁמָה שֶׁנָּתַתָּ בִּי טְהוֹרָה",
    "en": "My God, the soul You placed within me is pure.",
    "es": "Dios mío, el alma que pusiste en mí es pura.",
    "titles": {
      "en": "The morning blessing of the soul",
      "es": "La bendición matutina del alma"
    }
  }
};
export const editedClassMentions = [
  ...batch4Mentions,
  ...batch3Mentions,
  ...batch2Mentions,
  {
    "id": "ramchal-derekh-hashem-creator-1",
    "sourceKey": "EMU-NATIVE-2026-10-14-R26",
    "at": 163.5,
    "lessonKeys": [
      "A05"
    ],
    "notes": {
      "en": "The teacher reads and explains the opening principle.",
      "es": "El maestro lee y explica el principio inicial."
    }
  },
  {
    "id": "ramchal-derekh-hashem-creator-2",
    "sourceKey": "EMU-NATIVE-2026-10-14-R26",
    "at": 1617.48,
    "lessonKeys": [
      "A04"
    ],
    "notes": {
      "en": "The teacher paraphrases the passage; the blockquote is the written source.",
      "es": "El maestro parafrasea el pasaje; la cita muestra el texto escrito."
    }
  },
  {
    "id": "berakhot-60b-elokai-neshamah",
    "sourceKey": "EMU-NATIVE-2026-11-04-R37",
    "at": 2392.34,
    "lessonKeys": [
      "A09"
    ],
    "notes": {
      "en": "The opening of the blessing is quoted; the explanation that follows is the teacher’s.",
      "es": "Se cita el comienzo de la bendición; la explicación es del maestro."
    }
  }
];
