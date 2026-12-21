export const plainWords = q => q.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[’'״׳]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function reflectionIntent(question) {
  const q = plainWords(question);
  const documentation = /\b(according to the (torah|verse|text)|exact words|exact verse|verbatim|actual quotation|is it recorded|where (does|did) (it|the torah)|show (the|me a) (source|proof)|citation only|source only|segun el (texto|versiculo)|cita exacta|palabras exactas|donde dice)\b|לפי לשון הפסוק|צטט|ציטוט מדויק|איפה כתוב|מקור מדויק/u.test(q);
  const scene = /\b(at this (stage|point|scene)|here in (this|the) (scene|story)|so far|by now|at that moment|in this parsha|in this chapter|no spoilers|en esta (etapa|escena|parasha)|hasta ahora)\b|בשלב הזה|בפרשה הזאת|עד עכשיו|בלי ספוילרים/u.test(q);
  const achievement = /\b(achievement|accomplishment|proud of|mayor logro|orgulloso)\b|הישג|גאה/u.test(q);
  const regret = /\b(regret|regrets|do differently|arrepentimiento|te arrepientes|harias diferente)\b|חרטה|מתחרט|עושה אחרת/u.test(q);
  const application = /\b(my (own )?life|what (should|can|could) i do|how (do|can|could|should) i|advice|learn from|apply|i (feel|am scared|am afraid|struggle)|what would you say to (me|someone)|mi (propia )?vida|que puedo hacer|que me aconsej|como (puedo|podria)|que puedo aprender)\b|בחיים שלי|מה אני יכול|איך אני יכול|איך אפשר|מה היית מציע|אני חושש/u.test(q);
  const personal= !documentation && (achievement||regret||application);
  const retrospective=personal && !scene && (achievement||regret) &&
    (/\b(greatest|biggest|ever|looking back|proudest|mayor|mas orgulloso)\b|הגדול ביותר|הכי גדול|הכי גאה|במבט לאחור/u.test(q));
  const eventSpecific=/\b(sodom|lot|hagar|ishmael|yishmael|binding|akedah|look at (genesis|exodus)|according to|by the way)\b|עקדה|סדום|ישמעאל|הגר|לפי/u.test(q);
  return {personal,retrospective,achievement,regret,application,documentation,scene,eventSpecific};
}
const WARM = {
  avraham: {
    en:'If we were talking this through together, I’d start small: what’s one generous thing you can do without deciding for the other person? You don’t have to settle everything before you take that step.',
    es:'Si lo pensáramos juntos, empezaría por algo pequeño: ¿qué gesto generoso puedes hacer sin decidir por la otra persona? No tienes que resolverlo todo para dar ese paso.',
    he:'אילו היינו חושבים על זה יחד, הייתי מתחיל בקטן: איזה מעשה של חסד אפשר לעשות בלי להחליט בשביל האדם השני? לא צריך לפתור הכול כדי לעשות את הצעד הזה.',
  },
  yosef: {
    en:'I’d make room for two things: what happened to you matters, and you still get a say in what you do next. What’s one choice you can make now without pretending the past didn’t happen?',
    es:'Yo le haría lugar a dos cosas: importa lo que te pasó, y todavía puedes decidir qué hacer después. ¿Qué elección puedes hacer ahora sin fingir que el pasado no ocurrió?',
    he:'הייתי נותן מקום לשני דברים: מה שקרה לך חשוב, ועדיין יש לך בחירה במה לעשות עכשיו. איזו בחירה אפשר לעשות בלי להעמיד פנים שהעבר לא קרה?',
  },
  moshe: {
    en:'I’d ask whose burden is going unnoticed. If it’s yours, that counts too. What would make it a little lighter today, and who could share it with you?',
    es:'Yo preguntaría de quién es la carga que nadie nota. Si es la tuya, también cuenta. ¿Qué podría hacerla un poco más ligera hoy y quién podría compartirla contigo?',
    he:'הייתי שואל איזה משא אף אחד לא שם לב אליו. אם זה המשא שלך, גם הוא חשוב. מה יכול להקל עליו קצת היום, ועם מי אפשר לחלוק אותו?',
  },
};
export function reflectionOnly(input, intent) {
  const reflection = intent.personal && intent.application && !intent.documentation ? WARM[input.personaId]?.[input.lang] : '';
  return reflection ? {status:'reflection_only',explanation:'',reflection,lines:[],sources:[]} : null;
}
