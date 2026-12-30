// These seven reversible, explicitly selected author readings are the complete
// Aharon study allowlist. The other exact-edition bindings never enter chat.
const STUDY = new Map([
 ['Rashi on Exodus 4:16:2','Exodus 4:16'],
 ['Sforno on Exodus 4:27:1','Exodus 4:27'],
 ['Rashi on Exodus 7:2:1','Exodus 7:2'],
 ['Rashi on Leviticus 9:22:1','Leviticus 9:22'],
 ['Rashi on Numbers 6:23:3','Numbers 6:23'],
 ['Rashi on Numbers 8:3:1','Numbers 8:3'],
 ['Sforno on Numbers 17:13:1','Numbers 17:13']
]);
export function isReviewedAharonComment(e) {
 const expected=STUDY.get(e.canonicalRef);
 return e.candidatePolicy==='requires-explicit-exact-passage-study; no auto-activation' &&
    e.earliestVerseRef===e.verseRef &&
    (expected ? (e.usePolicy==='display-and-attributed-context'&&expected===e.verseRef&&
      e.studyWindow?.start===expected&&e.studyWindow?.end===expected&&!e.browseOnlyWholeLife)
      : e.usePolicy==='source-panel-only' && !e.studyWindow);
}
// There is no canonical Torah cursor for Hillel's retrospective teaching.
// Do not synthesize one from the thematic association with Numbers 20:29.
export function isReviewedHillel(e,rows) {
 return e?.id==='aharon-b5ee89e2e2f7819f2081d2'&&e.personaIds?.length===1&&e.personaIds[0]==='aharon'&&
    e.kind==='related-reading'&&e.evidenceRole==='later-teaching-about-subject'&&e.evidenceType==='rabbinic-teaching'&&
    e.usePolicy==='source-panel-only'&&e.browseOnlyWholeLife===true&&e.verseRef===null&&e.earliestVerseRef===null&&
    Array.isArray(e.parshaIds)&&!e.parshaIds.length&&!e.studyWindow&&
    e.authorId==='avot'&&e.work==='Pirkei Avot'&&e.speaker==='Hillel'&&e.canonicalRef==='Pirkei Avot 1:12'&&
    e.url==='https://www.sefaria.org/Pirkei_Avot.1.12'&&e.version==='Mishnah, ed. Romm, Vilna 1913'&&
    e.license==='Public Domain'&&e.excerptPart===1&&e.excerptParts===1&&typeof e.hebrew==='string'&&
    e.hebrew.includes('הלל אומר')&&e.origin?.textSha256==='7ff7f8b4b0e2ab92f90cd171cf6c291a454f7ef107085e1e73837857df8d7262'&&
    e.relatedReadingRef==='Rashi on Numbers 20:29:2'&&rows.some(x=>x.canonicalRef===e.relatedReadingRef&&x.browseOnlyWholeLife===true&&x.usePolicy==='source-panel-only');
}
