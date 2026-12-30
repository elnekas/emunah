// Presentation overlay for this recording ONLY. These numbers locate the related
// discussion on its original audio, never a claim that a work or locator was named.
const reviewed = Object.freeze({
  'shabbat-49b-7-mishkan-labors': [149.2, 'teaching'],
  'megillat-antiochus-10-three-observances': [326.28, 'parallel'],
  'bereshit-rabbah-2-4-horn': [359.5, 'formulation'],
  'genesis-2-3-blessed-seventh-day': [440.56, 'parallel'],
  'genesis-2-17-do-not-eat': [466.07, 'narrative'],
  'avodah-zarah-8a-adam-winter': [505.42, 'narrative'],
  'megillah-9a-10-greek': [637.42, 'parallel'],
  'megillah-9a-11-septuagint': [1223.58, 'narrative'],
  'mishnah-rh-2-6-testimony': [1355.5, 'teaching'],
  'mishnah-rh-2-7-declaration': [1370, 'teaching'],
  'rosh-hashanah-20a-16-postponement': [1382.12, 'parallel'],
  'sanhedrin-11b-intercalation': [1463.99, 'parallel'],
  'leviticus-23-16-fifty': [1552.83, 'parallel'],
  'exodus-19-10-11-preparation': [1564.84, 'narrative'],
  'shabbat-87a-2-added-day': [1572.8, 'teaching'],
  'shabbat-86b-5-sinai-dispute': [1578.86, 'context'],
  'i-kings-6-4-temple-windows': [1766.62, 'parallel'],
  'rashi-kings-6-4-outward-windows': [1766.62, 'teaching'],
  'shabbat-21b-8-door-window': [1841.86, 'parallel'],
  'rashi-genesis-24-67-sarah-tent': [1868.94, 'teaching'],
  'isaiah-49-6-light-to-nations': [null, 'allusion']
});
export const r060RelationLabels = Object.freeze({
  teaching: ['A teaching on the same idea','Una enseñanza sobre la misma idea'],
  narrative: ['Related account','Relato relacionado'],
  parallel: ['Related reading','Lectura relacionada'],
  formulation: ['A parallel to the wording in class','Un paralelo a la expresión usada en clase'],
  context: ['Additional context','Contexto adicional'],
  allusion: ['Possible allusion; the exact verse is unclear','Posible alusión; el versículo exacto no está claro']
});
export function r060SourceRows(citations) {
  return (Array.isArray(citations)?citations:[]).map(citation=>{
    const approved=Object.hasOwn(reviewed,citation.id)?reviewed[citation.id]:null;
    return {citation,relatedAt:approved?.[0]??null,kind:approved?.[1]??'parallel'};
  });
}
