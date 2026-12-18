import React from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {Compass} from 'lucide-react';
import './atlas-course-entry.css';
const copy={
 es:['Parashá · Atlas interactivo','Olam Katán','Personajes, lugares e ideas de la Torá: entra por el relato y sigue sus conexiones con el mundo interior.','Entrar en Olam Katán'],
 en:['Parsha · Interactive Atlas','Olam Katan','Start with a person, a place, or an idea in the Torah and follow the story into the inner world.','Enter Olam Katan'],
 he:['פרשת השבוע · אטלס אינטראקטיבי','עולם קטן','מתחילים בדמות, במקום או ברעיון בתורה ועוקבים אחר הקשרים שבין הסיפור לעולם הפנימי.','כניסה לעולם קטן']
};
export default function AtlasCourseEntry(){
 const [p]=useSearchParams(),lang=['en','he'].includes(p.get('lang'))?p.get('lang'):'es',t=copy[lang];
 return <section className="atlas-course-entry" lang={lang} dir={lang==='he'?'rtl':'ltr'} aria-labelledby="atlas-entry-heading">
 <div className="atlas-entry-copy"><span>{t[0]}</span><h2 id="atlas-entry-heading">{t[1]}</h2><p>{t[2]}</p></div>
 <div className="atlas-entry-links"><Link to={'/courses/inner-parsha/olam-katan?lang='+lang}><Compass aria-hidden="true"/>{t[3]}</Link></div>
 </section>;
}
