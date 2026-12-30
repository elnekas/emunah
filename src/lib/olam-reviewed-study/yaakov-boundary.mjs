// Reviewed Yaakov commentary, bound to its exact verse and private native selector.
const ALLOWED = new Map([
  [
    "yaakov-a38e8def0953d0a2519935",
    "Rashi on Genesis 28:12:1",
    "rashi",
    "Genesis 28:12",
    7,
    false
  ],
  [
    "yaakov-cd9e7bd85679351801144c",
    "Ramban on Genesis 28:12:1",
    "ramban",
    "Genesis 28:12",
    7,
    false
  ],
  [
    "yaakov-46878dc4193f79451ef51a",
    "Sforno on Genesis 28:12:1",
    "sforno",
    "Genesis 28:12",
    7,
    false
  ],
  [
    "yaakov-fa78fbaf8dc5bf0db55125",
    "Ibn Ezra on Genesis 28:12:1",
    "ibn-ezra",
    "Genesis 28:12",
    7,
    false
  ],
  [
    "yaakov-0a9cc26e013a6d6e71855d",
    "Rashi on Genesis 28:15:1",
    "rashi",
    "Genesis 28:15",
    7,
    true
  ],
  [
    "yaakov-ae53adc8156f4918598726",
    "Rashi on Genesis 28:16:1",
    "rashi",
    "Genesis 28:16",
    7,
    true
  ],
  [
    "yaakov-4bd6f8731673616080d23a",
    "Sforno on Genesis 28:17:1",
    "sforno",
    "Genesis 28:17",
    7,
    true
  ],
  [
    "yaakov-bbc0470e8009da8aeeec5d",
    "Rashi on Genesis 32:25:1",
    "rashi",
    "Genesis 32:25",
    8,
    false
  ],
  [
    "yaakov-bb52d4b77221f1c0f1bf54",
    "Ramban on Genesis 32:25:1",
    "ramban",
    "Genesis 32:25",
    8,
    false
  ],
  [
    "yaakov-206288f4b36e0580eb6053",
    "Sforno on Genesis 32:25:1",
    "sforno",
    "Genesis 32:25",
    8,
    false
  ],
  [
    "yaakov-846a61d45adfbb199b7791",
    "Rashi on Genesis 32:25:2",
    "rashi",
    "Genesis 32:25",
    8,
    false
  ],
  [
    "yaakov-ba0e7e0c8844a776d06e16",
    "Rashi on Genesis 32:29:1",
    "rashi",
    "Genesis 32:29",
    8,
    false
  ],
  [
    "yaakov-e4a6bb0c055faaea379158",
    "Rashi on Genesis 32:29:2",
    "rashi",
    "Genesis 32:29",
    8,
    true
  ],
  [
    "yaakov-f6b4e1ece74c1cd69db91d",
    "Sforno on Genesis 32:29:1",
    "sforno",
    "Genesis 32:29",
    8,
    false
  ],
  [
    "yaakov-9d09cabd0b6e30b5cc8e3f",
    "Sforno on Genesis 32:29:2",
    "sforno",
    "Genesis 32:29",
    8,
    false
  ],
  [
    "yaakov-265b7279e276adc39209c5",
    "Rashi on Genesis 33:4:2",
    "rashi",
    "Genesis 33:4",
    8,
    false
  ],
  [
    "yaakov-4527ee1c26c8dcb4c681e0",
    "Ramban on Genesis 33:10:1",
    "ramban",
    "Genesis 33:10",
    8,
    false
  ],
  [
    "yaakov-444c59a884485a67f8b647",
    "Sforno on Genesis 33:10:1",
    "sforno",
    "Genesis 33:10",
    8,
    false
  ],
  [
    "yaakov-0aeb97b0c51cfe0905a32f",
    "Rashi on Genesis 33:11:1",
    "rashi",
    "Genesis 33:11",
    8,
    false
  ],
  [
    "yaakov-093f609ab8dc0c6d064dc8",
    "Rashi on Genesis 48:14:1",
    "rashi",
    "Genesis 48:14",
    12,
    true
  ],
  [
    "yaakov-0fd894bd44d9f835c1d87f",
    "Ibn Ezra on Genesis 48:14:1",
    "ibn-ezra",
    "Genesis 48:14",
    12,
    true
  ],
  [
    "yaakov-1391f0a31c1aa4e9e2662e",
    "Sforno on Genesis 48:14:1",
    "sforno",
    "Genesis 48:14",
    12,
    false
  ],
  [
    "yaakov-2aae058700efdeb4a15693",
    "Or HaChaim on Genesis 48:14:2",
    "ohr-hachaim",
    "Genesis 48:14",
    12,
    false
  ],
  [
    "yaakov-3e06cefbaeb9d36500769e",
    "Or HaChaim on Genesis 48:15:3",
    "ohr-hachaim",
    "Genesis 48:15",
    12,
    false
  ],
  [
    "yaakov-34fffe8cd27022675f2279",
    "Sforno on Genesis 48:15:3",
    "sforno",
    "Genesis 48:15",
    12,
    true
  ],
  [
    "yaakov-3b22253cb9ebf25b3635c0",
    "Sforno on Genesis 48:15:4",
    "sforno",
    "Genesis 48:15",
    12,
    true
  ],
  [
    "yaakov-2e373283160c290a3fbc5b",
    "Rashi on Genesis 48:16:1",
    "rashi",
    "Genesis 48:16",
    12,
    true
  ],
  [
    "yaakov-d89b77b01755acb20c83c4",
    "Rashi on Genesis 48:19:1",
    "rashi",
    "Genesis 48:19",
    12,
    true
  ],
  [
    "yaakov-595c9e3e3b40e0678ad073",
    "Rashi on Genesis 48:20:1",
    "rashi",
    "Genesis 48:20",
    12,
    false
  ],
  [
    "yaakov-c9e0c623db64bb6e34e56c",
    "Ramban on Genesis 48:20:2",
    "ramban",
    "Genesis 48:20",
    12,
    false
  ]
].map(([key,...value])=>[key,value]));
export function isReviewedYaakovComment(e) {
 const row=ALLOWED.get(e.id);if(!row)return false;
 const [canonical,author,verse,stage,mayStudy]=row;
 if(e.personaIds?.length!==1||e.personaIds[0]!=='yaakov'||e.canonicalRef!==canonical||e.ref!==canonical||e.authorId!==author||
    e.verseRef!==verse||e.earliestVerseRef!==verse||e.parshaIds?.length!==1||e.parshaIds[0]!==stage||
    e.candidatePolicy!=='requires-explicit-exact-passage-study; no auto-activation')return false;
 return mayStudy ? (e.usePolicy==='display-and-attributed-context'&&e.studyWindow?.start===verse&&e.studyWindow?.end===verse&&e.browseOnlyWholeLife!==true)
                 : (e.usePolicy==='source-panel-only'&&e.browseOnlyWholeLife===true&&!e.studyWindow);
}

// A matching actorName on a bad route can open ordinary chat, but never selects this shelf.
export function hasYaakovStudyOwner(figure,selectedCharacterId){
 if(figure?.id!=='yaakov')return true;
 return figure.isIndividual===true && figure.archetypeId==='yaakov-esav' && figure.name==='Yaakov' &&
   typeof selectedCharacterId==='string' && selectedCharacterId.toLowerCase()==='yaakov';
}
