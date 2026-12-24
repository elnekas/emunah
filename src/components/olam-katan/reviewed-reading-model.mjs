// Read-only view model. The host obtains rows only from the verified, capability-scoped
// reading shelf. This filter is a presentation sanity check, not a source of authority.
const plain = t => typeof t === 'string' && t.trim().length > 0;
function allowSource(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && u.hostname === 'www.sefaria.org' &&
      !u.username && !u.password && !u.port && u.pathname !== '/' && !u.search && !u.hash;
  } catch { return false; }
}
// These passages were reviewed as paired interpretations, not as two isolated claims.
const PAIRS=Object.freeze({
 leah:Object.freeze(['Or HaChaim on Genesis 30:16:1','Or HaChaim on Genesis 30:16:2']),
 miriam:Object.freeze(['Rashi on Deuteronomy 24:9:1','Haamek Davar on Deuteronomy 24:9:1'])
});
export function readingGroup(rows,row) {
 if(!row||!rows.includes(row))return [];
 const id=row.personaIds[0], pair=PAIRS[id];
 if(!pair||!pair.includes(row.canonicalRef))return [row];
 const edge=id==='leah'?'alternativeTo':'relatedDisagreement';
 const matches=pair.map(ref=>rows.filter(r=>r.personaIds.length===1&&r.personaIds[0]===id&&r.canonicalRef===ref));
 if(matches.some(group=>group.length!==1))return [];
 const values=matches.map(group=>group[0]);
 if(!values.every((r,i)=>r.excerptPart===1 && r.excerptParts===1 && r.usePolicy==='source-panel-only' &&
   r[edge]?.length===1 && r[edge][0]===pair[1-i]))return [];
 return values;
}
export function readingRows(rows, personaId, explicitIndividual) {
  if (explicitIndividual !== true || !plain(personaId) || !Array.isArray(rows)) return [];
  const result = [], seen = new Set();
  for (const s of rows) {
    if (!s || s.crossIdentification || !plain(s.id) || !Array.isArray(s.personaIds) || s.personaIds.length !== 1 ||
        s.personaIds[0] !== personaId || s.evidenceRole !== 'attributed-interpretation' ||
        s.kind !== 'commentary' || !['source-panel-only','display-and-attributed-context'].includes(s.usePolicy) ||
        !['Public Domain','CC0'].includes(s.license) || !allowSource(s.url) ||
        ![s.author,s.canonicalRef,s.hebrew,s.version].every(plain) ||
        !Number.isInteger(s.excerptParts) || s.excerptParts<1 || !Number.isInteger(s.excerptPart) ||
        s.excerptPart<1 || s.excerptPart>s.excerptParts) continue;
    if (seen.has(s.id)) return []; // no ambiguous event targets
    seen.add(s.id);
    result.push(s);
  }
  return result.filter(row=>readingGroup(result,row).length>0);
}
export function discussId(rows, id, busy, activeStudyId) {
  if (busy || !id || id === activeStudyId) return null;
  return rows.find(s=>s.id===id && s.usePolicy==='display-and-attributed-context')?.id ?? null;
}
export const COPY = Object.freeze({
  en:{leahPair:'Two readings offered by Or HaChaim',miriamPair:'Two commentators on this verse',title:'Further reading',guide:'Explore commentaries from across this character’s life. Reading a passage doesn’t add it to your chat.',pick:'Choose a passage',placeholder:'Select a reference…',text:'Commentary',edition:'Edition',rights:'License',pd:'Public domain',open:'Read on Sefaria',study:'Start a study chat on this passage',browse:'For reading only',active:'Current study passage',part:'Excerpt'},
  es:{leahPair:'Dos lecturas propuestas por Or HaJaim',miriamPair:'Dos comentaristas sobre este versículo',title:'Para profundizar',guide:'Explora comentarios sobre distintas etapas de la vida de este personaje. Leer un pasaje no lo añade a la conversación.',pick:'Elige un pasaje',placeholder:'Selecciona una referencia…',text:'Comentario',edition:'Edición',rights:'Licencia',pd:'Dominio público',open:'Leer en Sefaria',study:'Iniciar una conversación sobre este pasaje',browse:'Solo para lectura',active:'Pasaje en estudio',part:'Fragmento'},
  he:{leahPair:'שני פירושים שמציע אור החיים',miriamPair:'שני מפרשים על הפסוק',title:'לעיון נוסף',guide:'כאן אפשר לעיין בפירושים על תקופות שונות בחיי הדמות. קריאת קטע אינה מוסיפה אותו לשיחה.',pick:'בחירת קטע',placeholder:'בחרו מראה מקום…',text:'פירוש',edition:'מהדורה',rights:'רישיון',pd:'נחלת הכלל',open:'קריאה בספריא',study:'פתיחת שיחת לימוד על הקטע',browse:'לעיון בלבד',active:'הקטע הנלמד כעת',part:'קטע'}
});
const BOOK_LABELS = {rashi:'רש״י',ramban:'רמב״ן',sforno:'ספורנו','ohr-hachaim':'אור החיים','kli-yakar':'כלי יקר',netziv:'העמק דבר'};
export function displayLocator(s,lang) {
  // Keep distinct comment numbers, not just the base verse.
  const books={Genesis:['Bereshit','בראשית'],Exodus:['Shemot','שמות'],Numbers:['Bamidbar','במדבר'],Deuteronomy:['Devarim','דברים']};
  const m=/^.+ on (Genesis|Exodus|Numbers|Deuteronomy) (\d+:\d+(?::\d+)*)$/.exec(s.canonicalRef);
  if(!m || !['he','es'].includes(lang) || (lang==='he'&&!BOOK_LABELS[s.authorId])) return s.canonicalRef;
  return lang==='he' ? BOOK_LABELS[s.authorId]+' על '+books[m[1]][1]+' '+m[2] : s.author+' sobre '+books[m[1]][0]+' '+m[2];
}
