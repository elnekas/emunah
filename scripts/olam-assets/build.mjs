// Run from any directory with Node 20+. No dependencies or network requests.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'../..');
const out=path.resolve(process.argv[2]||path.join(tmpdir(),'Olam-Katan-Builder.html'));
const assets=[],books=[];
for(const [kind,dir] of [['actors','cast'],['props','props']]){
 const base=path.join(root,'public/olam-katan/assets',dir);
 for(const file of fs.readdirSync(base).sort()){
  if(!/\.png$/i.test(file)||/_flip\.png$/i.test(file))continue;
  const bytes=fs.readFileSync(path.join(base,file));
  assets.push({id:file.slice(0,-4),kind,sha256:createHash('sha256').update(bytes).digest('hex'),src:'data:image/png;base64,'+bytes.toString('base64')});
 }
}
const library=path.join(root,'docs/olam-katan-animation/stage-books');
for(const folder of fs.readdirSync(library).filter(n=>/^\d+-/.test(n)).sort()){
 for(let i=1;i<=7;i++){
  const file=path.join(library,folder,'aliyah-'+i+'.json');
  if(!fs.existsSync(file))continue;
  const a=JSON.parse(fs.readFileSync(file,'utf8'));
  const beats=a.beats??a.audio.en.beats.map(b=>({...b,en:b.caption,refs:b.ref,cast:Object.keys(a.actors),props:Object.keys(a.props)}));
  for(const b of beats){
   const items=k=>(b[k]||[]).map(x=>typeof x==='string'?{id:x}:{id:x.id,note:x.availability});
   books.push({folder,aliyah:i,id:b.id,ref:b.refs,action:b.action||b.en,setting:b.setting,actors:items('cast'),props:items('props'),inventory:!a.beats});
  }
 }
}
const html=fs.readFileSync(path.join(here,'builder.html'),'utf8').replace('/*CATALOG*/null',()=>JSON.stringify({assets,books}).replaceAll('<','\\u003c'));
if(!out.endsWith('.html')||out===path.join(here,'builder.html'))throw Error('Choose a new .html output path');
const complete=html.replace('<script src="editor.js"></script>',()=>'<script>'+fs.readFileSync(path.join(here,'editor.js'),'utf8')+'</script>');
fs.writeFileSync(out,complete,{flag:'wx'});
console.log(assets.length+' images · '+books.length+' beats · '+out);
