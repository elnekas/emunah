// Derived from the reviewed 21-source cohort, not free-form visitor input.
const ALLOWED = new Map([
 [
  "noach-ddbd1818131ec785401536",
  "Rashi on Genesis 5:29:1",
  "rashi",
  "Genesis 5:29",
  1,
  false
 ],
 [
  "noach-577ba14ef84367b32f44db",
  "Sforno on Genesis 5:29:1",
  "sforno",
  "Genesis 5:29",
  1,
  false
 ],
 [
  "noach-048f1148f2e3fea483d46f",
  "Ramban on Genesis 6:8:1",
  "ramban",
  "Genesis 6:8",
  1,
  false
 ],
 [
  "noach-b1376f361232c5f77203cc",
  "Sforno on Genesis 6:8:1",
  "sforno",
  "Genesis 6:8",
  1,
  false
 ],
 [
  "noach-b2857294b17886b9a48c1b",
  "Rashi on Genesis 6:14:1",
  "rashi",
  "Genesis 6:14",
  2,
  false
 ],
 [
  "noach-1c2d0faf26105d1c5ccf05",
  "Rashi on Genesis 6:16:1",
  "rashi",
  "Genesis 6:16",
  2,
  false
 ],
 [
  "noach-e01796a92687a8f983c89e",
  "Rashi on Genesis 6:22:1",
  "rashi",
  "Genesis 6:22",
  2,
  true
 ],
 [
  "noach-eb105d804a082df9b816aa",
  "Ramban on Genesis 6:22:1",
  "ramban",
  "Genesis 6:22",
  2,
  true
 ],
 [
  "noach-204e899174bd31f288a51b",
  "Rashi on Genesis 7:5:1",
  "rashi",
  "Genesis 7:5",
  2,
  true
 ],
 [
  "noach-4345cce749fb955c05c987",
  "Sforno on Genesis 8:7:1",
  "sforno",
  "Genesis 8:7",
  2,
  false
 ],
 [
  "noach-e54775e75ba1da460a3071",
  "Rashi on Genesis 8:7:2",
  "rashi",
  "Genesis 8:7",
  2,
  false
 ],
 [
  "noach-26b7f669cf2e081063c9e6",
  "Rashi on Genesis 8:8:2",
  "rashi",
  "Genesis 8:8",
  2,
  true
 ],
 [
  "noach-beda038991dfbad5ddf3f7",
  "Sforno on Genesis 8:9:1",
  "sforno",
  "Genesis 8:9",
  2,
  true
 ],
 [
  "noach-6e8014bb32a1bf2bedf16b",
  "Ramban on Genesis 8:9:1",
  "ramban",
  "Genesis 8:9",
  2,
  false
 ],
 [
  "noach-36ad4b5c1d8926cd7538f5",
  "Haamek Davar on Genesis 8:9:1",
  "netziv",
  "Genesis 8:9",
  2,
  false
 ],
 [
  "noach-162a4e7fe6189167ba6f1e",
  "Sforno on Genesis 8:13:2",
  "sforno",
  "Genesis 8:13",
  2,
  true
 ],
 [
  "noach-61b407222c9acb6880e7de",
  "Haamek Davar on Genesis 8:14:1",
  "netziv",
  "Genesis 8:14",
  2,
  true
 ],
 [
  "noach-8cd3ccd418848502550962",
  "Sforno on Genesis 9:13:1",
  "sforno",
  "Genesis 9:13",
  2,
  true
 ],
 [
  "noach-cd0c95123934e17ab28bd1",
  "Sforno on Genesis 9:13:2",
  "sforno",
  "Genesis 9:13",
  2,
  false
 ],
 [
  "noach-ebff99fbde148866aaca63",
  "Rashi on Genesis 9:20:2",
  "rashi",
  "Genesis 9:20",
  2,
  false
 ],
 [
  "noach-a27af2272caffccd7c76c9",
  "Ramban on Genesis 9:20:1",
  "ramban",
  "Genesis 9:20",
  2,
  false
 ]
].map(([key,...value])=>[key,value]));
export function isReviewedNoachComment(e) {
 const row=ALLOWED.get(e.id);if(!row)return false;
 const [canonical,author,verse,stage,mayStudy]=row;
 if(e.personaIds?.length!==1||e.personaIds[0]!=='noach'||e.canonicalRef!==canonical||e.ref!==canonical||e.authorId!==author||
    e.verseRef!==verse||e.earliestVerseRef!==verse||e.parshaIds?.length!==1||e.parshaIds[0]!==stage||
    e.candidatePolicy!=='requires-explicit-exact-passage-study; no auto-activation')return false;
 return mayStudy ? (e.usePolicy==='display-and-attributed-context'&&e.studyWindow?.start===verse&&e.studyWindow?.end===verse&&e.browseOnlyWholeLife!==true)
                 : (e.usePolicy==='source-panel-only'&&e.browseOnlyWholeLife===true&&!e.studyWindow);
}

/** The native resolver lets a singleton archetype open normal chat. It does not choose optional study. */
export function hasNoachStudyOwner(figure,selectedCharacterId){
 if(figure?.id!=='noach')return true; // leave every existing profile's route behavior unchanged
 return figure.isIndividual===true&&typeof selectedCharacterId==='string'&&(
   selectedCharacterId===figure.id||(typeof figure.name==='string'&&
   selectedCharacterId.toLowerCase()===figure.name.toLowerCase()&&selectedCharacterId.length>0));
}
