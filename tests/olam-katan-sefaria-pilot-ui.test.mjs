import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { transformSync } from 'esbuild';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const localRequire = createRequire(import.meta.url);
let response;
const calls = [];
const base44 = { functions: { invoke: async (...args) => {
  calls.push(args);
  if (response instanceof Error) throw response;
  return response;
} } };
const input = readFileSync(new URL('../src/components/olam-katan/SefariaPilot.jsx', import.meta.url), 'utf8');
const { code } = transformSync(input, { loader: 'jsx', format: 'cjs', target: 'node18' });
const mod = { exports: {} };
new Function('require', 'module', 'exports', code)((name) => {
  if (name === '@/api/base44Client') return { base44 };
  if (name === './sefaria-pilot.css?inline') return '';
  if (name === 'lucide-react') return { BookOpen: () => null, Send: () => null, UserRound: () => null };
  return localRequire(name);
}, mod, mod.exports);
const { default: SefariaPilot, SourceDrawer, CharacterLines, CharacterReflection, pilotThreadKey, pilotParshaScope, selectPilotParsha, pilotState, safeSourceUrl, requestSefariaReply, pilotErrorKey } = mod.exports;
const catalog = JSON.parse(readFileSync(new URL('../public/olam-katan/dialogue-catalog.json', import.meta.url)));

test('renders the six target voices, grouped, and keeps Ramchal distinct from Rambam', () => {
  const html = renderToStaticMarkup(React.createElement(SefariaPilot, { catalog, initialPersona: 'yosef', initialLang: 'en' }));
  assert.match(html, /Torah characters/);
  assert.match(html, /Beit Midrash/);
  for (const name of ['Avraham', 'Yosef', 'Moshe', 'Rambam', 'Ramchal', 'Rashi']) {
    assert.match(html, new RegExp('aria-pressed="(?:false|true)">' + name + '<'));
  }
  assert.match(html, /aria-pressed="true">Yosef/);
  assert.match(html, /This pilot is for site admins/);
});
test('renders right-to-left Hebrew and localized Spanish without carrying a voice over', () => {
  const he = renderToStaticMarkup(React.createElement(SefariaPilot, { catalog, initialRole: 'mefaresh', initialLang: 'he' }));
  assert.match(he, /lang="he" dir="rtl"/);
  assert.match(he, /aria-pressed="true">רש״י/);
  assert.match(he, /רמח״ל/);
  const es = renderToStaticMarkup(React.createElement(SefariaPilot, { catalog, initialLang: 'es' }));
  assert.match(es, /lang="es" dir="ltr"/);
  assert.match(es, /Haz una pregunta/);
  assert.match(es, /Moshé/);
});
test('out-of-order replies return to their original thread; switch back restores the history', () => {
  const yosef = pilotThreadKey('yosef', 10, 'en');
  const rambam = pilotThreadKey('rambam', null, 'en');
  assert.notEqual(yosef, pilotThreadKey('yosef', 11, 'en'));
  assert.notEqual(yosef, pilotThreadKey('yosef', 10, 'he'));
  assert.notEqual(yosef, rambam);
  let state = pilotState({}, { type: 'start', key: yosef, text: 'Yosef question', request: 1 });
  state = pilotState(state, { type: 'start', key: rambam, text: 'Rambam question', request: 2 });
  state = pilotState(state, { type: 'reply', key: yosef, request: 1, answer: 'Yosef answer' });
  assert.equal(state[rambam].pending.question, 'Rambam question');
  assert.deepEqual(state[rambam].turns, []);
  assert.deepEqual(state[yosef].turns, [{ question: 'Yosef question', answer: 'Yosef answer' }]);
  const stale = pilotState(state, { type: 'reply', key: rambam, request: 1, answer: 'wrong' });
  assert.equal(stale, state);
  state = pilotState(state, { type: 'reply', key: rambam, request: 2, answer: 'Rambam answer' });
  assert.deepEqual(state[rambam].turns, [{ question: 'Rambam question', answer: 'Rambam answer' }]);
  assert.equal(state[yosef].turns[0].answer, 'Yosef answer');
});
test('preserves a failed question only in its own thread and does not accept a duplicate', () => {
  const key = pilotThreadKey('ramchal', null, 'es');
  let state = pilotState({}, { type: 'start', key, text: 'Pregunta', request: 3 });
  const before = state;
  assert.equal(pilotState(state, { type: 'start', key, text: 'Other question', request: 4 }), before);
  state = pilotState(state, { type: 'fail', key, request: 3, error: 'restricted' });
  assert.equal(state[key].draft, 'Pregunta');
  assert.equal(state[key].error, 'restricted');
  assert.deepEqual(state[key].turns, []);
  assert.equal(state[pilotThreadKey('rashi', null, 'es')], undefined);
  assert.equal(pilotErrorKey({ response: { status: 403 } }), 'restricted');
  assert.equal(pilotErrorKey({ status: 401 }), 'restricted');
  assert.equal(pilotErrorKey({ status: 429 }), 'error');
});
test('uses the pilot function and sends only the current thread’s recent questions and bounded sourced explanations', async () => {
  response = { data: { status: 'answered', explanation: 'Explanation', reflection: 'Reflection', sources: [{ ref: 'Genesis 12:1' }] } };
  const turns = Array.from({ length: 6 }, (_, i) => ({
    question: 'Question ' + i,
    answer: { status: i === 4 ? 'answered' : 'no_evidence', explanation: 'x'.repeat(550), reflection: 'Not sent', sources: [{ ref: 'Genesis 12:1' }] },
  }));
  const params = { personaId: 'avraham', parshaId: 3, lang: 'es', question: '¿Qué dice?', turns };
  response = { data: { status:'answered', explanation:'', reflection:'', sources:[{id:'a',ref:'Genesis 12:1',hebrew:'לך לך'}], lines:[{text:'I was asked to go.',sourceIds:['a']}] } };
  const answer = await requestSefariaReply(params);
  assert.equal(answer.status, 'answered');
  assert.deepEqual(calls.at(-1), ['olamKatanSourcePilot', {
    personaId: 'avraham', parshaId: 3, scopeExplicit: false, lang: 'es', question: '¿Qué dice?',
    history: [{ question: 'Question 3' }, { question: 'Question 4', explanation: 'x'.repeat(500) }, { question: 'Question 5' }],
  }]);
  response = { data: { ...answer, sources: [] } };
  await assert.rejects(requestSefariaReply(params), /Invalid sourced reply/);
  response = { data: { status: 'no_evidence', explanation: '', reflection: '', sources: [] } };
  assert.equal((await requestSefariaReply(params)).status, 'no_evidence');
});
test('inherited scope is automatic; explicit scene and all-context scopes are isolated per persona', async () => {
  const inherited = { id: 'avraham', parshaId: 3 };
  let choices = {};
  assert.deepEqual(pilotParshaScope('avraham', inherited, choices), { parshaId: 3, scopeExplicit: false });
  choices = selectPilotParsha(choices, 'avraham', '3');
  assert.deepEqual(pilotParshaScope('avraham', inherited, choices), { parshaId: 3, scopeExplicit: true });
  assert.notEqual(pilotThreadKey('avraham', 3, 'en'), pilotThreadKey('avraham', 3, 'en', true));
  assert.deepEqual(pilotParshaScope('yosef', inherited, choices), { parshaId: null, scopeExplicit: false });
  choices = selectPilotParsha(choices, 'yosef', 'all');
  const scope = pilotParshaScope('yosef', inherited, choices);
  assert.deepEqual(scope, { parshaId: null, scopeExplicit: true });
  response = { data: { status: 'no_evidence', explanation: '', reflection: '', sources: [] } };
  await requestSefariaReply({ personaId: 'yosef', ...scope, lang: 'en', question: 'What happened?', turns: [] });
  assert.equal(calls.at(-1)[1].scopeExplicit, true);
  assert.equal(calls.at(-1)[1].parshaId, null);
  choices = selectPilotParsha(choices, 'avraham', 'auto');
  assert.deepEqual(pilotParshaScope('avraham', inherited, choices), { parshaId: 3, scopeExplicit: false });
  assert.deepEqual(pilotParshaScope('yosef', inherited, choices), scope);
});

test('reflection-only is ordinary, attributed-as-imagined text with no citations to open', async () => {
  const reply = { status: 'reflection_only', explanation: '', reflection: 'I would start by hearing you out.', sources: [], lines: [] };
  const params = { personaId: 'avraham', parshaId: 3, lang: 'en', question: 'Can we talk?', turns: [] };
  response = { data: reply };
  assert.equal((await requestSefariaReply(params)).status, 'reflection_only');
  const render = (lang) => renderToStaticMarkup(React.createElement(CharacterReflection, { reflection: reply.reflection, lang }));
  assert.match(render('en'), /Character reflection, not a quotation/);
  assert.match(render('es'), /Reflexión del personaje, no es una cita/);
  assert.match(render('he'), /הרהור בקול הדמות, לא ציטוט/);
  assert.ok(render('en').includes(reply.reflection));
  assert.ok(!render('en').includes('<details'));
  await requestSefariaReply({ ...params, turns: [{ question: 'Can we talk?', answer: reply }] });
  assert.deepEqual(calls.at(-1)[1].history, [{ question: 'Can we talk?' }]);
  await assert.rejects(requestSefariaReply({ ...params, personaId: 'rashi' }), /Invalid character reflection/);
  for (const patch of [{ reflection: '   ' }, { explanation: 'Pretend evidence' }, { sources: [{ ref: 'Genesis 12:1' }] }, { lines: [{ text: 'Not supported' }] }]) {
    response = { data: { ...reply, ...patch } };
    await assert.rejects(requestSefariaReply(params), /Invalid character reflection/);
  }
});

test('character lines expose only their exact supporting Hebrew immediately below the line', () => {
  const sources = [
    { id: 'yo', kind: 'torah', ref: 'Genesis 50:19', hebrew: 'אל תיראו', url: 'https://www.sefaria.org/Genesis.50.19' },
    { id: 'ra', kind: 'commentary', ref: 'Rashi on Genesis 50:19:1', hebrew: 'וכי במקומו אני', author: 'Rashi', url: 'https://www.sefaria.org/Rashi_on_Genesis.50.19.1' },
  ];
  const lines = [
    { text: 'I told my brothers not to be afraid.', sourceIds: ['yo'] },
    { text: 'Was it my place to take judgment into my own hands?', sourceIds: ['ra'] },
  ];
  const render = (lang) => renderToStaticMarkup(React.createElement(CharacterLines, { lines, sources, lang }));
  const en = render('en');
  assert.ok(en.includes('First-person interpretation, not a quotation'));
  const [first, second] = Array.from(en.matchAll(/<details class="oks-line">(.*?)<\/details>/g), (m) => m[1]);
  assert.ok(first.includes('אל תיראו'));
  assert.ok(!first.includes('Rashi'));
  const [secondSummary, secondSource] = second.split('</summary>');
  assert.ok(secondSummary.includes(lines[1].text));
  assert.ok(!secondSummary.includes('Rashi'));
  assert.ok(secondSource.includes('וכי במקומו אני'));
  assert.ok(secondSource.includes('Commentary · Rashi'));
  assert.ok(secondSource.includes('href="https://www.sefaria.org/Rashi_on_Genesis.50.19.1"'));
  assert.ok(render('he').includes('פתיחת המקורות למשפט הזה'));
  assert.ok(render('es').includes('Ver las fuentes de esta frase'));
});

test('reply contract rejects unattached lines and sends bounded supported story continuity', async () => {
  const answer = {
    status: 'answered', explanation: '', reflection: 'Private reflection not forwarded',
    sources: [{ id: 'yo', ref: 'Genesis 50:19', hebrew: 'אל תיראו' }],
    lines: [{ text: 'I told my brothers not to be afraid.', sourceIds: ['yo'] }],
  };
  response = { data: answer };
  const input = { personaId: 'yosef', lang: 'en', parshaId: 12, question: 'And then?', turns: [{ question: 'What happened?', answer }] };
  assert.equal((await requestSefariaReply(input)).lines[0].text, answer.lines[0].text);
  assert.deepEqual(calls.at(-1)[1].history, [{ question: 'What happened?', explanation: answer.lines[0].text }]);
  for (const sourceIds of [[], ['missing'], ['yo', 'yo']]) {
    response = { data: { ...answer, lines: [{ text: 'Unsupported', sourceIds }] } };
    await assert.rejects(requestSefariaReply(input), /Invalid sourced dialogue lines/);
  }
  response = { data: { ...answer, sources: [{ ...answer.sources[0], hebrew: '' }] } };
  await assert.rejects(requestSefariaReply(input), /Invalid sourced dialogue lines/);
  for (const stale of [{ ...answer, lines:[] }, { ...answer, lines:undefined }, { ...answer, explanation:'Rashi says' }]) {
    response = { data: stale };
    await assert.rejects(requestSefariaReply(input), /Invalid sourced dialogue lines/);
  }
  response = { data: answer };
  await assert.rejects(requestSefariaReply({ ...input, personaId: 'rashi' }), /Invalid sourced dialogue lines/);
});

test('source drawer distinguishes Torah, named commentary and thematic works in all languages', () => {
  const sources = [
    { id: 'av', kind: 'torah', ref: 'Genesis 12:1', hebrew: 'לך לך', url: 'https://www.sefaria.org/Genesis.12.1' },
    { id: 'ra', kind: 'commentary', ref: 'Rashi on Genesis 12:1:1', author: 'Rashi', baseRef: 'Genesis 12:1' },
    { id: 'rm', kind: 'work', ref: 'Mishneh Torah, Repentance 5:1', author: 'Rambam', license: 'CC-BY-SA', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    { id: 'unknown', kind: 'unrecognized', ref: 'Unclassified citation', author: 'Unknown author', baseRef: 'No inferred anchor' },
  ];
  const render = (lang) => renderToStaticMarkup(React.createElement(SourceDrawer, { sources, lang }));
  const en = render('en');
  for (const label of ['Torah text', 'Commentary · Rashi', 'On <bdi>Genesis 12:1</bdi>', 'Work by Rambam']) assert.ok(en.includes(label));
  for (const label of ['Texto de la Torá', 'Comentario · Rashi', 'Sobre <bdi>Genesis 12:1</bdi>', 'Obra de Rambam']) assert.ok(render('es').includes(label));
  for (const label of ['פסוק מהתורה', 'פירוש · רש״י', 'על <bdi>Genesis 12:1</bdi>', 'חיבור מאת רמב״ם']) assert.ok(render('he').includes(label));
  assert.ok(en.includes('href="https://creativecommons.org/licenses/by-sa/4.0/"'));
  assert.ok(en.includes('lang="he" dir="rtl">לך לך'));
  assert.ok(en.includes('Unclassified citation'));
  assert.ok(!en.includes('No inferred anchor'));
});

test('only canonical Sefaria HTTPS links can be opened from a source drawer', () => {
  assert.equal(safeSourceUrl('https://www.sefaria.org/Genesis.12.1'), 'https://www.sefaria.org/Genesis.12.1');
  for (const url of ['http://sefaria.org', 'javascript:alert(1)', 'https://sefaria.org.bad.site', 'https://user@sefaria.org', 'https://sefaria.org:8443/test', null]) {
    assert.equal(safeSourceUrl(url), null);
  }
});
