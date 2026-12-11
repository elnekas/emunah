import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { importedA01Diagram as diagram,importedLessonArt,sourceApprovedImportedDiagram } from '../src/data/imported-lesson-assets.js';
import { lessonExplanatoryVisual } from '../src/data/explanatory-visuals.js';
import { sourceIntervals } from '../src/lib/source-watch.js';
const en='How Daat Builds a Logical World',es='Cómo Daat construye un mundo lógico',artEn='Familiar Words and the Search for Clarity',artEs='Palabras familiares y la búsqueda de claridad';
test('the imported art and diagram require the exact published language heading',()=>{
  assert.equal(lessonExplanatoryVisual('A01',2,'en',en),diagram);
  assert.equal(lessonExplanatoryVisual('A01',2,'es',es),diagram);
  assert.equal(lessonExplanatoryVisual('A01',2,'es',en),null);
  assert.equal(lessonExplanatoryVisual('A01',3,'en',en),null);
  assert.ok(existsSync('public'+diagram.url));
  for(const [lang,heading] of [['en',artEn],['es',artEs]]) {
    const art=importedLessonArt('A01',1,lang,heading);
    assert.ok(existsSync('public'+art.url));
    assert.ok(art.portrait && art.alt);
  }
});
test('the T25 clip reuses the diagram only at the reviewed section-level interval',()=>{
  assert.ok(sourceApprovedImportedDiagram(diagram,'T25',887.9,1047.4));
  assert.ok(!sourceApprovedImportedDiagram(diagram,'T25',875,1047.4));
  assert.ok(!sourceApprovedImportedDiagram(diagram,'T28',887.9,1047.4));
  const lesson={lesson_key:'A01',article_markdown_es:`## ${artEs}\n\nPrimer texto.\n\n## ${es}\n\nSegundo texto.`};
  const hit=sourceIntervals('T25',new Map([['A01',lesson]])).find(r=>r.start===887.9 && r.end===1047.4);
  assert.equal(hit?.scene.explanatory,diagram);
  assert.deepEqual(hit.scene.cues,[]);
});

test('A01 reviewed batch uses exact headings and real matching file paths',async()=>{
  const {reviewedA01Diagrams,reviewedA01Placements,reviewedA01Art,reviewedA01Applications}=await import('../src/data/a01-reviewed-assets.js');
  const {explanatoryVisual}=await import('../src/data/explanatory-visuals.js');
  assert.equal(Object.keys(reviewedA01Diagrams).length,9);
  for(const [key,match] of Object.entries(reviewedA01Placements)){
    const ord=Number(key.split(':')[1]);
    for(const lang of ['en','es']){
      const v=lessonExplanatoryVisual('A01',ord,lang,match[lang]);
      assert.equal(v?.id,match.concept);
      assert.ok(existsSync('public'+v.url));
    }
  }
  for(const [ord,match] of Object.entries(reviewedA01Art)){
    assert.ok(existsSync('public'+importedLessonArt('A01',Number(ord),'es',match.es).url));
  }
  for(const [concept,id] of Object.entries(reviewedA01Applications)){
    assert.equal(explanatoryVisual(concept).id,id);
  }
});
