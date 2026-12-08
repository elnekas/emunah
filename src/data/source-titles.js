import { classMeta } from './source-library.js';

// Display titles. Recording IDs remain stable for routing and administration.
const earlierTitles = {
  "T01": "What We Mean by Emunah",
  "T02": "Why Pray If Hashem Lacks Nothing?",
  "T03": "Prayer, Creation, and the Torah’s Blueprint",
  "T04": "What Can We Know Without Proof?",
  "T05": "Freedom, Self-Control, and Prayer",
  "T06": "The Mind, the Observer, and the Maker",
  "T07": "Emunah, Divine Knowledge, and Human Choice",
  "T08": "Prayer Before a Crisis",
  "T09": "Spiritual Language and the Logic of Prayer",
  "T10": "The Stone Paradox and the Limits of Language",
  "T11": "A Vast Universe and a Personal Mission",
  "T12": "Why Creation Leaves Room for Us",
  "T13": "The Friendship Between Body and Neshama",
  "T14": "Directing Our Instincts Without Denying Them",
  "T15": "Ten Commandments, Five Kinds of Dignity",
  "T16": "How Giving Becomes Love",
  "T17": "Seeing More Than What We Criticize",
  "T18": "Gog and Magog: Exile and the World to Come",
  "T19": "AI, Human Presence, and the Ascent of the Soul",
  "T20": "Spiritual Reality Is Still Creation",
  "T21": "Purim and the Hidden Direction of History",
  "T22": "What the Inner Child Needs to Hear",
  "T23": "When Egypt Starts to Feel Like Home",
  "T24": "Eden, Sinai, and the Second Chance",
  "T25": "The Inner Stage and the Sanctuary in Time",
  "T26": "Tzimtzum at the Shabbat Table",
  "T27": "What Does It Mean for Hashem to Be Beyond?",
  "T28": "What Remains When the Senses Fall Silent?",
  "T29": "Shabbat, Inner Voices, and the Motives for Giving",
  "T30": "What Sustains Reality, and What Makes Repair Possible?",
  "T31": "Water, Boundaries, and the Origins of Inner Egypt",
  "T32": "Leaving the Limits We Know",
  "T33": "The Gift of Existence and the Work of Choosing",
  "T34": "Zerizut: Acting Before Comfort Wins",
  "T35": "Which Inner Voice Is Making the Decision?",
  "T36": "Tefilah and Responsibility Without Guilt",
  "T37": "Changing Ourselves Without Changing the Divine Plan",
  "T38": "Accepting Our Nature Without Giving Up on Growth",
  "T39": "Who Is Governing the Inner World?"
};

export function sourceTitle(key, language = 'en') {
  return classMeta(key)?.title ?? earlierTitles[key] ?? (language === 'es' ? 'Clase relacionada' : 'Related class');
}
