import { BookOpen, Compass, Languages, MessageCircle, Search, SlidersHorizontal } from 'lucide-react';

export const worldStops = [
  ['#view-picker', Compass, 'views'],
  ['#macro-timeline-slider, #aliyah-slider, #char-arc-slider, .phone-transport input[type="range"]', SlidersHorizontal, 'timeline'],
  ['#btn-toggle-panel', MessageCircle, 'insights'],
  ['#atlas-reader-link', BookOpen, 'read'],
];

export const readerStops = [
  ['.aw-directory > summary', Search, 'directory'],
  ['.aw-title', BookOpen, 'entry'],
  ['.aw-lang', Languages, 'language'],
];

export const tourCopy = {
  en: {
    tour: 'Tour', label: 'Take the Olam Katan tour', count: (n, total) => `Quick tour · ${n} of ${total}`,
    skip: 'Skip tour', back: 'Back', next: 'Next', done: 'Explore',
    views: ['Welcome to Olam Katan', 'Adam shows how Torah stories play out within us. Choose Olam to see all 54 portions, or Stage to step into one story.'],
    timeline: ['Follow the story', 'Drag the slider to choose a weekly portion. On Stage, it moves through the seven readings. In character view, it follows one person’s journey.'],
    insights: ['Ask a character a question', 'Select a figure in Adam or Stage to chat in Insights. In Olam, visit Beit Midrash to speak with a commentator.'],
    read: ['Read at your own pace', 'Choose Read to open an illustrated page about your selection. Follow the links to related people, places and ideas.'],
    directory: ['Welcome to Olam Katan', 'Open the directory to search for a Torah portion, person or place. Choose a character to start a conversation.'],
    entry: ['Follow a connection', 'Look for linked names and places below each passage. Open one to see how the stories connect, then use Back to return.'],
    language: ['Choose your language', 'Switch between English, Spanish and Hebrew without leaving the page you’re reading.'],
  },
  es: {
    tour: 'Guía', label: 'Guía de Olam Katán', count: (n, total) => `Guía breve · ${n} de ${total}`,
    skip: 'Omitir guía', back: 'Atrás', next: 'Siguiente', done: 'Explorar',
    views: ['Te damos la bienvenida a Olam Katán', 'Adam refleja las historias de la Torá en nuestro mundo interior. Elige Olam para ver las 54 parashot o Escena para entrar en una historia.'],
    timeline: ['Sigue el relato', 'Desliza el control para elegir una parashá. En Escena recorre sus siete lecturas y en la vista de personaje sigue su trayectoria.'],
    insights: ['Habla con un personaje', 'Elige una figura en Adam o Escena para conversar en Claves de lectura. En Olam, entra al Beit Midrash para hablar con un comentarista.'],
    read: ['Lee a tu ritmo', 'Pulsa Leer para abrir una página ilustrada sobre tu selección. Sigue los enlaces a otras personas, lugares e ideas.'],
    directory: ['Te damos la bienvenida a Olam Katán', 'Abre el directorio para buscar una parashá, una persona o un lugar. Elige un personaje para iniciar una conversación.'],
    entry: ['Descubre las conexiones', 'Busca los enlaces a nombres y lugares bajo cada pasaje. Abre uno para ver cómo se relacionan las historias y pulsa Atrás para volver.'],
    language: ['Elige tu idioma', 'Cambia entre español, inglés y hebreo sin salir de la página que estás leyendo.'],
  },
  he: {
    tour: 'סיור', label: 'סיור בעולם קטן', count: (n, total) => `סיור קצר · ${n} מתוך ${total}`,
    skip: 'דילוג על הסיור', back: 'חזרה', next: 'הבא', done: 'סיום',
    views: ['ברוכים הבאים לעולם קטן', 'בתצוגת אדם רואים איך סיפורי התורה משתקפים בנפש. בחרו בעולם כדי לראות את כל 54 הפרשות, או בבמה כדי להיכנס לסיפור אחד.'],
    timeline: ['לאורך הסיפור', 'גררו את המחוון כדי לבחור פרשה. בבמה הוא עובר בין שבע העליות, ובתצוגת דמות הוא עוקב אחר מסע חייה.'],
    insights: ['שיחה עם דמות', 'בחרו דמות בתצוגת אדם או בבמה כדי לשוחח איתה בחלונית התובנות. בתצוגת עולם אפשר להיכנס לבית המדרש ולשוחח עם אחד המפרשים.'],
    read: ['קריאה בקצב שלכם', 'בחרו בקריאה כדי לפתוח עמוד מאויר על הנושא שבחרתם. הקישורים יובילו אתכם לדמויות, למקומות ולרעיונות קשורים.'],
    directory: ['ברוכים הבאים לעולם קטן', 'פתחו את התפריט לחיפוש פרשה, דמות או מקום בתורה. בחרו דמות כדי לפתוח איתה בשיחה.'],
    entry: ['גלו את הקשרים', 'מתחת לקטעי הקריאה תמצאו קישורים לדמויות ולמקומות. פתחו קישור כדי לגלות איך הסיפורים מתחברים, וחזרו בעזרת כפתור החזרה בדפדפן.'],
    language: ['בחירת שפה', 'אפשר לעבור בין עברית, אנגלית וספרדית בלי לצאת מהעמוד שאתם קוראים.'],
  },
};