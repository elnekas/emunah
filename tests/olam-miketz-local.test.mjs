import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {miketzLocalEnabled} from '../public/olam-katan/stage/native-stage.js';
import {facingGround,modelUrl,readRelief,sectors} from '../public/olam-katan/stage/miketz-local/kit.js';
const file=await readFile(modelUrl);
const bytes=file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength);
const relief=readRelief(bytes);

test('Miketz is exact opt-in, loopback only',()=>{
 const enabled=uri=>miketzLocalEnabled(new URL(uri));
 for(const host of ['localhost','127.0.0.1','[::1]'])assert.equal(enabled(`http://${host}:8765/?miketzLocal=1`),true);
 for(const uri of ['http://localhost/','http://localhost/?miketzLocal=0','https://ani-mamin.base44.app/?miketzLocal=1','http://localhost.example.test/?miketzLocal=1','http://192.168.1.44/?miketzLocal=1'])assert.equal(enabled(uri),false);
});

test('Miketz exact relief GLB, six meshes and embedded pigment',()=>{
 assert.equal(createHash('sha256').update(file).digest('hex'),'7ba6233e5767403a286567f6d450fae1915da249c0f27194053a2c4441c8ba25');
 assert.equal(relief.parts.length,6);
 assert.equal(relief.parts.reduce((n,p)=>n+p.indices.length/3,0),66782);
 assert.deepEqual([...relief.parts[0].image.slice(0,8)],[137,80,78,71,13,10,26,10]);
 for(const p of relief.parts){assert.equal(p.colors.length,p.positions.length);assert.ok(p.indices.every(x=>x<p.positions.length/3))}
 assert.throws(()=>readRelief(bytes.slice(0,32)),/GLB/);
});

test('Miketz relief floor and each idle sight line',()=>{
 const model=new T.Group();
 for(const p of relief.parts){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p.positions,3));g.setIndex(new T.BufferAttribute(p.indices,1));model.add(new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide})));}
 const ray=new T.Raycaster(), view=new T.Vector3(.124,.476,1).normalize();
 const anchorY=[.200786,.332439];
 for(const [i,s] of sectors.entries()){
  assert.ok(Math.abs(relief.ground(...s.anchor)-anchorY[i])<1e-5);
  model.rotation.y=-s.angle;model.updateMatrixWorld(true);
  for(const [x,z] of s.study){
   const h=facingGround(relief.ground,s.angle,x,z);assert.ok(h>.13&&h<.6);
   ray.set(new T.Vector3(x,3,z),new T.Vector3(0,-1,0));
   const real=ray.intersectObject(model.children[0],false)[0]?.point.y;
   assert.ok(Math.abs(h-real)<1e-5,`native stepped floor: ${s.key}`);
   for(const dx of [-.28,0,.28])for(const dy of [.10,.55,1.1,1.6]){
    ray.set(new T.Vector3(x+dx,h+dy,z),view);
    assert.equal(ray.intersectObjects(model.children,false).length,0,`${s.key} slot ${x}:${z} at ${dx}:${dy}`);
   }
  }
 }
 assert.equal(relief.ground(8,8),null);
});
