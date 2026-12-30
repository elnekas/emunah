// Ordinary Netziv: five exact archived default nodes. Local, immutable,
// optional citation evidence, never fetched globally or from a live Sefaria API.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
export const WORKS=Object.freeze([{"book": "Genesis", "path": "/olam-katan/netziv-native-corpus-v1/genesis.json", "sha256": "5702b63751291b52afb129bfc2245b1e84b4c64a9fd88d25a5787c988e21d8b3", "bytes": 1404947, "parts": 2163, "refs": 2161, "exportSha256": "d209664af01516bcd7c7e6185746d279a0255c7691aa3f7ce3f2bec43cc9664c", "excludedNamedNodes": ["Kidmat Ha'Emek", "Introduction to Genesis"]}, {"book": "Exodus", "path": "/olam-katan/netziv-native-corpus-v1/exodus.json", "sha256": "aeda91dbee9812c9779ce9ad1dbe1cca6111af163002413d39a849319d08a8f3", "bytes": 1454735, "parts": 1777, "refs": 1775, "exportSha256": "5c05b18bceb90c0499b2568d2a0ad5922684134263c8fc5648ace59f074f7c1e", "excludedNamedNodes": ["Introduction to Exodus"]}, {"book": "Leviticus", "path": "/olam-katan/netziv-native-corpus-v1/leviticus.json", "sha256": "d6d0371789f640a37d0f0d3fe30e14dbf750c8c3c3c91264b5c0867c0a75dd6c", "bytes": 815814, "parts": 945, "refs": 942, "exportSha256": "a58fe6837257e3cab259387bd3e0225a5573a8bea740a36f19c6d76076e1b07c", "excludedNamedNodes": ["Introduction to Leviticus"]}, {"book": "Numbers", "path": "/olam-katan/netziv-native-corpus-v1/numbers.json", "sha256": "8b0d1bfeb2d9ad3c8efb823ef6c5ce125df46345f974788b19ff84438864ee02", "bytes": 1005113, "parts": 1356, "refs": 1352, "exportSha256": "1746138d43beaf69a4a44747b845168548e3055d8752ca1a09ca8f114d0a59d2", "excludedNamedNodes": ["Introduction to Numbers"]}, {"book": "Deuteronomy", "path": "/olam-katan/netziv-native-corpus-v1/deuteronomy.json", "sha256": "8fa0907f5498e0ed113a5c2d595082c937f4a151ea6ae4a4d754b785c7023b9d", "bytes": 1287869, "parts": 1669, "refs": 1663, "exportSha256": "14b8503e20bcba1db1cad5c54cbe618de29b8383f56b2bec52c67f8a37a09feb", "excludedNamedNodes": ["Introduction to Deuteronomy"]}].map(Object.freeze));
const TOPICS=[{"topic": "natural law as din", "phrases": ["laws of nature", "fixed laws of nature", "fixed natural laws", "natural law as din", "natural hardship as punishment", "nature and punishment", "nature called din", "law of nature called din", "natural law and judgement", "natural consequences not every hardship", "leyes de la naturaleza", "leyes fijas de la naturaleza", "leyes naturales", "naturaleza como din", "dificultad natural como castigo", "castigo de la naturaleza", "חוקות הטבע", "חקות הטבע", "חוקי הטבע", "חוקות הטבע נקראות דין", "קושי טבעי", "טבע ועונש", "לא בתורת עונש"], "refs": ["Genesis 1:1:1"], "hebrew": ["חקות הטבע", "דין", "אין הדבר בתורת עונש"], "preferredParts": {}}, {"topic": "human vocations", "phrases": ["two human vocations", "two human dispositions", "two types of human vocation", "two modes of living", "worldly responsibilities and devotion", "closeness to hashem and life in society", "closeness to hashem and society", "life in society", "spiritual devotion and social life", "devekut and society", "life of contemplation and society", "dos vocaciones humanas", "dos vocaciones", "apego a hashem y vida en sociedad", "vida en sociedad", "devocion y vida social", "vida contemplativa y vida social", "שתי תכונות האדם", "שני אופני האדם", "שתי תכונות", "דבקות בה וחיים מדיניים", "חיים מדיניים", "דבקות וחיי חברה", "עמל העולם ודבקות"], "refs": ["Genesis 1:26:1", "Numbers 11:29:1"], "hebrew": ["דביקות", "חיי המדיני", "תכונת"], "preferredParts": {}}, {"topic": "living soul intellect speech", "phrases": ["nefesh chayah", "nefesh chaya", "human living soul", "human soul and speech", "intellect and speech", "animal and human soul", "distinguish humans from animals", "intellect and animal soul", "speech complete it", "nefesh jaya", "nefesh jayah", "alma viviente", "alma humana y habla", "intelecto y habla", "intelecto y el habla", "animal y alma humana", "נפש חיה", "נפש האדם לבהמה", "דעה ודיבור", "הדעה והדיבור", "נפש המשכלת", "נשמת חיים", "אדם לבהמה"], "refs": ["Genesis 2:7:2"], "hebrew": ["נפש המשכלת", "נפש חיה", "דעת"], "preferredParts": {}}, {"topic": "mastering impulse choice", "phrases": ["power of free choice", "master the inclination", "mastering the inclination", "choice over the impulse", "kayin about free choice", "kayin", "cain and free choice", "cain about the power", "resting from work", "free choice to master", "libre albedrio para dominar", "dominar el impulso", "cain sobre el poder", "descanso del trabajo", "cain", "poder de la eleccion", "כוח הבחירה", "כח הבחירה", "בחירה להתגבר", "להתגבר על היצר", "קין", "בשעת הבטלה", "בשעת המנוחה", "יצר הרע"], "refs": ["Genesis 4:7:7", "Genesis 4:7:2", "Genesis 4:7:5"], "hebrew": ["הבחירה ביד האדם", "להתגבר על יצרו", "בשעה שהולך בטל"], "preferredParts": {}}, {"topic": "foreknowledge choice and preparation", "phrases": ["ehyeh asher ehyeh", "ehyeh", "ehye asher ehye", "i will be what i will be", "divine foreknowledge", "foreknowledge and free choice", "divine knowledge and free will", "preparedness of those who receive", "preparedness of recipients", "divine providence and human choice", "eheye asher eheye", "ehye asher ehye", "ehye", "presciencia divina", "conocimiento previo divino", "libre albedrio y la preparacion", "preparacion de quienes reciben", "אהיה אשר אהיה", "ידיעה ובחירה", "ידיעה ולבחירה", "הכנת המקבלים", "לידיעה ולבחירה", "בחירה והכנת המקבלים", "כפי אשר אהיה"], "refs": ["Exodus 3:14:1"], "hebrew": ["הכנת המקבלים", "בידיעה ובחירה", "לא מחשבותי מחשבותיכם"], "preferredParts": {}}, {"topic": "tefillin will and mind", "phrases": ["arm tefillin", "hand tefillin", "head tefillin", "ratzon precede sechel", "ratzon before sechel", "will before intellect", "will precedes intellect", "heart before mind", "tefillin of the arm", "tefillin and intellect", "tefillin", "tefilin del brazo", "tefilin de la cabeza", "ratzon al sejel", "voluntad antes del intelecto", "voluntad precede al intelecto", "tefilin", "תפילין של יד", "תפילין של ראש", "תפילין", "תפלין", "הרצון ואחר כך השכל", "הרצון קודם לשכל", "תחילה הרצון", "לשעבד הלב והמוח"], "refs": ["Exodus 13:16:1"], "hebrew": ["לשעבד הלב והמוח", "תפלין", "הרצון"], "preferredParts": {"Exodus 13:16:1": 1}}, {"topic": "mishkan microcosm", "phrases": ["mishkan microcosm", "mishkan mirrors creation", "mishkan representation", "mishkan a representation", "created world in the mishkan", "mishkan and shechinah", "details of the mishkan", "sanctuary microcosm", "sanctuary reflects creation", "mishkan", "tabernacle microcosm", "tabernaculo microcosmos", "mishkan representa", "detalles del mishkan", "todo el mundo creado", "shejina", "mishkan y shejina", "פרטי המשכן", "משכן ועולם הבריאה", "המשכן כנגד העולם", "המשכן", "עולם הבריאה", "השראת השכינה", "ושכנתי בתוכם"], "refs": ["Exodus 25:8:1"], "hebrew": ["עולם הבריאה", "פרטי המשכן", "שכינה"], "preferredParts": {}}, {"topic": "oral Torah and chiddush", "phrases": ["received oral torah", "oral torah", "received tradition", "transmitted tradition and innovation", "new teachings derived through study", "teachings later derived", "thirteen principles", "thirteen rules", "chiddush", "study derived halacha", "study derived teachings", "tora oral recibida", "tora oral", "trece reglas", "trece principios", "ensenanzas deducidas", "tradicion recibida", "תורה שבעל פה", "תורה שבעפ", "תורה שבעל פה המקובלת", "חידוש הלכות", "חידוש הלכה", "חידושים בפלפול", "יג מידות", "יג מדות", "י״ג מידות", "י״ג מדות"], "refs": ["Leviticus 1:2:1", "Leviticus 26:3:2"], "hebrew": ["תורה שבעל פה", "הלכות", "י ג מדות"], "preferredParts": {}}, {"topic": "one body nonrevenge", "phrases": ["one hand injuring the other", "one hand injures the other", "hand harms other", "one body analogy", "one body and revenge", "not taking revenge", "love your neighbor and not taking revenge", "revenge and love your neighbor", "not taking revenge", "love your neighbor", "hand hurting the other", "una mano que hiere a la otra", "una mano hiere a la otra", "no vengarse", "no tomar venganza", "venganza y amor al projimo", "amar al projimo", "משל היד", "יד פוגעת ביד", "היד הפוגעת ביד", "היד השנייה", "היד השניה", "איסור נקמה", "לא תקום", "ואהבת לרעך", "נקמה"], "refs": ["Leviticus 19:18:3", "Leviticus 19:18:1", "Leviticus 19:18:2"], "hebrew": ["ואתה חפץ", "לפי הקורבה", "ירושלמי", "נקמה"], "preferredParts": {}}, {"topic": "consequences analogical doctor", "phrases": ["consequences of mitzvot", "consequences of wrongdoing", "natural consequences a doctor", "natural consequences a physician", "doctor explains", "doctor warns", "rather than arbitrary punishment", "arbitrary punishment", "reward and punishment natural consequences", "doctor analogy", "doctor versus king", "consequences of sins", "consecuencias de las mitzvot", "consecuencias de las transgresiones", "consecuencias naturales", "medico explica", "medico advierte", "castigo arbitrario", "שכר ועונש", "שכר ועונש של מצוות", "הזהרת רופא", "אזהרת רופא", "רופא על חוקות הטבע", "גזרת מלך שרירותית", "גזירת מלך", "חוקות טבע ועונש"], "refs": ["Leviticus 26:3:1"], "hebrew": ["רופא", "חקות", "שכר ועונש"], "preferredParts": {"Leviticus 26:3:1": 1}}, {"topic": "prophecy in everyday social life", "phrases": ["moshe hope prophecy", "moshe hoped", "prophecy in ordinary streets", "ordinary streets", "prophecy in social life", "prophecy without seclusion", "prophecy without secluded preparation", "without secluded preparation", "without seclusion", "ordinary life and prophecy", "prophecy and closeness to hashem", "possibility of prophecy", "profecia en las calles", "profecia y la cercania", "profecia y cercania", "profecia sin aislamiento", "sin preparacion en aislamiento", "moises esperaba", "בשווקים וברחובות", "נבואה ודבקות", "נבואה בחיים", "בלי התבודדות", "בלי שום הכנה", "יתכן שתהיה נבואה", "מי יתן כל עם ה"], "refs": ["Numbers 11:29:1"], "hebrew": ["מתבודדים", "בשווקים וברחובות", "רוח נבואה"], "preferredParts": {}}, {"topic": "tzitzit action and hospitality", "phrases": ["tzitzit", "welcoming guests", "hospitality", "practical mitzvah", "interrupt spiritual absorption", "spiritual absorption", "interrupt devotion", "hospitality versus spiritual devotion", "hospitality and closeness", "receiving guests", "recibir huespedes", "hospitalidad", "mitzva practica", "interrumpir la absorcion espiritual", "absorcion espiritual", "tzitzit", "ציצית", "הציצית", "הכנסת אורחים", "מצוה דוחה דבקות", "מצוות הכנסת אורחים", "הקבלת פני שכינה", "להפסיק דביקותו"], "refs": ["Numbers 15:39:2"], "hebrew": ["הכנסת אורחים", "דביקותו", "שני אופני"], "preferredParts": {}}, {"topic": "Korach differences of motives", "phrases": ["korach", "korachs rebellion", "motives of korach", "motivations of korach", "datan and aviram", "250 men", "different motives", "spiritual motives", "entire rebellion", "koraj", "coraj", "datan y aviram", "250 hombres", "motivaciones espirituales", "motivos de koraj", "no una sola motivacion", "קורח", "קרח", "דתן ואבירם", "מאתיים וחמישים", "מאתים וחמשים", "כוונת מחלוקתם", "כוונות של", "כוונה אחת למחלוקת"], "refs": ["Numbers 16:1:1"], "hebrew": ["לא נשתוו", "בכוונת מחלוקתם", "ר ן איש"], "preferredParts": {"Numbers 16:1:1": 1}}, {"topic": "capacity and communal leadership", "phrases": ["same degree of spiritual devotion", "same degree of devotion", "different capacities", "each according to capacity", "spiritual capacity", "leaders serving the community", "community leaders", "leader responsibility", "what does hashem ask", "what hashem asks", "degree of spiritual devotion", "deber espiritual segun capacidad", "grado de devocion espiritual", "capacidades diferentes", "lideres que sirven a la comunidad", "dirigentes de la comunidad", "segun la capacidad", "אותה מדרגת דבקות", "לפי ערכו", "צרכי ציבור", "צרכי צבור", "ראשי הציבור", "מנהיגי ישראל", "מה ה שואל מעמך", "מה ה׳ שואל מעמך", "כי אם ליראה"], "refs": ["Deuteronomy 10:12:1", "Deuteronomy 10:12:3"], "hebrew": ["לכל ישראל בשוה", "היאך אפשר", "מנהיגי ישראל"], "preferredParts": {"Deuteronomy 10:12:1": 1}}, {"topic": "Torah song and witness", "phrases": ["torah called a song", "whole torah called a song", "torah as song and witness", "torah as a song", "song and a witness", "song of haazinu", "song and witness", "whole torah called song", "torah a song and a witness", "tora canto y testimonio", "canto y testimonio", "toda la tora canto", "canto de haazinu", "tora como canto", "כל התורה נקראת שירה", "תורה נקראת שירה", "שירה ועד", "שירת האזינו", "שירה לעד", "כל התורה שירה"], "refs": ["Deuteronomy 31:19:1"], "hebrew": ["כל התורה", "לעד", "נקראת שירה"], "preferredParts": {"Deuteronomy 31:19:1": 2}}, {"topic": "help and companionship", "phrases": ["ezer kenegdo", "help opposite him", "companion corresponding", "different human dispositions", "help and companionship", "help suited to person", "different people need different help", "ayuda correspondiente", "ezer kenegdo", "compania y ayuda", "ayuda segun la persona", "עזר כנגדו", "אעשה לו עזר", "לא טוב היות האדם לבדו", "טבעו נוטה", "עזרה לפי טבעו"], "refs": ["Genesis 2:18:2", "Genesis 2:18:1"], "hebrew": ["עזר כנגדו", "טבעו נוטה"], "preferredParts": {}}, {"topic": "righteousness toward Hashem and others", "phrases": ["righteousness toward hashem and others", "righteousness toward heaven and people", "noach righteous and whole", "noach righteous", "noah righteous", "tzadik tamim", "righteousness interpersonal", "between god and people", "justicia hacia hashem y otros", "noaj justo", "noe justo", "justo y completo", "צדיק תמים", "נח צדיק", "בין אדם לשמים", "בין אדם לחבירו", "צדיק גם בין אדם לחברו"], "refs": ["Genesis 6:9:2"], "hebrew": ["צדיק תמים", "בין אדם לשמים", "בין אדם לחבירו"], "preferredParts": {}}, {"topic": "ladder angels and providence", "phrases": ["jacobs ladder", "yaakovs ladder", "yaakov ladder", "jacob ladder", "angels ascending and descending", "ascending and descending angels", "why angels ascend first", "personal providence", "hashgacha pratit", "escalera de jacob", "escalera de yaakov", "angeles suben y bajan", "primero suben los angeles", "providencia particular", "סולם יעקב", "מלאכים עולים ויורדים", "עולים ויורדים בו", "למה עולים תחילה", "השגחה פרטית"], "refs": ["Genesis 28:12:1"], "hebrew": ["מתחלה עולים", "השגחה פרטית", "סביבות יעקב"], "preferredParts": {}}, {"topic": "Yosef intention and providence", "phrases": ["you intended evil", "hashem meant it for good", "god meant it for good", "joseph and his brothers", "yosef and his brothers", "yosefs forgiveness", "yosefs intentions", "providence and brothers", "ustedes pensaron mal", "hashem lo penso para bien", "jose y sus hermanos", "yosef y sus hermanos", "ואתם חשבתם עלי רעה", "אלהים חשבה לטובה", "אלוהים חשבה לטובה", "יוסף ואחיו", "השגחה עליונה"], "refs": ["Genesis 50:20:1"], "hebrew": ["חשבתם עלי רעה", "חשבה לטובה", "השגחה עליונה"], "preferredParts": {}}, {"topic": "Pharaoh hardening", "phrases": ["pharaoh", "pharaohs heart", "hardening pharaohs heart", "hardening of heart", "hardening the heart", "pharaoh signs", "faraon", "corazon del faraon", "endurecimiento del corazon", "senales del faraon", "פרעה", "לב פרעה", "אקשה את לב פרעה", "הקשיית הלב"], "refs": ["Exodus 7:3:1", "Exodus 7:3:2"], "hebrew": ["אקשה", "מופתי", "כי אני ה"], "preferredParts": {}}, {"topic": "Sinai preparation", "phrases": ["preparation for torah", "prepare for receiving torah", "preparation for receiving torah", "prepare before receiving torah", "readiness for holiness", "readiness for sanctity", "rephidim journey", "prepare oneself for holiness", "preparacion para recibir la tora", "prepararse para la santidad", "preparacion para la santidad", "salida de refidim", "הכנה לקבלת התורה", "הכנה למתן תורה", "הכנה לקדושה", "נסיעתן מרפידים", "ויסעו מרפידים", "כל דבר שבקדושה"], "refs": ["Exodus 19:2:1"], "hebrew": ["מכין עצמו", "ע מ לקבל תורה", "ההכשר"], "preferredParts": {}}, {"topic": "individual holiness restraint", "phrases": ["holiness according to ability", "holiness according to capacity", "different levels of restraint", "holiness and restraint", "permitted excess", "naval birshut", "holiness individual", "be holy", "santidad segun capacidad", "santidad segun la persona", "niveles de abstencion", "santidad y moderacion", "קדושים תהיו", "פרישת כל אדם", "איש לפי ערכו", "פרישות לפי ערכו", "פרוש ממותרות", "גדור מן התאוה"], "refs": ["Leviticus 19:2:2"], "hebrew": ["אין פרישת כל אדם שוה", "איש לפי ערכו", "פרוש ממותרות"], "preferredParts": {}}, {"topic": "menorah sciences", "phrases": ["seven disciplines", "seven wisdoms", "seven sciences", "seven branches and knowledge", "menorah and knowledge", "menorah and disciplines", "menorah seven lights", "seven lights", "menorah", "siete disciplinas", "siete ciencias", "siete sabidurias", "menora y conocimiento", "siete luces", "שבע חכמות", "שבע החכמות", "שבעה נרות", "שבעת הנרות", "המנורה", "מנורה", "חכמות שבתורה שבעל פה"], "refs": ["Numbers 8:2:3"], "hebrew": ["שבע חכמות", "לשמש ולבאר", "תורה שבכתב"], "preferredParts": {}}, {"topic": "two forms love", "phrases": ["love of hashem", "love hashem", "two forms of love", "two kinds of love", "two modes of love", "willing sacrifice and attachment", "loving hashem with thought", "cleaving in thought", "amor a hashem", "dos formas de amor", "dos tipos de amor", "apego en el pensamiento", "ואהבת את", "אהבת השם", "אהבת ה", "שני אופני אהבה", "אהבה משמעו על שני אופנים", "דביקות במחשבתו", "מוותר מרצונו"], "refs": ["Deuteronomy 6:5:1"], "hebrew": ["שני אופנים", "מוותר מרצונו", "דביקות במחשבתו"], "preferredParts": {}}, {"topic": "natural and miraculous governance", "phrases": ["natural and miraculous governance", "natural and miraculous providence", "nature and miracles", "two forms of governance", "natural governance", "miraculous governance", "shema and natural providence", "shema", "gobierno natural y milagroso", "providencia natural y milagrosa", "naturaleza y milagros", "shema", "הנהגה טבעית ונסית", "הנהגה נסית", "הליכות הטבע", "מנהיג הטבע", "שמע ישראל", "ה אחד"], "refs": ["Deuteronomy 6:4:2", "Deuteronomy 6:4:3"], "hebrew": ["מנהיג הטבע", "הנהגה נסית", "בהשגחת"], "preferredParts": {}}, {"topic": "three types of trial", "phrases": ["three types of trial", "three kinds of tests", "three forms of test", "three types of trials", "flax and pottery", "potter and flax", "pottery and horse", "test flax", "tests of the wilderness", "testing the heart", "tres tipos de prueba", "tres clases de pruebas", "lino y ceramica", "prueba del lino", "prueba del corazon", "שלשה אופני נסיונות", "שלושה אופני נסיונות", "שלושה נסיונות", "נסיון הפשתן", "נסיון הקדרה", "פשתן קדרה", "לנסותך לדעת"], "refs": ["Deuteronomy 8:2:2"], "hebrew": ["שלשה אופני נסיונות", "פשתן", "נסיון הקדרה"], "preferredParts": {}}, {"topic": "communal judicial oversight", "phrases": ["judges and communal responsibility", "judicial oversight", "community oversee judges", "appoint judges and oversee", "responsibility for judges", "justice and community leadership", "oversight of courts", "supervision de jueces", "responsabilidad por los jueces", "vigilar a los jueces", "supervision judicial", "שופטים ושוטרים", "להשגיח על הדיינים", "אחריות על הדיינים", "ישגיחו על הדיינים", "שישפטו בצדק", "ראש עירו"], "refs": ["Deuteronomy 16:18:3", "Deuteronomy 16:18:2"], "hebrew": ["שישגיחו על הדיינים", "משפט צדק", "ראש עירו"], "preferredParts": {}}, {"topic": "near command study and repentance", "phrases": ["near command", "command is near", "torah study and repentance", "repentance out of love", "teshuvah from love", "not in heaven", "the command not far", "mandamiento cercano", "estudio de tora y arrepentimiento", "arrepentimiento por amor", "no esta en el cielo", "כי המצוה הזאת", "עיון תורה ותשובה", "תשובה מאהבה", "תשובה מאהבת ה", "לא בשמים היא", "לא נפלאת היא"], "refs": ["Deuteronomy 30:11:1"], "hebrew": ["עיון תורה", "בתשובה מאהבת", "לא בשמים"], "preferredParts": {}}];
const BOOKS=WORKS.map(x=>x.book);
const license=null;
const ARCHIVE_SCOPE='All five archived default Haamek Davar Torah commentary nodes of Netziv; Genesis Kidmat Ha’Emek and all five named Introductions excluded; other works not included.';
const locked=new WeakSet();
const indexes=new WeakMap();
const expanded=new WeakMap();
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const metadataKeys=['schemaVersion','personaId','authorLabel','work','kind','book','language','version','versionSource','license','licenseUrl','sourceExport','exportSha256','scope','excludedNamedNodes'];
const notes={
 'Genesis 1:1:1':'Netziv explains din also as fixed laws of nature, not only punishment; do not infer a diagnosis, desert, or divine punishment for a particular person’s misfortune.',
 'Genesis 1:26:1':'Netziv distinguishes modes of human vocation (cleaving to Hashem and sustaining ordinary life) in his interpretation of this verse; do not rank inherent human worth, assert a modern psychological taxonomy, or apply historical social categories as present exclusion.',
 'Genesis 2:7:2':'Netziv reviews philosophical/earlier commentary readings, including Ramban and Onkelos/Rashi; distinguish his own view about human intellect and speech from those quoted sources and modern biological claims.',
 'Genesis 2:18:2':'Netziv relates different human dispositions to the need for companionship/help; his historically situated account is not universal gender-role counseling or a reason to excuse abuse.',
 'Genesis 4:7:7':'Netziv interprets the freedom to master inclination and find ways to avoid temptation in the narrative of Kayin. This is moral interpretation, not a clinical diagnosis or claim to know Kayin’s thoughts.',
 'Genesis 6:9:2':'Netziv distinguishes righteousness toward Hashem and toward other people in Noach’s portrayal; do not turn that interpretive description into a ranking of modern groups or certainty about personal fate.',
 'Genesis 28:12:1':'Netziv understands the ascending and descending angels as providential oversight around Yaakov, not a modern physical or universally verifiable claim. This is interpretation of the dream.',
 'Genesis 50:20:1':'Netziv interprets Yosef’s explanation in relation to intentions and providence, with reference to Sforno and Midrash. Do not imply actual harmful conduct is universally excused, or demand reconciliation or forgiveness from a harmed person.',
 'Exodus 3:14:1':'Netziv explicitly treats the relation between divine providence/foreknowledge and human freedom as a wonder beyond human thought; distinguish his cited parable and theological account from a formal proof or a guarantee about someone’s outcome.',
 'Exodus 7:3:1':'Netziv discusses Pharaoh’s hardening and the theological purpose of signs; distinguish from Sforno, Ramban and actual speech/intent of Pharaoh.',
 'Exodus 13:16:1':'Netziv links tefillin with heart, intellect and Torah, using metaphors of protection; the exact original numbered excerpts are theological interpretation, not medical/safety assurance, practical ritual ruling or physical protection guarantee.',
 'Exodus 19:2:1':'Netziv connects preparation with readiness to receive sanctity and quotes Mekhilta. This is moral-theological commentary, not a guarantee of extraordinary states.',
 'Exodus 25:8:1':'Netziv explores the Sanctuary as microcosm and the interpretive relation between the parts; distinguish cited Rashi and R Yose from Netziv’s reading. This is not a clinical anatomy or literal physical measurement claim beyond the quoted source.',
 'Leviticus 1:2:1':'Netziv discusses written and Oral Torah and study-derived lawful development; distinguish attributed tradition and author interpretation from an unrestricted license to invent law or practical halachic advice.',
 'Leviticus 19:2:2':'Netziv interprets holiness/restraint as according to the person’s capacity and circumstances; do not use historical social categories to rank human worth or infer clinical advice.',
 'Leviticus 19:18:3':'Netziv cites Rambam and Yerushalmi, explaining non-revenge/reciprocity and the one-body analogy. Keep quoted views distinct; this does not obligate a harmed person to resume contact or neglect safety.',
 'Leviticus 26:3:1':'Netziv connects Torah study and commandments with fixed order, covenant and consequences, citing earlier sources; do not use theological interpretation to diagnose illness, blame victims or guarantee material results.',
 'Numbers 8:2:3':'Netziv interprets the seven lamps and disciplines of knowledge as illuminating Torah learning; no scientific accuracy claim about his historical examples, nor a modern empirical demonstration.',
 'Numbers 11:29:1':'Netziv interprets Moshe’s hope for prophetic inspiration without everyone abandoning the sustaining activities of ordinary life. Distinguish his account from factual first-person thoughts or a promise of supernatural experiences.',
 'Numbers 15:39:2':'Netziv describes practical mitzvot/hospitality taking priority even over spiritual absorption when relevant, through tzitzit’s reminders. This is attributed teaching not individualized halachic guidance or a reason to ignore safety.',
 'Numbers 16:1:1':'Netziv supplies an interpretive reconstruction of differing motives among Korach and his followers, not independently documented private thoughts. Historical discussion of death/self-sacrifice is neither endorsement nor personal instruction; do not encourage self-harm or harmful conflict.',
 'Numbers 20:8:3':'Netziv discusses several attributed readings of speech to the rock, including Torah teaching, and adds his own interpretation. Do not conflate with other commentators or infer empirical water safety/physical claims.',
 'Deuteronomy 6:4:2':'Netziv’s interpretation of divine governance through nature and providence is theological, not a current judgment of national/ethnic worth or physical causation.',
 'Deuteronomy 6:4:3':'Netziv distinguishes miraculous and natural governance in this Torah context; do not claim guarantees about particular events or current groups.',
 'Deuteronomy 6:5:1':'Netziv distinguishes willing devotion and cleaving in thought; quotes Rambam. This is an attributed religious teaching, not present self-harm, relationship, legal or ritual instructions.',
 'Deuteronomy 8:2:2':'Netziv cites three rabbinic paradigms of testing and applies one to the biblical wilderness experience; do not assign those purposes to a person’s illness or suffering.',
 'Deuteronomy 10:12:1':'Netziv interprets responsibilities according to capacity and vocation, with special caution for leaders’ conduct. Do not literalize historical categories into current judgments, endorse harm or self-harm, or advise a person to die or remain in danger.',
 'Deuteronomy 16:18:3':'Netziv interprets communal oversight and judicial responsibility in Torah, not contemporary legal advice or authorization.',
 'Deuteronomy 30:11:1':'Netziv reads the near command in relation to Torah study and teshuvah from love, not all commands without distinction. Do not guarantee an individual a personal spiritual outcome.',
 'Deuteronomy 30:19:2':'Netziv cites Sifrei’s two-path illustration of choosing life; keep the theological metaphor distinct from health/safety decisions and never endorse self-harm.',
 'Deuteronomy 31:19:1':'Netziv distinguishes writing and teaching the song and interprets the whole Torah as witness/song; his reference to separately named Kidmat Ha’Emek is outside the present default-node archive, not an available quotation from that separate work.',
};
export const isNetzivOrdinary=(mode,figure)=>mode==='mefaresh'&&figure?.id==='netziv'&&figure.name==='Netziv';
async function readBook(spec,raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==spec.bytes||await digest(bytes)!==spec.sha256)throw Error('Wrong Netziv book bytes');
 const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),m=d.metadata;
 if(d.schemaVersion!==1||!m||metadataKeys.some(k=>!Object.hasOwn(m,k))||m.schemaVersion!==1||m.personaId!=='netziv'||m.authorLabel!=='Netziv'||m.work!=='Haamek Davar on '+spec.book||m.book!==spec.book||m.kind!=='work'||m.language!=='he'||m.version!=='Sefer Torat Elohim, Vilna 1879'||m.versionSource!=='https://www.nli.org.il/he/books/NNL_ALEPH002095301'||m.license!=='Public Domain'||m.licenseUrl!==license||m.exportSha256!==spec.exportSha256||JSON.stringify(m.excludedNamedNodes)!==JSON.stringify(spec.excludedNamedNodes)||!Array.isArray(d.segments)||d.segments.length!==spec.parts)throw Error('Wrong authored book scope');
 const refs=new Map();const rows=[];
 for(const r of d.segments){
  const canonical=new RegExp('^Haamek Davar on '+spec.book+' (\\d+):(\\d+):(\\d+)$').exec(r.ref);
  if(!canonical||r.chapter!==+canonical[1]||r.verse!==+canonical[2]||r.segment!==+canonical[3]||r.url!=='https://www.sefaria.org/Haamek_Davar_on_'+spec.book+'.'+r.chapter+'.'+r.verse+'.'+r.segment||!/^work-[a-f0-9]{20}$/.test(r.id)||!Number.isInteger(r.part)||r.part<1||!Number.isInteger(r.parts)||r.parts<r.part||r.parts>2||!Number.isInteger(r.parshaId)||r.parshaId<1||r.parshaId>54)throw Error('Wrong Netziv locator');
  const partList=refs.get(r.ref)||[];partList.push([r.part,r.parts]);refs.set(r.ref,partList);
  const suffix=r.ref.replace('Haamek Davar on ','');const context=notes[suffix]||'Exact excerpt of Netziv’s authored Torah commentary, not a verbatim record of this imagined conversation.';
  const partNote=r.parts>1?'Excerpt '+r.part+' of '+r.parts+' from this exact canonical commentary locator. Read all consecutively numbered excerpts for the complete archived segment. ': '';
  rows.push({id:'netziv-'+r.id,personaIds:['netziv'],kind:'commentary',author:'Netziv',ref:r.ref,canonicalRef:r.ref,hebrew:r.hebrew,parshaIds:[r.parshaId],url:r.url,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:m.licenseUrl,attribution:'Sefer Torat Elohim, Vilna 1879 (Public Domain); Sefaria exact archived default Haamek Davar commentary node, National Library of Israel edition record.',sourceSpeaker:partNote+context,sourceSpeakerLocale:'en',sourceLanguage:'he',evidenceRole:'authored-commentary',keywords:[],netzivCorpus:true,netzivBook:spec.book,chapter:r.chapter,verse:r.verse,segment:r.segment,excerptPart:r.part,excerptParts:r.parts});
 }
 if(refs.size!==spec.refs||[...refs.values()].some(p=>p.length!==p[0][1]||p.some((x,i)=>x[0]!==i+1||x[1]!==p.length)))throw Error('Incomplete Netziv multipart source');
 const parsed=parseLedgerSources({version:1,entries:rows});
 if(parsed.length!==rows.length)throw Error('Invalid Netziv source row');
 return parsed;
}
export async function readNetzivCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete authored corpus');
 const all=(await Promise.all(WORKS.map((w,i)=>readBook(w,raws[i])))).flat();
 if(all.length!==7910||new Set(all.map(s=>s.id)).size!==7910||new Set(all.map(s=>s.ref)).size!==7893)throw Error('Wrong Netziv corpus count');
 const result=Object.freeze(all.map(r=>Object.freeze({...r,personaIds:Object.freeze(r.personaIds),parshaIds:Object.freeze(r.parshaIds),keywords:Object.freeze(r.keywords)})));locked.add(result);return result;
}
let cache=null,inFlight=null;
export async function fetchNetzivCorpus(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),12000);
 try{
  const raw=await Promise.all(WORKS.map(async w=>{
   const r=await fetch(w.path,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Missing Netziv source book');
   return await r.arrayBuffer();
  }));
  return await readNetzivCorpus(raw);
 }catch{return []}finally{a.abort();clearTimeout(timer)}
}
export function loadNetzivCorpus(){
 if(cache)return Promise.resolve(cache);
 if(!inFlight)inFlight=fetchNetzivCorpus().then(rows=>{if(locked.has(rows))cache=rows;return rows}).finally(()=>{inFlight=null});
 return inFlight;
}
export function expandNetzivShelf(seed,corpus){
 if(!locked.has(corpus))return seed;
 // Existing source marker IDs win; preserve only this author's prior rows.
 const own=Array.isArray(seed)?seed.filter(r=>r.author==='Netziv'&&r.personaIds?.includes('netziv')):[];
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
const noRef=/\b(?:kidmat ha.emek|kidmat haemek|kidmat ha emek|qidmat ha.emek|haamek she.elah|haamek sheela|ha.amek she.elah|haamek sheila|haemek sheela|meshiv davar|meshiv dabar|harchev davar|harhev davar|torat haadam|shaar ha.gemul|milchamot hashem|iggeret ha.ramban|sefer ha.mitzvot|derekh hashem|derech hashem|mesillat yesharim|mesilat yesharim|mishneh torah|guide for the perplexed|nefesh hachayim|resisei layla|or amim|or ammim|light of the nations)\b|קדמת העמק|העמק שאלה|משיב דבר|הרחב דבר|תורת האדם|שער הגמול|מלחמות השם|דרך השם|דרך ה׳|מסילת ישרים|משנה תורה|מורה נבוכים|נפש החיים|רסיסי לילה|אור עמים/iu;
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
export function resolveNetzivScope(question,prior=null,parsha=null){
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
 if(external||namedIntro)return {mode:'unavailable',targets:[],reason:'Named work or introduction is outside the locally verified Netziv Torah commentary corpus.',external:external||false};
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
const matches=(r,t)=>r.netzivBook===t.book&&(!t.chapter||r.chapter===t.chapter)&&(!t.verse||r.verse===t.verse)&&(!t.segment||r.segment===t.segment);
const validTarget=t=>BOOKS.includes(t.book)&&(t.chapter===null||Number.isInteger(t.chapter)&&t.chapter>=1&&t.chapter<=limitByBook[t.book])&&(t.verse===null||Number.isInteger(t.verse)&&t.verse>=1&&t.chapter!==null)&&(t.segment===null||Number.isInteger(t.segment)&&t.segment>=1&&t.verse!==null);
function getIndex(corpus){
 let result=indexes.get(corpus);if(result)return result;
 const rows=corpus.filter(r=>r.netzivCorpus&&r.author==='Netziv');
 const groups=new Map();for(const row of rows){let a=groups.get(row.ref);if(!a){a={ref:row.ref,rows:[],text:'',first:row};groups.set(row.ref,a)}a.rows.push(row);a.text+=' '+norm(row.hebrew)}
 result=[...groups.values()];indexes.set(corpus,result);return result;
}
const stop=new Set('what which about does would could should how why your this that tell explain with from where when more please answer say the and hashem god que cual como por para sobre esto este estas unas una usted usted explica dice hablar quiero dios hashem מה איך למה האם אשר איך הסבר בבקשה אומר אמר זאת אלה שמות פירוש ספורנו פרק פסוק השם תורה כלי יקר נציב הנציב העמק דבר'.split(' '));
const words=q=>new Set(q.split(' ').filter(x=>x.length>=3&&!stop.has(x)&&/[א-ת]/u.test(x)));
const topicNorm=TOPICS.map(t=>({phrases:t.phrases.map(norm),refs:t.refs.map(x=>'Haamek Davar on '+x),hebrew:t.hebrew.map(norm)}));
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
const locatorFor=g=>target(g.first.netzivBook,g.first.chapter,g.first.verse,g.first.segment);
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
   if(!t.refs.includes(g.ref.replace('Haamek Davar on ',''))||!t.phrases.map(norm).some(k=>contains(q,k)))continue;
   const preferred=t.preferredParts?.[g.ref.replace('Haamek Davar on ','')];
   if(preferred===r.excerptPart)hit+=100*t.phrases.map(norm).filter(k=>contains(q,k)).reduce((n,k)=>n+Math.max(1,k.split(' ').length),0);
   for(const k of t.hebrew.map(norm))if(contains(txt,k))hit+=4;
  }
  for(const k of tokens)if(contains(txt,k))hit+=3;
  if(hit>score){best=r.excerptPart;score=hit}
 }
 return best;
}
function failed(scope,reason){return {scope,sources:[],available:false,reason,pages:[]}}
export function selectNetzivTurn(corpus,question,prior=null,parsha=null){
 let scope=resolveNetzivScope(question,prior,parsha);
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
  if(exact.length!==1)return failed(scope,'Specify one exact Netziv commentary reference before requesting a numbered, next, or previous excerpt.');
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
export function wrapNetzivTurn({grounding='',message,turn}){
 const json=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/)?.[1];let base={};
 if(json)try{base=JSON.parse(json)}catch{return null}
 const context={...base,authored_source_scope:{author:'Netziv',corpus:ARCHIVE_SCOPE,scope:turn.scope,available:turn.available,reason:turn.reason||null,pages:turn.pages||[],omittedTargets:turn.omittedTargets||[],source_rule:'Use exact offered Hebrew authored Haamek Davar excerpts for quotations and source-specific claims. Course ledger summaries, other sages, and an imagined voice are not direct Netziv quotations. Distinguish Netziv’s own view from any Rashi, Ramban, Sforno, Rambam, Yerushalmi or Midrash passage he quotes. Theological commentary is not actual inner monologue, modern empirical proof, practical ritual ruling or personal health/safety advice. Do not turn historic roles or references to death/self-sacrifice into instructions, encourage self-harm, or guarantee individual outcomes; keep present-day safety and personal dignity. A turn includes only bounded exact numbered excerpts (not the complete chapter or necessarily the complete commentary locator). The page metadata states offered parts and the total. Do not speak for or quote absent parts. For a requested exact locator with incomplete coverage, briefly distinguish the currently offered excerpts and indicate the user can request the next excerpt or a specific excerpt number; if the end/invalid/ambiguous message applies, explain that without changing reference. For a comparison, identify an omitted requested locator if budget cannot offer it. Citations and labels should appear in the reading panel, not interrupt the warm persona’s voice. Keep the ordinary warm explanatory voice and answer general or personal reflections without pretending an unavailable passage is present; no invented citations or blanket refusal. If the explicit locator has no source, say so briefly and avoid shifting to another book or chapter without being asked.'}};
 const g='<grounding_context>\n'+JSON.stringify(context,null,2)+'\n</grounding_context>';
 return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
