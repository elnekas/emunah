// Approved whole-class original-clock scenes only. No transcript, recording or clip stored here.
import calendar from '../../data/courses/jewish-calendar/ledger.json' with {type:'json'};
import { geminiCourseDiagrams,geminiCourseArt } from './gemini-course-assets.js';

export const R060='EMU-L26-R060', r060Duration=3318.954667;
const approved=[
{"id":"R060.P001","start":0,"end":91.55,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P002","start":91.55,"end":129.81,"type":"context","title":"Time, Torah stories and the inner life","es":"El tiempo, los relatos de la Torá y la vida interior"},
{"id":"R060.P003","start":129.81,"end":167.93,"type":"lesson","title":"Why Shabbat and the Mishkan share their labors","es":"Por qué Shabat y el Mishkán comparten sus labores","path":"/visuals/gemini/A14-S04-D01.svg","lesson":"A14","ordinal":4,"canonicalHeadingEn":"Shabbat: Sanctuary in Time","canonicalHeadingEs":"Shabat: Santuario en el tiempo"},
{"id":"R060.P004","start":167.93,"end":195.61,"type":"lesson","title":"Building a meeting place in the heart","es":"Construir en el corazón un lugar de encuentro","path":"/visuals/gemini/A14-S05-I01.webp","lesson":"A14","ordinal":5,"canonicalHeadingEn":"Nefesh: The Sanctuary Within","canonicalHeadingEs":"Nefesh: El santuario interior"},
{"id":"R060.P005","start":195.61,"end":239.39,"type":"lesson","title":"One center in space, time and the person","es":"Un centro en el espacio, el tiempo y la persona","path":"/visuals/gemini/A02-S07-D01.svg","lesson":"A02","ordinal":7,"canonicalHeadingEn":"The Frame of Reality: Olam, Shanah, and Nefesh","canonicalHeadingEs":"El marco de la realidad: Olam, Shaná y Nefesh"},
{"id":"R060.P006","start":239.39,"end":257.66,"type":"lesson","title":"What the creative labors can teach a person","es":"Qué pueden enseñar las labores creativas","path":"/visuals/gemini/A14-S04-D01.svg","lesson":"A14","ordinal":4,"canonicalHeadingEn":"Shabbat: Sanctuary in Time","canonicalHeadingEs":"Shabat: Santuario en el tiempo"},
{"id":"R060.P007","start":257.66,"end":326.28,"type":"context","title":"What are we celebrating on Chanukah?","es":"¿Qué celebramos en Janucá?"},
{"id":"R060.P008","start":326.28,"end":374.0,"type":"calendar","title":"Three observances and one covenant","es":"Tres preceptos y un pacto","path":"/visuals/courses/three-observances.svg","courseBinding":{"course":"jewish-calendar","lessonId":"kislev-chanukah","chapterId":"three-observances","conceptId":"CAL-06-three-observances","diagramKey":"three-observances","url":"/visuals/courses/three-observances.svg","link":"/courses/jewish-calendar/kislev-chanukah#three-observances","courseSourceId":"EMU-L26-R060"}},
{"id":"R060.P009","start":374.0,"end":422.5,"type":"context","title":"What kind of connection is at stake?","es":"¿Qué clase de vínculo está en juego?"},
{"id":"R060.P010","start":422.5,"end":451.95,"type":"context","title":"A winter story before the Chanukah story","es":"Un relato invernal anterior al de Janucá"},
{"id":"R060.P011","start":451.95,"end":553.1,"type":"calendar","title":"Adam watches the daylight shrink","es":"Adam ve cómo se acortan los días","path":"/visuals/courses/first-winter.svg","courseBinding":{"course":"jewish-calendar","lessonId":"kislev-chanukah","chapterId":"first-winter","conceptId":"CAL-06-first-winter","diagramKey":"first-winter","url":"/visuals/courses/first-winter.svg","link":"/courses/jewish-calendar/kislev-chanukah#first-winter","courseSourceId":"EMU-L26-R060"}},
{"id":"R060.P012","start":553.1,"end":629.16,"type":"context","title":"Why eight days?","es":"¿Por qué ocho días?"},
{"id":"R060.P013","start":629.16,"end":657.2,"type":"context","title":"A question about Greek and the Torah scroll","es":"Una pregunta sobre el griego y el rollo de la Torá"},
{"id":"R060.P014","start":657.2,"end":660.4,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P015","start":660.4,"end":672.24,"type":"context","title":"A question about Greek and the Torah scroll","es":"Una pregunta sobre el griego y el rollo de la Torá"},
{"id":"R060.P016","start":672.24,"end":682.8,"type":"context","title":"A student asks about the eight-day celebration","es":"Una pregunta sobre la celebración de ocho días"},
{"id":"R060.P017","start":682.8,"end":686.61,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P018","start":686.61,"end":706.12,"type":"context","title":"A student asks about the eight-day celebration","es":"Una pregunta sobre la celebración de ocho días"},
{"id":"R060.P019","start":706.12,"end":826.57,"type":"context","title":"A digression on winter festivals","es":"Un paréntesis sobre las fiestas de invierno"},
{"id":"R060.P020","start":826.57,"end":830.57,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P021","start":830.57,"end":1146.92,"type":"context","title":"A digression on winter festivals","es":"Un paréntesis sobre las fiestas de invierno"},
{"id":"R060.P022","start":1146.92,"end":1223.02,"type":"context","title":"Two ways of reading nature","es":"Dos maneras de leer la naturaleza"},
{"id":"R060.P023","start":1223.02,"end":1273.8,"type":"context","title":"Translating the Torah into Greek","es":"La traducción de la Torá al griego"},
{"id":"R060.P024","start":1273.8,"end":1281.03,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P025","start":1281.03,"end":1345.48,"type":"context","title":"What a person sees in the natural world","es":"Qué descubre una persona en el mundo natural"},
{"id":"R060.P026","start":1345.48,"end":1439.79,"type":"calendar","title":"Who declares the new month?","es":"¿Quién declara el comienzo del mes?","path":"/visuals/courses/declaring-month.svg","courseBinding":{"course":"jewish-calendar","lessonId":"kislev-chanukah","chapterId":"declaring-month","conceptId":"CAL-06-declaring-month","diagramKey":"declaring-month","url":"/visuals/courses/declaring-month.svg","link":"/courses/jewish-calendar/kislev-chanukah#declaring-month","courseSourceId":"EMU-L26-R060"}},
{"id":"R060.P027","start":1439.79,"end":1466.85,"type":"context","title":"What changes with a calculated calendar","es":"Qué cambia con un calendario calculado"},
{"id":"R060.P028","start":1466.85,"end":1487.6,"type":"calendar","title":"Why the calendar sometimes gains a month","es":"Por qué a veces se añade un mes al calendario","path":"/visuals/courses/two-clocks.svg","courseBinding":{"course":"jewish-calendar","lessonId":"rosh-chodesh","chapterId":"two-clocks","conceptId":"CAL-02-two-clocks","diagramKey":"two-clocks","url":"/visuals/courses/two-clocks.svg","link":"/courses/jewish-calendar/rosh-chodesh#two-clocks","courseSourceId":"CAL-R001"}},
{"id":"R060.P029","start":1487.6,"end":1492.77,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P030","start":1492.77,"end":1539.8,"type":"context","title":"What authority does the Oral Torah convey?","es":"¿Qué autoridad transmite la Torá oral?"},
{"id":"R060.P031","start":1539.8,"end":1701.93,"type":"context","title":"Why did Moshe add a day at Sinai?","es":"¿Por qué añadió Moshé un día en el Sinaí?"},
{"id":"R060.P032","start":1701.93,"end":1733.66,"type":"context","title":"From Sinai to the light of the menorah","es":"Del Sinaí a la luz de la menorá"},
{"id":"R060.P033","start":1733.66,"end":1904.72,"type":"calendar","title":"Windows made for light to travel outward","es":"Ventanas por las que sale la luz","path":"/visuals/courses/light-outward.svg","courseBinding":{"course":"jewish-calendar","lessonId":"kislev-chanukah","chapterId":"light-outward","conceptId":"CAL-06-light-outward","diagramKey":"light-outward","url":"/visuals/courses/light-outward.svg","link":"/courses/jewish-calendar/kislev-chanukah#light-outward","courseSourceId":"EMU-L26-R060"}},
{"id":"R060.P034","start":1904.72,"end":1989.06,"type":"context","title":"Protecting an inner life without withdrawing","es":"Cuidar la vida interior sin aislarse"},
{"id":"R060.P035","start":1989.06,"end":2048.17,"type":"context","title":"Why translate emunah with care?","es":"¿Por qué traducir emuná con cuidado?"},
{"id":"R060.P036","start":2048.17,"end":2081.46,"type":"lesson","title":"From senses to reasoning to memory","es":"De los sentidos al razonamiento y la memoria","path":"/visuals/gemini/A01-S02-D01.svg","lesson":"A01","ordinal":2,"canonicalHeadingEn":"How Daat Builds a Logical World","canonicalHeadingEs":"Cómo Daat construye un mundo lógico"},
{"id":"R060.P037","start":2081.46,"end":2149.2,"type":"lesson","title":"What can go wrong at each step","es":"Qué puede fallar en cada paso","path":"/visuals/gemini/A01-S03-D01.svg","lesson":"A01","ordinal":3,"canonicalHeadingEn":"The Hidden Vulnerabilities Within Our Cognitive Architecture","canonicalHeadingEs":"Las vulnerabilidades ocultas dentro de nuestra arquitectura cognitiva"},
{"id":"R060.P038","start":2149.2,"end":2176.69,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P039","start":2176.69,"end":2251.81,"type":"lesson","title":"Being open to correction is not denying reality","es":"Admitir una corrección no es negar la realidad","path":"/visuals/gemini/A01-S03-D01.svg","lesson":"A01","ordinal":3,"canonicalHeadingEn":"The Hidden Vulnerabilities Within Our Cognitive Architecture","canonicalHeadingEs":"Las vulnerabilidades ocultas dentro de nuestra arquitectura cognitiva"},
{"id":"R060.P040","start":2251.81,"end":2363.69,"type":"lesson","title":"Knowing that I am here now","es":"Saber que estoy aquí, ahora","path":"/visuals/gemini/A01-S06-D01.svg","lesson":"A01","ordinal":6,"canonicalHeadingEn":"Ani b'metziut: The Awareness of Existing","canonicalHeadingEs":"Ani b'metziut: La conciencia de existir"},
{"id":"R060.P041","start":2363.69,"end":2489.94,"type":"lesson","title":"Emunah is not filling a gap in proof","es":"La emuná no suple una falta de pruebas","path":"/visuals/gemini/A01-S07-D01.svg","lesson":"A01","ordinal":7,"canonicalHeadingEn":"Emunah Is Direct Foundational Awareness Not Proof","canonicalHeadingEs":"La Emunah es una conciencia fundacional directa, no una prueba"},
{"id":"R060.P042","start":2489.94,"end":2576.55,"type":"lesson","title":"Before “I think, therefore I am”","es":"Antes de «pienso, luego existo»","path":"/visuals/gemini/A01-S06-D01.svg","lesson":"A01","ordinal":6,"canonicalHeadingEn":"Ani b'metziut: The Awareness of Existing","canonicalHeadingEs":"Ani b'metziut: La conciencia de existir"},
{"id":"R060.P043","start":2576.55,"end":2716.11,"type":"context","title":"How a learned name comes to feel like “me”","es":"Cómo un nombre aprendido llega a sentirse propio"},
{"id":"R060.P044","start":2716.11,"end":2801.67,"type":"lesson","title":"I exist within a reality I did not make","es":"Existo dentro de una realidad que no hice","path":"/visuals/gemini/A01-S08-I01.webp","lesson":"A01","ordinal":8,"canonicalHeadingEn":"Living Within the Infinite Space of Hamakom","canonicalHeadingEs":"Viviendo dentro del espacio infinito de Hamakom"},
{"id":"R060.P045","start":2801.67,"end":2812.32,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P046","start":2812.32,"end":2836.65,"type":"context","title":"What we can describe, and what we can know","es":"Lo que podemos describir y lo que podemos saber"},
{"id":"R060.P047","start":2836.65,"end":2919.39,"type":"lesson","title":"What is on the stage, and what holds the stage","es":"Qué aparece en el escenario y qué lo sostiene","path":"/visuals/gemini/A01-S05-D01.svg","lesson":"A01","ordinal":5,"canonicalHeadingEn":"Placing Known Objects on the Stage of Consciousness","canonicalHeadingEs":"Colocar objetos conocidos en el escenario de la conciencia"},
{"id":"R060.P048","start":2919.39,"end":2965.14,"type":"lesson","title":"Where the tools of description stop","es":"Dónde terminan las herramientas para describir","path":"/visuals/gemini/A02-S03-D01.svg","lesson":"A02","ordinal":3,"canonicalHeadingEn":"Defining the Infinite: The Danger of Finite Terms","canonicalHeadingEs":"Definiendo lo infinito: El peligro de los términos finitos"},
{"id":"R060.P049","start":2965.14,"end":2968.64,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P050","start":2968.64,"end":3021.93,"type":"lesson","title":"Where the tools of description stop","es":"Dónde terminan las herramientas para describir","path":"/visuals/gemini/A02-S03-D01.svg","lesson":"A02","ordinal":3,"canonicalHeadingEn":"Defining the Infinite: The Danger of Finite Terms","canonicalHeadingEs":"Definiendo lo infinito: El peligro de los términos finitos"},
{"id":"R060.P051","start":3021.93,"end":3025.83,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P052","start":3025.83,"end":3037.87,"type":"lesson","title":"Where the tools of description stop","es":"Dónde terminan las herramientas para describir","path":"/visuals/gemini/A02-S03-D01.svg","lesson":"A02","ordinal":3,"canonicalHeadingEn":"Defining the Infinite: The Danger of Finite Terms","canonicalHeadingEs":"Definiendo lo infinito: El peligro de los términos finitos"},
{"id":"R060.P053","start":3037.87,"end":3046.22,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"},
{"id":"R060.P054","start":3046.22,"end":3053.61,"type":"lesson","title":"Where the tools of description stop","es":"Dónde terminan las herramientas para describir","path":"/visuals/gemini/A02-S03-D01.svg","lesson":"A02","ordinal":3,"canonicalHeadingEn":"Defining the Infinite: The Danger of Finite Terms","canonicalHeadingEs":"Definiendo lo infinito: El peligro de los términos finitos"},
{"id":"R060.P055","start":3053.61,"end":3059.48,"type":"context","title":"Returning to the Chanukah question","es":"Volver a la pregunta sobre Janucá"},
{"id":"R060.P056","start":3059.48,"end":3134.24,"type":"calendar","title":"Practice: a pause before the next response","es":"Práctica: una pausa antes de responder","path":"/visuals/courses/inner-sanctuary.svg","courseBinding":{"course":"jewish-calendar","lessonId":"kislev-chanukah","chapterId":"inner-sanctuary","conceptId":"CAL-06-inner-sanctuary","diagramKey":"inner-sanctuary","url":"/visuals/courses/inner-sanctuary.svg","link":"/courses/jewish-calendar/kislev-chanukah#inner-sanctuary","courseSourceId":"EMU-L26-R060"}},
{"id":"R060.P057","start":3134.24,"end":3179.74,"type":"lesson","title":"Outside pressures need not govern the center","es":"Las presiones externas no tienen por qué gobernar el centro","path":"/visuals/gemini/A14-S05-I01.webp","lesson":"A14","ordinal":5,"canonicalHeadingEn":"Nefesh: The Sanctuary Within","canonicalHeadingEs":"Nefesh: El santuario interior"},
{"id":"R060.P058","start":3179.74,"end":3226.09,"type":"context","title":"Separate does not mean disconnected","es":"Distinguir no significa desconectar"},
{"id":"R060.P059","start":3226.09,"end":3239.62,"type":"calendar","title":"The direction in which influence should travel","es":"La dirección en la que debe ir la influencia","path":"/visuals/courses/light-outward.svg","courseBinding":{"course":"jewish-calendar","lessonId":"kislev-chanukah","chapterId":"light-outward","conceptId":"CAL-06-light-outward","diagramKey":"light-outward","url":"/visuals/courses/light-outward.svg","link":"/courses/jewish-calendar/kislev-chanukah#light-outward","courseSourceId":"EMU-L26-R060"}},
{"id":"R060.P060","start":3239.62,"end":3295.02,"type":"lesson","title":"Making a protected space for awareness","es":"Crear un espacio protegido para la conciencia","path":"/visuals/gemini/A14-S05-I01.webp","lesson":"A14","ordinal":5,"canonicalHeadingEn":"Nefesh: The Sanctuary Within","canonicalHeadingEs":"Nefesh: El santuario interior"},
{"id":"R060.P061","start":3295.02,"end":3318.954667,"type":"hold","title":"Passage under review","es":"Pasaje en revisión"}
];
const freeze = v => { if(v && typeof v==='object'&&!Object.isFrozen(v)){for(const child of Object.values(v))freeze(child);Object.freeze(v);}return v; };
freeze(approved);
const spec = approved.map(a=>freeze({
  id:a.id,start:a.start,end:a.end,title:a.title,fullClassOnly:true,offerExcerpt:false,
  status:a.type==='calendar'?'course':a.type==='lesson'?'mapped':a.type==='hold'?'unreviewed':'context',
  ...(a.type==='hold'?{navigationHold:true}:{}),
  ...(a.type==='lesson'?{lesson:a.lesson,ordinal:a.ordinal,canonicalHeading:a.canonicalHeadingEn,concept:a.id}:{}),
  ...(a.type==='calendar'?{courseBinding:a.courseBinding}:{}),
}));
export const r060Film=freeze({sourceKey:R060,language:'en',duration:r060Duration,alignmentStatus:'editorial-preview',beats:spec});
const atIndex=new Map(approved.map((r,i)=>[r.id,i]));
const sameValues=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const isR060Scoped=f=>f?.sourceKey===R060||f?.beats?.some?.(b=>String(b?.id||'').startsWith('R060.'));
export function r060CourseBinding(a,registry=calendar){
  const b=a?.courseBinding;
  if(a?.type!=='calendar'||!b||b.course!=='jewish-calendar'||registry?.id!==b.course)return null;
  const l=registry.lessons.find(x=>x.id===b.lessonId),c=l?.chapters.find(x=>x.id===b.chapterId);
  if(!c||l.source!==b.courseSourceId||c.conceptId!==b.conceptId||c.diagram!==b.diagramKey||!/^[a-z0-9-]+$/.test(c.diagram))return null;
  const path='/visuals/courses/'+c.diagram+'.svg',href='/courses/jewish-calendar/'+l.id+'#'+c.id;
  return path===a.path&&path===b.url&&href===b.link?{path,href,concept:c.conceptId,crossReference:l.source!==R060,alt:c.alt}:null;
}
export function r060Audit(f){
  let t=0;
  const ok=f?.sourceKey===R060&&f.language==='en'&&f.duration===r060Duration&&f.alignmentStatus==='editorial-preview'&&Array.isArray(f.beats)&&f.beats.length===spec.length&&f.beats.every((b,i)=>{
    const a=approved[i];const valid=sameValues(b,spec[i])&&a.start===t&&a.end>a.start&&(a.type!=='calendar'||!!r060CourseBinding(a));t=a.end;return valid;
  })&&t===r060Duration;
  return {ok,errors:ok?[]:['Invalid original recording map.'],mapped:ok?18:0,course:ok?7:0,gaps:0,pending:ok?12:0,context:ok?24:0,noninstructional:0};
}
export const r060ClockReady=(seconds,edited,audited)=>edited===false&&audited===true&&Number.isFinite(seconds)&&Math.abs(seconds-r060Duration)<=.25;
export function r060CanSeek(rows,t,seconds,edited,audited){
  if(!r060ClockReady(seconds,edited,audited)||!Number.isFinite(t)||t<0||t>=r060Duration||!Array.isArray(rows)||rows.length!==approved.length)return false;
  const i=approved.findIndex(a=>a.start<=t&&t<a.end),a=approved[i],r=rows[i];
  return !!a&&a.type!=='hold'&&r?.id===a.id&&r.start===a.start&&r.end===a.end&&r.fullClassOnly===true&&r.offerExcerpt===false&&!r.navigationHold;
}
// getHeading() uses the two live canonical articles (not similarly named recording scenes).
export function r060Scene(b,getHeading,lang='en'){
  const a=approved[atIndex.get(b.id)],es=lang==='es',safe=es?'Grabación de clase':'Class recording';
  const empty={image:null,figure:null,diagram:null,explanatory:null,cues:[],body:'',clip:{duration_seconds:b.end-b.start}};
  const row={id:b.id,start:b.start,end:b.end,key:R060,language:es?'es':'en',type:'unreviewed',isFilm:true,fullClassOnly:true,offerExcerpt:false,navigationHold:true,application:null,scene:{...empty,heading:safe}};
  if(!a||a.type==='hold'||!sameValues(b,spec[atIndex.get(b.id)]))return row;
  const heading=es?a.es:a.title;
  const out=(type,key,visual={},more={})=>({...row,type,key,navigationHold:false,...more,scene:{...empty,heading,...visual}});
  if(a.type==='context')return out('context',R060);
  if(a.type==='calendar'){
    const c=r060CourseBinding(a);
    return c?out('course',c.href,{diagram:{diagram_url:c.path,diagram_caption:es?heading:c.alt}},{courseHref:c.href,concept:c.concept}):row;
  }
  if(getHeading(a.lesson,a.ordinal,'en')!==a.canonicalHeadingEn||getHeading(a.lesson,a.ordinal,'es')!==a.canonicalHeadingEs)return row;
  const stem=a.path.split('/').at(-1).split('.')[0];const asset=a.path.endsWith('.svg')?geminiCourseDiagrams[stem]:geminiCourseArt[a.lesson+':'+a.ordinal];
  if(asset?.url!==a.path)return row;
  const visual=a.path.endsWith('.svg')?{explanatory:asset}:{image:{url:asset.url,portrait:true,alt:asset[es?'alt_es':'alt_en']||heading,caption:asset[es?'alt_es':'alt_en']||heading}};
  return out('mapped',a.lesson,visual,{concept:b.concept});
}
