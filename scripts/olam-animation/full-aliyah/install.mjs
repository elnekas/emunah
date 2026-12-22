// Run with the 3 sibling JSON handoff files, after checking their expected outer SHA.
// Defaults to verification/dry run. Pass repo root and --apply only on the test branch.
import {readFileSync as read,existsSync as exists,mkdirSync as mkdir,writeFileSync as write,renameSync as rename,statSync} from 'node:fs';
import path from 'node:path';import {fileURLToPath} from 'node:url';import {createHash} from 'node:crypto';
const h=path.dirname(fileURLToPath(import.meta.url)),target=path.resolve(process.argv[2]||'.'),apply=process.argv.includes('--apply'),sha=b=>createHash('sha256').update(b).digest('hex');
const check=(p,k)=>exists(p)&&sha(read(p))===k;
const sl=JSON.parse(read(path.join(h,'source-lock.json'))),ml=JSON.parse(read(path.join(h,'media-lock.json'))),src=read(path.join(h,'new-source-files.json'));
if(!check(path.join(target,'public/olam-katan/runtime/part-6WPW2R7B.js'),sl.core)||sha(src)!==sl.sourceMapDigest)throw Error('Wrong native core or source map; refuse');
const w=path.join(target,'public/olam-katan/runtime/part-4MVUQFOT.js'),bas=read(w),wsha=sha(bas);if(![sl.worldPrior,sl.worldFinal].includes(wsha))throw Error('Native world mismatch; stop');
const updated=Buffer.from(bas.toString().replace('native-sprite-stage.js?v=vayeshev-pilot1','native-sprite-stage.js?v=vayeshev-a1-film2'));if(sha(updated)!==sl.worldFinal)throw Error('World hook drift');
const map=JSON.parse(src);if(Object.keys(map).length!==6||Object.keys(sl.files).length!==6)throw Error('Unexpected number of files');
const en=Object.entries(map);for(const [name,v]of en){
 if(!name.match(/^public\/olam-katan\/(runtime\/(cinematic-(mode|score|terrain|native-renderer)|native-sprite-stage)\.js|assets\/animation\/vayeshev-cinematic\/manifest\.json)$/)||sha(v)!==sl.files[name])throw Error('Unexpected source path/digest');
 const p=path.join(target,name);if(exists(p)&&!check(p,sl.files[name])&&!(name.endsWith('native-sprite-stage.js')&&check(p,sl.hostPrior)))throw Error('Refuse to overwrite divergence: '+name)
}
for(const [rel,e]of Object.entries(ml.files)){
 if(!/^(actors|scenery|props|tracks)\/[a-z0-9_-]+\.(webp|mp3)$/i.test(rel))throw Error('Invalid media key');const p=path.join(target,ml.targetDirectory,rel);
 if(!check(p,e.sha256)||statSync(p).size!==e.size)throw Error('Verify/import exact media first: '+rel);
}
if(apply){const atomic=(p,b)=>{if(exists(p)&&sha(read(p))===sha(b))return;mkdir(path.dirname(p),{recursive:true});let tmp=p+'.olam-film-'+process.pid;write(tmp,b,{flag:'wx'});rename(tmp,p)};for(const [n,v]of en)atomic(path.join(target,n),v);atomic(w,updated)}
console.log(apply?'Applied verified revision (idempotent)':'Dry-run passed, no writes',en.length+' source files + cache bust + '+Object.keys(ml.files).length+' locked media');
