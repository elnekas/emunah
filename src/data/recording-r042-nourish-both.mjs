// REVIEW DRAFT: original-clock cues for a classroom application of A09 §7.
// Art is an editorial analogy, not a claim that the spoken class used a tree.
const source='EMU-L26-R042';
const visual={
 id:'R042-NOURISH-BOTH',variant:'imported',url:'/visuals/source-watch/R042-NOURISH-BOTH.svg',
 order:['learn','growth','dignity','talents','together'],
 en:{title:'Nourishing both sides of one person',alt:'One tree with two root systems: physical care on one side, learning and developing abilities on the other; both support the same trunk.'},
 es:{title:'Nutrir las dos partes de una persona',alt:'Un árbol con dos sistemas de raíces: el cuidado físico por un lado, el aprendizaje y el desarrollo de capacidades por el otro; ambos sostienen el mismo tronco.'},
 labels:[
  {id:'learn',x_pct:304/420*100,y_pct:232/300*100,en:'Intellectual challenges',es:'Desafíos intelectuales',detail:{en:'Learning and intellectual challenges nourish the inner life.',es:'El aprendizaje y los desafíos intelectuales nutren la vida interior.'}},
  {id:'growth',x_pct:204/420*100,y_pct:77/300*100,en:'Growth and goals',es:'Desarrollo y metas',detail:{en:'Having goals and continuing to develop also matter.',es:'También importa tener metas y seguir desarrollándose.'}},
  {id:'dignity',x_pct:361/420*100,y_pct:226/300*100,en:'Dignity, not vanity',es:'Dignidad, no vanidad',detail:{en:'The teacher distinguishes dignity and recognition from needing everyone to praise you.',es:'El maestro distingue la dignidad y el reconocimiento de necesitar que todos te alaben.'}},
  {id:'talents',x_pct:364/420*100,y_pct:249/300*100,en:'Develop your talents',es:'Desarrollar tus talentos',detail:{en:'Discover and develop your own abilities.',es:'Descubre y desarrolla tus propias capacidades.'}},
  {id:'together',x_pct:210/420*100,y_pct:195/300*100,en:'Both sides work together',es:'Las dos partes trabajan juntas',detail:{en:'Care for the body and nourish the inner life; neither replaces the other.',es:'Cuida el cuerpo y nutre la vida interior; una parte no sustituye a la otra.'}}
 ]
};
const start=1981.11,end=2030.38,heading=visual.es.title;
const cues=[[1983.83,'learn'],[1989.35,'growth'],[1995.07,'dignity'],[2015.49,'talents'],[2026.44,'together']];
export function draftNourishRow(){
 return {id:'R042-NOURISH-BOTH-198111',start,end,source,key:'A09',lesson:'A09',language:'es',type:'mapped',isFilm:true,heading,
  scene:{heading,explanatory:visual,clip:{duration_seconds:end-start},cues:cues.map(([when,id])=>({at:when-start,highlight:visual.labels.findIndex(x=>x.id===id),view:'diagram'}))}};
}
export function refineR042NourishBoth(sourceKey,rows){
 if(sourceKey!==source)return rows;
 const next=draftNourishRow();
 if(rows.some(row=>row.id===next.id||(row.start<next.end&&row.end>next.start)))return rows;
 return [...rows,next].sort((a,b)=>a.start-b.start);
}
