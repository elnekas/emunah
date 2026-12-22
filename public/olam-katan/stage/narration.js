// Anchor the authored score to the mixed audio. Marks hold [recording, score]
// seconds at each line, silence and blocking cue. Use the inverse when seeking.
export function translate(marks,t,back=false){
 if(!marks)return t;
 const i=+back,j=1-i;
 for(let k=1;k<marks.length;k++){
  const a=marks[k-1],b=marks[k];
  if(t<=b[i])return a[j]+Math.max(0,(t-a[i])/(b[i]-a[i]))*(b[j]-a[j])
 }
 return marks.at(-1)[j]
}

// One audio clock drives the entire English performance. Each director still
// takes local score seconds, including holds for the island's scene changes.
export function parshaClock(takes){
 const chapters=[];
 let duration=0;
 for(let i=1;i<=7;i++){
  const marks=takes[i]?.marks;
  if(!marks?.length)return null;
  chapters.push({i,start:duration,marks});
  duration+=marks.at(-1)[0]
 }
 function at(seconds){
  let chapter=chapters[0];
  for(const next of chapters)if(seconds>=next.start)chapter=next;
  return {aliyah:chapter.i,time:translate(chapter.marks,seconds-chapter.start)}
 }
 return {at,duration,chapters}
}
