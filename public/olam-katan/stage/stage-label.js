// A non-interactive callout, projected over the current island. Keep the other
// labels in their existing clickable layers, and stay in the actual safe viewfinder.
export function createIslandLabel(world){
 const label=document.createElement('div');
 label.id='native-current-island-label';
 label.hidden=true;
 label.setAttribute('role','status');
 label.setAttribute('aria-live','polite');
 label.setAttribute('aria-atomic','true');
 label.style.cssText=[
  'position:fixed','z-index:6','pointer-events:none','transform:translate(-50%,-100%)',
  'background:var(--mist,rgba(248,252,255,.94))','color:var(--ink,#142b45)',
  'border:1px solid var(--rim,rgba(255,255,255,.7))','border-radius:12px',
  'box-shadow:0 2px 12px rgba(21,48,77,.15)','padding:4px 10px',
  'font:650 12px/1.3 var(--font-ui,system-ui,sans-serif)','max-width:calc(100vw - 16px)',
  'white-space:nowrap','overflow:hidden','text-overflow:ellipsis'
 ].join(';');
 label.dataset.noLocalize='';
 document.body.append(label);
 const point=world.stageGroup.position.clone();
 let lastKey='';
 function hide(){label.hidden=true;lastKey='';}
 function frame(){
  if(world.viewMode!=='stage'||world.flightActive||document.body.hasAttribute('data-native-story')){
   hide();return;
  }
  const p=world.currentParsha,lang=document.documentElement.lang;
  const safe=document.querySelector('.viewfinder-safe-measure')?.getBoundingClientRect();
  const canvas=world.container.getBoundingClientRect();
  if(!safe||safe.width<90||safe.height<30||!p){hide();return;}
  // Project a point above the island's center (kept below header, within safe scene cell).
  point.set(0,3.5,0).project(world.camera);
  if(!Number.isFinite(point.x)||!Number.isFinite(point.y)){hide();return;}
  const name=lang==='he'?(p.hebrew||p.name):p.name;
  const title=lang==='he'?'פרשת '+name:lang==='es'?'Parashá '+name:'Parsha '+name;
  if(label.textContent!==title){label.textContent=title;label.dir=lang==='he'?'rtl':'ltr';}
  label.hidden=false;
  const width=Math.min(safe.width-8,Math.max(65,label.offsetWidth)),height=label.offsetHeight;
  label.style.maxWidth=Math.max(65,safe.width-8)+'px';
  const x=Math.round(Math.max(safe.left+width/2+4,Math.min(safe.right-width/2-4,canvas.left+(point.x*.5+.5)*canvas.width)));
  const y=Math.round(Math.max(safe.top+height+4,Math.min(safe.bottom-3,canvas.top+(-point.y*.5+.5)*canvas.height)));
  // Move a little up when the projected title would cover an existing clickable label.
  const key=[x,y,width,height,safe.top,safe.bottom,title].join(':');
  if(key===lastKey)return;
  const chips=[...document.querySelectorAll('#neighbor-labels-layer button:not(.hidden),#aliyah-labels-layer button:not(.hidden)')]
   .filter(n=>n.offsetWidth&&n.offsetHeight).map(n=>n.getBoundingClientRect());
  const fits=at=>chips.every(b=>x+width/2+3<=b.left||x-width/2-3>=b.right||at+3<=b.top||at-height-3>=b.bottom);
  const tryY=[y,y-height-7,y-2*(height+7),y+height+7,safe.top+height+4]
   .find(at=>at>=safe.top+height+3&&at<=safe.bottom-3&&fits(at));
  label.style.left=x+'px';
  label.style.top=Math.round(tryY??Math.max(safe.top+height+4,y-height-7))+'px';
  lastKey=key;
 }
 return {frame,hide};
}
