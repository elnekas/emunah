import React,{useCallback,useEffect,useRef,useState} from 'react';
import {useNavigate,useSearchParams} from 'react-router-dom';
import {Compass,Volume2,VolumeX} from 'lucide-react';
import AtlasGateway,{gateCopy} from './AtlasGateway';
import AtlasCourseReader,{readerHref} from './AtlasCourseReader';
import {atlasHref,readAtlasRelease} from '@/lib/parsha-atlas-release';
const muteKey='emunah.parsha.musicMuted.v1';
const worldLabel={
 en:'Explore Bereshit and Lech Lecha in 3D',
 es:'Explora Bereshit y Lej Lejá en 3D',
 he:'סיור בתלת־ממד: בראשית ולך לך'
};
export default function AtlasResource({landing}){
 const navigate=useNavigate(),[q]=useSearchParams(),lang=['en','he'].includes(q.get('lang'))?q.get('lang'):'es',t=gateCopy[lang];
 const [full,setFull]=useState([]), [muted,setMuted]=useState(()=>{try{return localStorage.getItem(muteKey)==='1'}catch{return false}}),[playing,setPlaying]=useState(false);
 const audio=useRef(null),began=useRef(false);
 useEffect(()=>{const ac=new AbortController();readAtlasRelease(ac.signal).then(v=>{if(!ac.signal.aborted)setFull(v)});return()=>{ac.abort();audio.current?.pause()}},[]);
 const start=useCallback(()=>{const a=audio.current;if(!a)return;a.volume=.3;a.muted=false;a.play().then(()=>setPlaying(!a.paused)).catch(()=>setPlaying(false))},[]);
 const change=()=>{const next=landing?!muted:playing;setMuted(next);try{localStorage.setItem(muteKey,next?'1':'0')}catch{/* Private browsing */}
   if(next){audio.current?.pause();setPlaying(false)}else if(!landing){start()}};
 const active=landing?!muted:playing;
 const control=<button className="atlas-music-control" type="button" onClick={change} aria-pressed={active}>{active?<Volume2 aria-hidden="true" size={16}/>:<VolumeX aria-hidden="true" size={16}/>} {active?t.off:t.on}</button>;
 const enter=()=>{if(!muted&&!began.current){began.current=true;start()}navigate(readerHref(lang,'bereshit'))};
 return <><audio ref={audio} src="/audio/olam-katan-entrance.mp3" preload="none" onEnded={()=>setPlaying(false)} onPause={()=>setPlaying(false)}/>
 {landing?<AtlasGateway lang={lang} enter={enter} audioControl={control}/>:<>
 <div lang={lang} dir={lang==='he'?'rtl':'ltr'} className="atlas-reader-music">{full.includes(lang)&&<a className="atlas-reader-world" href={atlasHref(lang,'world')}><Compass size={18} aria-hidden="true"/>{worldLabel[lang]}</a>}{control}</div><AtlasCourseReader/></>}</>;
}
