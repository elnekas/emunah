// Run with node scripts/build-olam-sefaria-index.mjs. Downloads only explicitly named and license-checked versions from Sefaria's public export; never receives user input.
// Index fingerprints terms/frequencies, not source text. To show a quotation, fetch the exact ref+edition in the authenticated server lookup.
import {writeFile} from 'node:fs/promises'; import {gzipSync} from 'node:zlib'; import {words} from '../base44/functions/olamKatanSourcePilot/wide-index.words.js';
const out='base44/functions/olamKatanSourcePilot/',books=['Genesis','Exodus','Leviticus','Numbers','Deuteronomy'],jobs=[];
const pd='Public Domain', rashi="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934";
for(const book of books)jobs.push(['rashi','Rashi on '+book,'json/Tanakh/Rishonim on Tanakh/Rashi/Torah/',book==='Numbers'?rashi.split(', 1929')[0]+' -- corrected vocalization':rashi,pd,rashi,pd],['torah',book,'json/Tanakh/Torah/','Tanach with Text Only',pd,'The Holy Scriptures A New Translation JPS 1917',pd]);
const madda=['Foreign Worship and Customs of the Nations','Foundations of the Torah','Human Dispositions','Repentance','Torah Study'];
for(const name of madda)jobs.push(['rambam','Mishneh Torah, '+name,'json/Halakhah/Mishneh Torah/Sefer Madda/','Wikisource Mishneh Torah','CC-BY-SA','Mishnah Torah, Yod ha-hazakah, trans. by Simon Glazer, 1927',pd]);
jobs.push(['ramchal','Mesillat Yesharim','json/Musar/Acharonim/','Shechem Messilat Yesharim',pd,'Path of the Just. Trans. Rabbi Yosef Sebag','CC-BY'],['ramchal','Derekh Hashem','json/Jewish Thought/Acharonim/','Handwritten Manuscript EH 47 C 32. 1896',pd,'Sefaria Edition 2019, Translated by Rabbi Francis Nataf','CC-BY']);
async function get(path,book,lang,title,license){
let url='https://storage.googleapis.com/sefaria-export/'+(path+book+'/'+lang+'/'+title+'.json').split('/').map(encodeURIComponent).join('/');
let resp=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!resp.ok)throw Error('Export '+resp.status+' '+url);let d=await resp.json();
if(d.title!==book||d.language!==(lang==='Hebrew'?'he':'en')||d.versionTitle!==({'The Holy Scriptures A New Translation JPS 1917':'The Holy Scriptures: A New Translation (JPS 1917)'}[title]||title)||d.license!==license)throw Error('Unexpected edition/license: '+JSON.stringify([d.title,d.language,d.versionTitle,d.license,book,title]));return d;
}
function leaves(obj,nodes,coords,op){if(typeof obj==='string'){if(obj.trim())op(nodes,coords,obj);return}if(Array.isArray(obj)){obj.forEach((v,i)=>leaves(v,nodes,[...coords,i+1],op));return}if(obj&&typeof obj==='object')for(let [k,v] of Object.entries(obj))leaves(v,k?[...nodes,k]:nodes,coords,op);}
const outputs=[];
async function work([kind,book,path,he,heL,en,enL],i){
const [h,e]=await Promise.all([get(path,book,'Hebrew',he,heL),get(path,book,'English',en,enL)]); let docs=new Map;
for(let [edition,isHebrew] of [[h,true],[e,false]])leaves(edition.text,[],[],(nodes,coords,val)=>{let sub=nodes.join(', '),address=coords.join(':'),key=sub+'|'+address;
if(isHebrew)docs.set(key,[sub,address,new Map]);let d=docs.get(key);if(!d)return;
for(let word of words(val)){let n=d[2].get(word)||0;d[2].set(word,Math.min(3,n+1));}});
let docRows=[...docs.values()],names=[],addr=[],post=new Map;for(let [n,[sub,address,counts]] of docRows.entries()){let nn=names.indexOf(sub);if(nn<0){nn=names.length;names.push(sub)}addr.push((nn?nn+'|':'')+address);for(let [t,f] of counts){if(!post.has(t))post.set(t,[]);post.get(t).push([n,f]);}};
const compress=a=>{let prev=0;return a.map(([d,f])=>{let delta=d-prev;prev=d;return (delta*3+(f-1)).toString(36)}).join('.')};
let payload=JSON.stringify({names,addr,post:Object.fromEntries([...post].sort(([a],[b])=>a<b?-1:1).map(([w,p])=>[w,compress(p)]))});
let encoded=gzipSync(payload,{level:9}).toString('base64'),base='wide-index.data-'+i+'.js';let editions=[h,e].map(x=>({version:x.versionTitle,license:x.license,language:x.language,source:x.versionSource}));
await writeFile(out+base,'// Generated Sefaria lexical index. Terms only; no source text or user data.\n'+'export default '+JSON.stringify({kind,book,count:addr.length,editions,payload:encoded})+';\n');
outputs[i]={kind,book,segments:addr.length,editions,bytes:encoded.length,file:base};console.log(kind,book,addr.length,encoded.length);
}
for(let i=0;i<jobs.length;i+=4)await Promise.all(jobs.slice(i,i+4).map((w,k)=>work(w,i+k)));
await writeFile(out+'wide-index.corpora.js',outputs.map((x,i)=>'import b'+i+' from "./'+x.file+'";').join('\n')+'\nexport default ['+outputs.map((_,i)=>'b'+i).join(',')+'];\n');
console.log('INDEXED',outputs.reduce((a,x)=>a+x.segments,0),'segments; base64 chars',outputs.reduce((a,x)=>a+x.bytes,0));