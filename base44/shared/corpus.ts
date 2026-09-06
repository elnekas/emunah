const configs = [
  ['courses', 'Course', ['course_key']], ['lessons', 'LessonContent', ['lesson_key']],
  ['teaching_beats', 'TeachingBeat', ['lesson_key', 'beat_number']], ['transcripts', 'SourceTranscript', ['transcript_key']],
  ['chunks', 'SourceChunk', ['chunk_id']], ['coverage_links', 'CoverageLink', ['chunk_id', 'lesson_key']],
  ['lesson_versions', 'LessonVersion', ['lesson_key', 'version', 'language']]
];
const fail = message => { const error = new Error(message); error.status = 400; throw error; };
export async function prepareCorpus(entities, data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail('Expected an object containing entity arrays.');
  const allowed = new Set(configs.flatMap(([group, entity]) => [group, entity]));
  if (Object.keys(data).some(key => !allowed.has(key))) fail('Unsupported record group.');
  const preview = { counts: {}, duplicates: [], orphans: [] };
  const operations = [];
  for (const [group, entity, keys] of configs) {
    if (data[group] && data[entity]) fail(`Supply ${group} or ${entity}, not both.`);
    const records = data[group] ?? data[entity] ?? [];
    if (!Array.isArray(records) || records.length > 500) fail(`${group} must be an array of at most 500 records.`);
    preview.counts[group] = records.length;
    const seen = new Set();
    for (const raw of records) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) fail(`${group}: every record must be an object.`);
      const record = { ...raw };
      for (const field of ['created_date', 'updated_date', 'created_by_id', 'created_by']) delete record[field];
      let existing;
      if (record.id) {
        const matches = await entities[entity].filter({ id: record.id }, '-created_date', 2);
        existing = matches[0];
        if (!existing) fail(`${entity}: supplied id does not exist; use key fields to create a new record.`);
        if (keys.some(key => record[key] !== undefined && record[key] !== existing[key])) fail(`${entity}: key fields cannot be changed by id.`);
      } else {
        if (keys.some(key => record[key] === undefined || record[key] === null || record[key] === '')) fail(`${entity} requires ${keys.join(', ')}.`);
        const matches = await entities[entity].filter(Object.fromEntries(keys.map(key => [key, record[key]])), '-created_date', 2);
        if (matches.length > 1) fail(`${entity}: multiple existing records share these keys; resolve them before importing.`);
        existing = matches[0];
      }
      delete record.id;
      const effective = { ...existing, ...record };
      const required = { Course: ['course_key', 'title_en', 'title_es'], LessonContent: ['lesson_key', 'course_key'], TeachingBeat: ['lesson_key', 'beat_number'], SourceTranscript: ['transcript_key'], SourceChunk: ['chunk_id', 'transcript_key'], CoverageLink: ['chunk_id', 'lesson_key'], LessonVersion: ['lesson_key', 'version', 'language'] };
      if (required[entity].some(key => effective[key] === undefined || effective[key] === null || effective[key] === '')) fail(`${entity} requires ${required[entity].join(', ')}.`);
      const signature = JSON.stringify(keys.map(key => effective[key]));
      if (seen.has(signature)) preview.duplicates.push({ entity, message: `Duplicate ${entity} key ${signature}` });
      seen.add(signature);
      operations.push({ group, entity, record, effective, id: existing?.id });
    }
  }
  const references = {
    LessonContent: [['course_key', 'Course', 'course_key']],
    TeachingBeat: [['lesson_key', 'LessonContent', 'lesson_key']],
    SourceChunk: [['transcript_key', 'SourceTranscript', 'transcript_key'], ['destination_lesson_key', 'LessonContent', 'lesson_key'], ['duplicate_of_chunk_id', 'SourceChunk', 'chunk_id']],
    CoverageLink: [['lesson_key', 'LessonContent', 'lesson_key'], ['chunk_id', 'SourceChunk', 'chunk_id']],
    LessonVersion: [['lesson_key', 'LessonContent', 'lesson_key']]
  };
  const cache = new Map();
  for (const operation of operations) {
    for (const [field, entity, key] of references[operation.entity] || []) {
      const value = operation.effective[field];
      if (!value) continue;
      if (operations.some(item => item.entity === entity && item.effective[key] === value)) continue;
      const signature = `${entity}:${key}:${value}`;
      if (!cache.has(signature)) cache.set(signature, (await entities[entity].filter({ [key]: value }, '-created_date', 1)).length > 0);
      if (!cache.get(signature)) preview.orphans.push({ entity: operation.entity, field, value, message: `Unknown ${key}: ${value}` });
    }
  }
  return { preview, operations };
}
export async function commitCorpus(entities, plan) {
  const results = Object.fromEntries(configs.map(([group]) => [group, { created: 0, updated: 0 }]));
  for (const operation of plan.operations) {
    if (operation.id) { await entities[operation.entity].update(operation.id, operation.record); results[operation.group].updated++; }
    else { await entities[operation.entity].create(operation.record); results[operation.group].created++; }
  }
  return results;
}