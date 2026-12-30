import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loc, normalize, searchKey, validLink} from '../src/lib/torah-lexicon.js';
import {activeStudyArea,withStudyLanguage} from '../src/lib/study-navigation.js';
const data=JSON.parse(readFileSync(new URL('../public/torah-lexicon/entries.json',import.meta.url),'utf8'));
const byId=new Map(data.map(e=>[e.id,e]));
const key='EMU-L26-R060', rec=t=>'/?view=sources&source='+key+(t==null?'':'&t='+t);
const lesson='/courses/jewish-calendar/kislev-chanukah';
const expected={'olam-shanah-nefesh':195.61,'mishkan-pnimi':167.93,melachot:148.99,intercalation:1466.85,'moshes-added-day':1572.8,daat:2063.94,emunah:2746.19,'the-stage':2836.65,'ani-b-metziut':2285.09,hashem:2746.19};
const oral=byId.get('torah-shebeal-peh');
function find(id,href){
 const matches=byId.get(id)?.links.filter(l=>l.href===href)||[];
 assert.equal(matches.length,1,id+' at '+href);return matches[0];
}
test('R060 additions open the original recording at reviewed offsets, with readable labels in both study languages',()=>{
 for(const [id,t] of Object.entries({...expected,[oral.id]:1515.96})){
  const l=find(id,rec(t));assert.equal(l.type,'recording');assert(validLink(l.href));
  for(const lang of ['en','es']){
   const u=new URL(withStudyLanguage(l.href,lang),'https://example.org');
   assert.equal(activeStudyArea(u.pathname,u.search),'sources');
   assert.equal(u.searchParams.get('t'),String(t));assert.equal(u.searchParams.get('source'),key);
   assert.equal(u.searchParams.get('lang'),lang==='en'?null:lang);
   assert(loc(l.label,lang).includes(Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')));
  }
 }
});
test('Oral Torah is discoverable under English, Spanish, transliteration and Hebrew and points to the Calendar example',()=>{
 assert.equal(new Set(data.map(e=>e.id)).size,data.length);
 for(const q of ['Oral Torah','Torá oral','Torah shebe’al peh','תורה שבעל פה']){
  assert(normalize(q).split(' ').every(x=>searchKey(oral).includes(x)),q);
 }
 assert.deepEqual(oral.courses,['calendar']);assert(oral.definition.en&&oral.definition.es&&oral.term.he);
 const l=find(oral.id,lesson+'#declaring-month');
 assert.equal(l.type,'lesson');assert.equal(withStudyLanguage(l.href,'es'),lesson+'?lang=es#declaring-month');
 assert(!('evidence' in oral));assert(!('quote' in oral));
});
test('existing whole-class links and five exact cross-course links survive unaltered',()=>{
 for(const id of ['chanukah','inner-sanctuary'])assert.equal(find(id,rec(null)).type,'recording');
 for(const [id,t] of [['darkness-and-interpretation',486.94],['kiddush-hachodesh',1355.5],['beit-din-authority',1355.5],['light-outward',1766.62],['inner-sanctuary',3059.48]]){
  assert.equal(find(id,lesson+'?t='+t).type,'recording');
 }
 assert(!byId.get('inner-stage').links.some(l=>l.href===rec(2836.65)));
});
