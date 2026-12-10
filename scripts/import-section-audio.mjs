import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const ready = fileURLToPath(new URL('../data/audio/ready/', import.meta.url));
const audioFields = ['section_key', 'lesson_key', 'lang', 'ordinal', 'heading',
  'source_language', 'label', 'duration_seconds'];
const sections = (value) => Array.isArray(value) ? value : value?.sections || [];
const require = (condition, message) => { if (!condition) throw new Error(message); };

export async function validateBatch(path) {
  const batch = JSON.parse(await readFile(path, 'utf8'));
  require(Array.isArray(batch) && batch.length > 0, 'Manifest has no clips.');
  const lessons = JSON.parse(await readFile(new URL('../data/ledger/lessons.json', import.meta.url)));
  const byLesson = new Map(lessons.map((l) => [l.lesson_key, l]));
  const seen = new Set();
  for (const clip of batch) {
    const { section_key: key, lesson_key: lesson, ordinal, lang, file } = clip;
    require(/^[AS]\d+$/.test(lesson) && ['en', 'es'].includes(lang)
      && Number.isInteger(ordinal) && ordinal > 0 && key === `${lesson}#s${ordinal}@${lang}`, 'Invalid key.');
    require(!seen.has(key), `Duplicate key: ${key}`);
    seen.add(key);
    require(file === `${lesson}_s${ordinal}@${lang}.mp3` && basename(file) === file, `Unexpected media path: ${key}`);
    const heading = sections(byLesson.get(lesson)?.[`section_visuals_${lang}`])[ordinal - 1]?.heading;
    require(heading && heading === clip.heading, `Ledger heading changed: ${key}`);
    require(clip.label?.trim() && ['en', 'es'].includes(clip.source_language), `Missing audio label or language: ${key}`);
    require(Number.isFinite(clip.duration_seconds) && clip.duration_seconds >= 12 && clip.duration_seconds <= 241
      && clip.chunks?.length && Number.isFinite(clip.start) && Number.isFinite(clip.end)
      && clip.start >= 0 && Math.abs(clip.duration_seconds - (clip.end - clip.start)) < 0.25, `Invalid provenance or duration: ${key}`);
    const media = join(dirname(path), file);
    const bytes = await readFile(media);
    require(createHash('sha256').update(bytes).digest('hex') === clip.sha256, `Checksum mismatch: ${key}`);
    const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
      'format=duration:stream=codec_name,codec_type', '-of', 'json', media], { encoding: 'utf8' }));
    require(probe.streams?.length === 1 && probe.streams[0].codec_name === 'mp3'
      && Math.abs(Number(probe.format?.duration) - clip.duration_seconds) < 0.10, `MP3 duration/codec mismatch: ${key}`);
    clip.bytes = bytes;
  }
  return batch;
}

export async function attachBatch(client, batch, { checkMedia, report = console.log }) {
  const admin = await client.auth.me();
  require(admin?.role === 'admin', 'An Emunah app admin must run this import.');
  const entities = client.entities;
  const live = new Map();
  const conflicts = [];
  let attached = 0;
  let skipped = 0;
  for (const clip of batch) {
    const key = clip.section_key;
    if (!live.has(clip.lesson_key)) {
      const response = await entities.LessonContent.filter({ lesson_key: clip.lesson_key }, { limit: 2 });
      const rows = Array.isArray(response) ? response : response.items;
      require(rows?.length === 1, `Expected one live lesson for ${clip.lesson_key}`);
      live.set(clip.lesson_key, rows[0]);
    }
    const actual = sections(live.get(clip.lesson_key)[`section_visuals_${clip.lang}`])[clip.ordinal - 1]?.heading;
    require(actual && actual.normalize('NFC') === clip.heading.normalize('NFC'), `Live section changed: ${key}. Review before importing.`);
  }
  const find = async (key) => {
    const response = await entities.SectionAudio.filter({ section_key: key }, { limit: 2 });
    const rows = Array.isArray(response) ? response : response.items;
    require(Array.isArray(rows), 'Unexpected SectionAudio response.');
    return rows;
  };
  for (const clip of batch) {
    const key = clip.section_key;
    const existing = await find(key);
    if (existing.length) {
      if (existing.length === 1 && existing[0].status === 'verified') { skipped++; report(`Already verified: ${key}`); }
      else { conflicts.push(key); report(`Skipped for manual review: ${key}`); }
      continue;
    }
    const { file_url } = await client.integrations.Core.UploadFile({
      file: new File([clip.bytes], clip.file, { type: 'audio/mpeg' }),
    });
    require(typeof file_url === 'string' && file_url.startsWith('https://'), `Upload did not return HTTPS media: ${key}`);
    await checkMedia(file_url, clip);
    const record = Object.fromEntries(audioFields.map((field) => [field, clip[field]]));
    await entities.SectionAudio.create({ ...record, clip_url: file_url, status: 'verified' });
    const readback = await find(key);
    require(readback.length === 1 && readback[0].status === 'verified'
      && readback[0].clip_url === file_url, `Could not verify attachment: ${key}. Inspect before retrying.`);
    attached++;
    report(`Attached and read back: ${key}`);
  }
  return { attached, skipped, conflicts };
}

async function checkMedia(url, clip) {
  // SDK upload returns public same-project media; verify its bytes before writing the entity.
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  require(res.ok, `Uploaded audio is not reachable: ${clip.section_key}`);
  require(!res.headers.get('content-type')?.includes('text/html'), 'Media URL returned HTML.');
  const hash = createHash('sha256').update(Buffer.from(await res.arrayBuffer())).digest('hex');
  require(hash === clip.sha256, `Uploaded media bytes differ: ${clip.section_key}`);
}

async function main() {
  const { values } = parseArgs({ options: { manifest: { type: 'string' }, apply: { type: 'boolean' } } });
  const path = resolve(values.manifest || join(ready, 'manifest.json'));
  const batch = await validateBatch(path);
  if (!values.apply) {
    for (const clip of batch) console.log(`${clip.section_key}\t${clip.duration_seconds}s\t${clip.heading}`);
    console.log(`Dry run: validated ${batch.length} clips; no app changes.`);
    return;
  }
  const appId = process.env.BASE44_APP_ID;
  const token = process.env.BASE44_ADMIN_TOKEN;
  require(appId && token, 'Set BASE44_APP_ID and an Emunah admin user token securely outside the repo.');
  const { createClient } = await import('@base44/sdk');
  const client = createClient({ appId, token, requiresAuth: true });
  try {
    const result = await attachBatch(client, batch, { checkMedia });
    console.log(JSON.stringify(result));
    if (result.conflicts.length) process.exitCode = 2;
  } finally { client.cleanup(); }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
