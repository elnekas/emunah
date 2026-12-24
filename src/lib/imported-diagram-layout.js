// Only a diagram's badge may move. Never move the point drawn by its author.
export function badgeLayout(order, labels, width) {
  if (!(width>0)) return null;
  const height=width*5/8,size=Math.min(23,Math.max(16,width*.045)),gap=3,r=size/2;
  const map=new Map(labels.map(n=>[n.id,n])); const used=[];const dots=[];
  for (const id of order){ const pt=map.get(id); if(!pt)continue;
    const ax=pt.x_pct*width/100,ay=pt.y_pct*height/100;
    let found=null;
    const fit=(x,y)=>x>=r&&x<=width-r&&y>=r&&y<=height-r&&used.every(([u,v])=>Math.hypot(x-u,y-v)>=size+gap-1e-5);
    if(fit(ax,ay))found=[ax,ay];
    for(let d=1;!found&&d<=Math.min(60,width/4);d++){for(let i=0;i<24;i++){const a=i*Math.PI/12; const x=ax+d*Math.cos(a),y=ay+d*Math.sin(a);if(fit(x,y)){found=[x,y];break}}}
    const [x,y]=found||[ax,ay];used.push([x,y]);dots.push({id,x:100*x/width,y:100*y/height,ax:pt.x_pct,ay:pt.y_pct,leader:Math.hypot(x-ax,y-ay)>2});
  }
  return {dots,size};
}
export function nextArtistStep(order,selected,dir){const i=order.indexOf(selected);return i<0 ? order[dir<0?order.length-1:0] : order[Math.max(0, Math.min(order.length-1,i+dir))];}
