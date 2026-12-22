import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
test('portable build includes the books, native art and inline editor',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'olam-check-'));
 try{
  const dest=path.join(tmp,'tool.html');
  execFileSync(process.execPath,[path.join(dir,'build.mjs'),dest]);
  const html=fs.readFileSync(dest,'utf8');
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  assert.equal(scripts.length,2);
  new vm.Script(scripts.join('\n'));
  const {assets,books}=JSON.parse(scripts[0].trim().slice('const catalog='.length,-1));
  assert.ok(books.length>=178);
  assert.ok(assets.length>=69);
  assert.ok(assets.every(a=>a.src.startsWith('data:image/png;base64,')&&!a.id.endsWith('_flip')));
  assert.equal(books.filter(b=>b.folder==='10-miketz').length,42);
  assert.ok(books.some(b=>b.props.some(p=>p.id==='yosef-silver-goblet')));
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
});
test('ZIP stores standard CRC32 and a matching central directory',async()=>{
 const src=fs.readFileSync(path.join(dir,'editor.js'),'utf8');
 const zip=vm.runInNewContext(src.slice(src.indexOf('function zip('),src.indexOf('async function pack('))+';zip',{Blob,encode:s=>Buffer.from(s)});
 const buf=Buffer.from(await zip([['art/test.png',Buffer.from('123456789')]]).arrayBuffer());
 assert.equal(buf.readUInt32LE(14),0xcbf43926);
 assert.equal(buf.readUInt32LE(buf.length-22),0x06054b50);
 assert.equal(buf.readUInt32LE(buf.readUInt32LE(buf.length-6)),0x02014b50);
});
