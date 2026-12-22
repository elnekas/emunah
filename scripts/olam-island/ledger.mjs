// Run once to initialize a ledger. Preserve subsequent decisions with the default check.
import {g as portions} from '../../public/olam-katan/runtime/part-6WPW2R7B.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const path=new URL('../../docs/olam-katan-animation/ISLAND-LEDGER.md',import.meta.url);
const id=n=>'ISLAND-'+String(n).padStart(2,'0');
if(process.argv.includes('--init')){
 const lines=['# Olam Katan island ledger','','One issue per parsha. Vayeshev (09) is the reference build. Its status is independent of public release and device sign-off. All other island builds are open. A summary, a miniature, a stand-in set or a rehearsal recording does not close an issue.','','Use the [build guide](ISLAND-BUILD.md). When taking an issue, add your name, branch, and exact scope to that row. Attach the cue sheet, model hash, timing report, and phone and desktop playback evidence before marking it complete. Keep source notes in the Torah ledger and preserve the calendar and character records.','','| Issue | Parsha | Source range | Status | First work and evidence |','|---|---|---|---|---|'];
 for(const p of portions){
  const next=({9:'[Reference](ISLAND-BUILD.md) · six sets, seven aliyot. Physical iPhone sign-off pending.',10:'Start with Egypt and the camp in Canaan. Verify all seven summaries against the two-setting prototype.',12:'Reuse [existing preparation](native-vayechi/preproduction-docs.json) and [audio inventory](native-vayechi/audio-recovery-docs.json). Reconcile the settings before building.',18:'Check the single Sinai prototype against each scene. Add a sector only if the script changes place.'})[p.id]||'Map '+p.aliyot.length+' summaries to locations, cast, props and movement. Build and test the island.';
  lines.push('| '+id(p.id)+' | '+p.name+' | '+p.ref+' | '+(p.id===9?'REFERENCE':'OPEN')+' | '+next+' |')
 }
 fs.writeFileSync(path,lines.join('\n')+'\n',{flag:'wx'});
}
const rows=fs.readFileSync(path,'utf8').split('\n').filter(l=>l.startsWith('| ISLAND-')).map(l=>l.split('|').map(v=>v.trim()));
assert.equal(rows.length,54);
for(const [i,p] of portions.entries()){
 assert.equal(rows[i][1],id(p.id));assert.equal(rows[i][2],p.name);
 assert(['OPEN','ASSIGNED','REVIEW','REFERENCE','DONE'].includes(rows[i][4]))
}
console.log(rows.length,'islands,',rows.filter(r=>r[4]==='OPEN').length,'open');
