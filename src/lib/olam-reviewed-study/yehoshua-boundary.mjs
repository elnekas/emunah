// Derived from the reviewed 11-source cohort, not free-form visitor input.
const ALLOWED = new Map([
 [
  "yehoshua-7961636f987450663cef39",
  "Rashi on Exodus 17:9:1",
  "rashi",
  "Exodus 17:9",
  16,
  false
 ],
 [
  "yehoshua-2801a2c164baaa49d97cb0",
  "Haamek Davar on Exodus 24:13:1",
  "netziv",
  "Exodus 24:13",
  18,
  false
 ],
 [
  "yehoshua-cbb07fc4df57673893f1f0",
  "Sforno on Exodus 33:11:3",
  "sforno",
  "Exodus 33:11",
  21,
  true
 ],
 [
  "yehoshua-bdbdc4cf78f81900ddbc9b",
  "Sforno on Numbers 11:28:1",
  "sforno",
  "Numbers 11:28",
  36,
  false
 ],
 [
  "yehoshua-1957270a01ec0ede03196d",
  "Sforno on Numbers 14:9:2",
  "sforno",
  "Numbers 14:9",
  37,
  false
 ],
 [
  "yehoshua-11193d70a84e711cd45dd1",
  "Haamek Davar on Numbers 27:18:2",
  "netziv",
  "Numbers 27:18",
  41,
  true
 ],
 [
  "yehoshua-fd40ad70eb46972aac6df1",
  "Sforno on Numbers 27:20:1",
  "sforno",
  "Numbers 27:20",
  41,
  true
 ],
 [
  "yehoshua-a5f344782c5d20785b24cc",
  "Haamek Davar on Numbers 27:20:2",
  "netziv",
  "Numbers 27:20",
  41,
  false
 ],
 [
  "yehoshua-63d05901396279e9595853",
  "Rashi on Deuteronomy 31:23:1",
  "rashi",
  "Deuteronomy 31:23",
  52,
  false
 ],
 [
  "yehoshua-dd32bf0900829a2802af18",
  "Sforno on Deuteronomy 31:23:1",
  "sforno",
  "Deuteronomy 31:23",
  52,
  true
 ],
 [
  "yehoshua-c4a913c01c43454d1bb3b0",
  "Sforno on Deuteronomy 34:9:1",
  "sforno",
  "Deuteronomy 34:9",
  54,
  false
 ]
].map(([key,...value])=>[key,value]));
export function isReviewedYehoshuaComment(e) {
 const row=ALLOWED.get(e.id);if(!row)return false;
 const [canonical,author,verse,stage,mayStudy]=row;
 if(e.personaIds?.length!==1||e.personaIds[0]!=='yehoshua'||e.canonicalRef!==canonical||e.ref!==canonical||e.authorId!==author||
    e.verseRef!==verse||e.earliestVerseRef!==verse||e.parshaIds?.length!==1||e.parshaIds[0]!==stage||
    e.candidatePolicy!=='requires-explicit-exact-passage-study; no auto-activation')return false;
 return mayStudy ? (e.usePolicy==='display-and-attributed-context'&&e.studyWindow?.start===verse&&e.studyWindow?.end===verse&&e.browseOnlyWholeLife!==true)
                 : (e.usePolicy==='source-panel-only'&&e.browseOnlyWholeLife===true&&!e.studyWindow);
}
