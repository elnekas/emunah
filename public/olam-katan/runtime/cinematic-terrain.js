// Native Vayeshev full-aliyah film mask. Audited against exact native Qt(A1).
// Only direct terrain-root visibility is borrowed. No scene/geometry replacements,
// camera changes, parenting, positions, materials, resources, or other ownership.
export const NATIVE_TERRAIN_REVISION = Object.freeze({
 rendererSha256:'e4617df2e02b744315af78e72cfcd1d8b1beaa118f86e7e1751ccb132aef60fa',
 coreSha256:'4076f2da71a362e628a421859c00a92c38db0008748914e9d1be60b79c5666ef',
 parshaId:9,aliyahIndex:0,rootCount:11,floor:.22
});
const near=(x,y,tol=.005)=>Number.isFinite(x)&&Math.abs(x-y)<=tol;
const xyz=(n,v,ytol=.005)=>!!n?.position&&near(n.position.x,v[0])&&near(n.position.y,v[1],ytol)&&near(n.position.z,v[2]);
const scale=(n,s)=>!!n?.scale&&near(n.scale.x,s)&&near(n.scale.y,s)&&near(n.scale.z,s);
const mesh=(n,geo,count,mat,color,pos,name='')=>!!(n?.isMesh&&n.type==='Mesh'&&n.name===name&&n.children?.length===0&&n.geometry?.type===geo&&n.geometry?.attributes?.position?.count===count&&n.material?.type===mat&&(color===null||n.material.color?.getHexString?.()===color)&&xyz(n,pos));
const group=(n,pos,count,ytol=.005)=>!!(n?.type==='Group'&&n.children?.length===count&&xyz(n,pos,ytol));
const cloudPos=[[-3.2,4.7,-2.6],[.4,5.2,-3.5],[3.6,4.5,-2]],cloudScale=[1.15,.95,1.35];
const cloudChildren=[[-.7,0,0],[-.2,.24,.08],[.38,.16,-.05],[.85,-.02,.06]];
const palmChildren=[[.42,1.52,0],[.23,1.52,.3291],[-.15,1.52,.3291],[-.34,1.52,0],[-.15,1.52,-.3291],[.23,1.52,-.3291]];
function platform(n){return group(n,[0,0,0],2)&&scale(n,1)&&mesh(n.children[0],'BufferGeometry',1212,'MeshStandardMaterial','cfa070',[0,-1.4,0])&&mesh(n.children[1],'BufferGeometry',852,'MeshStandardMaterial','deb882',[0,.14,0])}
function cloud(n,i){return group(n,cloudPos[i],4,.15)&&scale(n,cloudScale[i])&&n.children.every((c,j)=>mesh(c,'IcosahedronGeometry',240,'MeshStandardMaterial','f8fafc',cloudChildren[j]))}
function basin(n){return group(n,[2.65,-.4,2.05],3)&&mesh(n.children[0],'BufferGeometry',180,'MeshStandardMaterial','efe0be',[0,-.63,0])&&mesh(n.children[1],'BoxGeometry',80,'MeshPhysicalMaterial','22c7b8',[0,0,0])&&mesh(n.children[2],'PlaneGeometry',4,'MeshBasicMaterial','c4f8f5',[0,.465,0])}
function waterfall(n){return group(n,[2.65,-.02,3.05],3)&&mesh(n.children[0],'PlaneGeometry',55,'ShaderMaterial',null,[0,-1.375,0])&&mesh(n.children[1],'BufferGeometry',108,'MeshStandardMaterial','8ae3f0',[0,-2.7,.14])&&mesh(n.children[2],'TorusGeometry',119,'MeshStandardMaterial','ffffff',[0,-2.63,.14])}
function pit(n){return group(n,[0,0,0],2)&&mesh(n.children[0],'CylinderGeometry',52,'MeshStandardMaterial','4a3c35',[-1.1,.1,-.5])&&mesh(n.children[1],'TorusGeometry',91,'MeshStandardMaterial','bfa07e',[-1.1,.26,-.5])}
function palm(n,side){
 const p=side==='right'?[2.8,.18,-1.5]:[-2.9,.18,-1.7];
 return group(n,p,7)&&scale(n,side==='right'?1.1:.95)&&mesh(n.children[0],'TubeGeometry',63,'MeshStandardMaterial','a67549',[0,0,0])&&n.children.slice(1).every((c,i)=>mesh(c,'ConeGeometry',19,'MeshStandardMaterial','4da85b',palmChildren[i]))
}
function laterEgypt(n){return mesh(n,'BoxGeometry',24,'MeshStandardMaterial','c7a889',[.6,1.12,-1.35])}
function coatContainer(n){
 if(!group(n,[0,0,0],1))return false;
 const c=n.children[0],card=c?.children?.[0],shadow=c?.children?.[1];
 // Native flat props wrapper is loaded via Dw; route-specific URL is part of the signature.
 return group(c,[1.85,.22,-.45],2)&&c.userData?.isBillboard===true&&String(c.userData.spriteUrl||'').replace(/^\.\//,'')==='assets/props/ketonet_pasim.png'&&mesh(card,'PlaneGeometry',4,'MeshBasicMaterial','ffffff',[0,0,0],'cutoutCard')&&mesh(shadow,'CircleGeometry',22,'MeshBasicMaterial','1e3545',[0,.02,0])
}
function eligible(world,terrain,parent){
 return !!(world&&world.viewMode==='stage'&&world.currentParsha?.id===9&&world.currentAliyahIndex===0&&world.lowPolyStage===terrain&&terrain?.group===parent&&parent?.parent===world.stageGroup&&near(terrain.stageFloorY,.22))
}
function signatures(roots){
 if(roots?.length!==11)return 'native terrain root count changed';
 const tests=[
  ['left cloud',n=>cloud(n,0)],['middle cloud',n=>cloud(n,1)],['right cloud',n=>cloud(n,2)],
  ['actual platform',platform],['water basin',basin],['waterfall',waterfall],['later pit',pit],
  ['right palm',n=>palm(n,'right')],['left palm',n=>palm(n,'left')],['later Egyptian cube',laterEgypt],
  ['coat wrapper',coatContainer]
 ];
 for(let i=0;i<tests.length;i++)if(!tests[i][1](roots[i]))return 'native terrain signature changed: '+tests[i][0];
 return '';
}
export function createTerrainMask(world,{keepPalms=true}={}){
 const terrain=world?.lowPolyStage,parent=terrain?.group;
 const roots=parent?.children?.slice()??[];
 let reason=!eligible(world,terrain,parent)?'not the exact native Vayeshev A1 stage':signatures(roots);
 if(!reason&&roots[3].visible!==true)reason='native platform is not visible';
 const keep=new Set(keepPalms?[3,7,8]:[3]);
 let active=false,closed=!!reason;
 const snapshots=new Map();
 function restore(){
  if(closed&&!active)return;
  // Restore only visibility properties that the mask itself borrowed. Keep roots
  // and every descendant untouched, and do not force any native object visible.
  for(const [node,visible]of snapshots)node.visible=visible;
  snapshots.clear();active=false;closed=true;
 }
 function apply(){
  if(closed)return false;
  if(!eligible(world,terrain,parent)||parent.children.length!==roots.length||!roots.every((n,i)=>parent.children[i]===n)){
   reason='native terrain instance/topology changed during film';restore();return false;
  }
  // Revalidate signatures each frame: native cloud y motion and animated later
  // group scales remain allowed, but an altered known platform/prop never slips by.
  const drift=signatures(roots);if(drift){reason=drift;restore();return false}
  if(!active){roots.forEach((node,i)=>{if(!keep.has(i))snapshots.set(node,node.visible)});active=true}
  for(const [node]of snapshots)node.visible=false;
  return true;
 }
 return {get valid(){return !closed&&!reason},get reason(){return reason},apply,restore};
}
