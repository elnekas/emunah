// Ordinary Kli Yakar: five exact archived default nodes. Local, immutable,
// optional citation evidence, never fetched globally or from a live Sefaria API.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
export const WORKS=Object.freeze([{"book": "Genesis", "path": "/olam-katan/kli-yakar-native-corpus-v1/genesis.json", "sha256": "42b1bcc4472dad7c9ee9f5b411f065229003dcb89a186f5d00204b4d0f48e566", "bytes": 1400869, "parts": 574, "refs": 567, "exportSha256": "8af96c4d2b2b222e3d362b4e8a27afd1c092df12b5c757cb7c6e06339f58c27f", "excludedNamedNodes": ["Introduction"]}, {"book": "Exodus", "path": "/olam-katan/kli-yakar-native-corpus-v1/exodus.json", "sha256": "d089118edbe0176f7bbe73020f51744a84fed1995db6fe8dd7c1891d045d3c00", "bytes": 1458370, "parts": 580, "refs": 574, "exportSha256": "3f0ab138a1c07e9b372b01a3685cdc137c0c1f048fb9d0d4b16d04c21caa1b46", "excludedNamedNodes": []}, {"book": "Leviticus", "path": "/olam-katan/kli-yakar-native-corpus-v1/leviticus.json", "sha256": "6b60903b20d4fd9983513e9f37f19b4e39d8fa93f540bde6be934ae507d833d7", "bytes": 718845, "parts": 292, "refs": 292, "exportSha256": "b697209164f9a6d0d621b08c39ffbec31037dc1d1ce607b52e3a6cb6e6b850ce", "excludedNamedNodes": []}, {"book": "Numbers", "path": "/olam-katan/kli-yakar-native-corpus-v1/numbers.json", "sha256": "855ba8ecb9eeddf6fa31ebf582e51ae7268fd0ac92d2c07a91673a837a8a84af", "bytes": 779159, "parts": 322, "refs": 322, "exportSha256": "1766e89ae6bdedf2cf387626c17090fe939f498f2d6b4c73d59fd39cc21cd59b", "excludedNamedNodes": []}, {"book": "Deuteronomy", "path": "/olam-katan/kli-yakar-native-corpus-v1/deuteronomy.json", "sha256": "5a67286b15455bf87460e46893061764f95a560df14a0e1e7c3ec3f9cb8a9828", "bytes": 948631, "parts": 394, "refs": 393, "exportSha256": "49057c9a430df7aae662ab655e01b777972869c03638735ae6c5a40c0465cbb7", "excludedNamedNodes": []}].map(Object.freeze));
const TOPICS=[{"topic": "creation and human choice", "phrases": ["creation and choice", "creation and free will", "created world and free will", "why creation begins", "why start with creation", "eternal world", "creation is the foundation", "creation the foundation", "free will", "free choice", "creacion y libertad", "creacion y libre albedrio", "fundamento de la eleccion", "mundo eterno", "por que empezar con la creacion", "בחירה חופשית", "אמונת החדוש", "אמונת החידוש", "בריאת העולם והבחירה", "קדמות העולם", "יסוד הבחירה", "creencia en la creacion", "creacion el libre albedrio", "libre albedrio", "creacion y libertad de eleccion", "belief in creation", "creation as basis for freedom", "creation and freedom"], "refs": ["Genesis 1:1:8"], "hebrew": ["אמונת החדוש", "יסוד הבחירה", "העולם קדמון"], "preferredParts": {}}, {"topic": "knowledge through created works", "phrases": ["know hashem by his works", "know hashem through his works", "know god through creation", "know hashem through creation", "recognize hashem through creation", "hashem through his actions", "know hashem", "conocer a hashem por sus obras", "conocer a hashem por la creacion", "reconocer a hashem", "מציאות השם", "דרכיו ופעלותיו", "מכיר מציאות השם", "הכרת השם מתוך הבריאה"], "refs": ["Genesis 1:1:2", "Genesis 1:1:4"], "hebrew": ["ממציאות השם", "פעלותיו", "מעשה ידיו"], "preferredParts": {}}, {"topic": "divine image", "phrases": ["divine image", "image of god", "image of hashem", "tzelem elokim", "tzelem elohim", "prophetic anthropomorphism", "prophetic images", "god has a body", "hashem has a body", "imagen divina", "imagen de hashem", "imagen de dios", "antropomorfismo", "figuras profeticas", "forma corporal", "צלם אלהים", "צלם אלוקים", "דמות אדם", "דמות גשמית", "דמותו של השם", "צורה גופנית", "מראות הנביאים", "צלם ודמות", "בדמות אדם לנביאים", "דמות אדם לנביאים", "אין לה דמות", "אין לו דמות", "אין לה׳ דמות", "דמות ממש", "התגלות לנביאים", "prophetic appearance", "prophetic appearances"], "refs": ["Genesis 1:26:2", "Genesis 1:26:1"], "hebrew": ["צלם והדמות", "דמות אדם", "לנביאיו"], "preferredParts": {}}, {"topic": "charity and timing", "phrases": ["cain charity", "kayin charity", "kayin offering", "cains offering", "cain offering", "kayin and hevel", "cain and abel", "postpone charity", "delaying charity", "charity until old age", "charity in old age", "give only when old", "tzedakah", "caín y abel", "cain y abel", "ofrenda de cain", "postergar la caridad", "retrasar la caridad", "dar caridad al final", "tzedaka", "קין והבל", "קרבן קין", "מנחת קין", "מקץ ימים", "צדקה בסוף החיים", "לדחות צדקה", "לדחות את הצדקה", "קנין הממון"], "refs": ["Genesis 4:3:2", "Genesis 4:3:1"], "hebrew": ["מקץ ימי חלדם", "מצוה וצדקה", "מנחה לה"], "preferredParts": {}}, {"topic": "inner self Lech Lecha", "phrases": ["lech lecha", "lech lecha to yourself", "go to yourself", "go toward yourself", "go to your essence", "grow into yourself", "true self", "inner essence", "spiritual origin", "return to your true self", "ve hacia ti", "ve para ti", "ve hacia tu esencia", "propia esencia", "esencia interior", "origen espiritual", "לך לך", "לעצמותך", "אל עצמך", "עצמות האדם", "מקור הנשמה", "שורש הנשמה"], "refs": ["Genesis 12:1:2", "Genesis 12:1:1"], "hebrew": ["לך לך", "לעצמותך", "חביון עזה של הנשמה"], "preferredParts": {}}, {"topic": "yetzer hara fly", "phrases": ["yetzer hara", "evil inclination", "fly and inclination", "fly metaphor", "why a fly", "evil like a fly", "mosca del instinto", "inclinacion al mal", "mosca", "יצר הרע", "משל הזבוב", "היצר הרע לזבוב", "זבוב", "נקב בבשר"], "refs": ["Genesis 4:7:3", "Genesis 4:7:4"], "hebrew": ["זבוב", "היצר הרע", "בשר שלם"], "preferredParts": {}}, {"topic": "ladder and three worlds", "phrases": ["jacobs ladder", "yaakovs ladder", "jacob s ladder", "yaakov s ladder", "three worlds", "ladder reaches heaven", "ladder connects heaven and earth", "temple joins heaven and earth", "escalera de jacob", "escalera de yaakov", "tres mundos", "escalera une el cielo y la tierra", "סולם יעקב", "שלשה עולמות", "שלושת העולמות", "סלם מצב ארצה", "סולם מוצב ארצה", "מחבר שני הקצוות"], "refs": ["Genesis 28:12:4", "Genesis 28:12:1", "Genesis 28:12:3", "Genesis 1:1:4"], "hebrew": ["שלשה עולמות", "הקצוות העליונים", "בית המקדש"], "preferredParts": {}}, {"topic": "sea manna preparation", "phrases": ["sea and manna", "manna in the desert", "manna preparation", "manna prepared", "manna before torah", "sea before torah", "faith before receiving torah", "prepare for receiving the torah", "prepare israel for torah", "faith and sufficiency", "manna and contentment", "maná en el desierto", "mana en el desierto", "mar y mana", "mana antes de la tora", "preparar para recibir la tora", "maná preparó", "קריעת ים סוף והמן", "המן במדבר", "המן הכנה לתורה", "הכנה לקבלת התורה", "הכנה למתן תורה", "מדת ההסתפקות", "הסתפקות", "desert manna", "manna teach sufficiency", "manna taught sufficiency", "manna and sufficiency", "preparation for receiving torah", "preparation to receive torah", "sea bring emunah", "mana del desierto", "conformidad con lo suficiente", "preparacion para recibir tora", "preparacion para recibir la tora", "suficiencia del mana", "mar trajo emuna"], "refs": ["Exodus 13:17:4"], "hebrew": ["האמונה", "מדת ההסתפקות", "מקבלי התורה"], "preferredParts": {}}, {"topic": "Sinai unity humility", "phrases": ["unity at sinai", "united at sinai", "humility at sinai", "humility and unity", "low mountain", "rephidim", "refidim", "sinai and division", "division before sinai", "why singular camp", "one heart at sinai", "unidad en sinai", "humildad en sinai", "humildad y unidad", "montana baja", "division en refidim", "רפידים", "פירוד", "פרודים", "הר סיני הנמוך", "ענוה בסיני", "ענווה", "ויחן שם ישראל", "כאיש אחד", "אחדות בסיני", "מדת ההכנעה"], "refs": ["Exodus 19:2:2", "Exodus 19:2:1"], "hebrew": ["הפרוד", "ההר הנמוך", "מדת ההכנעה", "השלום"], "preferredParts": {}}, {"topic": "Pharaoh and compelled repentance", "phrases": ["pharaoh", "pharaohs heart", "pharaohs repentance", "repentance under pressure", "repentance out of coercion", "compelled repentance", "forced repentance", "repentance out of necessity", "submission through plagues", "repentimiento del faraon", "faraon", "arrepentimiento forzado", "arrepentimiento por coaccion", "arrepentimiento por presion", "תשובה מתוך הכרח", "תשובה מפני ההכרח", "פרעה", "כניעה למכות", "תשובה בכפייה", "תשובה בכפיה"], "refs": ["Exodus 10:1:3"], "hebrew": ["מפני ההכרח", "התשובה", "סורו"], "preferredParts": {}}, {"topic": "offerings from intrinsic initiative", "phrases": ["own initiative", "intrinsic motivation", "bring offering from oneself", "offering from yourself", "korban from yourself", "offerings and imitation", "offering and jealousy", "adam brought an offering", "adam offered alone", "korban without theft", "korban and theft", "iniciativa propia", "motivacion intrinseca", "ofrenda de si mismo", "ofrenda por imitacion", "ofrenda por envidia", "sacrificio sin robo", "karban", "הקרבן מעצמו", "קרבן מכם", "אדם כי יקריב", "נתעורר מעצמו", "קנאה", "קרבן מן הגזל", "קרבן וגזל", "offering need to awaken", "offering to awaken", "awaken within me", "awaken within oneself", "imitate my neighbor", "imitating my neighbor", "offering out of jealousy", "offering from inner motivation", "intrinsic deed", "ofrenda debe surgir", "imitar al vecino por envidia", "imitar al vecino", "surgir de mi", "ofrenda de mi interior"], "refs": ["Leviticus 1:2:2", "Leviticus 1:2:5", "Genesis 4:3:4", "Genesis 4:3:5"], "hebrew": ["נתעורר אל הקרבן מעצמו", "הגזל", "הקרבן"], "preferredParts": {}}, {"topic": "holiness", "phrases": ["holy congregation", "holiness of congregation", "holiness", "be holy", "community holiness", "קדושים תהיו", "קדושת ישראל", "כל עדת", "דבר שבקדשה", "santidad", "sean santos", "santidad comunitaria", "santidad de israel"], "refs": ["Leviticus 19:2:1", "Leviticus 19:2:2", "Leviticus 19:2:3"], "hebrew": ["קדשים תהיו", "הקדשה", "עדה"], "preferredParts": {}}, {"topic": "two foundations of mitzvot", "phrases": ["hillel and habakkuk", "hillel and emunah", "hillel and faith", "love your fellow", "love your neighbor", "interpersonal love", "faith and interpersonal love", "two classes of mitzvot", "between man and hashem", "between man and man", "hillel y habacuc", "amor al projimo", "amor interpersonal", "fe y amor al projimo", "dos clases de mitzvot", "entre el hombre y hashem", "ואהבת לרעך כמוך", "הלל וחבקוק", "וצדיק באמונתו יחיה", "בין אדם למקום", "בין אדם לחברו", "שני סוגים", "hillels love", "habakkuks emunah", "habakkuks faith", "love of ones neighbor", "two different groups of mitzvot", "two types of mitzvot", "two foundations", "amor de hilel", "emuná de habacuc"], "refs": ["Leviticus 19:18:5", "Leviticus 19:18:4"], "hebrew": ["שני סוגים", "האמונה בה", "ואהבת לרעך"], "preferredParts": {}}, {"topic": "Torah study guarding doing", "phrases": ["study guard and do", "study guard do", "torah study negative and positive", "three parts of bechukotai", "three aspects of bechukotai", "torah study and guarding", "guard negative commandments", "positive commandments and study", "torah toil", "estudiar guardar hacer", "tres partes de bejukotai", "tres aspectos de bejukotai", "estudio observancia y accion", "mandamientos positivos y negativos", "עמל בתורה", "תלמוד תורה ושמירה ועשיה", "שלשה חלקים", "שלש חלקות", "בחוקותי תלכו", "בחקותי תלכו", "ואת מצותי תשמרו", "מצות לא תעשה ומצות עשה", "guarding negative commandments", "performing positive commandments", "doing positive commandments", "negative commandments and performing", "mandamientos negativos", "mandamientos positivos", "los mandamientos negativos", "los positivos", "שמירת מצוות לא תעשה", "עשיית מצוות עשה", "תלמוד תורה שמירת מצוות", "מצוות לא תעשה ומצוות עשה"], "refs": ["Leviticus 26:3:1", "Leviticus 26:3:2", "Leviticus 26:3:4", "Leviticus 26:3:5"], "hebrew": ["שלשה חלקות", "תלמוד תורה", "מצותי תשמרו"], "preferredParts": {}}, {"topic": "menorah and soul light", "phrases": ["menorah", "central lamp", "center lamp", "seven lamps", "flame rises by itself", "soul rises by itself", "light of the soul", "light of hashem", "light source", "menora", "lampara central", "siete lamparas", "llama sube sola", "alma se eleva sola", "luz del alma", "מנורה", "מנורת הזהב", "קנה האמצעי", "הנר האמצעי", "שלהבת עולה מאליה", "נר אלהים נשמת אדם", "נר אלוהים נשמת אדם", "נשמה עולה מאליה"], "refs": ["Numbers 8:2:6", "Numbers 8:2:1"], "hebrew": ["שלהבת עולה מאליה", "נשמת אדם", "הקנה האמצעי"], "preferredParts": {}}, {"topic": "spy three verbs intentions", "phrases": ["three verbs", "three words for spying", "three expressions for spying", "why spies different verbs", "spy mission intentions", "spies intentions", "search spy scout", "tour spy explore", "spies scout dig", "tres verbos", "tres palabras de los espias", "intenciones de los espias", "espias", "explorar excavar espiar", "ויתרו ויחפרו וירגלו", "שלש לשונות", "שלוש לשונות", "שלש דעות", "מרגלים", "ויתורו", "ויחפרו", "וירגלו", "veyaturu", "veyachperu", "veyeraglu", "ve yaturu", "ve yachperu", "ve yeraglu", "three words about the spies", "words about the spies"], "refs": ["Numbers 13:2:5", "Numbers 13:2:7", "Numbers 13:2:2"], "hebrew": ["שלש לשונות", "שלש דעות", "ויחפרו", "וירגלו"], "preferredParts": {}}, {"topic": "staff and divine agency", "phrases": ["moshe and the staff", "mosess staff", "moses staff", "moshe staff", "moses hit the rock", "moshe struck the rock", "moses struck the rock", "staff and magic", "staff caused the miracle", "magic staff", "who caused the miracle", "faith in hashem not the staff", "faith rather than magic", "baston de moises", "vara de moises", "golpeo la roca", "magia de la vara", "vara y milagro", "fe en hashem no en la vara", "מטה משה", "מטה וכישוף", "המטה גרם", "המטה או השם", "מטהו שלו", "הכה בסלע", "מי מריבה", "חסרון האמונה", "staff at mei merivah", "staff at merivah", "staff at mei meriva", "miracle to the staff", "attribute the miracle to the staff", "misattribute the miracle to the staff", "baston en mei meriva", "baston en meriva", "milagro al baston", "atribuir el milagro al baston", "המטה במי מריבה", "בכוח המטה", "כוח המטה", "בכח המטה", "כח המטה", "שהנס בכוח המטה", "לא מאת ה"], "refs": ["Numbers 20:8:4", "Numbers 20:8:3"], "hebrew": ["צד כשוף", "חסרון האמונה", "לא ה פעל"], "preferredParts": {}}, {"topic": "shema witness enlarged letters", "phrases": ["large letters of shema", "enlarged letters", "large ayin and dalet", "ayin and dalet", "mutual witnesses", "mutual witness", "bear witness", "shema and echad", "shema witness", "shema unity", "shema", "letras grandes del shema", "ayin y dalet", "testigos mutuos", "testimonio mutuo", "shma", "עין ודלת גדולה", "עין ודלת", "ע האות ד", "עין גדולה", "דלת גדולה", "מעידין זה על זה", "עדות הדדית", "שמע ישראל", "שמע ואחד"], "refs": ["Deuteronomy 6:4:2", "Deuteronomy 6:4:4"], "hebrew": ["העי ן גדולה", "הדל ת גדולה", "מעידין זה על זה"], "preferredParts": {}}, {"topic": "judges independent", "phrases": ["impartial judges", "independent judges", "appoint judges", "judge who appointed", "judges not flatter", "judges flattery", "justice and judges", "jueces imparciales", "jueces independientes", "nombrar jueces", "jueces no adulen", "jueces y adular", "שופטים ושוטרים", "מינוי דיינים", "דינים לא יחניפו", "לא יחניפו", "ממנה אותם", "שיפוט עצמאי"], "refs": ["Deuteronomy 16:18:2"], "hebrew": ["לא יחניפו", "ממנה אותם", "משפט צדק"], "preferredParts": {}}, {"topic": "mitzvah action and intention", "phrases": ["action and intention", "deed and intention", "doing and intention", "mitzvah and intention", "mitzvah action", "mitzvah intention", "mitzvot and intention", "kavanah and action", "performance and intention", "real inner intention", "the command is not beyond you", "action and inner meaning", "accion e intencion", "accion y intenciones", "acto e intencion", "cumplir y entender", "intencion de la mitzva", "actuar e intencion", "כונת המצוה", "כוונת המצוה", "מעשה וכוונה", "מעשה וכונה", "עשיה וכוונה", "עשיה וכונה", "שני בחינות", "עשה בפעל", "לא נפלאת היא ממך", "each mitzvah have two aspects", "each mitzvah has two aspects", "actual performance", "understanding its intention", "understand the intention", "mitzvah has two aspects", "comprender su intencion", "mitzva tiene dos aspectos", "cada mitzva tiene dos aspectos", "realizarla y comprender", "realizarla y entender"], "refs": ["Deuteronomy 30:11:2", "Deuteronomy 30:11:3"], "hebrew": ["כונת המצוה", "העשיה עצמה", "שני בחינות"], "preferredParts": {}}, {"topic": "near repentance", "phrases": ["near command repentance", "command of repentance", "command is not too far", "repentance not distant", "teshuvah is not far", "repentance is not far", "repentance near", "return to hashem", "return and shechinah", "teshuvah", "teshuva", "arrepentimiento no esta lejos", "teshuva no esta lejos", "mandamiento del arrepentimiento", "retorno a hashem", "acercarse a hashem", "תשובה אינה רחוקה", "תשובה לא רחוקה", "מצוות התשובה", "מצות התשובה", "תשובה", "לא רחוקה היא", "מקבל תשובת החוטאים", "חזרה אל השכינה"], "refs": ["Deuteronomy 30:11:4", "Deuteronomy 30:11:5", "Deuteronomy 30:11:6"], "hebrew": ["ענין התשובה", "תשובת החוטאים", "לא נפלאת היא ממך"], "preferredParts": {}}];
const BOOKS=WORKS.map(x=>x.book);
const license='https://creativecommons.org/publicdomain/zero/1.0/';
const ARCHIVE_SCOPE='All five archived default Torah commentary nodes of Kli Yakar; Genesis Introduction excluded; other works not included.';
const locked=new WeakSet();
const indexes=new WeakMap();
const expanded=new WeakMap();
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const metadataKeys=['schemaVersion','personaId','authorLabel','work','kind','book','language','version','versionSource','license','licenseUrl','sourceExport','exportSha256','scope','excludedNamedNodes'];
const notes={
 'Genesis 1:1:2':'Kli Yakar discusses knowing Hashem through His actions and created works. Distinguish his interpretive account and cited authorities from a modern empirical proof.',
 'Genesis 1:26:2':'Kli Yakar examines prophetic appearances and divine image while distinguishing the appearance from Hashem’s essence and bodily form; do not literalize the anthropomorphic imagery.',
 'Genesis 1:1:4':'Kli Yakar describes a staged philosophical investigation of three worlds; distinguish his theological cosmology from modern physics or clinical claims.',
 'Genesis 1:1:8':'Kli Yakar connects creation rather than an eternal world with the assumption of human choice; this is his authored argument, not a guaranteed result of modern scientific research or a complete metaphysical proof.',
 'Genesis 4:3:1':'Kli Yakar reads Kayin and Hevel as contrasting assumptions about human purpose and worldly attainment, explicitly on the level of remez. Do not ascribe this interpretation to recorded thoughts of the historical character.',
 'Genesis 4:3:2':'Kli Yakar discusses delayed giving and attachment to wealth as moral commentary; not a diagnosis of a specific person or financial advice.',
 'Genesis 4:7:3':'Kli Yakar develops a rabbinic fly analogy for the yetzer hara’s exploitation of an existing moral opening. This is an ethical metaphor, not a medical or mental-health claim.',
 'Genesis 12:1:2':'Kli Yakar interprets Lech Lecha as going toward one’s own essence after levels of kinship; this is attributed commentary, not a record of Avraham’s private thoughts or a universal life prescription.',
 'Genesis 28:12:1':'Kli Yakar cites the Moreh and discusses the ladder through three worlds; distinguish the quoted reading and his own elaboration from a remembered personal dream or scientific cosmology.',
 'Genesis 28:12:4':'Kli Yakar’s interpretation of the Temple as joining upper and lower ends, citing rabbinic tradition; not a literal geometric claim.',
 'Exodus 10:1:3':'Kli Yakar comments on Pharaoh’s compelled submission and the incompleteness of repentance driven only by coercion. Distinguish from the different Sforno/Ramban comment at Exodus 7:3 and from actual speech by Pharaoh.',
 'Exodus 13:17:4':'Kli Yakar reads the sea, faith and the desert manna as preparation for receiving Torah, including sufficiency; not a present nutritional or natural-scientific prescription.',
 'Exodus 19:2:2':'Kli Yakar reads Rephidim and entering the wilderness in terms of leaving division and acquiring unity. Distinguish wordplay and moral interpretation from a statement of historical motives of every person.',
 'Leviticus 1:2:2':'Kli Yakar develops the lesson of Adam’s independent initiative in offerings, without imitation or theft; distinguish historical commentary from present ritual instructions.',
 'Leviticus 1:2:5':'Kli Yakar treats robbery and sacrifice as opposites in the moral meaning of service; not a present halachic ruling or certainty about divine favor.',
 'Leviticus 19:18:4':'Kli Yakar discusses Hillel and the convert from the Talmud, not an imagined encounter; distinguish the source quoted from his own explanation.',
 'Leviticus 19:18:5':'Kli Yakar connects foundations of human relations and belief in Hashem, using teachings as attributed. Do not substitute for actual halachic or clinical advice.',
 'Leviticus 26:3:1':'Kli Yakar distinguishes three aspects of Torah study, guarding prohibitions, and performing positive commandments; do not guarantee material outcomes to an individual.',
 'Numbers 8:2:2':'Kli Yakar quotes a Midrash on Aharon’s consolation and lasting lighting; this is attributed interpretation, not live words from Aharon.',
 'Numbers 8:2:6':'Kli Yakar gives a symbolic reading of the light and the unity of the lamps oriented toward their common source; not an empirical or geometric proof of Divine presence.',
 'Numbers 13:2:2':'Kli Yakar’s warning about outward appearance and inner character and multiple readings of sending the spies; no diagnosis of a modern individual.',
 'Numbers 13:2:4':'Kli Yakar develops an attributed midrashic contrast of biblical groups regarding attachment to the land; do not generalize these historic categories to present people, ethnicity or gender.',
 'Numbers 13:2:5':'Kli Yakar distinguishes three different verbs and intentions in the spy narrative; do not invent motives or equate this with documented first-person speech.',
 'Numbers 20:8:3':'Kli Yakar interprets the staff and fear of attributing miracles to magic, citing Midrash; not a present empirical account or the separate Ramban/Rashi/Rambam explanations.',
 'Numbers 20:8:4':'Kli Yakar develops the symbolic risk of confusing the instrument with Hashem’s agency. Do not attribute a modern personal misfortune or disease to that claim.',
 'Deuteronomy 6:4:2':'Kli Yakar expounds the enlarged letters of Shema and Echad as mutual witness, citing sources. Distinguish this interpretation from literal historical speech and from other explanations.',
 'Deuteronomy 16:18:2':'Kli Yakar’s interpretation of appointing judges who do not flatter even the appointer; it is not contemporary legal advice or authorization.',
 'Deuteronomy 30:11:2':'Kli Yakar’s first reading distinguishes action and intention of mitzvot; the same verse has a separate repentance reading. Maintain attribution and exact comment number.',
 'Deuteronomy 30:11:4':'Kli Yakar’s alternate reading takes the command to refer to teshuvah. Do not imply universal personal forgiveness guarantees or conflate with comment 2.',
 'Deuteronomy 30:19:2':'Kli Yakar refers to his own Orach LeChaim, not included in these five default commentary nodes; do not claim to quote the unavailable book.',
};
export const isKliYakarOrdinary=(mode,figure)=>mode==='mefaresh'&&figure?.id==='kli-yakar'&&figure.name==='Kli Yakar';
async function readBook(spec,raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==spec.bytes||await digest(bytes)!==spec.sha256)throw Error('Wrong Kli Yakar book bytes');
 const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),m=d.metadata;
 if(d.schemaVersion!==1||!m||metadataKeys.some(k=>!Object.hasOwn(m,k))||m.schemaVersion!==1||m.personaId!=='kli-yakar'||m.authorLabel!=='Kli Yakar'||m.work!=='Kli Yakar on '+spec.book||m.book!==spec.book||m.kind!=='work'||m.language!=='he'||m.version!=='Sefaria Vocalized Edition'||m.versionSource!=='https://www.sefaria.org/'||m.license!=='CC0'||m.licenseUrl!==license||m.exportSha256!==spec.exportSha256||JSON.stringify(m.excludedNamedNodes)!==JSON.stringify(spec.excludedNamedNodes)||!Array.isArray(d.segments)||d.segments.length!==spec.parts)throw Error('Wrong authored book scope');
 const refs=new Map();const rows=[];
 for(const r of d.segments){
  const canonical=new RegExp('^Kli Yakar on '+spec.book+' (\\d+):(\\d+):(\\d+)$').exec(r.ref);
  if(!canonical||r.chapter!==+canonical[1]||r.verse!==+canonical[2]||r.segment!==+canonical[3]||r.url!=='https://www.sefaria.org/Kli_Yakar_on_'+spec.book+'.'+r.chapter+'.'+r.verse+'.'+r.segment||!/^work-[a-f0-9]{20}$/.test(r.id)||!Number.isInteger(r.part)||r.part<1||!Number.isInteger(r.parts)||r.parts<r.part||r.parts>2||!Number.isInteger(r.parshaId)||r.parshaId<1||r.parshaId>54)throw Error('Wrong Kli Yakar locator');
  const partList=refs.get(r.ref)||[];partList.push([r.part,r.parts]);refs.set(r.ref,partList);
  const suffix=r.ref.replace('Kli Yakar on ','');const context=notes[suffix]||'Exact excerpt of Kli Yakar’s authored Torah commentary, not a verbatim record of this imagined conversation.';
  const partNote=r.parts>1?'Excerpt '+r.part+' of '+r.parts+' from this exact canonical commentary locator. Read all consecutively numbered excerpts for the complete archived segment. ': '';
  rows.push({id:'kli-yakar-'+r.id,personaIds:['kli-yakar'],kind:'commentary',author:'Kli Yakar',ref:r.ref,canonicalRef:r.ref,hebrew:r.hebrew,parshaIds:[r.parshaId],url:r.url,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:m.licenseUrl,attribution:'Sefaria Vocalized Edition (CC0); exact archived default commentary node.',sourceSpeaker:partNote+context,sourceSpeakerLocale:'en',sourceLanguage:'he',evidenceRole:'authored-commentary',keywords:[],kliYakarCorpus:true,kliYakarBook:spec.book,chapter:r.chapter,verse:r.verse,segment:r.segment,excerptPart:r.part,excerptParts:r.parts});
 }
 if(refs.size!==spec.refs||[...refs.values()].some(p=>p.length!==p[0][1]||p.some((x,i)=>x[0]!==i+1||x[1]!==p.length)))throw Error('Incomplete Kli Yakar multipart source');
 const parsed=parseLedgerSources({version:1,entries:rows});
 if(parsed.length!==rows.length)throw Error('Invalid Kli Yakar source row');
 return parsed;
}
export async function readKliYakarCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete authored corpus');
 const all=(await Promise.all(WORKS.map((w,i)=>readBook(w,raws[i])))).flat();
 if(all.length!==2162||new Set(all.map(s=>s.id)).size!==2162||new Set(all.map(s=>s.ref)).size!==2148)throw Error('Wrong Kli Yakar corpus count');
 const result=Object.freeze(all.map(r=>Object.freeze({...r,personaIds:Object.freeze(r.personaIds),parshaIds:Object.freeze(r.parshaIds),keywords:Object.freeze(r.keywords)})));locked.add(result);return result;
}
let cache=null,inFlight=null;
export async function fetchKliYakarCorpus(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),12000);
 try{
  const raw=await Promise.all(WORKS.map(async w=>{
   const r=await fetch(w.path,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Missing Kli Yakar source book');
   return await r.arrayBuffer();
  }));
  return await readKliYakarCorpus(raw);
 }catch{return []}finally{a.abort();clearTimeout(timer)}
}
export function loadKliYakarCorpus(){
 if(cache)return Promise.resolve(cache);
 if(!inFlight)inFlight=fetchKliYakarCorpus().then(rows=>{if(locked.has(rows))cache=rows;return rows}).finally(()=>{inFlight=null});
 return inFlight;
}
export function expandKliYakarShelf(seed,corpus){
 if(!locked.has(corpus))return seed;
 // Existing source marker IDs win; preserve only this author's prior rows.
 const own=Array.isArray(seed)?seed.filter(r=>r.author==='Kli Yakar'&&r.personaIds?.includes('kli-yakar')):[];
 if(!own.length)return corpus;
 let bySeed=expanded.get(corpus);if(!bySeed){bySeed=new WeakMap();expanded.set(corpus,bySeed)}
 const previous=bySeed.get(seed);if(previous)return previous;
 const ids=new Set(corpus.map(r=>r.id));
 // Preserve old marker identities, but never drop a canonical archived part merely because a legacy item has the same words.
 const result=Object.freeze([...own.filter(r=>!ids.has(r.id)),...corpus]);
 locked.add(result);bySeed.set(seed,result);return result;
}
const strip=t=>String(t??'').normalize('NFD').replace(/\p{M}/gu,'');
const norm=t=>strip(t).toLowerCase().replace(/[’'"״׳]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const aliases={
 Genesis:['genesis','gen','bereishit','bereshit','bereshis','bereshith','בראשית','בבראשית'],
 Exodus:['exodus','exodo','ex','shemot','shemos','שמות','בשמות'],
 Leviticus:['leviticus','levitico','lev','vayikra','vaikra','ויקרא','בויקרא'],
 Numbers:['numbers','numeros','num','bamidbar','bemidbar','במדבר'],
 Deuteronomy:['deuteronomy','deuteronomio','deut','devarim','debarim','deborim','דברים','בדברים']
};
const aliasBook=new Map(Object.entries(aliases).flatMap(([book,names])=>names.flatMap(n=>/^[א-ת]+$/u.test(n)?[n,'ב'+n,'ל'+n,'מ'+n,'ו'+n,'וב'+n,'ול'+n,'ומ'+n].map(k=>[k,book]):[[n,book]])));
const aliasPattern=[...aliasBook.keys()].sort((a,b)=>b.length-a.length).join('|');
const hebNum='(?:[א-ת]{1,2}[״"]?[א-ת]|[א-ת]{1,3})(?:[׳״\'"])?';
const numeral='(?:[0-9]{1,3}|'+hebNum+')';
function asNumber(x){
 if(!x)return null;if(/^\d+$/.test(x))return +x;
 const a=x.replace(/[׳״'"]/g,'');if(!/^[א-ת]{1,3}$/.test(a))return null;
 const values=Object.fromEntries([...('אבגדהוזחטיכלמנסעפצקרשת')].map((x,i)=>[x,i<9?i+1:i<18?(i-8)*10:(i-17)*100]));
 const val=[...a].reduce((n,x)=>n+(values[x]||0),0);return val>0?val:null;
}
const limitByBook={Genesis:50,Exodus:40,Leviticus:27,Numbers:36,Deuteronomy:34};
const activeBook=p=>p>=1&&p<=12?'Genesis':p>=13&&p<=23?'Exodus':p>=24&&p<=33?'Leviticus':p>=34&&p<=43?'Numbers':p>=44&&p<=54?'Deuteronomy':null;
const target=(book,chapter=null,verse=null,segment=null)=>({book,chapter,verse,segment});
const chapterMarker='(?:chapter|chapters|ch(?:apter)?\\.?|capitulo|cap\\.?|פרק|פרקי)';
const verseMarker='(?:verse|verses|v\\.?|versiculo|versiculos|vers\\.?|פסוק|פסוקים|פס\\.?|פס׳)';
const segmentMarker='(?:comment(?:ary)?|segment|comentario|קטע|פירוש)';
const noRef=/\b(?:orach l[ae]chayim|orach l[ae]chaim|orach l[ae].hayim|orah l[ae]chayim|olelot ephraim|ollelot ephraim|olelot efraim|amudei shesh|amude shesh|torat haadam|shaar ha.gemul|milchamot hashem|iggeret ha.ramban|sefer ha.mitzvot|derekh hashem|derech hashem|mesillat yesharim|mesilat yesharim|mishneh torah|guide for the perplexed|nefesh hachayim|resisei layla|or amim|or ammim|light of the nations)\b|אורח לחיים|עוללות אפרים|עמודי שש|תורת האדם|שער הגמול|מלחמות השם|דרך השם|דרך ה׳|מסילת ישרים|משנה תורה|מורה נבוכים|נפש החיים|רסיסי לילה|אור עמים/iu;
function explicitTargetTail(t){
 let m=new RegExp('^\\s*(?:[:,.]\\s*)?(?:(?:'+chapterMarker+')\\s+('+numeral+')|([0-9]{1,3})|('+hebNum+')(?=\\s*(?:[:.]|'+verseMarker+'\\s|$)))','iu').exec(t);
 if(!m)return {chapter:null,verse:null,segment:null,explicit:false};
 const chapter=asNumber(m[1]||m[2]||m[3]);let rest=t.slice(m[0].length);
 m=new RegExp('^\\s*(?:(?:[:.])\\s*('+numeral+')|(?:[,;]\\s*)?'+verseMarker+'\\s+('+numeral+'))','iu').exec(rest);
 const verse=m?asNumber(m[1]||m[2]):null;rest=m?rest.slice(m[0].length):rest;
 m=new RegExp('^\\s*(?:(?:[:.])\\s*([0-9]{1,3})|(?:[,;]\\s*)?'+segmentMarker+'\\s+([0-9]{1,3}))','iu').exec(rest);
 const segment=m?asNumber(m[1]||m[2]):null;
 return {chapter,verse,segment,explicit:true};
}
const resetPattern=/\b(?:across (?:your |the )?(?:whole|entire) (?:torah )?commentary|across all (?:five )?books|all (?:five )?books|whole (?:torah )?commentary|entire commentary|toda (?:tu |la )?(?:obra|comentario)|todos los (?:cinco )?libros|en todo tu comentario|de forma general)\b|בכל חמשת החומשים|בכל פירושך|בכל התורה|כל החומשים|בכללות/iu;
const parshaPattern=/\b(?:this parsha|this week.s parsha|this portion|current parsha|esta parasha|esta parashat|esta porcion)\b|בפרשה הזאת|בפרשת השבוע|בפרשה זו/iu;
export function resolveKliYakarScope(question,prior=null,parsha=null){
 const raw=strip(question).toLowerCase().replace(/[’‘]/g,"'"),n=norm(question),targets=[];
 // Named book references are independent, never borrow chapter from another book.
 const re=new RegExp('(?<![\\p{L}\\p{N}])('+aliasPattern+')(?![\\p{L}\\p{N}])','giu');
 for(const m of raw.matchAll(re)){
  const book=aliasBook.get(m[1]),tail=raw.slice(m.index+m[0].length),head=raw.slice(0,m.index);
  const parsed=explicitTargetTail(tail);
  if(!parsed.explicit&&/(?:\bnot|\bno|לא)\s*$/iu.test(head))continue;
  const contextual=parsed.explicit||new RegExp('(?:\\b(?:in|on|from|book of|commentary on|sobre|en|libro de|comentario de|comentario sobre|del)\\s+|(?:ספר|חומש|פירוש על|פירוש ל|על ספר|על חומש)\\s*)$','iu').test(head)||n===m[1]||new RegExp('^\\s*(?:book|commentary|libro|comentario|פירוש|חומש)(?:\\b|$)','iu').test(tail);
  if(contextual)targets.push(target(book,parsed.chapter,parsed.verse,parsed.segment));
 }
 const external=noRef.test(raw);
 const namedIntro=/\b(?:introduction|preface|foreword|introduccion|prefacio|prologo)\b|הקדמה|מבוא/iu.test(raw);
 if(targets.length){
  const dedup=[...new Map(targets.map(t=>[JSON.stringify(t),t])).values()].slice(0,3);
  return {mode:namedIntro?'unavailable':'pinned',targets:dedup,reason:namedIntro?'A separately named introduction/preface is outside the archived default commentary nodes.':null,external:external||false};
 }
 if(external||namedIntro)return {mode:'unavailable',targets:[],reason:'Named work or introduction is outside the locally verified Kli Yakar Torah commentary corpus.',external:external||false};
 if(resetPattern.test(raw))return {mode:'broad',targets:[],reason:null,external:false};
 if(parshaPattern.test(raw))return {mode:'parsha',targets:[],parshaId:Number(parsha?.id)||null,reason:null,external:false};
 const standalone=new RegExp('(?<!\\p{L})'+chapterMarker+'\\s+('+numeral+')','iu').exec(raw);
 if(standalone){
  const book=prior?.mode==='pinned'&&prior.targets.length===1?prior.targets[0].book:activeBook(Number(parsha?.id));
  const parsed=explicitTargetTail(raw.slice(standalone.index));
  return book?{mode:'pinned',targets:[target(book,parsed.chapter,parsed.verse,parsed.segment)],reason:null,external:false}:{mode:'unavailable',targets:[],reason:'Chapter specified without an unambiguous verified Torah book.',external:false};
 }
 const standaloneVerse=new RegExp('(?<!\\p{L})'+verseMarker+'\\s+('+numeral+')','iu').exec(raw);
 if(standaloneVerse){
  const t=prior?.mode==='pinned'&&prior.targets.length===1?prior.targets[0]:null;
  const tail=raw.slice(standaloneVerse.index+standaloneVerse[0].length);
  const part=new RegExp('^\\s*(?:(?:[:.])\\s*([0-9]{1,3})|(?:[,;]\\s*)?'+segmentMarker+'\\s+([0-9]{1,3}))','iu').exec(tail);
  const segment=part?asNumber(part[1]||part[2]):null;
  return t?.chapter?{mode:'pinned',targets:[target(t.book,t.chapter,asNumber(standaloneVerse[1]),segment)],reason:null,external:false}:{mode:'unavailable',targets:[],reason:'Verse specified without an unambiguous book and chapter.',external:false};
 }
 return prior?.mode==='pinned'||prior?.mode==='parsha'||prior?.mode==='unavailable'?prior:{mode:'broad',targets:[],reason:null,external:false};
}
const matches=(r,t)=>r.kliYakarBook===t.book&&(!t.chapter||r.chapter===t.chapter)&&(!t.verse||r.verse===t.verse)&&(!t.segment||r.segment===t.segment);
const validTarget=t=>BOOKS.includes(t.book)&&(t.chapter===null||Number.isInteger(t.chapter)&&t.chapter>=1&&t.chapter<=limitByBook[t.book])&&(t.verse===null||Number.isInteger(t.verse)&&t.verse>=1&&t.chapter!==null)&&(t.segment===null||Number.isInteger(t.segment)&&t.segment>=1&&t.verse!==null);
function getIndex(corpus){
 let result=indexes.get(corpus);if(result)return result;
 const rows=corpus.filter(r=>r.kliYakarCorpus&&r.author==='Kli Yakar');
 const groups=new Map();for(const row of rows){let a=groups.get(row.ref);if(!a){a={ref:row.ref,rows:[],text:'',first:row};groups.set(row.ref,a)}a.rows.push(row);a.text+=' '+norm(row.hebrew)}
 result=[...groups.values()];indexes.set(corpus,result);return result;
}
const stop=new Set('what which about does would could should how why your this that tell explain with from where when more please answer say the and hashem god que cual como por para sobre esto este estas unas una usted usted explica dice hablar quiero dios hashem מה איך למה האם אשר איך הסבר בבקשה אומר אמר זאת אלה שמות פירוש ספורנו פרק פסוק השם תורה כלי יקר'.split(' '));
const words=q=>new Set(q.split(' ').filter(x=>x.length>=3&&!stop.has(x)&&/[א-ת]/u.test(x)));
const topicNorm=TOPICS.map(t=>({phrases:t.phrases.map(norm),refs:t.refs.map(x=>'Kli Yakar on '+x),hebrew:t.hebrew.map(norm)}));
const contains=(s,k)=>(' '+s+' ').includes(' '+k+' ');
function rank(groups,question,parsha){
 const q=norm(question),tokens=words(q),hooks=topicNorm.map(t=>({t,hit:t.phrases.filter(k=>contains(q,k)).reduce((n,k)=>n+(k.split(' ').length>1?2:1),0)})).filter(x=>x.hit>0);
 const active=Number(parsha?.id)||0;
 return groups.map((g,i)=>{
  let rank=0,matched=false;
  for(const {t,hit} of hooks){
   const at=t.refs.indexOf(g.ref);if(at>=0){rank+=60*hit+Math.max(1,14-at*2);matched=true}
   for(const k of t.hebrew)if(contains(g.text,k)){rank+=2*hit;matched=true;}
  }
  for(const k of tokens)if(contains(g.text,k)){rank+=5;matched=true}
  if(g.first.parshaIds.includes(active))rank+=2;
  return {g,rank,matched,i}
 }).sort((a,b)=>b.rank-a.rank||a.i-b.i);
}
// Each source row is one exact, immutable archive part. Pagination limits
// *offers* (not the verified corpus) to 6 rows / 6500 Hebrew code units.
const MAX_ROWS=6,MAX_CHARS=6500;
const PART_WORD='(?:parts?|excerpts?|fragments?|partes?|fragmentos?|extractos?|קטע(?:ים)?|חלק(?:ים)?)';
const numberPart='(?:[0-9]{1,2}|[א-ת]{1,2}[׳״\'"]?)';
const partNumber=q=>{const m=new RegExp('(?<![\\p{L}\\p{N}])'+PART_WORD+'\\s+('+numberPart+')(?![\\p{L}\\p{N}])','iu').exec(strip(q));return m?asNumber(m[1]):null};
const nextPart=q=>/(?:\b(?:next|following) (?:page|part|parts|excerpt|excerpts|fragment|fragments)\b|\b(?:siguiente(?:s)? (?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?)|(?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?) siguiente(?:s)?)\b|הקטע הבא|הקטעים הבאים|חלק הבא|החלק הבא|החלקים הבאים|המשך לקריאה)/iu.test(strip(q));
const previousPart=q=>/(?:\b(?:previous|preceding|prior) (?:page|part|parts|excerpt|excerpts|fragment|fragments)\b|\b(?:anterior(?:es)? (?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?)|(?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?) anterior(?:es)?)\b|הקטע הקודם|הקטעים הקודמים|החלק הקודם|החלקים הקודמים)/iu.test(strip(q));
const locatorFor=g=>target(g.first.kliYakarBook,g.first.chapter,g.first.verse,g.first.segment);
const cleanScope=s=>{const {pages,lastRefs,pageError,...rest}=s;return rest};
const summary=(g,rows)=>{const offered=rows.map(r=>r.excerptPart).sort((x,y)=>x-y);return {ref:g.ref,offeredParts:offered,totalParts:g.rows.length,complete:offered.length===g.rows.length,nextPart:offered.length&&offered.at(-1)<g.rows.length?offered.at(-1)+1:null,previousPart:offered.length&&offered[0]>1?offered[0]-1:null}};
function pageFrom(g,start,maxRows=MAX_ROWS,maxChars=MAX_CHARS,one=false){
 const out=[];let length=0;
 for(const r of g.rows.filter(x=>x.excerptPart>=start)){
  if(out.length>=maxRows||length+r.hebrew.length>maxChars||one&&out.length)break;
  out.push(r);length+=r.hebrew.length;
 }
 return out;
}
// For broad reading the best matching source part may lie late in a long
// segment. Only start from a reviewed topic/lexical match, with its actual
// part number. Exact locator requests always start at part one unless
// explicitly paginated; no cross-ref fallback for a missing/invalid locator.
function broadStart(g,question){
 const q=norm(question),tokens=words(q);let best=1,score=0;
 for(const r of g.rows){
  const txt=norm(r.hebrew);let hit=0;
  for(const t of TOPICS){
   if(!t.refs.includes(g.ref.replace('Kli Yakar on ',''))||!t.phrases.map(norm).some(k=>contains(q,k)))continue;
   const preferred=t.preferredParts?.[g.ref.replace('Kli Yakar on ','')];
   if(preferred===r.excerptPart)hit+=100*t.phrases.map(norm).filter(k=>contains(q,k)).reduce((n,k)=>n+Math.max(1,k.split(' ').length),0);
   for(const k of t.hebrew.map(norm))if(contains(txt,k))hit+=4;
  }
  for(const k of tokens)if(contains(txt,k))hit+=3;
  if(hit>score){best=r.excerptPart;score=hit}
 }
 return best;
}
function failed(scope,reason){return {scope,sources:[],available:false,reason,pages:[]}}
export function selectKliYakarTurn(corpus,question,prior=null,parsha=null){
 let scope=resolveKliYakarScope(question,prior,parsha);
 if(!locked.has(corpus)||scope.mode==='unavailable')return failed(scope,scope.reason||'Local verified corpus unavailable.');
 const groups=getIndex(corpus);
 let scopes=scope.mode==='pinned'?scope.targets:scope.mode==='parsha'?[{parshaId:scope.parshaId}]:[];
 if(scope.mode==='pinned'&&scopes.some(t=>!validTarget(t)||!groups.some(g=>matches(g.first,t))))return failed(scope,'No exact authored commentary for the requested locator in the verified default nodes.');
 const follow=/^(?:can you explain that|could you explain that|can you expand(?: on that)?|could you expand(?: on that)?|could you elaborate|what does that mean|what do you mean|can you tell me (?:a bit )?more|tell me (?:a bit )?more|explain further|go on|puedes explicar eso|puedes explicarlo|puede explicarlo|me lo explicas mejor|puedes profundizar|podrias profundizar|explica mas|puedes ampliar|podrias ampliar|que significa eso|que quieres decir|puedes decirme mas|אפשר להסביר את זה|אפשר להרחיב|תוכל להרחיב|אפשר להעמיק|תפרט|תסביר עוד|מה זה אומר|מה הכוונה)/iu.test(norm(question));
 const prevPages=Array.isArray(prior?.pages)?prior.pages:[];
 const requested=scope!==prior&&scope.mode==='pinned'&&!/(?:חלק|parts?|excerpts?|fragments?|partes?|fragmentos?|extractos?)/iu.test(question)?null:partNumber(question),next=nextPart(question),previous=previousPart(question);
 const explicitPage=requested!==null||next||previous;
 if(!explicitPage&&scope===prior&&scope.pageError)return failed(scope,scope.pageError);
 // A page command is meaningful only for one unambiguous current locator.
 // It cannot invent a ref, broaden an invalid scope, or reuse another sage.
 let exact=scope.mode==='pinned'&&scopes.length===1?groups.filter(g=>matches(g.first,scopes[0])):[];
 if(explicitPage&&exact.length!==1){
  const sameScope=scope===prior||JSON.stringify(cleanScope(scope))===JSON.stringify(cleanScope(prior||{}));
  if(sameScope&&prevPages.length===1){
   const g=groups.find(x=>x.ref===prevPages[0].ref);
   if(g&&(!scopes.length||scopes.some(t=>t.parshaId?g.first.parshaIds.includes(t.parshaId):matches(g.first,t))))exact=[g];
  }
  if(exact.length!==1)return failed(scope,'Specify one exact Kli Yakar commentary reference before requesting a numbered, next, or previous excerpt.');
 }
 if(exact.length===1){
  const g=exact[0],old=prevPages.find(x=>x.ref===g.ref),same=scope===prior;
  scope={...cleanScope(scope),mode:'pinned',targets:[locatorFor(g)],reason:null,external:scope.external||false};
  // Ordinary follow-up retains the previous exact subset; an explicit switch
  // to this reference starts at one even if seen on an older page.
  let rows=[];
  if(requested!==null){if(requested<1||requested>g.rows.length){const reason='Requested excerpt number does not exist in this exact commentary.';return failed({...scope,pages:old?[old]:[],pageError:reason},reason)}rows=pageFrom(g,requested,MAX_ROWS,MAX_CHARS,true)}
  else if(next){
   if(!old||!old.offeredParts?.length)return failed(scope,'No earlier excerpt page for this exact commentary; name the locator or first excerpt.');
   if(old.nextPart===null)return failed({...scope,pages:[old]},'The final archived excerpt for this exact commentary has already been reached. No later excerpt.');
   rows=pageFrom(g,old.nextPart);
  }else if(previous){
   if(!old||!old.offeredParts?.length)return failed(scope,'No earlier excerpt page for this exact commentary.');
   if(old.previousPart===null)return failed({...scope,pages:[old]},'Already at the first archived excerpt; no earlier excerpt.');
   // Recompute the prior bounded page by walking backward without splitting.
   let chars=0;for(let i=old.previousPart-1;i>=0;i--){const r=g.rows[i];if(rows.length>=MAX_ROWS||chars+r.hebrew.length>MAX_CHARS)break;rows.unshift(r);chars+=r.hebrew.length}
  }else if(same&&old&&old.offeredParts?.length){rows=g.rows.filter(r=>old.offeredParts.includes(r.excerptPart))}
  else rows=pageFrom(g,1);
  const pages=[summary(g,rows)];return {scope:{...scope,pages},sources:rows,available:rows.length>0,reason:null,pages};
 }
 // Keep the actual offered slices on an ordinary clarification, including
 // a broad, chapter, or comparison read whose best source is a late part.
 if(!explicitPage&&follow&&(scope===prior||scope.mode==='broad'&&prior?.mode==='broad'&&!resetPattern.test(strip(question)))&&prevPages.length){
  const out=[],pages=[];let chars=0;
  for(const p of prevPages){const g=groups.find(x=>x.ref===p.ref);if(!g)continue;const rows=g.rows.filter(r=>p.offeredParts?.includes(r.excerptPart));if(!rows.length||out.length+rows.length>MAX_ROWS||chars+rows.reduce((n,r)=>n+r.hebrew.length,0)>MAX_CHARS)continue;
   chars+=rows.reduce((n,r)=>n+r.hebrew.length,0);out.push(...rows);pages.push(summary(g,rows))}
  if(out.length){const omittedTargets=scopes.length>1?scopes.filter(t=>!pages.some(p=>groups.some(g=>g.ref===p.ref&&matches(g.first,t)))):[];return {scope:{...scope,pages},sources:out,available:true,reason:null,pages,omittedTargets}}
 }
 const priorRefs=scope.mode==='broad'&&follow&&prior?.mode==='broad'&&Array.isArray(prior.lastRefs)?prior.lastRefs:[];
 const ranked=scopes.length?scopes.map(t=>rank(groups.filter(g=>t.parshaId?g.first.parshaIds.includes(t.parshaId):matches(g.first,t)),question,parsha)): [priorRefs.length?rank(groups.filter(g=>priorRefs.includes(g.ref)),question,parsha):rank(groups,question,parsha).filter(x=>x.matched)];
 let running=0;const chosen=[],seen=new Map(),order=[];
 function addPart(g,row){
  if(!row||chosen.length>=MAX_ROWS||running+row.hebrew.length>MAX_CHARS)return false;
  let a=seen.get(g.ref);if(!a){a=[];seen.set(g.ref,a);order.push(g)}
  if(a.some(r=>r.id===row.id))return false;
  a.push(row);running+=row.hebrew.length;chosen.push(row);return true;
 }
 function offer(g,onlyFirst=false){
  if(seen.has(g.ref))return false;
  const start=scope.mode==='pinned'&&scopes.some(t=>t.chapter&&t.verse&&matches(g.first,t))?1:broadStart(g,question);
  const allLen=g.rows.reduce((n,r)=>n+r.hebrew.length,0);
  const room=MAX_CHARS-running;
  const rows=!onlyFirst&&g.rows.length<=MAX_ROWS-chosen.length&&allLen<=room?g.rows:pageFrom(g,start,MAX_ROWS-chosen.length,room,onlyFirst);
  let ok=false;for(const row of rows)if(addPart(g,row))ok=true;return ok;
 }
 // In a comparison, reserve a full first part from each explicitly named
 // locator before extending. If the strict budget cannot fit all requested
 // locators, report which ones are omitted, never silently substitute.
 const isComparison=scopes.length>1;
 for(const list of ranked)for(const item of list)if(offer(item.g,isComparison))break;
 if(isComparison){
  for(const g of order){const rows=seen.get(g.ref);for(const row of g.rows.filter(r=>r.excerptPart>rows.at(-1).excerptPart)){if(!addPart(g,row))break}}
 }else for(const item of ranked.flat().sort((a,b)=>b.rank-a.rank||a.i-b.i))offer(item.g);
 const pages=order.map(g=>summary(g,seen.get(g.ref)));
 const omittedTargets=isComparison?scopes.filter(t=>!order.some(g=>matches(g.first,t))):[];
 // Maintain deterministic source grouping/order; all exact selected parts
 // have their original IDs and book text. The explicit page metadata is
 // supplied alongside sources, even if the model elects not to cite a row.
 const out=order.flatMap(g=>seen.get(g.ref).sort((a,b)=>a.excerptPart-b.excerptPart));
 const saved={...cleanScope(scope),pages,...(scope.mode==='broad'?{lastRefs:[...seen.keys()]}:{})};
 return {scope:saved,sources:out,available:out.length>0,reason:out.length?null:'No relevant exact local excerpt located. General reflection is still allowed, without inventing a quote.',pages,omittedTargets};
}
export function wrapKliYakarTurn({grounding='',message,turn}){
 const json=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/)?.[1];let base={};
 if(json)try{base=JSON.parse(json)}catch{return null}
 const context={...base,authored_source_scope:{author:'Kli Yakar',corpus:ARCHIVE_SCOPE,scope:turn.scope,available:turn.available,reason:turn.reason||null,pages:turn.pages||[],omittedTargets:turn.omittedTargets||[],source_rule:'Use exact offered Hebrew authored excerpts for quotations and source-specific claims. Course ledger summaries, other sages, and an imagined voice are not direct Kli Yakar quotations. Distinguish Kli Yakar’s own view from any Rashi, Ramban, Moreh or Midrash passage he quotes; remez is interpretation, not an actual inner monologue or modern empirical claim. A turn includes only bounded exact numbered excerpts (not the complete chapter or necessarily the complete commentary locator). The page metadata states offered parts and the total. Do not speak for or quote absent parts. For a requested exact locator with incomplete coverage, briefly distinguish the currently offered excerpts and indicate the user can request the next excerpt or a specific excerpt number; if the end/invalid/ambiguous message applies, explain that without changing reference. For a comparison, identify an omitted requested locator if budget cannot offer it. Citations and labels should appear in the reading panel, not interrupt the warm persona’s voice. Keep the ordinary warm explanatory voice and answer general or personal reflections without pretending an unavailable passage is present; no invented citations or blanket refusal. If the explicit locator has no source, say so briefly and avoid shifting to another book or chapter without being asked.'}};
 const g='<grounding_context>\n'+JSON.stringify(context,null,2)+'\n</grounding_context>';
 return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
