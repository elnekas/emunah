import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { waitUntil } from 'base44:runtime';

// Source-grounded chapter visuals: draft -> independent review against the chapter text, the
// conceptual ledger (TeachingBeat) and the original transcripts (SourceChunk) -> machine checks.
// Stages: "en" (design + review), "es" (faithful Spanish adaptation), "images" (generate missing plates).

// Default model keeps the review affordable; pass `model` to use a premium reviewer for a lesson.
const REVIEW_MODEL = undefined;
const MIN = { analogy: 2, contrast: 2, chain: 2, stages: 3, branches: 2, facets: 3, levels: 2 };
const MAX = { analogy: 4, contrast: 4, chain: 5, stages: 6, branches: 3, facets: 6, levels: 5 };
const ROWS = ['analogy', 'contrast', 'stages', 'facets', 'levels'];
const STYLE = 'Modern ethereal editorial illustration with sophisticated contemporary composition, luminous layered watercolor washes, crisp hand-drawn linework, warm parchment, mineral gold, coral, indigo and turquoise accents, soft cinematic global illumination, atmospheric depth, elegant negative space, museum-quality fine art. Wide landscape 16:9 composition with the main subject clearly readable in the center third. No written words, no letters, no numbers. Never depict God as a person, face, hand, eye or figure; no halos, no symbols of other religions. Do not depict a temple, Jerusalem, columns, courtyards or monumental religious architecture unless the scene explicitly requires it.';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) { const k = next++; out[k] = await fn(items[k], k); }
  }));
  return out;
}

const norm = (s) => String(s || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`#>]/g, '').replace(/[“”«»„"]/g, '"').replace(/[‘’´']/g, "'").replace(/[—–-]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
const tokens = (s) => norm(s).split(/[^\p{L}\p{N}']+/u).filter(Boolean);
const STOP = new Set('the and that this with from have they them their what which when where there been were will would could should does into onto only also than then very more most some such each every other about over under after before because while through upon itself himself being these those your here just much many like even ever never are was has had not but for all any can may our out who how why one para como pero porque cuando donde desde hasta sobre entre este esta estos estas todo toda todos todas cada otro otra otros otras solo también más menos muy sin con del las los una uno unos unas que quien cual sus nos les ser estar hay fue son está están puede tiene hace'.split(' '));
const content = (s) => tokens(s).filter((w) => w.length > 3 && !STOP.has(w));
const findPara = (blocks, q0) => {
  const q = norm(q0).replace(/^["'.,;:\-\s]+|["'.,;:\-\s]+$/g, '');
  if (q.length < 12 || /\.\.\.|…/.test(q)) return -1;
  return blocks.findIndex((b) => norm(b).includes(q));
};
const fuzzyPara = (blocks, q0) => {
  const ws = content(q0);
  if (ws.length < 4) return -1;
  let best = -1, score = 0;
  blocks.forEach((b, k) => { const set = new Set(tokens(b)); const s = ws.filter((w) => set.has(w)).length / ws.length; if (s > score) { score = s; best = k; } });
  return score >= 0.8 ? best : -1;
};
const anchor = (blocks, q) => { const p = findPara(blocks, q); return p >= 0 ? p : fuzzyPara(blocks, q); };
const lexicon = (blocks) => {
  const words = new Set(blocks.flatMap(tokens));
  return { words, stems: new Set([...words].filter((w) => w.length >= 5).map((w) => w.slice(0, 5))) };
};
const grounded = (text, lex) => {
  const ws = content(text);
  if (!ws.length) return true;
  return ws.filter((w) => lex.words.has(w) || (w.length >= 5 && lex.stems.has(w.slice(0, 5)))).length / ws.length >= 0.6;
};

function finalize(f, blocks, check) {
  if (!f || !MIN[f.kind]) return null;
  const lex = lexicon(blocks);
  let steps = (f.steps || []).map((s) => ({
    primary: String(s.primary || '').trim(), secondary: String(s.secondary || '').trim(),
    connector: f.kind === 'chain' ? String(s.connector || '').trim() : '', quote: s.quote, p: anchor(blocks, s.quote),
  })).filter((s) => s.primary && s.p >= 0);
  if (check) {
    if (ROWS.includes(f.kind)) steps = steps.filter((s) => grounded(s.primary, lex) && grounded(s.secondary, lex));
    else if (f.kind === 'chain') { if (steps.some((s) => !grounded(s.primary, lex))) return null; steps.forEach((s) => { if (!grounded(s.secondary, lex)) s.secondary = ''; }); }
    else if (steps.some((s) => !grounded(s.primary, lex) || !grounded(s.secondary, lex))) return null;
  }
  steps = steps.slice(0, MAX[f.kind]);
  if (steps.length < MIN[f.kind]) return null;
  if (['analogy', 'contrast'].includes(f.kind) && (f.columns || []).length !== 2) return null;
  if (['branches', 'facets'].includes(f.kind) && !f.center) return null;
  if (f.kind === 'chain') steps[steps.length - 1].connector = '';
  return {
    kind: f.kind, title: f.title || '', caption: f.caption || '',
    columns: ['analogy', 'contrast'].includes(f.kind) ? f.columns : [], center: f.center || '',
    arrangement: f.kind === 'levels' ? (f.arrangement === 'nest' ? 'nest' : 'stack') : '',
    steps, takeaway: f.takeaway && findPara(blocks, f.takeaway) >= 0 ? f.takeaway.trim() : '',
  };
}

const FORMS = `FORMS (choose the one whose shape mirrors the logic of the chapter's move; never for variety; prefer the simplest form that carries the point; a "not X but Y" correction is a contrast, and chain is only for an argument the text makes step by step):
- analogy: the teacher's own image mapped onto the idea, row by row. columns = [heading for the image, heading for what it means]; each step: primary = a part of the image, secondary = what it corresponds to. Format example (not course content): columns ["A map", "The land"], step {primary: "Lines drawn for roads", secondary: "Roads you can actually travel"}. Only when the chapter itself makes the analogy.
- contrast: two pictures the text sets against each other, row by row. columns = [left heading, right heading]; each step: primary = left cell, secondary = its direct counterpart. State what each side IS where possible rather than "not X". Format example: columns ["Weather", "Climate"], step {primary: "Today's rain", secondary: "Rain averaged over decades"}.
- chain: reasoning. Each step: primary = one claim (at most 14 words), secondary = optional short support taken from the text, connector = the word linking it to the NEXT claim exactly as the text links them ("so", "because", "which means"). The last step is the conclusion.
- stages: an ordered process in time that the text presents as stages. Each step: primary = stage name, secondary = what happens in it.
- branches: center = the one fixed situation or framework (at most 12 words). Steps = only its 2 or 3 alternative pathways, each with primary = the condition or choice and secondary = the outcome the text attaches to that pathway. Format example: center "A traffic light at a crossing", steps [{primary: "If it is red", secondary: "Cars stop"}, {primary: "If it is green", secondary: "Cars go"}]. The point the branches make goes in takeaway, not in a step.
- facets: center = the one reality (at most 6 words). Steps = angles the text itself names and says are NOT separate parts: primary = the angle, secondary = what it says.
- levels: layers that sit within (arrangement "nest", innermost first) or rest upon (arrangement "stack", base first) one another, as the text describes. Steps: primary = the layer, secondary = what it is. center = the whole, if the text names it.`;

const RULES = `STRICT RULES
1. Say only what the chapter says. No new facts, examples, names, numbers, sources or conclusions. Never identify, number or equate things the text does not explicitly identify (do not say which item is "the second point" unless the text says it). Never complete a list the text leaves incomplete. Never invent a counterpart to fill a row: if the text gives only one side, leave that row out.
2. Use the chapter's own words and its spelling of Hebrew terms. No coined labels or jargon: every label must be recognizable from the paragraph it comes from.
3. Every relationship drawn (arrow, "so", opposition, nesting, order) is a claim; draw only what the text states. Connectors exist only in chain.
4. Each step has "quote": an exact contiguous excerpt of 6 to 30 words copied character for character from ONE paragraph, which justifies the step. No ellipses, no stitching. It is machine-checked.
5. Steps follow the order in which the chapter develops them; 2 to 5 steps (stages up to 6).
6. Plain and short: primary at most 7 words (chain claims up to 14), secondary at most 14 words, for a thoughtful reader meeting the idea for the first time.
7. title: at most 8 words, stating the point rather than a topic. caption: one sentence of at most 25 words telling the reader what to notice. takeaway (optional): an exact sentence or clause of at most 30 words copied from the chapter.
8. Theology: never imply that Hashem changes, has parts, needs, emotions, a body or sight unless the chapter says so in exactly that sense; where the text says Hashem is beyond description, do not describe Him.
9. A closing synthesis or summary chapter gets no figure.
IMAGE RULES: one clear, concrete subject embodying the chapter's point, ideally the teacher's own image or scene, at most 45 words. Never depict Hashem as a person, face, hand, eye, figure or located object (light may suggest the Divine, without eyes or sight); no text or letters; no symbols of other religions; no real people; no temple or Jerusalem architecture unless the chapter is about it. image_caption: one faithful sentence of at most 22 words saying what the image shows about the idea.`;

const STEP = { type: 'object', properties: { primary: { type: 'string' }, secondary: { type: 'string' }, connector: { type: 'string' }, quote: { type: 'string' } }, required: ['primary', 'quote'] };
const FIG = { type: 'object', properties: { kind: { type: 'string', enum: Object.keys(MIN) }, title: { type: 'string' }, caption: { type: 'string' }, columns: { type: 'array', items: { type: 'string' } }, center: { type: 'string' }, arrangement: { type: 'string', enum: ['nest', 'stack'] }, steps: { type: 'array', items: STEP }, takeaway: { type: 'string' } } };
const R1S = { type: 'object', properties: { central_point: { type: 'string' }, move: { type: 'string' }, figure_helps: { type: 'boolean' }, reason: { type: 'string' }, figure: FIG, image_brief: { type: 'string' }, image_caption: { type: 'string' }, existing_image: { type: 'integer' } }, required: ['central_point', 'figure_helps', 'reason', 'image_brief', 'image_caption', 'existing_image'] };
const R2S = { type: 'object', properties: { issues: { type: 'array', items: { type: 'string' } }, verdict: { type: 'string', enum: ['approve', 'revise', 'drop'] }, figure: FIG, central_point: { type: 'string' }, image_brief: { type: 'string' }, image_caption: { type: 'string' }, existing_fit: { type: 'integer' }, existing_caption: { type: 'string' } }, required: ['issues', 'verdict', 'central_point', 'image_brief', 'image_caption', 'existing_fit'] };
const R3S = { type: 'object', properties: { point: { type: 'string' }, image_caption: { type: 'string' }, figure: FIG } };

const splitSecs = (md) => md.split(/\n(?=## )/).map((p) => p.trim()).map((p) => /^## (.+)\n?([\s\S]*)$/.exec(p)).filter(Boolean)
  .map((m) => ({ h: m[1].replace(/[*_`]/g, '').trim(), b: m[2].trim() }))
  .filter((s) => !/^(glossary|glosario)$/i.test(s.h) && !/reflection|reflexi[oó]n/i.test(s.h));
const blocksOf = (b) => b.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
const getMd = async (v) => (/^https?:/i.test(v || '') ? (await fetch(v, { signal: AbortSignal.timeout(20000) })).text() : (v || ''));

async function llm(sr, payload, ms) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try { return await withTimeout(sr.integrations.Core.InvokeLLM(payload), ms); }
    catch (e) { if (attempt === 1 || e.message === 'timeout') throw e; await sleep(4000); }
  }
}

async function loadLesson(sr, key) {
  const [lesson] = await sr.entities.LessonContent.filter({ lesson_key: key });
  if (!lesson) throw new Error(`Lesson ${key} not found`);
  const [en, es, beatPage, chunkPage] = await Promise.all([
    getMd(lesson.article_en), getMd(lesson.article_es),
    sr.entities.TeachingBeat.filter({ lesson_key: key }, { limit: 60, sort: 'beat_number' }),
    sr.entities.SourceChunk.filter({ destination_lesson_key: key }, { limit: 500 }),
  ]);
  return { lesson, en: splitSecs(en), es: splitSecs(es), beats: beatPage.items, chunks: chunkPage.items };
}

function context(L, i, blocks) {
  const { lesson, en, beats, chunks } = L;
  const beat = beats[i] || null;
  const beatNo = beat ? beat.beat_number : (beats.length ? null : i + 1);
  const list = chunks.filter((c) => c.primary_beat === beatNo && c.disposition !== 'ALREADY_COVERED_ALTERNATE_WORDING')
    .sort((a, b) => (a.disposition === 'PRIMARY_SOURCE' ? 0 : 1) - (b.disposition === 'PRIMARY_SOURCE' ? 0 : 1) || (b.routing_score || 0) - (a.routing_score || 0));
  let words = 0; const ex = [];
  for (const c of list) { const n = (c.excerpt_original || '').split(/\s+/).length; if (words + n > 900) break; words += n; ex.push(c.excerpt_original); }
  return `LESSON: "${lesson.title_en}" (core question: ${lesson.core_question_en})
Chapters: ${en.map((s, k) => `${k + 1}. ${s.h}`).join(' | ')}

CHAPTER ${i + 1} of ${en.length}: "${en[i].h}"
Text by paragraph. This is the authority; the figure may contain nothing that is not here:
${blocks.map((b, k) => `[P${k}] ${b}`).join('\n\n')}

Teaching beat from the course's conceptual ledger: ${beat ? beat.plan_text_en : '(none recorded)'}
Original class transcript excerpts for this beat (raw, may mix Spanish and English and wander; use only to confirm what the teacher meant and which image the teacher relies on, never as a source of new content):
${ex.join('\n---\n') || '(none)'}`;
}

const r1Prompt = (ctx, images) => `You are preparing at most ONE explanatory figure for one chapter of "Emunah", a course in Jewish thought written from a teacher's live classes. You are a careful scholar of this material and an information designer in the tradition of the best textbook and museum figures. On a wide screen the figure sits beside the text and each part appears as the reader reaches the paragraph it comes from.

Your loyalty is to the teacher's actual point. A figure that says anything the chapter does not say is a failure; so is one that merely repeats a sentence or is added for decoration. If a figure would not genuinely help a first-time reader grasp the structure of the idea faster than the prose, set figure_helps=false: that is a good and frequent answer.

${ctx}

First state the chapter's central point in one sentence, in the teacher's terms, and the move it makes (distinction, correction, analogy, reasoning, process, conditions, facets, levels, or none). A figure earns its place when the idea has a shape the eye grasps faster than the sentence.

${FORMS}

${RULES}

Finally give existing_image: the number of the existing illustration of this lesson that best embodies THIS chapter's point, or -1 if none does:
${images.map((im, k) => `[${k}] ${im.heading}: ${im.prompt}`).join('\n') || '(none)'}`;

const r2Prompt = (ctx, d, blocks, existing) => `You are the senior reviewer for "Emunah", a course in Jewish thought written from a teacher's live classes. You know this material deeply and you are an exacting editor. A designer proposed an explanatory figure, an illustration brief and captions for one chapter. Readers will trust the figure as a faithful picture of the teaching: make sure nothing is invented, distorted, over- or under-stated, misplaced or decorative, and that it truly clarifies.

${ctx}

PROPOSAL
central point: ${d.central_point}
figure: ${d.figure_helps && d.figure ? JSON.stringify(d.figure) : 'none proposed'}${d.reason ? ` (designer's reason: ${d.reason})` : ''}
image brief: ${d.image_brief}
image caption: ${d.image_caption}
existing illustration proposed for this chapter: ${existing ? `${existing.heading}: ${existing.prompt}` : 'none'}
Machine check: ${(d.figure?.steps || []).filter((s) => findPara(blocks, s.quote) < 0).map((s) => s.quote).join(' | ') || 'all quotes verbatim.'}

Check line by line and list every problem in "issues": (1) fidelity: anything not in the chapter, said differently, over- or under-stated, identified or equated without the text doing so, a list completed beyond the text, a counterpart invented to fill a row; (2) language: coined labels, Hebrew spelling, plainness; (3) shape: relationships the text does not claim, items on the wrong side, level or branch, a form that does not mirror the logic or is more complicated than needed; (4) purpose: does it carry the central point in the order the chapter builds it and add clarity beyond the prose; (5) theology; (6) central point, image brief and caption fidelity, and the image rules.
Verdict: "approve" (faithful, clear and genuinely useful as is), "revise" (worth having but needs corrections: return the COMPLETE corrected figure following the forms and rules below; when revising, introduce no wording that is not in the chapter, and remove a weak row rather than invent one), or "drop" (no figure for this chapter; also right when none was proposed and none is needed). If none was proposed but one would clearly help, you may create it with "revise". Always return central_point, image_brief and image_caption, corrected where needed.
existing_fit: how faithfully the existing illustration embodies this chapter's point (0 not at all or misleading, 1 loosely, 2 well, 3 exactly; 0 if none). If 2 or 3, existing_caption: one faithful sentence of at most 22 words saying what that illustration shows about the idea.

${FORMS}

${RULES}`;

const r3Prompt = (esHeading, esBlocks, src) => `Adapt a reviewed figure and captions for the Spanish edition of the same chapter of "Emunah", a course in Jewish thought. The Spanish chapter below is a faithful translation of the English one. Keep exactly the same kind, structure, number and order of steps. Render every text in natural, precise Spanish that a native reader finds clear, using the Spanish chapter's own wording and its spelling of Hebrew terms wherever it has an equivalent. Add, drop, soften or strengthen nothing.
For every step, "quote" must be an exact contiguous excerpt (6 to 30 words) copied character for character from the Spanish paragraph that corresponds to the English step; each English step says which paragraph it is anchored in (p). takeaway, if present, must be copied exactly from the corresponding Spanish passage.
Also translate "point" and "image_caption". If the English figure is null, return figure as null and translate only the two texts.

SPANISH CHAPTER "${esHeading}", by paragraph:
${esBlocks.map((b, k) => `[P${k}] ${b}`).join('\n\n')}

ENGLISH (reviewed): ${JSON.stringify(src)}`;

async function runEnglish(sr, key, only, reviewModel = REVIEW_MODEL) {
  const L = await loadLesson(sr, key);
  const images = (L.lesson.diagram?.blocks || []).filter((b) => b.image_url).map((b) => ({ heading: b.heading, prompt: b.image_prompt || b.body || '', url: b.image_url }));
  const reviewed = await pool(L.en, 9, async (sec, i) => {
    if (only && !only.includes(i)) return { skip: true };
    const t0 = Date.now();
    const blocks = blocksOf(sec.b);
    const ctx = context(L, i, blocks);
    try {
      const d = await llm(sr, { prompt: r1Prompt(ctx, images), response_json_schema: R1S }, 60000);
      const existing = images[d.existing_image] || null;
      const t1 = Date.now();
      const v = await llm(sr, { prompt: r2Prompt(ctx, d, blocks, existing), response_json_schema: R2S, model: reviewModel }, 110000);
      console.log(key, i, 'draft ms', t1 - t0, 'review ms', Date.now() - t1);
      const raw = v.verdict === 'drop' ? null : v.verdict === 'revise' ? v.figure : (d.figure_helps ? d.figure : null);
      return { heading: sec.h, point: v.central_point || d.central_point, figure: finalize(raw, blocks, true), verdict: v.verdict, issues: v.issues || [],
        candidate: existing && v.existing_fit >= 2 ? { index: d.existing_image, fit: v.existing_fit, caption: v.existing_caption || '' } : null,
        brief: v.image_brief || d.image_brief, briefCaption: v.image_caption || d.image_caption };
    } catch (e) {
      return { heading: sec.h, point: '', figure: null, verdict: 'error', issues: [String(e.message || e)], candidate: null, brief: '', briefCaption: '' };
    }
  });
  // Each existing illustration goes to at most one chapter: the one it embodies best.
  const previous = L.lesson.section_visuals_en?.version === 2 ? L.lesson.section_visuals_en.sections || [] : [];
  const used = new Set(reviewed.map((s, i) => (s.skip && previous[i]?.image?.source === 'existing' ? previous[i].image.url : null)).filter(Boolean).map((url) => images.findIndex((im) => im.url === url)));
  reviewed.map((s, i) => ({ s, i })).filter((x) => x.s.candidate).sort((a, b) => b.s.candidate.fit - a.s.candidate.fit || a.i - b.i)
    .forEach(({ s }) => { if (!used.has(s.candidate.index)) { used.add(s.candidate.index); s.useExisting = true; } });
  const sections = reviewed.map((s, i) => {
    if (s.skip || s.verdict === 'error') return previous[i] || { heading: L.en[i].h, point: '', figure: null, image: { url: '', caption: '', brief: '', source: '' } };
    const keep = previous[i]?.heading === s.heading && previous[i]?.image?.source === 'generated' && !s.useExisting ? previous[i].image : null;
    const image = s.useExisting
      ? { url: images[s.candidate.index].url, caption: s.candidate.caption || s.briefCaption, brief: s.brief, source: 'existing' }
      : keep || { url: '', caption: s.briefCaption, brief: s.brief, source: '' };
    return { heading: s.heading, point: s.point, figure: s.figure, image };
  });
  await sr.entities.LessonContent.update(L.lesson.id, { section_visuals_en: { version: 2, updated_at: new Date().toISOString(), sections } });
  return {
    key, sections: reviewed.map((s, i) => ({ i, heading: sections[i].heading, verdict: s.verdict || 'kept', figure: sections[i].figure?.kind || null, steps: sections[i].figure?.steps.length || 0, image: sections[i].image?.source || 'pending', issues: (s.issues || []).length })),
    errors: reviewed.filter((s) => s.verdict === 'error').map((s) => s.issues[0]),
  };
}

async function runSpanish(sr, key) {
  const L = await loadLesson(sr, key);
  const source = L.lesson.section_visuals_en;
  if (source?.version !== 2) throw new Error('English visuals missing');
  const sections = await pool(source.sections, 6, async (s, i) => {
    const es = L.es[i];
    if (!es) return null;
    const esBlocks = blocksOf(es.b);
    const enBlocks = blocksOf(L.en[i]?.b || '');
    let r = null;
    try {
      r = await llm(sr, { prompt: r3Prompt(es.h, esBlocks, { point: s.point, image_caption: s.image.caption, figure: s.figure }), response_json_schema: R3S }, 90000);
    } catch (e) { r = null; }
    let figure = null;
    if (s.figure && r?.figure && (r.figure.steps || []).length === s.figure.steps.length) {
      const steps = r.figure.steps.map((st, k) => {
        let p = anchor(esBlocks, st.quote);
        if (p < 0 && esBlocks.length === enBlocks.length) p = s.figure.steps[k].p;
        return { primary: String(st.primary || '').trim(), secondary: String(st.secondary || '').trim(), connector: s.figure.kind === 'chain' ? String(st.connector || '').trim() : '', quote: st.quote, p };
      });
      if (steps.every((st) => st.primary && st.p >= 0)) {
        figure = { ...s.figure, title: r.figure.title || s.figure.title, caption: r.figure.caption || '', columns: s.figure.columns.length ? (r.figure.columns || []).slice(0, 2) : [], center: s.figure.center ? (r.figure.center || '') : '', steps, takeaway: s.figure.takeaway ? (r.figure.takeaway || '') : '' };
        if (figure.columns.length !== s.figure.columns.length) figure = null;
      }
    }
    return { heading: es.h, point: r?.point || '', figure, image: { ...s.image, caption: r?.image_caption || '' } };
  });
  await sr.entities.LessonContent.update(L.lesson.id, { section_visuals_es: { version: 2, updated_at: new Date().toISOString(), sections: sections.filter(Boolean) } });
  return { key, sections: sections.map((s, i) => ({ i, figure: !!s?.figure, enFigure: !!source.sections[i]?.figure, caption: !!s?.image.caption })) };
}

async function runImages(sr, key, max) {
  const [lesson] = await sr.entities.LessonContent.filter({ lesson_key: key });
  const en = lesson?.section_visuals_en;
  if (en?.version !== 2) throw new Error('English visuals missing');
  const todo = en.sections.map((s, i) => ({ s, i })).filter((x) => !x.s.image?.url && x.s.image?.brief).slice(0, Math.max(0, max));
  const made = await pool(todo, 3, async ({ s, i }) => {
    const prompt = `${STYLE}\n\nScene: ${s.image.brief}`;
    for (let attempt = 0; attempt < 2; attempt++) {
      try { const r = await withTimeout(sr.integrations.Core.GenerateImage({ prompt }), 90000); if (r?.url) return { i, url: r.url, prompt }; }
      catch (e) { console.error('image failed', key, i, attempt, e.message); await sleep(5000); }
    }
    return { i, url: '' };
  });
  const urls = new Map(made.filter((m) => m.url).map((m) => [m.i, m]));
  const patch = (sections) => sections.map((s, i) => (urls.has(i) ? { ...s, image: { ...s.image, url: urls.get(i).url, source: 'generated', prompt: urls.get(i).prompt } } : s));
  const data = { section_visuals_en: { ...en, sections: patch(en.sections) } };
  if (lesson.section_visuals_es?.version === 2) data.section_visuals_es = { ...lesson.section_visuals_es, sections: patch(lesson.section_visuals_es.sections) };
  await sr.entities.LessonContent.update(lesson.id, data);
  return { key, requested: todo.length, generated: urls.size, remaining: en.sections.filter((s, i) => !s.image?.url && !urls.has(i)).length };
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { lessonKey, stage, background, maxImages, sections: only, model } = await req.json().catch(() => ({}));
    if (!lessonKey || !['en', 'es', 'images'].includes(stage)) return Response.json({ error: 'lessonKey and stage (en, es or images) are required' }, { status: 400 });
    const sr = base44.asServiceRole;
    const run = () => (stage === 'en' ? runEnglish(sr, lessonKey, Array.isArray(only) ? only : null, model || REVIEW_MODEL) : stage === 'es' ? runSpanish(sr, lessonKey) : runImages(sr, lessonKey, Number(maxImages) || 0));
    if (background) {
      waitUntil(run().then((r) => console.log('done', JSON.stringify(r))).catch((e) => console.error('failed', lessonKey, stage, e.message)));
      return Response.json({ started: true, lessonKey, stage });
    }
    return Response.json(await run());
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}