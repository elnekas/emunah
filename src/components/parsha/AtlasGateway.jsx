import React,{useEffect} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {supported} from '@/data/parsha-atlas-reader';
import './atlas-gateway.css';
const label={en:'English',es:'Español',he:'עברית'};
export const gateCopy={
 en:{title:'Olam Katan',course:'Back to Parsha',language:'Language',q1:'Hashem looked into the Torah and created the world.',q2:'The human being is a world in miniature.',s1:'Zohar, Terumah 161a',s2:'After Midrash Tanchuma, Pekudei 3',enter:'Enter the Atlas',credit:'Original music',off:'Mute music',on:'Enable music'},
 es:{title:'Olam Katán',course:'Volver a Parashá',language:'Idioma',q1:'Hashem miró la Torá y creó el mundo.',q2:'El ser humano es un mundo en miniatura.',s1:'Zóhar, Terumá 161a',s2:'Según el Midrash Tanjumá, Pekudei 3',enter:'Entrar en el atlas',credit:'Música original',off:'Silenciar música',on:'Activar música'},
 he:{title:'עולם קטן',course:'חזרה לפרשת השבוע',language:'שפה',q1:'השם הסתכל בתורה וברא את העולם.',q2:'האדם הוא עולם בזעיר אנפין.',s1:'זוהר, תרומה קסא ע״א',s2:'על פי מדרש תנחומא, פקודי ג',enter:'כניסה לאטלס',credit:'מוזיקה מקורית',off:'השתקת המוזיקה',on:'הפעלת המוזיקה'}
};
export default function AtlasGateway({lang,enter,audioControl}){
 const [,setParams]=useSearchParams(),t=gateCopy[lang];
 useEffect(()=>{const old=document.title;document.title=t.title+' · Emunah';return()=>{document.title=old}},[t]);
 return <section className="atlas-gateway" lang={lang} dir={lang==='he'?'rtl':'ltr'} aria-labelledby="gateway-heading">
 <nav className="gate-meta"><Link to={'/courses/inner-parsha?lang='+lang+'#map'}>{t.course}</Link><label>{t.language}<select value={lang} onChange={e=>setParams({lang:e.target.value},{replace:true})}>{supported.map(l=><option value={l} lang={l} key={l}>{label[l]}</option>)}</select></label></nav>
 <div className="gate-title"><span aria-hidden="true">✧</span><h1 id="gateway-heading">{t.title}</h1></div>
 <div className="gate-lines"><figure><blockquote lang="he" dir="rtl">אסתכל בה באורייתא, וברא עלמא</blockquote><figcaption><p>{t.q1}</p><a href="https://www.sefaria.org/Zohar,_Terumah.61.635">{t.s1}</a></figcaption></figure>
 <span className="gate-divider" aria-hidden="true">✦</span>
 <figure><p className="gate-he" lang="he" dir="rtl">אדם הוא עולם קטן</p><figcaption><p>{t.q2}</p><a href="https://www.sefaria.org/Midrash_Tanchuma,_Pekudei.3.3">{t.s2}</a></figcaption></figure></div>
 <div className="gate-enter"><button type="button" onClick={enter}>{t.enter} <span aria-hidden="true">{lang==='he'?'←':'→'}</span></button>{audioControl}</div>
 </section>
}
