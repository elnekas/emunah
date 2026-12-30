import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readingRows,discussId,displayLocator,COPY} from '../src/components/olam-katan/reviewed-reading-model.mjs';
const data=JSON.parse(readFileSync(new URL('../public/olam-katan/reviewed-study-v1/aharon.json',import.meta.url)));
const rows=[...data.entries,...data.relatedReadings],hillel=data.relatedReadings[0];
test('Aharon reader: 20 exact source records visible, only seven selectable for separate study',()=>{
  const available=readingRows(rows,'aharon',true);
  assert.deepEqual(available,rows);
  assert.equal(available.filter(r=>discussId(available,r.id,false,null)===r.id).length,7);
  assert.equal(available.filter(r=>discussId(available,r.id,false,null)===null).length,13);
  for(const key of ['aaron','sarah','moshe'])assert.deepEqual(readingRows(rows,key,true),[]);
  assert.deepEqual(readingRows(rows,'aharon',false),[]);
  for(const r of available){assert.equal(discussId(available,r.id,true,null),null);assert.equal(discussId(available,r.id,false,r.id),null);}
});
test('Hillel, not Aharon, and Avot not Chumash, are named in every supported locale',()=>{
  for(const [l,name] of [['en','Hillel'],['es','Hilel'],['he','הלל']]){
    assert.ok(COPY[l].hillelReading.includes(name));
    assert.ok(displayLocator(hillel,l).startsWith(name));
    assert.ok(displayLocator(hillel,l).endsWith('1:12'));
    assert.ok(displayLocator(rows.find(r=>r.canonicalRef.includes('Leviticus 10:3')),l).endsWith('10:3:1'));
  }
  assert.equal(discussId(readingRows(rows,'aharon',true),hillel.id,false,null),null);
  for(const change of [{speaker:'Aharon'},{authorId:'sarah'},{usePolicy:'display-and-attributed-context'},
    {earliestVerseRef:'Exodus 4:16'}, {verseRef:'Exodus 4:16'}, {id:'arbitrary'}, {kind:'commentary'},
    {browseOnlyWholeLife:false},{parshaIds:['shemot-01']},{canonicalRef:'Pirkei Avot 1:13'},{url:'https://www.sefaria.org/Pirkei_Avot.1.13'}]){
    assert.deepEqual(readingRows([{...hillel,...change}],'aharon',true),[]);
  }
});
