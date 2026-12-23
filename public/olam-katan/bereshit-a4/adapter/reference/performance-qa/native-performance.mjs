import {nativeFocusCorners} from '../focus-qa/native-focus.mjs';
import {validateManifest} from '../native-rehearsal.mjs';
export const PERFORMANCE_FOCUS_CAP=4.2;
const ANGLE=Math.PI*.46,ELEV=.48,FRUSTUM=15.2;
const R=[Math.sin(ANGLE),0,-Math.cos(ANGLE)],U=[-Math.cos(ANGLE)*Math.sin(ELEV),Math.cos(ELEV),-Math.sin(ANGLE)*Math.sin(ELEV)];
const finite=a=>Array.isArray(a)&&a.every(Number.isFinite);
const sum=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,n)=>a.map(v=>v*n);
const hold=(reason)=>({ok:false,reason});
const defs=Object.freeze([
 ['B02-parenthood','B02-parenthood',['adam_leather','chavah_leather'],'Genesis 4:1','Outside the garden, Adam and Chavah become parents'],
 ['B02-occupations','B02-occupations',['kayin','ber-field-produce','hevel','ber-flock-sheep'],'Genesis 4:2','Kayin works the earth; Hevel tends sheep'],
 ['B02-occupations-kayin','B02-occupations',['kayin','ber-field-produce'],'Genesis 4:2','Kayin works the earth'],
 ['B02-occupations-hevel','B02-occupations',['hevel','ber-flock-sheep'],'Genesis 4:2','Hevel tends sheep'],
 ['B02-offerings','B02-offerings',['kayin','ber-field-produce','hevel','ber-flock-sheep'],'Genesis 4:3–4','Both bring offerings'],
 ['B02-offerings-kayin','B02-offerings',['kayin','ber-field-produce'],'Genesis 4:3','Both bring offerings'],
 ['B02-offerings-hevel','B02-offerings',['hevel','ber-flock-sheep'],'Genesis 4:4','Hevel’s is accepted'],
 ['B02-downcast','B02-downcast',['kayin'],'Genesis 4:5–7','Kayin’s is not, and his face falls'],
 ['B03-before-cut','B03-before-cut',['kayin','hevel'],'Genesis 4:8','Out in the field'],
 ['B03-cutaway','B03-cutaway',[],'Genesis 4:8','Kayin rises against his brother and kills him'],
 ['B03-aftermath','B03-aftermath',['kayin','ber-flock-sheep'],'Genesis 4:9–12','Hashem asks where Hevel is'],
 ['B03-aftermath-flock','B03-aftermath',['ber-flock-sheep'],'Genesis 4:9','Hashem asks where Hevel is'],
 ['B03-aftermath-kayin','B03-aftermath',['kayin'],'Genesis 4:9–12','and Kayin denies knowing']
].map(([id,parent,assets,ref,anchor])=>Object.freeze({id,parent,assets:Object.freeze(assets),ref,anchor,timing:null})));
const groups=Object.freeze([
 ['B02-parenthood'],['B02-occupations','B02-occupations-kayin','B02-occupations-hevel'],
 ['B02-offerings','B02-offerings-kayin','B02-offerings-hevel'],['B02-downcast'],
 ['B03-before-cut'],['B03-cutaway'],['B03-aftermath','B03-aftermath-flock','B03-aftermath-kayin']
].map(Object.freeze));
export function performanceShot(manifest,id) {
 validateManifest(manifest);
 const d=defs.find(x=>x.id===id);
 if(!d)throw Error('unknown performance shot');
 const p=manifest.shots.find(s=>s.id===d.parent);
 const cast=p.cast.filter(o=>d.assets.includes(o.asset)).map(o=>Object.freeze({...o}));
 if(cast.map(o=>o.asset).join()!==d.assets.join())throw Error('native cast contract changed');
 return Object.freeze({...p,...d,cast:Object.freeze(cast),focus:Object.freeze([...p.focus])});
}
const span=rows=>({left:Math.min(...rows.map(r=>r.left)),right:Math.max(...rows.map(r=>r.right)),bottom:Math.min(...rows.map(r=>r.bottom)),top:Math.max(...rows.map(r=>r.top))});
export function solvePerformanceFocus({manifest,shotId,floorAt,viewport,safe,scope,previous=null}){
 // Host must derive these from actual owned stage + layout; NOT URL or caller-provided data.
 if(scope?.mode!=='performance'||scope?.viewMode!=='stage'||scope.parshaId!==1||scope.aliyahIndex!==3||scope.insightsOpen!==false||scope.controlsHidden!==true||scope.layoutStable!==true)return hold('performance layout not ready');
 const {width:W,height:H}=viewport||{}, {left:x,top:y,width:w,height:h}=safe||{};
 if(!finite([W,H,x,y,w,h])||W<=0||H<=0||w<96||h<96||x<0||y<0||x+w>W+.01||y+h>H+.01||typeof floorAt!=='function')return hold('invalid or very small safe cell');
 let shot;try{shot=performanceShot(manifest,shotId)}catch(e){return hold(e.message)}
 const frameScale=Math.min(w/(H*1.19),h/(H*.9)),k=H*frameScale/FRUSTUM,pad=Math.min(24,.08*Math.min(w,h));
 if(!shot.cast.length){
  if(shot.id!=='B03-cutaway')return hold('unexpected empty shot');
  return {ok:true,empty:true,shotId,shot,target:[...shot.focus],zoom:1.08,frameScale,angle:ANGLE,elevation:ELEV,rects:[]};
 }
 let target=[...shot.focus],rows;
 try {
  for(let i=0;i<8;i++){
   rows=nativeFocusCorners(manifest,shot,o=>floorAt(shot.parent,o),target);
   const b=span(rows);target=sum(target,sum(mul(R,(b.left+b.right)/2),mul(U,(b.bottom+b.top)/2)));
  }
  rows=nativeFocusCorners(manifest,shot,o=>floorAt(shot.parent,o),target);
 }catch(e){return hold(e.message)}
 const b=span(rows),r=Math.max(Math.abs(b.left),Math.abs(b.right)),u=Math.max(Math.abs(b.bottom),Math.abs(b.top));
 const fit=Math.min((w/2-pad)/r,(h/2-pad)/u)/k;
 const human=rows.filter(v=>v.human),props=rows.filter(v=>!v.human),height=v=>v.top-v.bottom;
 const required=Math.max(...rows.map(v=>(v.human?64:24)/(height(v)*k)));
 const goal=human.length?Math.max(Math.min(W<500?106:138,h*.65)/(Math.min(...human.map(height))*k),required):Math.max(Math.min(64,h*.5)/(Math.min(...props.map(height))*k),required);
 const zoom=Math.min(PERFORMANCE_FOCUS_CAP,.97*fit,goal);
 if(!finite([fit,required,goal,zoom])||zoom<.32)return hold('no safe native performance zoom');
 const pp=k*zoom,center=[x+w/2,y+h/2];
 const rects=rows.map(v=>({asset:v.asset,human:v.human,left:center[0]+v.left*pp,right:center[0]+v.right*pp,top:center[1]-v.top*pp,bottom:center[1]-v.bottom*pp}));
 const contained=rects.every(q=>q.left>=x+pad-.001&&q.right<=x+w-pad+.001&&q.top>=y+pad-.001&&q.bottom<=y+h-pad+.001);
 const overlap=rects.some((r,i)=>rects.slice(i+1).some(v=>Math.min(r.right,v.right)-Math.max(r.left,v.left)>.001&&Math.min(r.bottom,v.bottom)-Math.max(r.top,v.top)>.001));
 const readable=rects.every(v=>v.bottom-v.top>=(v.human?64:24)-1e-8);
 return {ok:contained&&!overlap&&readable,reason:!contained?'clipping':overlap?'pair overlap':!readable?'performance readability hold':null,shotId,shot,target,zoom,frameScale,angle:ANGLE,elevation:ELEV,fit,required,minHumanPx:human.length?Math.min(...rects.filter(q=>q.human).map(q=>q.bottom-q.top)):null,minPropPx:props.length?Math.min(...rects.filter(q=>!q.human).map(q=>q.bottom-q.top)):null,contained,overlap,rects,pad};
}
export function planPerformanceFocus(args) {
 const result=[];
 for(const [primary,...fallback] of groups){
  const first=solvePerformanceFocus({...args,shotId:primary});
  const seq=first.ok?[first]:fallback.map(shotId=>solvePerformanceFocus({...args,shotId}));
  if(!seq.length||seq.some(x=>!x.ok))return {ok:false,reason:first.reason,heldGroup:primary,shots:[]};
  result.push(...seq);
 }
 return {ok:true,shots:result,timingStatus:'unmeasured manual rehearsal only'};
}
