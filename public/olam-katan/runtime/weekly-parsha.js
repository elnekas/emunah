import { start, names, schedule } from './weekly-parsha-data.js';
const DAY=86400000, WEEK=DAY*7;
const regionKey='ok-weekly-reading-region';
const validRegion=x=>['auto','israel','diaspora'].includes(x)?x:'auto';
export function effectiveRegion(setting='auto', zone=Intl.DateTimeFormat().resolvedOptions().timeZone) {
 const selection=validRegion(setting);
 if(selection!=='auto') return selection;
 return /^(Asia\/(Jerusalem|Tel_Aviv)|Israel)$/i.test(zone||'')?'israel':'diaspora';
}
// Use visitor's civil date, not a UTC date from the server. Saturday includes today.
export function weeklyReading(now=new Date(), setting='auto', zone=Intl.DateTimeFormat().resolvedOptions().timeZone) {
 const region=effectiveRegion(setting,zone);
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));
 const today=Date.UTC(+parts.year,+parts.month-1,+parts.day);
 const shabbat=today+((6-new Date(today).getUTCDay()+7)%7)*DAY;
 const idx=(shabbat-start)/WEEK, col=region==='israel'?0:1;
 if(!Number.isInteger(idx)||idx<0||idx>=schedule.length) return null;
 // A holiday reading replaces the regular parsha. Offer the next regular parsha explicitly.
 let i=idx;
 while(i<schedule.length && schedule[i][col]===0)i++;
 if(i===schedule.length)return null;
 const code=schedule[i][col], ids=code<0?[-code,-code+1]:[code];
 return {region,ids,names:ids.map(id=>names[id-1]),holiday:i!==idx,shabbat:new Date(shabbat).toISOString().slice(0,10),readingDate:new Date(start+i*WEEK).toISOString().slice(0,10)};
}
export function selectWeeklyEntry(url, reading, chosen) {
 const result=new URL(url);
 if(result.searchParams.has('entry')||!reading)return result;
 const chosenId=Number(chosen);
 const id=reading.ids.includes(chosenId)?chosenId:reading.ids[0];
 result.searchParams.set('entry','parsha:'+id);
 return result;
}
const text={
 en:{label:'Torah reading',automatic:'Automatic',israel:'Israel',diaspora:'Diaspora (Chul)',thisWeek:'This Shabbat',nextWeek:'Holiday reading this Shabbat · next weekly parsha',portion:'Start with',date:'Reading date',unavailable:'Weekly reading unavailable; explore the Torah',source:'Calendar: Hebcal'},
 es:{label:'Lectura de la Torá',automatic:'Automática',israel:'Israel',diaspora:'Diáspora (Jutz laAretz)',thisWeek:'Este Shabat',nextWeek:'Lectura festiva este Shabat · próxima parashá semanal',portion:'Empezar por',date:'Fecha de lectura',unavailable:'Lectura semanal no disponible; explora la Torá',source:'Calendario: Hebcal'},
 he:{label:'קריאת התורה',automatic:'אוטומטי',israel:'ארץ ישראל',diaspora:'חוץ לארץ',thisWeek:'השבת',nextWeek:'קריאת חג השבת · הפרשה השבועית הבאה',portion:'להתחיל בפרשת',date:'תאריך הקריאה',unavailable:'הפרשה השבועית אינה זמינה; ניתן לחקור את התורה',source:'לוח: Hebcal'}
};
export function setupWeeklyGate({doc=document,storage,clock=()=>new Date(),zone=Intl.DateTimeFormat().resolvedOptions().timeZone}={}) {
 const region=doc.getElementById('ok-reading-region'), label=doc.getElementById('ok-region-label'), summary=doc.getElementById('ok-week-summary'), select=doc.getElementById('ok-week-portion'), selectLabel=doc.getElementById('ok-week-portion-label'), attribution=doc.getElementById('ok-week-source');
 let saved='auto';try{storage??=globalThis.localStorage;saved=validRegion(storage.getItem(regionKey))}catch{}
 region.value=saved;let lang='en',reading=null;
 function refresh(language=lang){
  lang=text[language]?language:'en'; const t=text[lang]; const selection=validRegion(region.value);
  reading=weeklyReading(clock(),selection,zone);
  label.textContent=t.label;
  region.options[0].textContent=t.automatic+' ('+t[effectiveRegion('auto',zone)]+')';
  region.options[1].textContent=t.israel;region.options[2].textContent=t.diaspora;
  region.setAttribute('aria-label',t.label);attribution.textContent=t.source;
  selectLabel.querySelector('span').textContent=t.portion;
  select.setAttribute('aria-label',t.portion);
  const previous=Number(select.value);
  select.replaceChildren();
  if(!reading){summary.textContent=t.unavailable;selectLabel.hidden=true;return}
  const title=reading.names.map(n=>n[lang==='he'?1:0]).join(' · ');
  summary.textContent=(reading.holiday?t.nextWeek:t.thisWeek)+': '+title+' · '+new Intl.DateTimeFormat(lang==='he'?'he-IL':lang==='es'?'es-ES':'en-GB',{timeZone:'UTC',day:'numeric',month:'short'}).format(new Date(reading.readingDate+'T12:00:00Z'));
  for(let i=0;i<reading.ids.length;i++){const option=doc.createElement('option');option.value=String(reading.ids[i]);option.textContent=reading.names[i][lang==='he'?1:0];select.append(option)}
  select.value=String(reading.ids.includes(previous)?previous:reading.ids[0]);
  selectLabel.hidden=reading.ids.length<2;
 }
 region.addEventListener('change',()=>{try{storage.setItem(regionKey,validRegion(region.value))}catch{}select.value='';refresh()});
 return {refresh, entry:url=>{refresh();return selectWeeklyEntry(url,reading,select.value)}};
}
