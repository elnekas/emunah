import test from 'node:test'; import assert from 'node:assert/strict';
import {atlasHref,preferredLocale,verifiedLocales} from '../src/lib/parsha-atlas-release.js';
const valid={schema:1,kind:'emunah.parsha.atlas',revision:'sha256:'+'a'.repeat(64),locales:['es','en','he'],modes:{reader:['es','en','he'],world:['es','en','he']}};
test('only serves the fixed same-origin runtime, preserves language, defaults to detailed reader at Bereshit unless world explicitly chosen',()=>{
 for(const lang of valid.locales){ for(const m of ['reader','world']){
 const u=new URL(atlasHref(lang,m),'https://example.invalid'); assert.equal(u.origin,'https://example.invalid'); assert.equal(u.pathname,'/parsha-atlas/index.html'); assert.equal(u.searchParams.get('from'),'parsha');assert.equal(u.searchParams.get('lang'),lang);assert.equal(u.searchParams.get('atlas'),m==='reader'?'reader':null);assert.equal(u.searchParams.get('entry'),m==='reader'?'parsha:1':null);
 }}assert.throws(()=>atlasHref('../','world'));assert.throws(()=>atlasHref('en','//outside.test'));
});
test('unreleased, invalid and one-mode-only locales do not advertise a dead or misleading destination',()=>{
 assert.deepEqual(verifiedLocales(null),[]);assert.deepEqual(verifiedLocales({...valid,revision:'wip'}),[]);assert.deepEqual(verifiedLocales({...valid,locales:['zz']}),[]);assert.deepEqual(verifiedLocales({...valid,modes:{reader:['es','he'],world:['es','en']}}),['es']);assert.deepEqual(verifiedLocales(valid),['es','en','he']);
 assert.equal(preferredLocale(null,['es','en']),'es');assert.equal(preferredLocale('he',['en','es','he']),'he');assert.equal(preferredLocale('he',['en']),'en');
});
