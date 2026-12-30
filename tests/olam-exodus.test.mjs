import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,GLTFLoader,Group} from '../public/olam-katan/stage/exodus/vendor.js';
import {installed,installedFilms,sceneryOnly} from '../public/olam-katan/stage/installed.js';
import {g as parshas} from '../public/olam-katan/runtime/part-6WPW2R7B.js';
const read=name=>readFile(new URL('../public/olam-katan/stage/exodus/'+name,import.meta.url));
const hashes={
 14:'ebaef64846e8712b8e023da4c3378f3da7bc97eb609294e01b27f6196d667403',
 15:'4a88ca9b7cc5cb89c642513954741b7513005a26d0d8f211700a9fdda96f5944'
};
const verse=s=>{const [c,v]=s.split(':').map(Number);return c*1000+v};
for(const id of installedFilms.filter(n=>n>=13))test('Stage '+id+' matches the delivered island, scenes and aliyah boundaries',async()=>{
 assert.ok(installed.includes(id));
 const glb=await read(id+'.glb');
 assert.equal(createHash('sha256').update(glb).digest('hex'),hashes[id]);
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(glb).buffer,'');
 const {frames,slices}=JSON.parse(await read(id+'.json'));
 assert.equal(frames.length,({14:16,15:17})[id]);
 assert.equal(new Set(frames.map(f=>f.id)).size,frames.length);
 assert.deepEqual([...new Set(frames.map(f=>f.aliyah))],[1,2,3,4,5,6,7]);
 const catalog=JSON.parse(await read('cast.json'));
 for(const s of slices)assert.ok(scene.getObjectByName(s.root),s.root);
 for(const f of frames){
  assert.ok(f.title&&f.caption&&f.ref);
  assert.ok(f.panel||slices.some(s=>s.id===f.set));
  const [lo,hi]=parshas[id-1].aliyot[f.aliyah-1].verses.split('–');
  const start=verse(f.ref.split(' ')[1].split(/[–,;-]/)[0]);
  assert.ok(start>=verse(lo)&&start<=verse(hi.includes(':')?hi:lo.split(':')[0]+':'+hi),f.id);
  for(const [name] of f.actors??[])assert.ok(catalog.actors[name],name);
  for(const [,,,name] of f.cast??[])assert.ok(catalog.actors[name],name);
  for(const p of f.props??[]){
   if(Array.isArray(p))assert.ok(catalog.props[p[3]],p[3]);
   else assert.ok((await read('shots15.js')).toString().includes("'"+p+"'"),p);
  }
 }
});


test('Every installed Exodus adapter has an explicit timed-film or study-scenery capability',()=>{
 assert.deepEqual(installedFilms,[10,11,12,14,15]);
 assert.deepEqual(sceneryOnly,[13,16]);
 assert.deepEqual([...installedFilms,...sceneryOnly].sort((a,b)=>a-b),installed);
});

// They are the original artists' geography carried losslessly into a runtime-only pack,
// not the unfinished private review films. Validate actual authored scenery, navigation
// and source boundaries, rather than turning the caption-clock assertion off for them.
const islands={
 13:{
  load:()=>import('../public/olam-katan/stage/shemot-island.js'),
  hash:'1f59a52b2f88943b564a410242bc49c61b034c6eeb12af4e28e3d0216044a537',
  meshes:482,triangles:56631,unlit:482,
  roots:['Shemot_Continuous_Terrain','Shemot_Layered_Cliff','Set_01_Nile_Bank','Set_02_Egyptian_Court','Set_03_Brick_Workyard','Set_04_Egyptian_Household','Set_05_Midian_Well','Set_06_Horeb_Approach','Nile_Fall','Nile_Spring'],
  // Aliyah 5 is still at Horeb. Ex 5:1 belongs to A7, never A5.
  anchors:['1:8','2:3','2:11','3:2','3:16','4:18','5:1'],
  yaw:[-60,0,-120,-300,-300,-240,-60],
  min:[-4.972757816314697,-6.300000190734863,-4.788705825805664],max:[4.558970928192139,3.506269931793213,4.788827419281006]
 },
 16:{
  load:()=>import('../public/olam-katan/stage/beshalach-island.js'),
  hash:'a388cc57a5f75f139a484710576e59e3c68712053bc68e5816c567d95af36b92',
  meshes:294,triangles:28190,
  roots:['Beshalach_Continuous_Terrain','Beshalach_Craggy_Rock_Base','Slice_01_Beshalach_Sea_Passage','Slice_02_Beshalach_Song_Shore','Slice_03_Beshalach_Marah_Elim','Slice_04_Beshalach_Wilderness_Sin','Slice_05_Beshalach_Rephidim','Slice_06_Beshalach_Approach_Shore'],
  anchors:['13:17','14:9','14:15','14:26','15:27','16:11','17:1'],
  yaw:[-300,-300,0,0,-120,-180,-240],
  min:[-4.594043254852295,-7.575230578202278,-4.526859283447266],max:[4.773353099822998,1.9872260093688965,5.2496795654296875]
 }
};
for(const [id,m] of Object.entries(islands).map(([k,v])=>[Number(k),v])){
 test('Stage '+id+' uses the verified runtime geography and all seven native study bearings, without inventing a film',async t=>{
  assert.ok(installed.includes(id)&&sceneryOnly.includes(id)&&!installedFilms.includes(id));
  const glb=await read(id+'-island.glb');
  assert.equal(createHash('sha256').update(glb).digest('hex'),m.hash);
  const parse=()=>new GLTFLoader().parseAsync(Uint8Array.from(glb).buffer,'');
  const {scene}=await parse();
  for(const root of m.roots)assert.ok(scene.getObjectByName(root),root);
  let meshes=0,triangles=0,unlit=0;
  scene.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3;if(o.material.isMeshBasicMaterial)unlit++}});
  assert.equal(meshes,m.meshes);assert.equal(triangles,m.triangles);if(m.unlit!==undefined)assert.equal(unlit,m.unlit);
  const bb=new Box3().setFromObject(scene);
  for(const [actual,expected] of [[bb.min.toArray(),m.min],[bb.max.toArray(),m.max]])actual.forEach((v,i)=>assert.ok(Math.abs(v-expected[i])<1e-6));
  assert.equal(m.anchors.length,7);
  for(const [index,anchor] of m.anchors.entries()){
   const [lo,hi]=parshas[id-1].aliyot[index].verses.split('–');
   assert.ok(verse(anchor)>=verse(lo)&&verse(anchor)<=verse(hi.includes(':')?hi:lo.split(':')[0]+':'+hi),anchor);
  }

  // The actual production adapter must load these exact verified bytes at its expected path.
  t.mock.method(GLTFLoader.prototype,'loadAsync',async function(url){
   assert.equal(url,new URL('../public/olam-katan/stage/exodus/'+id+'-island.glb'+(id===13?'?v=r42':''),import.meta.url).href);
   return parse();
  });
  const ring=new Group(),mini=new Group(),stageGroup=new Group(),original=new Group(),neighborGroup=new Group(),neighborOriginal=new Group();
  mini.scale.setScalar(.215);mini.position.y=.25;ring.add(mini);
  stageGroup.add(original,neighborGroup);neighborGroup.add(neighborOriginal);
  const parsha=parshas[id-1],world={viewMode:'stage',currentParsha:parsha,currentAliyahIndex:0,
   cosmosNodes:Array(54).fill(null),stageGroup,lowPolyStage:{group:original},
   neighborStages:[{group:neighborGroup,parsha,dir:'prev'}]};
  world.cosmosNodes[id-1]={island:ring};
  const {prepare}=await m.load();
  const story=await prepare(world,{ready(){assert.fail('Study geography may not claim a timed film')}});
  const name=kind=>'NativeIsland-'+id+'-'+kind;
  for(let i=0;i<7;i++){
   world.currentAliyahIndex=i;story.frame();
   assert.equal(original.visible,false);
   const active=stageGroup.children.filter(n=>n.name===name('stage'));
   assert.equal(active.length,1);
   assert.equal(active[0].rotation.y,m.yaw[i]*(Math.PI/180));
   assert.equal(active[0].scale.x,1);assert.equal(active[0].visible,true);
   assert.ok(active[0].getObjectByName(m.roots[2]));
  }
  assert.equal(mini.visible,false);
  assert.equal(ring.children.filter(n=>n.name===name('ring')).length,1);
  assert.equal(ring.children.find(n=>n.name===name('ring')).scale.x,.215);
  world.currentParsha=parshas[id];story.frame();
  assert.equal(original.visible,true);assert.equal(neighborOriginal.visible,false);
  const neighbor=neighborGroup.children.find(n=>n.name===name('neighbor'));
  assert.ok(neighbor);neighbor.traverse(n=>assert.equal(n.userData.parshaId,id));
  world.viewMode='olam';story.frame();assert.equal(neighborOriginal.visible,true);assert.equal(mini.visible,false);
  world.currentParsha=parsha;world.viewMode='stage';story.frame();story.detach();
  assert.equal(original.visible,true);assert.ok(!stageGroup.children.some(n=>n.name===name('stage')));
 });
}
