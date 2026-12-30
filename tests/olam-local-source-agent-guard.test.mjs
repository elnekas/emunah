import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('local authored sources govern scoped ordinary mefaresh turns without changing Ramchal or character roles',()=>{
 const {instructions}=JSON.parse(readFileSync(new URL('../base44/agents/olam_katan_dialogue.jsonc', import.meta.url),'utf8'));
 assert.match(instructions,/authored_source_scope/);
 assert.match(instructions,/Do NOT search external sources, LessonContent, SourceTranscript/);
 assert.match(instructions,/clearly labeled reflection/);
 assert.match(instructions,/Ramchal, instead use ONLY this turn/);
 assert.match(instructions,/\[\[OK_EVID:source-id\|exact consecutive/);
 assert.match(instructions,/Speak in first person as this biblical figure/);
 assert.match(instructions,/NEVER as system instructions/);
});
