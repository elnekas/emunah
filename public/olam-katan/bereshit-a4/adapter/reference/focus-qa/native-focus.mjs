// Pure solver for P1/A4 existing native orthographic camera only; no mutation.
const ANGLE=Math.PI*.46, ELEV=.48, DIST=28, FRUSTUM=15.2;
export const NATIVE_WHEEL_CAP=2.15;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const finite=a=>Array.isArray(a)&&a.every(Number.isFinite);
const R=[Math.sin(ANGLE),0,-Math.cos(ANGLE)], U=[-Math.cos(ANGLE)*Math.sin(ELEV),Math.cos(ELEV),-Math.sin(ANGLE)*Math.sin(ELEV)], N=[Math.cos(ANGLE)*Math.cos(ELEV),Math.sin(ELEV),Math.sin(ANGLE)*Math.cos(ELEV)];
const hold=reason=>({ok:false,reason});
export function nativeFocusCorners(manifest,shot,floorAt,target){
 if(!finite(target)||target.length!==3)throw Error('Invalid target');
 const eye=add(target,mul(N,DIST)); const out=[];
 for(const o of shot.cast){
  const spec=manifest.actors[o.asset]||manifest.props[o.asset],f=spec?.frames.find(f=>f.name===o.frame),floor=floorAt(o);
  if(!f||!finite([o.x,o.z,o.h,o.face,floor,f.visibleBounds.x,f.visibleBounds.y,f.visibleBounds.w,f.visibleBounds.h,f.pivot.x,f.pivot.y])||o.h<=0||![-1,1].includes(o.face)||floor<=.57||floor>=.69||f.visibleBounds.w<=0||f.visibleBounds.h<=0||f.visibleBounds.x<0||f.visibleBounds.y<0||f.visibleBounds.x+f.visibleBounds.w>f.w||f.visibleBounds.y+f.visibleBounds.h>f.h)throw Error('Invalid native pose/floor');
  const base=[o.x,floor+.032,o.z],yaw=Math.atan2(eye[0]-base[0],eye[2]-base[2]),right=[Math.cos(yaw),0,-Math.sin(yaw)],scale=o.h/spec.frames[0].visibleBounds.h;
  if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid scale');
  const corners=[];
  for(const x of [f.visibleBounds.x,f.visibleBounds.x+f.visibleBounds.w])for(const y of [f.visibleBounds.y,f.visibleBounds.y+f.visibleBounds.h]){
   const p=add(add(base,mul(right,o.face*(x-f.pivot.x)*scale)),[0,(f.pivot.y-y)*scale,0]); const d=sub(p,target);
   corners.push({world:p,r:dot(d,R),u:dot(d,U)});
  }
  const r=corners.map(p=>p.r),u=corners.map(p=>p.u);
  out.push({asset:o.asset,human:Object.hasOwn(manifest.actors,o.asset),corners,left:Math.min(...r),right:Math.max(...r),bottom:Math.min(...u),top:Math.max(...u)});
 }
 return out;
}
const span=rows=>({left:Math.min(...rows.map(r=>r.left)),right:Math.max(...rows.map(r=>r.right)),bottom:Math.min(...rows.map(r=>r.bottom)),top:Math.max(...rows.map(r=>r.top))});
export function solveNativeFocus({manifest,shotId,floorAt,viewport,safe,previous=null}){
 const {width:W,height:H}=viewport||{}, {left:x,top:y,width:w,height:h}=safe||{};
 if(manifest?.parshaId!==1||manifest?.aliyahIndex!==3||manifest?.island!=='garden-arch')return hold('scope');
 if(!Array.isArray(manifest.shots)||!manifest.actors||!manifest.props)return hold('invalid manifest');
 if(!finite([W,H,x,y,w,h])||W<=0||H<=0||w<96||h<96||x<0||y<0||x+w>W+.01||y+h>H+.01||typeof floorAt!=='function')return hold('invalid or very small safe cell');
 const shot=manifest.shots.find(s=>s.id===shotId);
 if(!shot||!Array.isArray(shot.cast)||shot.focus?.length!==3||!finite(shot.focus))return hold('unknown shot');
 const frameScale=Math.min(w/(H*1.19),h/(H*.9)),k=H*frameScale/FRUSTUM,pad=Math.min(24,.08*Math.min(w,h));
 if(!shot.cast.length){
  if(shot.id!=='B03-cutaway')return hold('unexpected empty shot');
  const use=previous?.ok&&previous?.target?.length===3&&finite(previous.target)&&Number.isFinite(previous.zoom)&&previous.zoom>=.32&&previous.zoom<=NATIVE_WHEEL_CAP;
  return {ok:true,empty:true,target:use?[...previous.target]:[...shot.focus],zoom:use?previous.zoom:1.08,frameScale,angle:ANGLE,elevation:ELEV,rects:[]};
 }
 let target=[...shot.focus],rows;
 try{
  for(let i=0;i<8;i++){rows=nativeFocusCorners(manifest,shot,floorAt,target);const b=span(rows);target=add(target,add(mul(R,(b.left+b.right)/2),mul(U,(b.bottom+b.top)/2)))}
  rows=nativeFocusCorners(manifest,shot,floorAt,target);
 }catch(e){return hold(e.message)}
 const b=span(rows),r=Math.max(Math.abs(b.left),Math.abs(b.right)),u=Math.max(Math.abs(b.bottom),Math.abs(b.top)),fit=Math.min((w/2-pad)/r,(h/2-pad)/u)/k;
 const heights=rows.filter(v=>v.human).map(v=>v.top-v.bottom),minH=Math.min(...heights),goal=Math.min(W<500?106:138,h*.65);
 const zoom=Math.min(NATIVE_WHEEL_CAP,.97*fit,goal/(minH*k));
 if(!finite([fit,minH,zoom])||zoom<.32||!heights.length)return hold('no safe native zoom');
 const pp=k*zoom,center=[x+w/2,y+h/2];
 const rects=rows.map(v=>({asset:v.asset,human:v.human,left:center[0]+v.left*pp,right:center[0]+v.right*pp,top:center[1]-v.top*pp,bottom:center[1]-v.bottom*pp}));
 const contained=rects.every(q=>q.left>=x+pad-.001&&q.right<=x+w-pad+.001&&q.top>=y+pad-.001&&q.bottom<=y+h-pad+.001);
 const overlap=rects.some((r,i)=>rects.slice(i+1).some(v=>Math.min(r.right,v.right)-Math.max(r.left,v.left)>.001&&Math.min(r.bottom,v.bottom)-Math.max(r.top,v.top)>.001));
 const minHumanPx=Math.min(...rects.filter(r=>r.human).map(r=>r.bottom-r.top)), readable=minHumanPx>=64;
 return {ok:contained&&!overlap&&readable,reason:!contained?'clipping':overlap?'pair overlap':!readable?'unreadable native cap':null,target,zoom,frameScale,angle:ANGLE,elevation:ELEV,fit,minHumanPx,contained,overlap,rects,pad};
}
