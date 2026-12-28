import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../public/olam-katan/stage/vayechi-local/source/',import.meta.url);
const hashes={
 "vayechi/vayechi_strata_review.glb": "05744fe4517e77e81d9388fbf82d5fcf00514b5829de3021b4f12e9f8dbed6d5",
 "vayechi/books/a1.json": "275c1f294be084f311b7496d20ded23313594663da9941c845d9d53659ec6b6a",
 "vayechi/books/a1-clock.json": "30c10f3a2464ec06fa309f82147b66d9d3c116474bc7aec95c2465e570a9bc48",
 "vayechi/books/a1-voice.txt": "16fd676b791ed4011bf66094e62cc61176a9307009bfd8ead877c5c21f98b333",
 "vayechi/books/a2.json": "1eef5581ab3ed859bade3c006fd22753c2d0029f696d0967233252559b48ffa7",
 "vayechi/books/a2-clock.json": "6509fb6b5042b84576822a3d629ab70e60973bda22ce7215943f48f5c85cf27e",
 "vayechi/books/a2-voice.txt": "bf1035c6ee8ed3191db27bcf192f4f1cbd40437ba4cf70d794f539c199b653ce",
 "vayechi/books/a3.json": "f5e28d31c4dcdf7b9e4576a5a39c7c0df9f9c0c5db4069eecc77c0d5b00f0ad8",
 "vayechi/books/a3-clock.json": "5a5c6f0ef1dd3dfef4d4595ed1e149a40b7fe966219a3c542721f1adcaa93356",
 "vayechi/books/a3-voice.txt": "deea444df6f8be0eeef64a84a26d5953d8023046ce97f93e4cd6e9173e3c1052",
 "vayechi/books/a4.json": "c6a3d700b15ccbd7e9ac095687743b3c18b636296522a70a1ae1213f0ed20322",
 "vayechi/books/a4-clock.json": "23b9a9ade42ba8a2044953f6ba5b8b516b864e92da0a6f09cbda79be1c232e42",
 "vayechi/books/a4-voice.txt": "b0047d720aa6dea46d6b7302423a9e7c5760b5f1fc14f78e93aaf1acbf82d213",
 "vayechi/books/a5.json": "df1525ba98bf93fd4ce4c337db548ca692d5d461afce01ee8c77156db412c0cc",
 "vayechi/books/a5-clock.json": "eb947bbb57763c42052744df6dff221ecd7ce3078d782447b047ff6ff7162528",
 "vayechi/books/a5-voice.txt": "4001e5dc2fd34e8294c34e7890adf199e9936864bccde0181350996481d26450",
 "vayechi/books/a6.json": "ac3d77ac4bf531cf5e1fa6cd23eb396f918281e6b9d1341c8af0f9cc3fb8cd10",
 "vayechi/books/a6-clock.json": "20fff2cd82c6d3d475efef917d6a3dfb67b986ff0f5fcae3273e979eb6af22ed",
 "vayechi/books/a6-voice.txt": "4907f725387bd92d907a5b2073f836baf571e58fdce05dc5d379b8c2117e0a72",
 "vayechi/books/a7.json": "f74622bbdcee6bfce35b1c6d2ceb5ef4f02800f16dc379c7ca9ac2dc47824259",
 "vayechi/books/a7-clock.json": "58f14c6fbeee4cc12b68cc05f1035e71ee4268ce6221cb9d68917d47c4e0fe2b",
 "vayechi/books/a7-voice.txt": "08762a426535651d0f2038d09510cbd8e94aa3bc4a0f1a156af8c62e4e77f2e6",
 "vayechi/voice/a1-chris.mp3": "a1a848dc69b99626a3b4f67d126a1ef5f973f76a630cbe5bae458d0f5b2b7c8f",
 "vayechi/voice/a2-chris.mp3": "6a89f01f8e0a87efa3d22147d7a37c6d08e6182b9b4230358913c23e69dd96a0",
 "vayechi/voice/a3-chris.mp3": "b6720cd75ae2608e1ddfc01ca629b6cb00541e7af61f83e5d50929a715f57da6",
 "vayechi/voice/a4-chris.mp3": "3828ad3cb9e7c232a40c04e2432aebe4b6396b130d1bbdb860acfd8225487f34",
 "vayechi/voice/a5-chris.mp3": "54ee57aa31555b94938bbf526c64bd619aff9e92dfd08d209ac2fdb6bc55ff7a",
 "vayechi/voice/a6-chris.mp3": "562795284a248817c4672589b47dbfbe1d9c82dc965ccc22f0857d981951ae7d",
 "vayechi/voice/a7-chris.mp3": "1fd3bd667ec4b83bfec996ed128ca964a69451fb4f9a8332b4ec96f8597cbcb3",
 "vayechi/art/yosef-royal-covered.png": "f031d22581c094532790982a26373bd2d8e87466f472c01f1bca411881e41150",
 "vayechi/art/elder-yaakov-seated.png": "eb14c3e0f88ee84623d6c57366f4742050b0b5949efe862b2519dd59af0d43e9",
 "vayechi/art/menashe-young-covered.png": "24961d0996d5e5ce23c57c9a6885d72e66f470bd0038c79f94eff8e2fd22b4f5",
 "vayechi/art/ephraim-young-covered.png": "534cea0cf444cb2ba57d125839ec954451a921cec7bf78dae101015e6beb3573",
 "vayechi/art/crossed-tableau-young-covered.png": "f050080fcace8cb0361e2ece9de6e407fa81678b0c486053d937d1c5b5166b84",
 "vayechi/art/yosef-elder-covered.png": "891aff7f383dc97b784045fa0c809a20ff44aa04b91b5a9082e130162cee118a",
 "vayechi/art/covered-review/yehudah.png": "834fcc749275f00a4b3e94477adedf3bd1d76e23db6586772a07f2481b474cce",
 "vayechi/art/neutral-review/reuven.png": "1a645ea1ea88aebe5cc79bb399e50a006035e6f821ec657d47992bff6c1b6b49",
 "vayechi/art/neutral-review/shimon.png": "2a28b6e39ca457ade32daec767f21cec4a39947223e5fff5bd3f21dab5bfbab4",
 "vayechi/art/neutral-review/levi.png": "ae699e3fa0fe896ec9c2cd3d244670f8bb0d6f9ea76882f55fa45e66f0fa6236",
 "vayechi/art/neutral-review/zevulun.png": "5b1a2650574e7224d5bc164153ff53ed9dc8ccfc0d7b9072598a89c58f1baca7",
 "vayechi/art/neutral-review/yissachar.png": "1af5c752f96dd46bad1bb8ed22447eb369547db516f25b10954f072acee140a2",
 "vayechi/art/neutral-review/dan.png": "320bbceba3e50b9a5cf4399bd1b0b23f81ce202e1ae06b2cb684594a6db6eeb8",
 "vayechi/art/neutral-review/gad.png": "6b3aac3e73d4c0d5aa4876060b1c13ccfdf1d2c7545266c36871e263946bbbd2",
 "vayechi/art/neutral-review/asher.png": "1491ba42bda266c688f215e9f78d3dffe1656b356b0afc8f2814a27690853b35",
 "vayechi/art/neutral-review/naftali.png": "e0f8452696d35ac44bda298c7be9e31badc0c667370fd871a07ceb842350720e",
 "vayechi/art/neutral-review/binyamin.png": "bb40f2a06abe8ef7e7b8d693846eb52d49d7c890428fce649c03b0f8324128e8",
 "vayigash/art/pharaoh-idle.png": "cbe31de398670fd18dff200eaa64da8993218eaa9c6c45f7891c012cd87481d0",
 "vayigash/art/yosef-chariot.png": "8bfc0e0c625df9e3f796f531788342832e2b8288c7e9baa1af2d4e1858a776e9"
};
const load=(path)=>readFile(new URL(path,root));


test('Final Vayechi master, exact reviewed cast art, books, clocks and recordings retain source bytes',async()=>{
 for(const [path,want] of Object.entries(hashes))assert.equal(createHash('sha256').update(await load(path)).digest('hex'),want,path);
});

test('Seven cue clocks cover 45 editorial beats',async()=>{
 let total=0;
 for(let n=1;n<8;n++){
  const [book,cues]=await Promise.all([load(`vayechi/books/a${n}.json`).then(JSON.parse),load(`vayechi/books/a${n}-clock.json`).then(JSON.parse)]);
  assert.equal(book.beats.length,cues.length-1);assert.equal(cues[0],0);
  assert.ok(cues.every((t,i)=>Number.isFinite(t)&&(!i||t>cues[i-1])));
  assert.equal(new Set(book.beats.map(b=>b.id)).size,book.beats.length);assert.ok(book.beats.every(b=>b.id&&b.refs));total+=book.beats.length;
 }
 assert.equal(total,45);
});
