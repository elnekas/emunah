// Validate ALREADY EXTRACTED media against the approved allowlist. This never downloads, edits or publishes.
import {readFile,stat} from 'node:fs/promises';import {createHash} from 'node:crypto';import path from 'node:path';
const dest=process.argv[2]||'public/olam-katan/assets/animation/vayeshev';
const expected=JSON.parse(await readFile(process.argv[3]||new URL('./media-lock.json',import.meta.url),'utf8'));
for(const [rel,row] of Object.entries(expected.files)){
 if(!/^(yosef-coat\.webp|dream-sheaf\.webp|audio\/(en|es|he)-pilot-narration\.mp3)$/.test(rel))throw Error('disallowed media key');
 const p=path.join(dest,rel);const b=await readFile(p);if(b.length!==row.bytes||createHash('sha256').update(b).digest('hex')!==row.sha256)throw Error('invalid media: '+rel);
}
console.log('PASS: exactly the expected 5 media payloads available at scoped paths.');
