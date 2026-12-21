import corpora from './wide-index.corpora.js';
import {words} from './wide-index.words.js';
export const corpusManifest=corpora.map(({kind,book,count,editions})=>({kind,book,count,editions}));
const groups={avraham:'torah',yosef:'torah',moshe:'torah',rashi:'rashi',rambam:'rambam',ramchal:'ramchal'};
const cache=new Map();
async function unpack(c){
  if(cache.has(c.book))return cache.get(c.book);
  const promise=(async()=>{const binary=atob(c.payload);const bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  const str=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();return JSON.parse(str);})();
  cache.set(c.book,promise);try{return await promise}catch(e){cache.delete(c.book);throw e}
}
function decode(p){let id=0;return p.split('.').map(s=>{let n=parseInt(s,36);id+=Math.floor(n/3);return [id,n%3+1]});}
function fmt(c,index,d){const addr=index.addr[d];let sep=addr.indexOf('|');const n=sep===-1?0:Number(addr.slice(0,sep)),coordinate=sep===-1?addr:addr.slice(sep+1);let sub=index.names[n];
  const title=c.book+(sub?', '+sub:'');return {ref:title+' '+coordinate,slug:title.replaceAll(' ','_')+'.'+coordinate.replaceAll(':','.'),work:c.book,source:'sefaria-export'};}
function inRelevantStory(persona,bk,addr){const ch=Number(addr.split(':')[0]);if(persona==='avraham')return bk==='Genesis'&&ch>=11&&ch<=25;if(persona==='yosef')return bk==='Genesis'&&ch>=30&&ch<=50;return persona!=='moshe'||bk!=='Genesis';}
export async function offlineFind({personaId,query='',terms=[],limit=6}={}){
  if(!Object.hasOwn(groups,personaId))return [];limit=Number.isInteger(limit)?Math.max(0,Math.min(24,limit)):6;if(!limit)return [];
  const wt=new Map;function add(str,weight){for(let t of words(typeof str==='string'?str.slice(0,1600):'').slice(0,60)){wt.set(t,Math.max(wt.get(t)||0,weight));if(/^[ובכלמהש][א-ת]{3,}$/.test(t)){let root=t.slice(1);wt.set(root,Math.max(wt.get(root)||0,0.55*weight))}}}
  add(query,1);for(let s of (Array.isArray(terms)?terms:[terms]).slice(0,20))add(s,1.7);if(!wt.size)return [];
  const eligible=corpora.filter(c=>c.kind===groups[personaId]&&(personaId==='moshe'?c.book!=='Genesis':['avraham','yosef'].includes(personaId)?c.book==='Genesis':true));
  const universe=eligible.reduce((n,c)=>n+c.count,0), loaded=await Promise.all(eligible.map(unpack));const hits=[];
  const tokenScores=new Map;const byWork=loaded.map(()=>new Map);
  for(const [term,weight] of wt){const matches=loaded.map(b=>Object.hasOwn(b.post,term)?decode(b.post[term]):[]);let df=matches.reduce((n,x)=>n+x.length,0);
    if(!df||df>universe*.65)continue;const idf=Math.log(1+(universe-df+0.5)/(df+0.5));tokenScores.set(term,idf*weight);
    for(const [i,rows] of matches.entries())for(const [d,count] of rows){let s=byWork[i].get(d)||[0,0];s[0]+=idf*weight*(1+.12*(count-1));s[1]++;byWork[i].set(d,s)}
  }
  if(!tokenScores.size)return [];
  for(const [i,scores] of byWork.entries())for(const [d,[score,matches]] of scores){if(!inRelevantStory(personaId,eligible[i].book,loaded[i].addr[d]))continue;
    hits.push({i,d,score:score*(1+.24*(matches-1))})}
  hits.sort((a,b)=>b.score-a.score||a.i-b.i||a.d-b.d);return hits.slice(0,limit).map(({i,d})=>fmt(eligible[i],loaded[i],d));
}