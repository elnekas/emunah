// Each location owns a permanent piece of land. Widths are relative, independent of the number of aliyot.
const plans={
 9:[
 ['home','Yaakov’s camp',57,'#c4bd61'],
 ['pasture','The pastures',49,'#86b451'],
 ['pit','The pit at Dotan',44,'#d99457'],
 ['road','The caravan road',41,'#e9c277'],
 ['tamar','Yehudah & Tamar',40,'#c48d69'],
 ['egypt','Potiphar’s estate',49,'#8dc59a'],
 ['prison','The royal prison',41,'#8a8393'],
 ['court','Pharaoh’s court',39,'#e7ab57']],
 10:[['court','Egypt',1,'#efbf68'],['home','Yaakov’s camp in Canaan',1,'#95b856']],
 18:[['sinai','At the foot of Sinai',1,'#e2ad6c']]
};
const tau=Math.PI*2;
export const layouts={};
for(const [pid,plan] of Object.entries(plans)){
 const total=plan.reduce((a,b)=>a+b[2],0);
 let edge=-Math.PI*plan[0][2]/total;
 layouts[pid]=plan.map(([key,label,weight,color],i)=>{
   const width=tau*weight/total,angle=edge+width/2;
   edge+=width;
   return {key,label,width,color,angle,i}
 });
}
export function locationFor(i,kind){
 if(i===4)return kind==='road'?'road':'tamar';
 if(i===2&&kind==='road')return 'pasture';
 if(i===3&&kind==='pasture')return 'pit';
 if(kind==='sky')return i===7?'prison':'home';
 return ({grain:'pasture',field:'egypt',vine:'court'})[kind]||kind
}
export const delta=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
export const scale=.395, radius=10.4, footing=7.22;
