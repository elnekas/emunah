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
