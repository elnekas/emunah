import {locationFor} from './locations.js';
// Story first. Each director returns exactly the cast, prop cues and location for this moment.
const place=s=>s==='dream-field'?'grain':s==='dream-sky'?'sky':s.includes('pit')?'pit':s.includes('prison')?'prison':s.includes('house-field')?'field':s.includes('egypt')?'egypt':s.includes('tamar')?'tamar':/home|house|twin|pledge|homeland/.test(s)?'home':/road|field|enaim/.test(s)?'road':'pasture';
const between=(a,b,t)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
export function direction(i,m,score,lang,t,rest=false,reduced=false){
 const track=m.audio[lang],b=track.beats.find(x=>t<x.visualEnd)||track.beats.at(-1),p=between(b.visualStart,b.visualEnd,t);
 let kind,cast=[],birds=false,drops=false;
 function add(asset,frame,x,z,h,face=1,y=0,lean=0){cast.push({asset,frame,x,z,h,face,y,lean})}
 if(i===7){
 const joseph=(f,x=-1.48)=>add('yosef_prison',f,x,.88,1.85,-1);
 const cup=(f,x=.16)=>add('chief-cupbearer',f,x,.20,1.96);
 const baker=(f,x=1.59)=>add('chief-baker',f,x,.54,1.97);
 kind='prison';
 if(rest||b.id==='custody'||b.id==='faces'){
 joseph(rest?'check-in':p<.22?'idle':p<.57?'check-in':p<.79?'listen':'oversee');
 cup(p<.35?'idle':p<.58?'gesture':'listen');baker(p<.46?'idle':p<.7?'listen':'gesture');
 }else if(b.id==='remember-me'){joseph(p<.23?'listen':p<.63?'check-in':'oversee',-.89);cup(p<.4?'listen':p<.77?'gesture':'idle',.92)}
 else if(b.id==='vine'&&p<.6){
 kind='vine';add('vine',p<.17?'bud':p<.34?'blossom':'ripe',0,0,3.13);
 if(p>.43){add('pharaoh_cup','idle',1.5,1.25,.65);drops=true}
 }else if((b.id==='vine')||(b.id==='birthday'&&p<.76)){
 kind='court';let k=b.id==='vine'?(p-.60)/.4:p/.76;
 add('pharaoh','idle',-1.01,.58,2.25,-1);
 add('chief-cupbearer-court',k<.2?'idle':k<.47?'prepare-cup':'offer-cup',.92,.60,2.02);
 const q=between(.56,.83,k);if(k>.19)add('pharaoh_cup','idle',(k<.47?.77:.4)-.90*q,.75,.36,1,(k<.47?.91:1.1)-q*.05)
 }else if(b.id==='baskets'&&p<.68){
 kind='sky';baker('idle',0);for(let j=0;j<3;j++)add('baker_basket','idle',-.038,.58,.51,1,1.93+j*.325);
 add('baked_food','idle',-.038,.60,.331,1,2.90);birds=p>.22;
 }else if(b.id==='baskets'){baker('idle',.90);joseph('listen',-.90)}
 else joseph(b.id==='forgotten'&&p>.45?'sit':'idle',-.25)
 }else{
 let f=score.composeFrame(m,lang,t,reduced,.5);
 kind=place(f.sector);
 if(i===1&&rest){kind='home';f=score.composeFrame(m,lang,track.beats.find(b=>b.id==='rift').visualStart+2,false,.5)}
 if(i===1&&f.beatId==='report'&&f.actors.some(a=>a.asset==='yaakov'))kind='home';
 if(i===1&&f.beatId==='coat'&&p<.68)f.actors.find(a=>a.id==='yosef').frame=p>.39?'pasture-speak':'pasture-idle';
 let props=f.props.filter(o=>!['canaan-hills','egypt-estate-plain'].includes(o.asset));
 if(i===1&&['rift','response'].includes(f.beatId)){
 const siblings=['reuven','shimon','levi','yehudah','dan','naftali','gad','asher','yissachar','zevulun'];
 for(let k=0;k<10;k++){
 let row=k>=6, x=row?[-2.1,-1.08,1.08,2.1][k-6]:-2.32+.928*k, z=row?1.49:-.47+.10*Math.abs(x);
 let r=p-k*.019;add(siblings[k],r<.08?'idle':r<.28?'listen':r<.56&&k%3===0?'gesture':r<.69?'listen':'idle',x,z,row?1.39:1.32,x<0?-1:1)
 }
 const a=f.actors.find(a=>a.asset==='yosef_coat');add(a.asset,a.frame,0,1.93,1.70,a.face);
 }else if(i===3&&b.id==='stripped-and-cast'){
 // Keep sight of the brothers when the coat changes. The original
 // left/right snap placed Dan and Yosef on exactly the same mark.
 const flanks=[['dan',-2.21,-.92],['naftali',-1.69,.68],['gad',2.21,-.84],['yehudah',1.75,.82]];
 for(const [k,[name,x,z]] of flanks.entries()){
  const at=p-k*.036;
  add(name,at<.18?'idle':at<.41&&k%2===0?'gesture':'listen',x,z,1.38,x<0?-1:1)
 }
 const joseph=f.actors.find(a=>a.asset.startsWith('yosef'));
 if(joseph){
  const descent=between(.54,.71,p);
  if(descent<.98)add(joseph.asset,joseph.frame,0,.44,1.54*(1-descent),joseph.face)
 }
 const coat=props.find(a=>a.asset==='ketonet_pasim');
 if(coat)add(coat.asset,coat.frame,-.66,1.58,.85)
 }else if(i===1&&kind==='grain'){
 let lift=between(.23,.57,p),frames=['upright','lean-15','lean-35','bow-60'];
 add('dream_sheaf',frames[Math.round((1-lift)*3)],0,.32,1.98);
 for(let j=0;j<11;j++){let a=(j+.5)*2*Math.PI/11,r=2.33-.39*between(.5,.75,p),x=r*Math.sin(a);
 add('dream_sheaf',frames[Math.round(3*between(.69+j*.008,.91+j*.008,p))],x,.32-r*Math.cos(a),.86,x<0?1:-1)}
 }else if(i===1&&kind==='sky'){
 let fall=between(.64,.96,p);
 const y=f.actors[0];add(y.asset,y.frame,0,.76,1.71);
 for(let k=0;k<11;k++){let a=(k-5)*.27;add('star','idle',2.75*Math.sin(a),-.43,.38,1,1.90+1.89*Math.cos(a)-.51*fall,-a*.30*fall)}
 for(let k of [-1,1])add(k<0?'sun':'moon','idle',1.38*k,-.35,.82,1,2.24-.48*fall,k*.39*fall)
 }else{
 const a=f.actors;
 for(let [k,o] of a.entries()){
 let {asset,frame,x,z,height,face,lean}=o;
 if(i===1){x*=1.64;z=z*1.1+.70;height*=1.23;if(a.length===1){x=-.1;z=.67;height=2.12}
 if(kind==='pasture'){
 x=({dan:-2.12,naftali:-.85,gad:.85,asher:2.12,yosef_coat:0})[asset]??x;
 z=asset==='yosef_coat'?1.43:['naftali','gad'].includes(asset)?-.64:.33
 }}
 else if(kind==='pit'&&i===3){
 if(asset==='yosef_plain'){x=0;z=.36;height*=Math.max(0,1-between(.45,.67,p));if(height<.04)continue}
 else{x=x<0?-1.83:1.78;z=.46}
 }else if(a.length===1&&!props.length){x=0;z=.72;height*=1.26}
 else if(a.length===2&&!props.length){x=x<0?-1.04:1.04;z=.66;height*=1.22}
 else {x=Math.max(-2.32,Math.min(2.32,x*1.12));z=Math.max(-.72,Math.min(1.94,z+.42));height*=1.07}
 add(asset,frame,x,z,height,face,0,lean)
 }
 for(let o of props){
 let x=o.x,z=o.z,h=o.height;
 if(i===1){x*=1.75;z=1.95;h=.72}
 if(o.asset==='household-outer-garment'){x=1;z=1.25}
 if(o.asset==='ketonet_pasim'&&kind==='pit'){x=-1.6;z=1.2}
 if(o.asset==='bread'&&a.length===0){x=0;z=.6;h=1.2}
 add(o.asset,o.frame,x,z,h,o.face,0,o.lean)
 }
 }
 }
 return {kind,location:locationFor(i,kind),cast,b,progress:p,birds,drops}
}
