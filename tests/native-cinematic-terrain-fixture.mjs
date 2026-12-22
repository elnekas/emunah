import fs from 'node:fs';
import crypto from 'node:crypto';
const root=new URL('../public/olam-katan/runtime/',import.meta.url);
const src=fs.readFileSync(new URL('part-4MVUQFOT.js',root),'utf8');
const csrc=fs.readFileSync(new URL('part-6WPW2R7B.js',root),'utf8');
const core=await import('data:application/javascript;base64,'+Buffer.from(csrc).toString('base64'));
const aliases=src.match(/import\{([^}]+)\}from"\.\/part-6WPW2R7B\.js"/)[1].split(',').map(x=>x.split(' as '));
const piece=src.slice(src.indexOf('function ot('),src.indexOf('function Jt('));
// Only the native terrain subprogram is invoked. Texture IO replaced locally, not geometry.
core.Ka.prototype.load=function(){return {isTexture:true}};
const Qt=new Function(...aliases.map(x=>x[1]??x[0]),piece+'\nreturn Qt')(...aliases.map(x=>core[x[0]]));
const p=core.g.find(x=>x.id===9),terrain=Qt(p,0);
const rounded=x=>Math.round(x*1e4)/1e4;
function describe(n){return {type:n.type,name:n.name,position:n.position.toArray().map(rounded),scale:n.scale.toArray().map(rounded),visible:n.visible,mesh:!!n.isMesh,geometry:n.geometry?.type,material:n.material?.type,color:n.material?.color?.getHexString?.(),children:n.children.map(describe)}}
if(process.argv[1]&&new URL('file://'+process.argv[1]).href===import.meta.url){console.log('renderer',crypto.createHash('sha256').update(src).digest('hex'),'core',crypto.createHash('sha256').update(csrc).digest('hex'),'floor',terrain.stageFloorY);
for(const [i,n] of terrain.group.children.entries())console.log(i,JSON.stringify(describe(n)).slice(0,1700));}
export {Qt,terrain,p,describe};
