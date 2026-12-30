// Derived from the reviewed 16-source cohort, not free-form visitor input.
const ALLOWED = new Map([
 [
  "yehudah-a9b520a82189d1157330ef",
  "Rashi on Genesis 38:1:1",
  "rashi",
  "Genesis 38:1",
  9,
  false
 ],
 [
  "yehudah-328eb7a1e37c63de95e7ed",
  "Rashi on Genesis 38:11:1",
  "rashi",
  "Genesis 38:11",
  9,
  false
 ],
 [
  "yehudah-8e76d8833120a88ccaa910",
  "Sforno on Genesis 38:23:1",
  "sforno",
  "Genesis 38:23",
  9,
  true
 ],
 [
  "yehudah-6b810add0c60f05e68a695",
  "Rashi on Genesis 38:23:3",
  "rashi",
  "Genesis 38:23",
  9,
  false
 ],
 [
  "yehudah-a3a9f7e960c79004eb0e4e",
  "Haamek Davar on Genesis 43:8:2",
  "netziv",
  "Genesis 43:8",
  10,
  true
 ],
 [
  "yehudah-ce1765fe674ce97d620cb4",
  "Haamek Davar on Genesis 43:9:2",
  "netziv",
  "Genesis 43:9",
  10,
  true
 ],
 [
  "yehudah-07b20b7af87416ca741e6e",
  "Sforno on Genesis 44:16:4",
  "sforno",
  "Genesis 44:16",
  10,
  false
 ],
 [
  "yehudah-1f99a71db690793a32dbfa",
  "Sforno on Genesis 44:18:2",
  "sforno",
  "Genesis 44:18",
  11,
  true
 ],
 [
  "yehudah-35f3ee76fff5ce5689c9f8",
  "Sforno on Genesis 44:18:4",
  "sforno",
  "Genesis 44:18",
  11,
  true
 ],
 [
  "yehudah-98a0a3daf5c7d5e70ad779",
  "Haamek Davar on Genesis 44:18:2",
  "netziv",
  "Genesis 44:18",
  11,
  false
 ],
 [
  "yehudah-8e3bc700251f2194f175af",
  "Rashi on Genesis 46:28:1",
  "rashi",
  "Genesis 46:28",
  11,
  true
 ],
 [
  "yehudah-23b092a6e31895de6d04a3",
  "Rashi on Genesis 46:28:2",
  "rashi",
  "Genesis 46:28",
  11,
  false
 ],
 [
  "yehudah-544c454605f519dc0d97d7",
  "Sforno on Genesis 46:28:1",
  "sforno",
  "Genesis 46:28",
  11,
  true
 ],
 [
  "yehudah-ae369199449efdcb9088bf",
  "Rashi on Genesis 49:8:1",
  "rashi",
  "Genesis 49:8",
  12,
  false
 ],
 [
  "yehudah-f4cd57dee0d692353f413e",
  "Haamek Davar on Genesis 49:8:1",
  "netziv",
  "Genesis 49:8",
  12,
  false
 ],
 [
  "yehudah-ca3b8aca78d7e2fcbd0f60",
  "Rashi on Genesis 49:9:3",
  "rashi",
  "Genesis 49:9",
  12,
  false
 ]
].map(([key,...value])=>[key,value]));
export function isReviewedYehudahComment(e) {
 const row=ALLOWED.get(e.id);if(!row)return false;
 const [canonical,author,verse,stage,mayStudy]=row;
 if(e.personaIds?.length!==1||e.personaIds[0]!=='yehudah'||e.canonicalRef!==canonical||e.ref!==canonical||e.authorId!==author||
    e.verseRef!==verse||e.earliestVerseRef!==verse||e.parshaIds?.length!==1||e.parshaIds[0]!==stage||
    e.candidatePolicy!=='requires-explicit-exact-passage-study; no auto-activation')return false;
 return mayStudy ? (e.usePolicy==='display-and-attributed-context'&&e.studyWindow?.start===verse&&e.studyWindow?.end===verse&&e.browseOnlyWholeLife!==true)
                 : (e.usePolicy==='source-panel-only'&&e.browseOnlyWholeLife===true&&!e.studyWindow);
}
