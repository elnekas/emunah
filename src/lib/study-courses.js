import calendar from '../../data/courses/jewish-calendar/ledger.json';
import parsha from '../../data/courses/inner-parsha/ledger.json';
export const courses=[parsha,calendar];
export const coursePath=(course,lesson)=>'/courses/'+course+(lesson?'/'+lesson:'');
export const courseDiagram=chapter=>'/visuals/courses/'+chapter.diagram+'.svg';
export const originalAudio=source=>'/functions/publicClassAudio?source='+encodeURIComponent(source);
export function courseScene(chapter,lesson) {
  return {heading:chapter.title,body:chapter.body,image:chapter.art||null,cues:[{at:0,view:'diagram'}],
    diagram:{diagram_url:courseDiagram(chapter),diagram_caption:chapter.alt},
    clip:lesson.source&&Number.isFinite(chapter.start)&&chapter.end>chapter.start?{
      clip_url:originalAudio(lesson.source)+'&section='+encodeURIComponent(chapter.id),
      source_start_seconds:chapter.start,duration_seconds:chapter.end-chapter.start
    }:null};
}
export function courseWatchRows(course,lesson) {
  return lesson.chapters.filter(ch=>Number.isFinite(ch.start)&&ch.end>ch.start).map(ch=>({
    id:ch.id,start:ch.start,end:ch.end,key:coursePath(course.id,lesson.id)+'#'+ch.id,
    isFilm:true,type:'mapped',language:course.language,scene:courseScene(ch,lesson)
  }));
}
export function overlayCourseRows(base,added) {
  if (!added?.length) return base;
  let keep=base.slice();
  for (const b of added) keep=keep.flatMap(a=>{
    if (a.end<=b.start||a.start>=b.end) return [a];
    return [
      a.start<b.start?{...a,end:b.start}:null,
      a.end>b.end?{...a,start:b.end}:null
    ].filter(Boolean);
  });
  return [...keep,...added].sort((a,b)=>a.start-b.start);
}
