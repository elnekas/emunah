import React from 'react';
import styles from './ledger-sources.css?inline';

const labels = {
  en: {title:'Sources', guidance:'These passages inform the reply. Only the excerpts below are quotations.', open:'Read on Sefaria', edition:'Edition', license:'License', torah:'Torah text', commentary:'Commentary', work:'Author’s work'},
  es: {title:'Fuentes', guidance:'Estos pasajes sirven de base para la respuesta. Solo los extractos de abajo son citas textuales.', open:'Leer en Sefaria', edition:'Edición', license:'Licencia', torah:'Texto de la Torá', commentary:'Comentario', work:'Obra del autor'},
  he: {title:'מקורות', guidance:'התשובה נשענת על המקורות האלה. רק הקטעים המובאים להלן הם ציטוטים.', open:'קריאה בספריא', edition:'מהדורה', license:'רישיון', torah:'פסוקי התורה', commentary:'פרשנות', work:'חיבור של המחבר'}
};

const text = value => typeof value === 'string' && value.trim() ? value : '';
function trustedURL(value, hosts) {
  if (!text(value)) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !hosts.includes(url.hostname) || url.port || url.username || url.password) return null;
    return url.href;
  } catch { return null; }
}
const sefaria = ['www.sefaria.org','sefaria.org','www.sefaria.org.il','sefaria.org.il'];
const licenses = ['creativecommons.org','www.creativecommons.org','opensource.org','www.gnu.org','gnu.org'];

export default function LedgerSources({ sources, lang = 'en' }) {
  const locale = String(lang).toLowerCase().split(/[-_]/)[0];
  const copy = labels[locale] || labels.en;
  const seen = new Set();
  const rows = (Array.isArray(sources) ? sources : []).flatMap(s => {
    if (!s || !text(s.id) || !text(s.ref) || !text(s.hebrew) || seen.has(s.id)) return [];
    const wiki = s.corpusBook==='daat' && s.author==='Ramchal' && s.sourceProvider==='Hebrew Wikisource';
    const url = trustedURL(s.url, wiki?['he.wikisource.org']:sefaria);
    if (!url) return [];
    seen.add(s.id);
    return [{ ...s, url }];
  });
  if (!rows.length) return null;
  return <>
    <style>{styles}</style>
    <details className="okd-ledger-sources" lang={copy === labels.en ? 'en' : locale} dir={locale === 'he' ? 'rtl' : 'ltr'}>
      <summary><span aria-hidden="true" className="okd-ls-chevron">›</span><span>{copy.title}</span><span className="okd-ls-count">{rows.length}</span></summary>
      <p className="okd-ls-guide">{copy.guidance}</p>
      <ul>{rows.map(s => {
        const licenseURL = trustedURL(s.licenseUrl, licenses);
        // Only the new, verified MAM excerpt has an extra source credit link.
        // The five archived PD rows and prior native source rendering are unchanged.
        const mamCredit = s.id === 'chavah-torah-3-1-5' && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const chavahEnglishNote = s.sourceSpeakerLocale === 'en' && /^chavah-torah-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='chavah';
        const yaakovEnglishNote = s.sourceSpeakerLocale === 'en' && /^yaakov-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='yaakov';
        const sarahEnglishNote = s.sourceSpeakerLocale === 'en' && /^sarah-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='sarah';
        const rivkahEnglishNote = s.sourceSpeakerLocale === 'en' && /^rivkah-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='rivkah';
        const yitzchakEnglishNote = s.sourceSpeakerLocale === 'en' && /^yitzchak-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='yitzchak';
        const rachelEnglishNote = s.sourceSpeakerLocale === 'en' && /^rachel-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='rachel';
        const leahEnglishNote = s.sourceSpeakerLocale === 'en' && /^leah-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='leah';
        const noachEnglishNote = s.sourceSpeakerLocale === 'en' && /^noach-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='noach';
        const yehudahEnglishNote = s.sourceSpeakerLocale === 'en' && /^yehudah-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='yehudah';
        const esavEnglishNote = s.sourceSpeakerLocale === 'en' && /^esav-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='esav';
        const miriamEnglishNote = s.sourceSpeakerLocale === 'en' && /^miriam-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='miriam';
        const pharaohEnglishNote = s.sourceSpeakerLocale === 'en' && /^pharaoh-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='pharaoh';
        const pharaohMamCredit = ["pharaoh-torah-exodus-2-23-25", "pharaoh-torah-exodus-7-3-5", "pharaoh-torah-exodus-8-4-11", "pharaoh-torah-exodus-9-27-35", "pharaoh-torah-exodus-10-1-3", "pharaoh-torah-exodus-10-7-11", "pharaoh-torah-exodus-12-29-32", "pharaoh-torah-exodus-14-26-28"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const bilamEnglishNote = s.sourceSpeakerLocale === 'en' && /^bilam-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='bilam';
        const bilamMamCredit = ["bilam-torah-numbers-22-2-7", "bilam-torah-numbers-22-15-21", "bilam-torah-numbers-22-36-41", "bilam-torah-numbers-23-13-26", "bilam-torah-numbers-24-10-14", "bilam-torah-numbers-24-15-19", "bilam-torah-numbers-24-25", "bilam-torah-numbers-25-1-3", "bilam-torah-numbers-31-8", "bilam-torah-numbers-31-15-16", "bilam-torah-deuteronomy-23-4-6"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const aharonEnglishNote = s.sourceSpeakerLocale === 'en' && /^aharon-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='aharon';
        const aharonMamCredit = ["aharon-torah-exodus-4-27-31", "aharon-torah-exodus-7-1-7", "aharon-torah-exodus-17-10-12", "aharon-torah-exodus-32-21-24", "aharon-torah-leviticus-8-1-13", "aharon-torah-leviticus-9-22-24", "aharon-torah-leviticus-10-16-20", "aharon-torah-numbers-6-22-27", "aharon-torah-numbers-8-1-4", "aharon-torah-numbers-12-9-15", "aharon-torah-numbers-20-22-29"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const yehoshuaEnglishNote = s.sourceSpeakerLocale === 'en' && /^yehoshua-(?:torah|commentary)-/.test(s.id) && s.personaIds?.length===1 && s.personaIds[0]==='yehoshua';
        const yehoshuaMamCredit = ["yehoshua-torah-exodus-24-12-14", "yehoshua-torah-exodus-32-15-18", "yehoshua-torah-numbers-11-26-29", "yehoshua-torah-numbers-13-8", "yehoshua-torah-numbers-13-16", "yehoshua-torah-numbers-14-36-38", "yehoshua-torah-deuteronomy-3-21-22", "yehoshua-torah-deuteronomy-31-23", "yehoshua-torah-deuteronomy-34-9"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const miriamMamCredit = ["miriam-torah-exodus-2-1-10", "miriam-torah-numbers-12-9", "miriam-torah-numbers-20-1-2", "miriam-torah-numbers-26-59", "miriam-torah-deuteronomy-24-8"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const esavMamCredit = ["esav-torah-25-19-23", "esav-torah-26-34-35", "esav-torah-27-1-5", "esav-torah-27-41-45", "esav-torah-28-6-9", "esav-torah-32-4-9", "esav-torah-33-12-16", "esav-torah-35-27-29", "esav-torah-36-1-8"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const yehudahMamCredit = ["yehudah-torah-29-35", "yehudah-torah-37-18-25", "yehudah-torah-38-1-11", "yehudah-torah-38-12-23", "yehudah-torah-38-27-30", "yehudah-torah-44-14-17", "yehudah-torah-44-18-29", "yehudah-torah-45-1-5", "yehudah-torah-46-28", "yehudah-torah-49-8-12"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const noachMamCredit = ["noach-torah-5-28-32", "noach-torah-6-5-8", "noach-torah-6-14-16", "noach-torah-7-1-5", "noach-torah-8-1-5", "noach-torah-9-1-11", "noach-torah-9-25-29"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const leahMamCredit = ["leah-torah-29-15-20", "leah-torah-30-9-13", "leah-torah-30-18", "leah-torah-49-29-33"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const rachelMamCredit = ["rachel-torah-29-15-20", "rachel-torah-30-1-8", "rachel-torah-31-19-21"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const yitzchakMamCredit = ["yitzchak-torah-22-10-14", "yitzchak-torah-26-1-5", "yitzchak-torah-26-6-11", "yitzchak-torah-27-18-29", "yitzchak-torah-28-1-5", "yitzchak-torah-35-27-29"].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const rivkahMamCredit = ['rivkah-torah-26-6-11','rivkah-torah-27-14-17'].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const sarahMamCredit = ['sarah-torah-18-6-8','sarah-torah-23-1'].includes(s.id) && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const yaakovMamCredit = s.id === 'yaakov-torah-32-10-13' && s.license === 'CC-BY-SA' && s.version === 'Miqra according to the Masorah' && s.sourceProvider === 'Hebrew Wikisource MAM'
          ? trustedURL(s.attributionUrl,['he.wikisource.org']) : null;
        const sfornoEnglishNote=s.sfornoCorpus===true&&s.author==='Sforno'&&s.sourceSpeakerLocale==='en'&&/^sforno-work-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='sforno';
        const rambanEnglishNote=s.rambanCorpus===true&&s.author==='Ramban'&&s.sourceSpeakerLocale==='en'&&/^ramban-work-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='ramban';
        const kliYakarEnglishNote=s.kliYakarCorpus===true&&s.author==='Kli Yakar'&&s.sourceSpeakerLocale==='en'&&/^kli-yakar-work-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='kli-yakar';
        const netzivEnglishNote=s.netzivCorpus===true&&s.author==='Netziv'&&s.sourceSpeakerLocale==='en'&&/^netziv-work-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='netziv';
        const ohrHaChaimEnglishNote=s.ohrHaChaimCorpus===true&&s.author==='Ohr HaChaim'&&s.sourceSpeakerLocale==='en'&&/^ohr-hachaim-work-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='ohr-hachaim';
        const sfatEmetEnglishNote=s.sfatEmetCorpus===true&&s.author==='Sfat Emet'&&s.sourceSpeakerLocale==='en'&&/^sfat-emet-(?:work|structure)-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='sfat-emet';
        const meiHaShiloachEnglishNote=s.meiHaShiloachCorpus===true&&s.sourceSpeakerLocale==='en'&&/^mei-hashiloach-(?:work|restored)-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='mei-hashiloach'&&['Mei HaShiloach','Mei HaShiloach (compiled collection)','Gershon Chanoch Henich Leiner (collector / editor)','Mordechai Yosef of Lublin (grandson / editor)','Mei HaShiloach (edition structure)'].includes(s.author);
        const shemMiShmuelEnglishNote=s.shemMiShmuelCorpus===true&&s.sourceSpeakerLocale==='en'&&/^shem-mishmuel-(?:work|restored)-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='shem-mishmuel'&&['Shem MiShmuel','Shem MiShmuel (edition heading)','Shem MiShmuel (edition structure)','Shem MiShmuel (edition missing-text marker)','David (son / collector of Shem MiShmuel)'].includes(s.author);
        const meorEinayimEnglishNote=s.meorEinayimCorpus===true&&s.sourceSpeakerLocale==='en'&&/^me-or-einayim-(?:ok3-[0-9a-f]{24}|restored-[0-9a-f]{20})$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='me-or-einayim'&&s.version==="Me'or Einayim -- OYW"&&s.license==='Public Domain'&&s.ref.startsWith("Me'or Einayim, ")&&['teaching','quoted','structure','missing','editorial','appendix'].includes(s.meorEinayimRole);
        const malbimEnglishNote=s.malbimCorpus===true&&s.sourceSpeakerLocale==='en'&&/^malbim-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='malbim'&&((s.malbimEditionKey==='wikisource'&&s.version==='Malbim on Genesis -- Wikisource'&&s.chapter>=1&&s.chapter<=40)||(s.malbimEditionKey==='vilna'&&s.version==='Malbim, Vilna Romm, 1892.'&&s.chapter>=41&&s.chapter<=50))&&s.license==='Public Domain'&&s.malbimTitle==='genesis'&&/^Malbim on Genesis [1-9][0-9]*:[1-9][0-9]*:[1-9][0-9]*$/.test(s.ref)&&['teaching','quoted','context','editorial','preface','structure','ancillary','missing'].includes(s.malbimRole);
        const malbimOther=malbimEnglishNote&&(s.malbimAncillary===true||s.malbimRole!=='teaching');
        const malbimEditionURL=malbimEnglishNote&&s.malbimEditionKey==='wikisource'&&s.versionSource==='https://he.wikisource.org/wiki/%D7%9E%D7%9C%D7%91%D7%99%22%D7%9D_%D7%A2%D7%9C_%D7%91%D7%A8%D7%90%D7%A9%D7%99%D7%AA'?trustedURL(s.versionSource,['he.wikisource.org']):null;
        const malbimLabels=malbimEnglishNote?({
          quoted:{en:'Quoted, reported or mixed voices; not his established conclusion',es:'Voces citadas o mixtas; no es conclusión verificada del autor',he:'קולות מצוטטים או מעורבים; לא מסקנה מוכחת של המחבר'},
          context:{en:'Exact source context, attribution not independently reviewed',es:'Contexto exacto; atribución no revisada independientemente',he:'הקשר מדויק במקור; הייחוס לא נבדק עצמאית'},
          editorial:{en:'Printed editorial note or edition variant; not ordinary teaching evidence',es:'Nota editorial o variante de edición; no es enseñanza ordinaria',he:'הערה או גרסת מהדורה; לא ראיה לדברי המחבר עצמו'},
          preface:{en:'Prefatory source with separate or uncertain attribution',es:'Fuente introductoria de atribución distinta o incierta',he:'חומר מבואי, בייחוס נפרד או לא ודאי'},
          structure:{en:'Heading, question or source structure, not a settled teaching',es:'Encabezado, pregunta o estructura; no es conclusión del autor',he:'כותרת, שאלה או מבנה; לא מסקנת המחבר'},
          ancillary:{en:'Ancillary material, not verified as the main author’s words',es:'Material complementario; no verificado como palabras del autor principal',he:'חומר נלווה; לא אומת כדברי המחבר הראשי'},
          missing:{en:'Missing material explicitly noted; no reconstruction',es:'Texto ausente; no se reconstruye',he:'חסר במקור; אין השלמת מילים'}
        }[s.malbimRole]):null;
        const bneiYissascharEnglishNote=s.bneiYissascharCorpus===true&&s.sourceSpeakerLocale==='en'&&/^bnei-yissaschar-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='bnei-yissaschar'&&s.version==='Bnei Yisaschar, Piotrkow 1883'&&s.license==='Public Domain'&&s.bneiYissascharTitle==='bnei-yissaschar'&&/^Bnei Yissaschar, .+ [1-9][0-9]*(?::[1-9][0-9]*:[1-9][0-9]*)?$/.test(s.ref)&&['teaching','quoted','context','editorial','preface','structure','ancillary','missing'].includes(s.bneiYissascharRole);
        const bneiYissascharOther=bneiYissascharEnglishNote&&(s.bneiYissascharAncillary===true||s.bneiYissascharRole!=='teaching');
        const bneiYissascharEditionURL=bneiYissascharEnglishNote&&s.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001763733'?trustedURL(s.versionSource,['www.nli.org.il']):null;
        const bneiYissascharLabels=bneiYissascharEnglishNote?(s.nodePath?.[0]==='Introduction'?{en:'Separate introduction; not assumed to be ordinary author speech',es:'Introducción separada; no se atribuyen automáticamente sus palabras al autor',he:'הקדמה נפרדת, לא בהכרח דברי המחבר עצמו'}:s.bneiYissascharAncillary?{en:'Ancillary source; main-author attribution unverified',es:'Fuente complementaria; autoría principal no verificada',he:'חומר נלווה; ייחוס למחבר הראשי לא אומת'}:{
          quoted:{en:'Quoted, reported or mixed voices; not his established conclusion',es:'Voces citadas o mixtas; no es conclusión verificada del autor',he:'קולות מצוטטים או מעורבים; לא מסקנה מוכחת של המחבר'},
          context:{en:'Exact source context, attribution not independently reviewed',es:'Contexto exacto; atribución no revisada independientemente',he:'הקשר מדויק במקור; הייחוס לא נבדק עצמאית'},
          editorial:{en:'Printed editorial note or edition variant; not ordinary teaching evidence',es:'Nota editorial o variante de edición; no es enseñanza ordinaria',he:'הערה או גרסת מהדורה; לא ראיה לדברי המחבר עצמו'},
          preface:{en:'Prefatory source with separate or uncertain attribution',es:'Fuente introductoria de atribución distinta o incierta',he:'חומר מבואי, בייחוס נפרד או לא ודאי'},
          structure:{en:'Heading, question or source structure, not a settled teaching',es:'Encabezado, pregunta o estructura; no es conclusión del autor',he:'כותרת, שאלה או מבנה; לא מסקנת המחבר'},
          ancillary:{en:'Ancillary material, not verified as the main author’s words',es:'Material complementario; no verificado como palabras del autor principal',he:'חומר נלווה; לא אומת כדברי המחבר הראשי'},
          missing:{en:'Missing material explicitly noted; no reconstruction',es:'Texto ausente; no se reconstruye',he:'חסר במקור; אין השלמת מילים'}
        }[s.bneiYissascharRole]):null;
        const degelMachanehEphraimEnglishNote=s.degelMachanehEphraimCorpus===true&&s.sourceSpeakerLocale==='en'&&/^degel-machaneh-ephraim-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='degel-machaneh-ephraim'&&s.version==='Degel Machaneh Ephraim, Korets, 1810'&&s.license==='Public Domain'&&s.degelMachanehEphraimTitle==='degel-machaneh-ephraim'&&/^Degel Machaneh Ephraim, .+ [1-9][0-9]*(?::[1-9][0-9]*)?$/.test(s.ref)&&['teaching','quoted','context','editorial','preface','structure','ancillary','missing'].includes(s.degelMachanehEphraimRole);
        const degelMachanehEphraimOther=degelMachanehEphraimEnglishNote&&(s.degelMachanehEphraimAncillary===true||s.degelMachanehEphraimRole!=='teaching');
        const degelMachanehEphraimEditionURL=degelMachanehEphraimEnglishNote&&s.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001129557'?trustedURL(s.versionSource,['www.nli.org.il']):null;
        const degelMachanehEphraimLabels=degelMachanehEphraimEnglishNote?(s.nodePath?.[0]==='Approbations'?{en:'Approbation by a separate contributor, not the author’s speech',es:'Aprobación de otro colaborador, no palabras del autor principal',he:'הסכמה מאת מחבר אחר, לא מדברי המחבר עצמו'}:s.degelMachanehEphraimAncillary?{en:'Ancillary source; main-author attribution unverified',es:'Fuente complementaria; autoría principal no verificada',he:'חומר נלווה; ייחוס למחבר הראשי לא אומת'}:{
          quoted:{en:'Quoted, reported or mixed voices; not his established conclusion',es:'Voces citadas o mixtas; no es conclusión verificada del autor',he:'קולות מצוטטים או מעורבים; לא מסקנה מוכחת של המחבר'},
          context:{en:'Exact source context, attribution not independently reviewed',es:'Contexto exacto; atribución no revisada independientemente',he:'הקשר מדויק במקור; הייחוס לא נבדק עצמאית'},
          editorial:{en:'Printed editorial note or edition variant; not ordinary teaching evidence',es:'Nota editorial o variante de edición; no es enseñanza ordinaria',he:'הערה או גרסת מהדורה; לא ראיה לדברי המחבר עצמו'},
          preface:{en:'Prefatory source with separate or uncertain attribution',es:'Fuente introductoria de atribución distinta o incierta',he:'חומר מבואי, בייחוס נפרד או לא ודאי'},
          structure:{en:'Heading, question or source structure, not a settled teaching',es:'Encabezado, pregunta o estructura; no es conclusión del autor',he:'כותרת, שאלה או מבנה; לא מסקנת המחבר'},
          ancillary:{en:'Ancillary material, not verified as the main author’s words',es:'Material complementario; no verificado como palabras del autor principal',he:'חומר נלווה; לא אומת כדברי המחבר הראשי'},
          missing:{en:'Missing material explicitly noted; no reconstruction',es:'Texto ausente; no se reconstruye',he:'חסר במקור; אין השלמת מילים'}
        }[s.degelMachanehEphraimRole]):null;
        const baalShemTovEnglishNote=s.baalShemTovCorpus===true&&s.sourceSpeakerLocale==='en'&&/^baal-shem-tov-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='baal-shem-tov'&&s.version==='Sefer Baal Shem Tov. Lodz, 1938'&&s.license==='Public Domain'&&s.baalShemTovTitle==='baal-shem-tov'&&/^Ba'al Shem Tov, .+ [1-9][0-9]*(?::[1-9][0-9]*)?$/.test(s.ref)&&['teaching','quoted','context','editorial','preface','structure','ancillary','missing'].includes(s.baalShemTovRole);
        const baalShemTovOther=baalShemTovEnglishNote&&(s.baalShemTovAncillary===true||s.baalShemTovRole!=='teaching');
        const baalShemTovLabels=baalShemTovEnglishNote?(s.nodePath?.[0]==="Introduction"?{en:'Printed introduction; separate editorial voice',es:'Introducción impresa; voz editorial separada',he:'הקדמת המהדורה, קול עריכתי נפרד'}:s.baalShemTovAncillary?{en:'Ancillary source; main-author attribution unverified',es:'Fuente complementaria; autoría principal no verificada',he:'חומר נלווה; ייחוס למחבר הראשי לא אומת'}:{
          teaching:{en:'Teaching transmitted in the anthology; not the Besht’s verified words',es:'Enseñanza transmitida en la antología; no son palabras textuales del Baal Shem Tov',he:'לימוד המובא בשם הבעש״ט באסופה; לא עדות ללשונו ממש'},
          quoted:{en:'Quoted, reported or mixed voices; not his established conclusion',es:'Voces citadas o mixtas; no es conclusión verificada del autor',he:'קולות מצוטטים או מעורבים; לא מסקנה מוכחת של המחבר'},
          context:{en:'Exact source context, attribution not independently reviewed',es:'Contexto exacto; atribución no revisada independientemente',he:'הקשר מדויק במקור; הייחוס לא נבדק עצמאית'},
          editorial:{en:'Printed editorial note or edition variant; not ordinary teaching evidence',es:'Nota editorial o variante de edición; no es enseñanza ordinaria',he:'הערה או גרסת מהדורה; לא ראיה לדברי המחבר עצמו'},
          preface:{en:'Prefatory source with separate or uncertain attribution',es:'Fuente introductoria de atribución distinta o incierta',he:'חומר מבואי, בייחוס נפרד או לא ודאי'},
          structure:{en:'Heading, question or source structure, not a settled teaching',es:'Encabezado, pregunta o estructura; no es conclusión del autor',he:'כותרת, שאלה או מבנה; לא מסקנת המחבר'},
          ancillary:{en:'Ancillary material, not verified as the main author’s words',es:'Material complementario; no verificado como palabras del autor principal',he:'חומר נלווה; לא אומת כדברי המחבר הראשי'},
          missing:{en:'Missing material explicitly noted; no reconstruction',es:'Texto ausente; no se reconstruye',he:'חסר במקור; אין השלמת מילים'}
        }[s.baalShemTovRole]):null;
        const chasamSoferEnglishNote=s.chasamSoferCorpus===true&&s.sourceSpeakerLocale==='en'&&/^chasam-sofer-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='chasam-sofer'&&s.version==='Chatam Sofer on Torah, Bratislava, 1879-1893'&&s.license==='Public Domain'&&s.chasamSoferTitle==='chasam-sofer'&&/^Chatam Sofer on Torah, .+ [1-9][0-9]*(?::[1-9][0-9]*)?$/.test(s.ref)&&['teaching','quoted','context','editorial','preface','structure','ancillary','missing'].includes(s.chasamSoferRole);
        const chasamSoferOther=chasamSoferEnglishNote&&(s.chasamSoferAncillary===true||s.chasamSoferRole!=='teaching');
        const chasamSoferLabels=chasamSoferEnglishNote?(s.nodePath?.[0]==="Introduction"?{en:'Printed introduction; separate editorial voice',es:'Introducción impresa; voz editorial separada',he:'הקדמת המהדורה, קול עריכתי נפרד'}:s.chasamSoferAncillary?{en:'Ancillary source; main-author attribution unverified',es:'Fuente complementaria; autoría principal no verificada',he:'חומר נלווה; ייחוס למחבר הראשי לא אומת'}:{
          teaching:{en:'Teaching attributed in the printed collection; not verified verbatim speech',es:'Enseñanza atribuida en la colección impresa; no es un testimonio literal',he:'לימוד המיוחס למחבר בקובץ המודפס; לא עדות מילולית מפיו'},
          quoted:{en:'Quoted, reported or mixed voices; not his established conclusion',es:'Voces citadas o mixtas; no es conclusión verificada del autor',he:'קולות מצוטטים או מעורבים; לא מסקנה מוכחת של המחבר'},
          context:{en:'Exact source context, attribution not independently reviewed',es:'Contexto exacto; atribución no revisada independientemente',he:'הקשר מדויק במקור; הייחוס לא נבדק עצמאית'},
          editorial:{en:'Printed editorial note or edition variant; not ordinary teaching evidence',es:'Nota editorial o variante de edición; no es enseñanza ordinaria',he:'הערה או גרסת מהדורה; לא ראיה לדברי המחבר עצמו'},
          preface:{en:'Prefatory source with separate or uncertain attribution',es:'Fuente introductoria de atribución distinta o incierta',he:'חומר מבואי, בייחוס נפרד או לא ודאי'},
          structure:{en:'Heading, question or source structure, not a settled teaching',es:'Encabezado, pregunta o estructura; no es conclusión del autor',he:'כותרת, שאלה או מבנה; לא מסקנת המחבר'},
          ancillary:{en:'Ancillary material, not verified as the main author’s words',es:'Material complementario; no verificado como palabras del autor principal',he:'חומר נלווה; לא אומת כדברי המחבר הראשי'},
          missing:{en:'Missing material explicitly noted; no reconstruction',es:'Texto ausente; no se reconstruye',he:'חסר במקור; אין השלמת מילים'}
        }[s.chasamSoferRole]):null;
        const maorVaShemeshEnglishNote=s.maorVaShemeshCorpus===true&&s.sourceSpeakerLocale==='en'&&/^maor-vashemesh-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='maor-vashemesh'&&s.version==='Maor Vashemesh, Breslau, 1842'&&s.license==='Public Domain'&&s.maorVaShemeshTitle==='maor-vashemesh'&&/^Maor VaShemesh, .+ [1-9][0-9]*(?::[1-9][0-9]*)?$/.test(s.ref)&&['teaching','quoted','context','editorial','preface','structure','ancillary','missing'].includes(s.maorVaShemeshRole);
        const maorVaShemeshOther=maorVaShemeshEnglishNote&&(s.maorVaShemeshAncillary===true||s.maorVaShemeshRole!=='teaching');
        const maorVaShemeshEditionURL=maorVaShemeshEnglishNote&&s.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001799135'?trustedURL(s.versionSource,['www.nli.org.il']):null;
        const maorVaShemeshLabels=maorVaShemeshEnglishNote?(s.nodePath?.[0]==="Introduction by the Author's Son"?{en:'Introduction written by the author’s son, not his own speech',es:'Introducción escrita por su hijo, no palabras del autor principal',he:'הקדמת בן המחבר, לא מדברי המחבר עצמו'}:s.maorVaShemeshAncillary?{en:'Ancillary source; main-author attribution unverified',es:'Fuente complementaria; autoría principal no verificada',he:'חומר נלווה; ייחוס למחבר הראשי לא אומת'}:{
          quoted:{en:'Quoted, reported or mixed voices; not his established conclusion',es:'Voces citadas o mixtas; no es conclusión verificada del autor',he:'קולות מצוטטים או מעורבים; לא מסקנה מוכחת של המחבר'},
          context:{en:'Exact source context, attribution not independently reviewed',es:'Contexto exacto; atribución no revisada independientemente',he:'הקשר מדויק במקור; הייחוס לא נבדק עצמאית'},
          editorial:{en:'Printed editorial note or edition variant; not ordinary teaching evidence',es:'Nota editorial o variante de edición; no es enseñanza ordinaria',he:'הערה או גרסת מהדורה; לא ראיה לדברי המחבר עצמו'},
          preface:{en:'Prefatory source with separate or uncertain attribution',es:'Fuente introductoria de atribución distinta o incierta',he:'חומר מבואי, בייחוס נפרד או לא ודאי'},
          structure:{en:'Heading, question or source structure, not a settled teaching',es:'Encabezado, pregunta o estructura; no es conclusión del autor',he:'כותרת, שאלה או מבנה; לא מסקנת המחבר'},
          ancillary:{en:'Ancillary material, not verified as the main author’s words',es:'Material complementario; no verificado como palabras del autor principal',he:'חומר נלווה; לא אומת כדברי המחבר הראשי'},
          missing:{en:'Missing material explicitly noted; no reconstruction',es:'Texto ausente; no se reconstruye',he:'חסר במקור; אין השלמת מילים'}
        }[s.maorVaShemeshRole]):null;
        const kedushatLeviEnglishNote=s.kedushatLeviCorpus===true&&s.sourceSpeakerLocale==='en'&&/^kedushat-levi-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='kedushat-levi'&&s.version==='Kedushat Levi - Munkatch 1939'&&s.license==='Public Domain'&&s.kedushatLeviTitle==='kedushat-levi'&&/^Kedushat Levi, .+ [1-9][0-9]*$/.test(s.ref)&&['teaching','quoted','context','editorial','preface','structure','ancillary','missing'].includes(s.kedushatLeviRole);
        const kedushatLeviOther=kedushatLeviEnglishNote&&(s.kedushatLeviAncillary===true||s.kedushatLeviRole!=='teaching');
        const kedushatLeviEditionURL=kedushatLeviEnglishNote&&s.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001224946'?trustedURL(s.versionSource,['www.nli.org.il']):null;
        const kedushatLeviLabels=kedushatLeviEnglishNote?(s.nodeKey==='letters-of-approbation'?{en:'Approbation by a separate contributor',es:'Aprobación de otro colaborador',he:'הסכמת מחבר אחר'}:s.kedushatLeviAncillary?{en:'Ancillary source; main-author attribution unverified',es:'Fuente complementaria; autoría principal no verificada',he:'חומר נלווה; ייחוס למחבר הראשי לא אומת'}:{
          quoted:{en:'Quoted, reported or mixed voices; not his established conclusion',es:'Voces citadas o mixtas; no es conclusión verificada del autor',he:'קולות מצוטטים או מעורבים; לא מסקנה מוכחת של המחבר'},
          context:{en:'Exact source context, attribution not independently reviewed',es:'Contexto exacto; atribución no revisada independientemente',he:'הקשר מדויק במקור; הייחוס לא נבדק עצמאית'},
          editorial:{en:'Printed editorial note or edition variant; not ordinary teaching evidence',es:'Nota editorial o variante de edición; no es enseñanza ordinaria',he:'הערה או גרסת מהדורה; לא ראיה לדברי המחבר עצמו'},
          preface:{en:'Prefatory source with separate or uncertain attribution',es:'Fuente introductoria de atribución distinta o incierta',he:'חומר מבואי, בייחוס נפרד או לא ודאי'},
          structure:{en:'Heading, question or source structure, not a settled teaching',es:'Encabezado, pregunta o estructura; no es conclusión del autor',he:'כותרת, שאלה או מבנה; לא מסקנת המחבר'},
          ancillary:{en:'Ancillary material, not verified as the main author’s words',es:'Material complementario; no verificado como palabras del autor principal',he:'חומר נלווה; לא אומת כדברי המחבר הראשי'},
          missing:{en:'Missing material explicitly noted; no reconstruction',es:'Texto ausente; no se reconstruye',he:'חסר במקור; אין השלמת מילים'}
        }[s.kedushatLeviRole]):null;
        const nefeshEnglishNote=s.nefeshCorpus===true&&s.sourceSpeakerLocale==='en'&&/^nefesh-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='nefesh-hachaim'&&s.version==='Vilna, 1874'&&s.license==='Public Domain'&&s.nefeshTitle==='nefesh-hachayim'&&/^Nefesh HaChayim, (?:(?:Gate I{1,3}|Gate IV|Chapters) [1-9][0-9]*:[1-9][0-9]*|An Introduction by the Author's Son [1-9][0-9]*|Reb Itzele's Long Annotation [1-9][0-9]*)$/.test(s.ref)&&['teaching','quoted','context','editorial','preface','structure','missing'].includes(s.nefeshRole);
        const nefeshOther=nefeshEnglishNote&&(s.nefeshAncillary===true||s.nefeshRole!=='teaching');
        const nefeshLabels=nefeshEnglishNote?(s.nodeKey==='sons-introduction'?{en:'Introduction by the author’s son — separate voice',es:'Introducción del hijo del autor — voz distinta',he:'הקדמת בן המחבר — קול נפרד'}:s.nodeKey==='itzele-annotation'?{en:'Reb Itzele’s long annotation — not the main author’s voice',es:'Anotación extensa de Reb Itzele — voz distinta del autor principal',he:'הגהת ר׳ איצלה — לא קול המחבר הראשי'}:{
          quoted:{en:'Quoted, reported or mixed voices; not necessarily the author’s conclusion',es:'Voces citadas o mixtas; no necesariamente conclusión del autor',he:'קולות מצוטטים או מעורבים; לא בהכרח מסקנת המחבר'},
          context:{en:'Source context, not independently attributed as the author’s own teaching',es:'Contexto de la fuente; no atribuido como enseñanza propia del autor',he:'הקשר במקור; לא הוכר כדברי המחבר עצמו'},
          editorial:{en:'Editorial note, not verified as the main author’s teaching',es:'Nota editorial; no verificada como enseñanza del autor principal',he:'הגהה במהדורה; לא זוהתה כדברי המחבר'},
          preface:{en:'Prefatory material, distinct attribution',es:'Material introductorio, atribución distinta',he:'הקדמה — ייחוס נפרד'},
          structure:{en:'Heading or question, not a settled teaching',es:'Encabezado o pregunta; no es conclusión del autor',he:'כותרת או שאלה, לא מסקנת המחבר'},
          missing:{en:'Source notes missing text; no reconstruction',es:'Texto ausente; no se reconstruye',he:'חסר במקור; אין השלמת מילים'}
        }[s.nefeshRole]):null;
        const abarbanelEnglishNote=s.abarbanelCorpus===true&&s.sourceSpeakerLocale==='en'&&/^abarbanel-[a-f0-9]{20}$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='abarbanel'&&s.license==='Public Domain'&&s.version==='Torah Commentary of Yitzchak Abarbanel, Warsaw 1862'&&s.abarbanelTitle==='torah'&&/^Abarbanel on Torah, (?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy)(?:, Introduction [1-9][0-9]*| [1-9][0-9]*:[1-9][0-9]*:[1-9][0-9]*)$/.test(s.ref)&&['teaching','quoted','structure','missing','editorial','preface','appendix'].includes(s.abarbanelRole);
        const abarbanelRepeated=abarbanelEnglishNote&&s.abarbanelSubrole==='repeated-deuteronomy-introduction-at-numbers-locator';
        const abarbanelQuestion=abarbanelEnglishNote&&s.abarbanelSubrole==='author-question-not-assertion';
        const abarbanelOther=abarbanelEnglishNote&&(abarbanelRepeated||!['teaching','preface'].includes(s.abarbanelRole));
        const abarbanelEditionURL=abarbanelEnglishNote&&s.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001088711'?trustedURL(s.versionSource,['www.nli.org.il']):null;
        const abarbanelIntro=abarbanelEnglishNote&&s.introduction===true;
        const abarbanelLabels=abarbanelRepeated?{en:'Repeated Deuteronomy introduction at this Numbers locator; not evidence on this verse',es:'Introducción de Deuteronomio repetida en este pasaje de Números; no es evidencia sobre el versículo',he:'הקדמת דברים מופיעה שוב במיקום זה בבמדבר; אין זו ראיה לפירוש הפסוק'}:abarbanelQuestion?{en:'Author’s numbered question, not his conclusion',es:'Pregunta numerada del autor; no expresa su conclusión',he:'שאלה ממוספרת של המחבר; לא מסקנתו'}:abarbanelEnglishNote&&s.abarbanelRole!=='teaching'?{
          preface:{en:'Author’s own introduction, not verse commentary',es:'Introducción del propio autor; no comentario de un versículo',he:'הקדמת המחבר עצמו; לא פירוש לפסוק'},
          quoted:{en:'Quoted or reported source; distinguish cited voices',es:'Fuente citada o transmitida; distinguir las voces citadas',he:'מקור מצוטט או מסורת; להבדיל בין הדוברים'},
          structure:{en:'Edition heading or structure, not a teaching',es:'Encabezado o nota de estructura; no es una enseñanza',he:'כותרת או פרט מבני במהדורה; לא דבר תורה עצמאי'},
          missing:{en:'The edition marks missing text; no words have been supplied',es:'La edición indica que falta texto; no se han añadido palabras',he:'המהדורה מציינת שחסר טקסט; לא הושלמו מילים'},
          editorial:{en:'Editorial material, not a teaching by the author',es:'Material editorial; no es una enseñanza del autor',he:'דברי עריכה; לא דבר תורה מפי המחבר'},
          appendix:{en:'Appended material; its inclusion does not establish authorship',es:'Material añadido; su inclusión no demuestra su autoría',he:'חומר שנוסף בסוף הספר; הכללתו אינה קובעת מי חיבר אותו'}
        }[s.abarbanelRole]:null;
        const tzadokEnglishNote=s.tzadokCorpus===true&&s.sourceSpeakerLocale==='en'&&/^rabbi-tzadok-(?:resisei|tzidkat)-[1-9][0-9]*-[1-9][0-9]*-p[1-9][0-9]*$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='rabbi-tzadok'&&s.license==='Public Domain'&&(
          (s.tzadokTitle==='resisei'&&s.version==="R' Zadok -- Resisei Layla"&&/^Resisei Layla [1-9][0-9]*:[1-9][0-9]*$/.test(s.ref))||
          (s.tzadokTitle==='tzidkat'&&s.version==='Tzidkat HaTzadick, Lublin, 1913'&&/^Tzidkat HaTzadik [1-9][0-9]*:[1-9][0-9]*$/.test(s.ref))
        )&&['teaching','quoted','structure','missing','editorial','preface','appendix'].includes(s.tzadokRole);
        const tzadokOther=tzadokEnglishNote&&!['teaching','preface'].includes(s.tzadokRole);
        const tzadokEditionURL=tzadokEnglishNote&&((s.tzadokTitle==='resisei'&&s.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH002015186')||(s.tzadokTitle==='tzidkat'&&s.versionSource==='https://www.nli.org.il/he/books/NNL_ARCHIVE_AL001986680'))?trustedURL(s.versionSource,['www.nli.org.il']):null;
        const tzadokLabels=tzadokEnglishNote&&s.tzadokRole!=='teaching'?{
          preface:{en:'Author’s own preface, not a numbered teaching',es:'Prefacio del propio autor; no es una enseñanza numerada',he:'הקדמת המחבר עצמו; לא דבר תורה ממוספר'},
          quoted:{en:'Quoted or reported source; distinguish cited voices',es:'Fuente citada o transmitida; distinguir las voces citadas',he:'מקור מצוטט או מסורת; להבדיל בין הדוברים'},
          structure:{en:'Edition heading or structure, not a teaching',es:'Encabezado o nota de estructura; no es una enseñanza',he:'כותרת או פרט מבני במהדורה; לא דבר תורה עצמאי'},
          missing:{en:'The edition marks missing text; no words have been supplied',es:'La edición indica que falta texto; no se han añadido palabras',he:'המהדורה מציינת שחסר טקסט; לא הושלמו מילים'},
          editorial:{en:'Editorial material, not a teaching by the author',es:'Material editorial; no es una enseñanza del autor',he:'דברי עריכה; לא דבר תורה מפי המחבר'},
          appendix:{en:'Appended material; its inclusion does not establish authorship',es:'Material añadido; su inclusión no demuestra su autoría',he:'חומר שנוסף בסוף הספר; הכללתו אינה קובעת מי חיבר אותו'}
        }[s.tzadokRole]:null;
        const baalHaTurimEnglishNote=s.baalHaTurimCorpus===true&&s.sourceSpeakerLocale==='en'&&/^baal-haturim-(?:ok3-[a-f0-9]{24}|restored-[a-f0-9]{20})$/.test(s.id)&&s.personaIds?.length===1&&s.personaIds[0]==='baal-haturim'&&s.license==='Public Domain'&&(
          (s.baalHaTurimTitle==='kitzur'&&s.version==='On Your Way'&&/^Kitzur Ba'al HaTurim on (?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy)[ ,]/.test(s.ref))||
          (s.baalHaTurimTitle==='tur'&&s.version==='Perush al ha-Torah, Hanover, 1838'&&/^Tur HaArokh[ ,]/.test(s.ref))
        )&&['teaching','preface','quoted','structure','missing','editorial','appendix'].includes(s.baalHaTurimRole);
        const baalHaTurimOther=baalHaTurimEnglishNote&&!['teaching','preface'].includes(s.baalHaTurimRole);
        const baalHaTurimEditionURL=baalHaTurimEnglishNote&&s.baalHaTurimTitle==='tur'&&s.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001935796'?trustedURL(s.versionSource,['www.nli.org.il']):null;
        const baalHaTurimTitle=baalHaTurimEnglishNote&&(s.baalHaTurimTitle==='kitzur'?(locale==='es'?'Comentario breve: Kitzur Ba’al HaTurim':locale==='he'?'הפירוש הקצר: קיצור בעל הטורים':'Short commentary: Kitzur Ba’al HaTurim'):(locale==='es'?'Comentario extenso: Tur HaArokh':locale==='he'?'הפירוש הארוך: טור הארוך':'Long commentary: Tur HaArokh'));
        const baalHaTurimOtherLabels=baalHaTurimEnglishNote&&s.baalHaTurimRole!=='teaching'?{
          preface:{en:'Author’s own preface, not verse commentary',es:'Prefacio del propio autor; no comentario de un versículo',he:'הקדמת המחבר עצמו; לא פירוש לפסוק'},
          quoted:{en:'Quoted or reported source; distinguish cited voices',es:'Fuente citada o transmitida; distinguir las voces citadas',he:'מקור מצוטט או מסורת; להבדיל בין הדוברים'},
          structure:{en:'Edition heading or structure, not a teaching',es:'Encabezado o nota de estructura; no es una enseñanza',he:'כותרת או פרט מבני במהדורה; לא דבר תורה עצמאי'},
          missing:{en:'The edition marks missing text; no words have been supplied',es:'La edición indica que falta texto; no se han añadido palabras',he:'המהדורה מציינת שחסר טקסט; לא הושלמו מילים'},
          editorial:{en:'Editorial material, not a teaching by the author',es:'Material editorial; no es una enseñanza del autor',he:'דברי עריכה; לא דבר תורה מפי המחבר'},
          appendix:{en:'Appended material; its inclusion does not establish authorship',es:'Material añadido; su inclusión no demuestra su autoría',he:'חומר שנוסף בסוף הספר; הכללתו אינה קובעת מי חיבר אותו'}
        }[s.baalHaTurimRole]:null;
        const meorEinayimOther=meorEinayimEnglishNote&&s.meorEinayimRole!=='teaching';
        const meorEinayimLabels=meorEinayimOther?{
          quoted:{en:'Quoted source, not an independent teaching in the author’s voice',es:'Fuente citada; no es una enseñanza independiente en voz del autor',he:'מקור מצוטט; אין זו אמירה עצמאית של המחבר'},
          structure:{en:'Edition heading or structure, not a teaching',es:'Encabezado o nota de estructura de la edición; no es una enseñanza',he:'כותרת או פרט מבני במהדורה; לא דבר תורה עצמאי'},
          missing:{en:'The edition marks missing text; no words have been supplied',es:'La edición indica que falta texto; no se han añadido palabras',he:'המהדורה מציינת שחסר טקסט; לא הושלמו מילים'},
          editorial:{en:'Editorial material, not a teaching by the author',es:'Material editorial; no es una enseñanza del autor',he:'דברי עריכה; לא דבר תורה מפי המחבר'},
          appendix:{en:'Appended material; its inclusion does not establish authorship',es:'Material añadido; su inclusión no demuestra su autoría',he:'חומר שנוסף בסוף הספר; הכללתו אינה קובעת מי חיבר אותו'}
        }[s.meorEinayimRole]:null;
        const shemMiShmuelStructure=shemMiShmuelEnglishNote&&s.evidenceRole==='edition-structure';
        const shemMiShmuelMissing=shemMiShmuelEnglishNote&&s.evidenceRole==='missing-source-text'&&s.ref==='Shem MiShmuel, Vayakhel 10:19'&&s.hebrew==='<חסר<';
        const shemMiShmuelEditorial=shemMiShmuelStructure&&s.shemMiShmuelRole==='editorial';
        const meiHaShiloachStructure=meiHaShiloachEnglishNote&&s.evidenceRole==='edition-structure';
        const meiHaShiloachCompiled=meiHaShiloachEnglishNote&&s.evidenceRole==='compiled-attribution';
        const meiHaShiloachSeparateAnthology=meiHaShiloachCompiled&&s.meiHaShiloachVolume==='Mei HaShiloach Anthology';
        const sfatEmetEditionURL=sfatEmetEnglishNote&&s.license==='Public Domain'&&s.version==='Sefat emet, Piotrków, 1905-1908'&&s.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001186213'?trustedURL(s.versionSource,['www.nli.org.il']):null;
        const sfatEmetStructure=sfatEmetEnglishNote&&s.evidenceRole==='edition-structure'&&/^sfat-emet-structure-[a-f0-9]{20}$/.test(s.id);
        const netzivEditionURL=netzivEnglishNote&&s.license==='Public Domain'&&s.version==='Sefer Torat Elohim, Vilna 1879'&&s.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH002095301'?trustedURL(s.versionSource,['www.nli.org.il']):null;
        const excerptLabel=(sfornoEnglishNote||rambanEnglishNote||kliYakarEnglishNote||netzivEnglishNote||ohrHaChaimEnglishNote||sfatEmetEnglishNote||meiHaShiloachEnglishNote||shemMiShmuelEnglishNote||meorEinayimEnglishNote||baalHaTurimEnglishNote||tzadokEnglishNote||abarbanelEnglishNote||nefeshEnglishNote||kedushatLeviEnglishNote||maorVaShemeshEnglishNote||degelMachanehEphraimEnglishNote||bneiYissascharEnglishNote||malbimEnglishNote||chasamSoferEnglishNote||baalShemTovEnglishNote)&&s.excerptParts>1? (locale==='es'?'Fragmento '+s.excerptPart+' de '+s.excerptParts:locale==='he'?'חלק '+s.excerptPart+' מתוך '+s.excerptParts:'Excerpt '+s.excerptPart+' of '+s.excerptParts):null;
        const credit = [text(s.author), meorEinayimOther||baalHaTurimOther||tzadokOther||abarbanelOther||nefeshOther||kedushatLeviOther||maorVaShemeshOther||degelMachanehEphraimOther||bneiYissascharOther||malbimOther||chasamSoferOther||baalShemTovOther?(locale==='es'?'En esta edición':locale==='he'?'במהדורה זו':'In this edition'):copy[(s.kind === 'torah' || s.kind === 'verse') ? 'torah' : s.kind === 'commentary' ? 'commentary' : (s.kind === 'work' || s.kind === 'author_work') ? 'work' : '']].filter(Boolean);
        return <li key={s.id}>
          <strong dir="auto">{s.ref}</strong>
          {excerptLabel&&<span className="okd-ls-meta" dir="auto">{excerptLabel}</span>}
          {abarbanelIntro&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Introducción al libro':locale==='he'?'הקדמה לספר':'Book introduction'}</span>}
          {malbimLabels&&<span className="okd-ls-meta" dir="auto">{malbimLabels[locale]||malbimLabels.en}</span>}
          {malbimEnglishNote&&<span className="okd-ls-meta" dir="auto">{s.malbimEditionKey==='wikisource'?(locale==='es'?'Edición parcial Wikisource · Génesis 1–40':locale==='he'?'מהדורת ויקיטקסט חלקית · בראשית א–מ':'Wikisource partial edition · Genesis 1–40'):(locale==='es'?'Edición parcial Vilna Romm 1892 · Génesis 41–50':locale==='he'?'מהדורת וילנא ראם 1892 חלקית · בראשית מא–נ':'Vilna Romm 1892 partial edition · Genesis 41–50')}</span>}
          {malbimEnglishNote&&s.malbimSubrole==='questions'&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Pregunta impresa; no es una respuesta ni conclusión.':locale==='he'?'שאלה מודפסת, לא תשובה או מסקנה.':'Printed question, not an answer or conclusion.'}</span>}
          {malbimEnglishNote&&s.malbimSubrole==='question-continuation'&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Continuación sin rótulo de las preguntas, no una respuesta.':locale==='he'?'המשך שאלות ללא כותרת, לא תשובה.':'Unlabelled continuation of questions, not an answer.'}</span>}
          {malbimEnglishNote&&s.malbimSubrole==='question-and-unreviewed-interpretation'&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Objeción dentro de interpretación no revisada; no es conclusión atribuida.':locale==='he'?'קושיה בתוך פרשנות שלא נבדקה; לא מסקנה מיוחסת.':'Objection within unreviewed interpretation, not an attributed conclusion.'}</span>}
          {malbimEnglishNote&&s.malbimSubrole.includes('footnote')&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Nota y texto impresos conservados juntos; no se confunden sus autores.':locale==='he'?'הערת דפוס וטקסט נשמרו, ללא מיזוג הייחוסים.':'Printed main text and note preserved without merging authorship.'}</span>}
          {bneiYissascharLabels&&<span className="okd-ls-meta" dir="auto">{bneiYissascharLabels[locale]||bneiYissascharLabels.en}</span>}
          {bneiYissascharEnglishNote&&['Tamuz and Av','Kislev and Tevet'].includes(s.nodePath?.[0])&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Sección conjunta de meses; coordenada ensayo, inciso y párrafo, no fecha.':locale==='he'?'מדור חודשים משותף; מאמר, סעיף ופסקה ולא תאריך.':'Combined-month section; essay, seif and paragraph, not a date.'}</span>}
          {bneiYissascharEnglishNote&&['mixed-main-prose-and-small-type-note','small-type-note-authorship-unverified','marked-hagahah-context'].includes(s.bneiYissascharSubrole)&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Glosa o nota editorial preservada; no se atribuye automáticamente al autor.':locale==='he'?'הגהה או הערת דפוס שנשמרה במקור; אין לייחס אותה אוטומטית למחבר.':'Printed gloss or editorial note preserved; authorship not assumed.'}</span>}
          {degelMachanehEphraimLabels&&<span className="okd-ls-meta" dir="auto">{degelMachanehEphraimLabels[locale]||degelMachanehEphraimLabels.en}</span>}
          {degelMachanehEphraimEnglishNote&&s.nodePath?.[0]==='Addenda on Torah'&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Pasaje del apéndice de la Torá, no sección principal.':locale==='he'?'קטע מליקוטי התורה, לא מדור הפרשה הראשי.':'Separate Addenda on Torah passage, not the main parsha section.'}</span>}
          {degelMachanehEphraimEnglishNote&&s.ref==='Degel Machaneh Ephraim, Yitro 10'&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Extracto textual: el original contiene diagramas no reproducidos aquí.':locale==='he'?'טקסט בלבד: במקור תרשימים שאינם מוצגים כאן.':'Text excerpt only: the linked original contains diagrams not reproduced here.'}</span>}
          {degelMachanehEphraimEnglishNote&&s.nodePath?.[0]==='Addenda'&&s.paragraph>=67&&s.paragraph<=80&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Material transmitido o referido: compruebe la voz de cada pasaje.':locale==='he'?'מסורת או דברי אחרים: יש לבדוק את ייחוס כל קטע.':'Transmitted or reported material: distinguish each passage’s attribution.'}</span>}
          {degelMachanehEphraimEnglishNote&&s.nodePath?.[0]==='Addenda'&&s.paragraph>=81&&s.paragraph<=98&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Registro de sueños o visiones, no consejo directo ni predicción.':locale==='he'?'תיעוד חלומות או חזיונות, לא הוראה או תחזית.':'Dream or vision notebook, not ordinary instruction or a prediction.'}</span>}
          {maorVaShemeshLabels&&<span className="okd-ls-meta" dir="auto">{maorVaShemeshLabels[locale]||maorVaShemeshLabels.en}</span>}
          {chasamSoferLabels&&<span className="okd-ls-meta" dir="auto">{chasamSoferLabels[locale]||chasamSoferLabels.en}</span>}
          {baalShemTovLabels&&<span className="okd-ls-meta" dir="auto">{baalShemTovLabels[locale]||baalShemTovLabels.en}</span>}
          {chasamSoferEnglishNote&&s.chasamSoferFlags?.some(f=>/image|figure|diagram/i.test(f))&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Solo texto: ilustración omitida.':locale==='he'?'טקסט בלבד: האיור אינו כלול.':'Text only: illustration omitted.'}</span>}
          {kedushatLeviLabels&&<span className="okd-ls-meta" dir="auto">{kedushatLeviLabels[locale]||kedushatLeviLabels.en}</span>}
          {maorVaShemeshEnglishNote&&s.nodePath?.[0]==='Sukkot'&&s.chapter===5&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Capítulo 5 según el índice; el encabezado impreso dice día seis.':locale==='he'?'פרק 5 לפי המפתח; הכותרת המודפסת מציינת יום שישי.':'Index chapter 5; the printed heading names day six.'}</span>}
          {nefeshLabels&&<span className="okd-ls-meta" dir="auto">{nefeshLabels[locale]||nefeshLabels.en}</span>}
          {abarbanelLabels&&<span className="okd-ls-meta" dir="auto">{abarbanelLabels[locale]||abarbanelLabels.en}</span>}
          {tzadokLabels&&<span className="okd-ls-meta" dir="auto">{tzadokLabels[locale]||tzadokLabels.en}</span>}
          {baalHaTurimTitle&&<span className="okd-ls-meta" dir="auto">{baalHaTurimTitle}</span>}
          {baalHaTurimOtherLabels&&<span className="okd-ls-meta" dir="auto">{baalHaTurimOtherLabels[locale]||baalHaTurimOtherLabels.en}</span>}
          {meorEinayimLabels&&<span className="okd-ls-meta" dir="auto">{meorEinayimLabels[locale]||meorEinayimLabels.en}</span>}
          {sfatEmetStructure&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Texto estructural de la edición; no enseñanza':locale==='he'?'כותרת או הערת מבנה במהדורה; לא דבר תורה עצמאי':'Edition structure — not substantive teaching'}</span>}
          {meiHaShiloachStructure&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Texto editorial o de estructura; no enseñanza directa del autor':locale==='he'?'הקדמה או הערת מבנה; לא דבר תורה מפי המחבר':'Editorial or structural text — not the author’s direct teaching'}</span>}
          {shemMiShmuelStructure&&<span className="okd-ls-meta" dir="auto">{shemMiShmuelEditorial?(locale==='es'?'Prólogo editorial del hijo/recopilador; no enseñanza directa':locale==='he'?'הקדמת הבן/המלקט; לא דבר תורה מפי המחבר':'Editorial son/collector’s preface — not direct author teaching'):(locale==='es'?'Encabezado o estructura de la edición; no enseñanza':locale==='he'?'כותרת או מבנה במהדורה; לא דבר תורה עצמאי':'Edition heading or structure — not substantive teaching')}</span>}
          {shemMiShmuelMissing&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'La edición indica texto faltante; no se conserva enseñanza':locale==='he'?'המהדורה מציינת שחסר טקסט; אין כאן דבר תורה':'Edition marks missing text — no teaching preserved'}</span>}
          {meiHaShiloachCompiled&&<span className="okd-ls-meta" dir="auto">{locale==='es'?'Testimonio o recopilación atribuida; no cita directa en primera persona':locale==='he'?'מסורת או ליקוט מיוחס; לא ציטוט ישיר מפי המחבר':'Transmitted or compiled attribution — not direct first-person text'}</span>}
          {meiHaShiloachSeparateAnthology&&<span className="okd-ls-meta" dir="auto">{s.compiledSource?<>{locale==='es'?'Referencia impresa a obra posterior: ':locale==='he'?'מראה מקום מודפס למקור מאוחר: ':'Printed later-source reference: '}<bdi dir="auto">{s.compiledSource}</bdi></>:(locale==='es'?'Sin referencia final impresa en este párrafo':locale==='he'?'אין מראה מקום סופי מודפס בפסקה זו':'No printed terminal source reference in this paragraph')}</span>}
          {credit.length > 0 && <div className="okd-ls-meta" dir="auto">{credit.join(' · ')}</div>}
          <blockquote lang="he" dir="rtl">{s.hebrew}</blockquote>
          <a href={s.url} rel="noopener noreferrer" target="_blank">{s.sourceProvider==='Hebrew Wikisource' ? (locale==='es'?'Leer en Wikisource':locale==='he'?'קריאה בוויקיטקסט':'Read on Wikisource'):copy.open}<span aria-hidden="true"> ↗</span></a>
          {(text(s.version) || text(s.license)) && <footer>
            {s.sourceSpeaker&&<span lang={chavahEnglishNote||yaakovEnglishNote||sarahEnglishNote||rivkahEnglishNote||yitzchakEnglishNote||rachelEnglishNote||leahEnglishNote||noachEnglishNote||yehudahEnglishNote||esavEnglishNote||miriamEnglishNote||yehoshuaEnglishNote||aharonEnglishNote||bilamEnglishNote||pharaohEnglishNote||sfornoEnglishNote||rambanEnglishNote||kliYakarEnglishNote||netzivEnglishNote||ohrHaChaimEnglishNote||sfatEmetEnglishNote||meiHaShiloachEnglishNote||shemMiShmuelEnglishNote||meorEinayimEnglishNote||baalHaTurimEnglishNote||tzadokEnglishNote||abarbanelEnglishNote||nefeshEnglishNote||kedushatLeviEnglishNote||maorVaShemeshEnglishNote||degelMachanehEphraimEnglishNote||bneiYissascharEnglishNote||malbimEnglishNote||chasamSoferEnglishNote||baalShemTovEnglishNote?"en":"he"} dir={chavahEnglishNote||yaakovEnglishNote||sarahEnglishNote||rivkahEnglishNote||yitzchakEnglishNote||rachelEnglishNote||leahEnglishNote||noachEnglishNote||yehudahEnglishNote||esavEnglishNote||miriamEnglishNote||yehoshuaEnglishNote||aharonEnglishNote||bilamEnglishNote||pharaohEnglishNote||sfornoEnglishNote||rambanEnglishNote||kliYakarEnglishNote||netzivEnglishNote||ohrHaChaimEnglishNote||sfatEmetEnglishNote||meiHaShiloachEnglishNote||shemMiShmuelEnglishNote||meorEinayimEnglishNote||baalHaTurimEnglishNote||tzadokEnglishNote||abarbanelEnglishNote||nefeshEnglishNote||kedushatLeviEnglishNote||maorVaShemeshEnglishNote||degelMachanehEphraimEnglishNote||bneiYissascharEnglishNote||malbimEnglishNote||chasamSoferEnglishNote||baalShemTovEnglishNote?"ltr":"rtl"}>{s.sourceSpeaker}</span>}
            {s.attribution&&(mamCredit?<a href={mamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:yaakovMamCredit?<a href={yaakovMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:sarahMamCredit?<a href={sarahMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:rivkahMamCredit?<a href={rivkahMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:yitzchakMamCredit?<a href={yitzchakMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:rachelMamCredit?<a href={rachelMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:leahMamCredit?<a href={leahMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:noachMamCredit?<a href={noachMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:yehudahMamCredit?<a href={yehudahMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:esavMamCredit?<a href={esavMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:miriamMamCredit?<a href={miriamMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:yehoshuaMamCredit?<a href={yehoshuaMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:aharonMamCredit?<a href={aharonMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:bilamMamCredit?<a href={bilamMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:pharaohMamCredit?<a href={pharaohMamCredit} target="_blank" rel="noopener noreferrer">{s.attribution} ↗</a>:<span>{s.attribution}</span>)}
            {s.corpusBook&&<a href="/olam-katan/ramchal/CREDITS.txt" target="_blank" rel="noopener noreferrer">{locale==='es'?'Créditos':locale==='he'?'קרדיטים':'Edition credits'}</a>}
            {text(s.version) && <span>{copy.edition}: <bdi>{s.version}</bdi></span>}
            {netzivEditionURL&&<a href={netzivEditionURL} target="_blank" rel="noopener noreferrer">{locale==='es'?'Ficha de la edición (Biblioteca Nacional de Israel)':locale==='he'?'רשומת המהדורה בספרייה הלאומית':'Edition record (National Library of Israel)'} ↗</a>}
            {sfatEmetEditionURL&&<a href={sfatEmetEditionURL} target="_blank" rel="noopener noreferrer">{locale==='es'?'Ficha de la edición (Biblioteca Nacional de Israel)':locale==='he'?'רשומת המהדורה בספרייה הלאומית':'Edition record (National Library of Israel)'} ↗</a>}
            {baalHaTurimEditionURL&&<a href={baalHaTurimEditionURL} target="_blank" rel="noopener noreferrer">{locale==='es'?'Ficha de la edición (Biblioteca Nacional de Israel)':locale==='he'?'רשומת המהדורה בספרייה הלאומית':'Edition record (National Library of Israel)'} ↗</a>}
            {tzadokEditionURL&&<a href={tzadokEditionURL} target="_blank" rel="noopener noreferrer">{locale==='es'?'Ficha de la edición (Biblioteca Nacional de Israel)':locale==='he'?'רשומת המהדורה בספרייה הלאומית':'Edition record (National Library of Israel)'} ↗</a>}
            {abarbanelEditionURL&&<a href={abarbanelEditionURL} target="_blank" rel="noopener noreferrer">{locale==='es'?'Ficha de la edición (Biblioteca Nacional de Israel)':locale==='he'?'רשומת המהדורה בספרייה הלאומית':'Edition record (National Library of Israel)'} ↗</a>}
            {kedushatLeviEditionURL&&<a href={kedushatLeviEditionURL} target="_blank" rel="noopener noreferrer">{locale==='es'?'Ficha de la edición (Biblioteca Nacional de Israel)':locale==='he'?'רשומת המהדורה בספרייה הלאומית':'Edition record (National Library of Israel)'} ↗</a>}
            {maorVaShemeshEditionURL&&<a href={maorVaShemeshEditionURL} target="_blank" rel="noopener noreferrer">{locale==='es'?'Ficha de la edición (Biblioteca Nacional de Israel)':locale==='he'?'רשומת המהדורה בספרייה הלאומית':'Edition record (National Library of Israel)'} ↗</a>}
            {degelMachanehEphraimEditionURL&&<a href={degelMachanehEphraimEditionURL} target="_blank" rel="noopener noreferrer">{locale==='es'?'Ficha de la edición (Biblioteca Nacional de Israel)':locale==='he'?'רשומת המהדורה בספרייה הלאומית':'Edition record (National Library of Israel)'} ↗</a>}
            {bneiYissascharEditionURL&&<a href={bneiYissascharEditionURL} target="_blank" rel="noopener noreferrer">{locale==='es'?'Ficha de la edición (Biblioteca Nacional de Israel)':locale==='he'?'רשומת המהדורה בספרייה הלאומית':'Edition record (National Library of Israel)'} ↗</a>}
            {malbimEditionURL&&<a href={malbimEditionURL} target="_blank" rel="noopener noreferrer">{locale==='es'?'Ficha de Wikisource':locale==='he'?'מקור בוויקיטקסט':'Wikisource edition record'} ↗</a>}
            {text(s.license) && <span>{copy.license}: {licenseURL ? <a href={licenseURL} target="_blank" rel="noopener noreferrer"><bdi>{s.license}</bdi></a> : <bdi>{s.license}</bdi>}</span>}
          </footer>}
        </li>;
      })}</ul>
    </details>
  </>;
}
