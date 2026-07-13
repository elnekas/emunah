import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed. Use POST.' }, { status: 405, headers: { Allow: 'POST' } });
    }

    const expectedSecret = Deno.env.get('EXTERNAL_AGENT_SECRET_KEY');
    const providedSecret = req.headers.get('secret_key');
    if (!expectedSecret || !providedSecret || providedSecret !== expectedSecret) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const data = body.data || body.records;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return Response.json({ error: 'Expected a data object containing entity record arrays.' }, { status: 400 });
    }

    const configs = [
      { input: ['courses', 'Course'], entity: 'Course', keys: ['course_key'] },
      { input: ['lessons', 'LessonContent'], entity: 'LessonContent', keys: ['lesson_key'] },
      { input: ['teaching_beats', 'TeachingBeat'], entity: 'TeachingBeat', keys: ['lesson_key', 'beat_number'] },
      { input: ['transcripts', 'SourceTranscript'], entity: 'SourceTranscript', keys: ['transcript_key'] },
      { input: ['chunks', 'SourceChunk'], entity: 'SourceChunk', keys: ['chunk_id'] },
      { input: ['coverage_links', 'CoverageLink'], entity: 'CoverageLink', keys: ['chunk_id', 'lesson_key'] },
      { input: ['lesson_versions', 'LessonVersion'], entity: 'LessonVersion', keys: ['lesson_key', 'version', 'language'] },
    ];

    const allowedInputs = new Set(configs.flatMap((config) => config.input));
    const unknownInputs = Object.keys(data).filter((key) => !allowedInputs.has(key));
    if (unknownInputs.length > 0) {
      return Response.json({ error: `Unsupported record groups: ${unknownInputs.join(', ')}` }, { status: 400 });
    }

    const results = {};
    for (const config of configs) {
      const inputName = config.input.find((name) => Object.prototype.hasOwnProperty.call(data, name));
      if (!inputName) continue;

      const records = data[inputName];
      if (!Array.isArray(records)) {
        return Response.json({ error: `${inputName} must be an array.` }, { status: 400 });
      }
      if (records.length > 500) {
        return Response.json({ error: `${inputName} exceeds the 500-record request limit.` }, { status: 400 });
      }

      const result = { created: 0, updated: 0 };
      const entityApi = base44.asServiceRole.entities[config.entity];
      for (const rawRecord of records) {
        if (!rawRecord || typeof rawRecord !== 'object' || Array.isArray(rawRecord)) {
          return Response.json({ error: `Every ${inputName} item must be an object.` }, { status: 400 });
        }

        const record = { ...rawRecord };
        delete record.created_date;
        delete record.updated_date;
        delete record.created_by_id;

        let existing = null;
        if (record.id) {
          try {
            existing = await entityApi.get(record.id);
          } catch (_) {
            existing = null;
          }
        } else {
          const missingKeys = config.keys.filter((key) => record[key] === undefined || record[key] === null || record[key] === '');
          if (missingKeys.length > 0) {
            return Response.json({ error: `${config.entity} requires id or key fields: ${config.keys.join(', ')}` }, { status: 400 });
          }
          const query = Object.fromEntries(config.keys.map((key) => [key, record[key]]));
          const matches = await entityApi.filter(query, '-updated_date', 1);
          existing = matches[0] || null;
        }

        if (existing) {
          const id = existing.id;
          delete record.id;
          await entityApi.update(id, record);
          result.updated += 1;
        } else {
          delete record.id;
          await entityApi.create(record);
          result.created += 1;
        }
      }
      results[config.entity] = result;
    }

    return Response.json({ success: true, results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});