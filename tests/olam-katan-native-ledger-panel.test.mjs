import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
import test from 'node:test';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const module = {exports:{}};
const src = readFileSync(new URL('../src/components/olam-katan/LedgerSources.jsx',import.meta.url),'utf8');
const {code} = transformSync(src,{loader:'jsx',format:'cjs',jsx:'transform'});
new Function('require','module','exports',code)(s=>s.endsWith('.css?inline') ? '' : require(s), module,module.exports);
const render = (sources,lang) => renderToStaticMarkup(React.createElement(module.exports.default,{sources,lang}));
const sample={id:'rashi-gen',ref:'Rashi on Genesis',hebrew:'הִנְנִי',url:'https://www.sefaria.org/Rashi_on_Genesis',kind:'commentary',author:'Rashi',version:'Edition A',license:'CC BY',licenseUrl:'https://creativecommons.org/licenses/by/4.0/'};
for (const [lang,title,license,open,dir] of [['en','Sources','License','Read on Sefaria','ltr'],['es','Fuentes','Licencia','Leer en Sefaria','ltr'],['he','מקורות','רישיון','קריאה בספריא','rtl']]) test('collapsed source drawer: '+lang,()=>{
 const html=render([sample,sample],lang);
 for(const s of [title,license,open,sample.hebrew,sample.ref,sample.version,sample.author,'dir="'+dir+'"','lang="he" dir="rtl"']) assert.ok(html.includes(s),s);
 assert.equal((html.match(/<blockquote/g)||[]).length,1);assert.doesNotMatch(html,/<details[^>]*\sopen/);
});
test('blank chat has no drawer; malformed and unsafe citations cannot become links',()=>{
 assert.equal(render(undefined,'en'),'');assert.equal(render([{...sample,hebrew:' '},{...sample,url:'https://www.sefaria.org.example.net/Fake'},{...sample,url:'javascript:alert(1)'}],'he'),'');
 const s=render([{...sample,licenseUrl:'javascript:alert(1)',hebrew:'<script>alert(1)</script>'}],'en');
 assert.ok(s.includes('&lt;script&gt;'));assert.ok(!s.includes('javascript:'));assert.ok(!s.includes('<script>'));
});

test('production kinds retain localized source classification',()=>{
 for (const [locale,kinds] of [['en',['Torah text','Commentary','Author’s work']],['es',['Texto de la Torá','Comentario','Obra del autor']],['he',['פסוקי התורה','פרשנות','חיבור של המחבר']]]) {
  for (const [i,kind] of ['torah','commentary','work'].entries()) assert.ok(render([{...sample,kind}],locale).includes(kinds[i]),locale+' '+kind);
 }
});
