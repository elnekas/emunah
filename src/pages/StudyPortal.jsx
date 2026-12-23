import React from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ArrowRight,BookOpen,BookMarked,CalendarDays,Compass,LibraryBig,Sparkles} from 'lucide-react';
import Topbar from '@/components/Topbar';
import {Image} from '@/components/ui/image';
import useStudyLink from '@/hooks/useStudyLink';
import {olamKatanHref} from '@/lib/olam-katan-link';
import '@/styles/study-home.css';
import '@/styles/study-courses.css';
import '@/styles/torah-lexicon.css';
const TEMPLE_ART='https://media.base44.com/images/public/6a538c6ad7d66ed159a69707/23124932e_Mikdashfinal.png';
export default function StudyPortal(){
 const [params,setParams]=useSearchParams(),lang=params.get('lang')==='es'?'es':'en',es=lang==='es',t=(a,b)=>es?b:a,link=useStudyLink();
 const cards=[
 [BookOpen,'/emunah?view=lessons',t('Emunah','Emuná'),t('The Architecture of Emunah','La arquitectura de la Emuná'),t('Explore awareness, freedom, character and our relationship with Hashem.','Explora la conciencia, la libertad, el carácter y nuestra relación con Hashem.'),'English · Español'],
 [Compass,'/courses/inner-parsha',t('Inner dimensions of the Parsha','Dimensiones interiores de la parashá'),t('The whole Torah as a journey of the soul','La Torá como recorrido del alma'),t('Study all 54 parshiyot and their inner dimensions.','Estudia las 54 parashot y sus dimensiones interiores.'),'Español'],
 [CalendarDays,'/courses/jewish-calendar',t('Jewish Calendar','Calendario judío'),t('The Architecture of Time','La arquitectura del tiempo'),t('Discover the inner rhythms of sacred time.','Descubre los ritmos interiores del tiempo sagrado.'),'English'],
 [LibraryBig,'/?view=sources',t('Source Library','Biblioteca de fuentes'),t('Original class recordings','Grabaciones originales'),t('Listen and watch in the order the classes were taught.','Escucha y mira las clases en el orden en que se enseñaron.'),'English · Español'],
 [BookMarked,'/lexicon',t('Torah Lexicon','Léxico de Torá'),t('A guide to the concepts','Una guía de los conceptos'),t('Find concise definitions, Torah sources and relevant classes across courses.','Encuentra definiciones concisas, fuentes de Torá y clases relacionadas.'),'English · Español'],
 [Sparkles,olamKatanHref(lang),'Olam Katan',t('An immersive Torah world','Un mundo inmersivo de Torá'),t('Explore the Torah’s characters, places and the inner human world.','Explora los personajes, lugares y el mundo interior de la Torá.'),'English · Español · עברית']
 ];
 return <div className="study-shell" lang={lang}><Topbar/><header className="study-hero"><div className="study-hero-copy"><div className="study-kicker"><span className="study-mark"><BookOpen size={20}/></span>{t('Torah · Learning · Life','Torá · Estudio · Vida')}</div><h1>{t('A world of','Un mundo de')} <em>{t('Emunah','Emuná')}</em></h1><p className="study-deck">{t('Discover the inner dimensions of Torah, ourselves, and Jewish time.','Descubre las dimensiones interiores de la Torá, del ser y del tiempo judío.')}</p><div className="study-hero-actions"><a href="#study-main" className="study-action study-action-primary">{t('Explore','Explorar')} <ArrowRight size={16}/></a><button type="button" className="study-action" onClick={()=>{const p=new URLSearchParams(params);es?p.delete('lang'):p.set('lang','es');setParams(p,{replace:true})}}>{es?'English':'Español'}</button></div><p className="study-credit">Rabbi Daniel Elnecave <span>·</span> {t('Jerusalem','Jerusalén')}</p></div><figure className="study-hero-art"><Image src={TEMPLE_ART} alt={t('Beit Hamikdash illustration','Ilustración del Beit Hamikdash')} fittingType="fit" loading="eager" className="study-hero-asset"/><figcaption><span className="study-art-line"/>Beit Hamikdash</figcaption></figure></header><main className="study-main study-courses" id="study-main" tabIndex={-1}><section className="course-section"><h2>{t('Choose your path','Elige tu camino')}</h2><div className="course-tiles portal-grid">{cards.map(([Icon,href,name,sub,desc,language])=>{const body=<><Icon aria-hidden="true"/><span>{language}</span><h2>{name}</h2><strong>{sub}</strong><p>{desc}</p><b>{t('Explore','Explorar')} <ArrowRight size={16}/></b></>;return href.startsWith('/olam-katan/')?<a className="course-tile" key={href} href={href}>{body}</a>:<Link className="course-tile" key={href} to={link(href)}>{body}</Link>})}</div></section></main><footer className="study-footer"><span>Emunah</span><span>{t('Jerusalem','Jerusalén')}</span></footer></div>
}
