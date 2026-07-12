import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden: admin only' }, { status: 403 });

    const body = await req.json();
    const { data, commit } = body;

    if (!data || typeof data !== 'object') {
      return Response.json({ error: 'Invalid data: expected an object with entity arrays' }, { status: 400 });
    }

    const courses = data.courses || [];
    const lessons = data.lessons || [];
    const teaching_beats = data.teaching_beats || [];
    const transcripts = data.transcripts || [];
    const chunks = data.chunks || [];
    const coverage_links = data.coverage_links || [];
    const lesson_versions = data.lesson_versions || [];

    // Collect payload key sets
    const payloadLessonKeys = new Set(lessons.map(l => l.lesson_key));
    const payloadTranscriptKeys = new Set(transcripts.map(t => t.transcript_key));
    const payloadChunkIds = new Set(chunks.map(c => c.chunk_id));

    // Check for duplicate chunk_ids within payload
    const duplicates = [];
    const seenChunkIds = new Set();
    for (const chunk of chunks) {
      if (seenChunkIds.has(chunk.chunk_id)) {
        duplicates.push({ chunk_id: chunk.chunk_id, message: 'Duplicate chunk_id in payload' });
      } else {
        seenChunkIds.add(chunk.chunk_id);
      }
    }

    // Fetch existing keys from DB for orphan detection
    const existingTranscripts = await base44.asServiceRole.entities.SourceTranscript.list();
    const existingLessons = await base44.asServiceRole.entities.LessonContent.list();
    const allTranscriptKeys = new Set([...payloadTranscriptKeys, ...existingTranscripts.map(t => t.transcript_key)]);
    const allLessonKeys = new Set([...payloadLessonKeys, ...existingLessons.map(l => l.lesson_key)]);

    // Check orphans
    const orphans = [];

    for (const chunk of chunks) {
      if (chunk.transcript_key && !allTranscriptKeys.has(chunk.transcript_key)) {
        orphans.push({ entity: 'SourceChunk', id: chunk.chunk_id, field: 'transcript_key', value: chunk.transcript_key, message: `Chunk references unknown transcript_key: ${chunk.transcript_key}` });
      }
      if (chunk.destination_lesson_key && !allLessonKeys.has(chunk.destination_lesson_key)) {
        orphans.push({ entity: 'SourceChunk', id: chunk.chunk_id, field: 'destination_lesson_key', value: chunk.destination_lesson_key, message: `Chunk references unknown lesson_key: ${chunk.destination_lesson_key}` });
      }
    }

    for (const link of coverage_links) {
      if (link.chunk_id && !payloadChunkIds.has(link.chunk_id)) {
        const existingChunk = await base44.asServiceRole.entities.SourceChunk.filter({ chunk_id: link.chunk_id });
        if (existingChunk.length === 0) {
          orphans.push({ entity: 'CoverageLink', field: 'chunk_id', value: link.chunk_id, message: `CoverageLink references unknown chunk_id: ${link.chunk_id}` });
        }
      }
      if (link.lesson_key && !allLessonKeys.has(link.lesson_key)) {
        orphans.push({ entity: 'CoverageLink', field: 'lesson_key', value: link.lesson_key, message: `CoverageLink references unknown lesson_key: ${link.lesson_key}` });
      }
    }

    for (const beat of teaching_beats) {
      if (beat.lesson_key && !allLessonKeys.has(beat.lesson_key)) {
        orphans.push({ entity: 'TeachingBeat', field: 'lesson_key', value: beat.lesson_key, message: `TeachingBeat references unknown lesson_key: ${beat.lesson_key}` });
      }
    }

    const preview = {
      counts: {
        courses: courses.length,
        lessons: lessons.length,
        teaching_beats: teaching_beats.length,
        transcripts: transcripts.length,
        chunks: chunks.length,
        coverage_links: coverage_links.length,
        lesson_versions: lesson_versions.length
      },
      duplicates,
      orphans
    };

    if (!commit) {
      return Response.json({ preview });
    }

    // Reject if duplicates found
    if (duplicates.length > 0) {
      return Response.json({ error: 'Duplicate chunk_ids found — import rejected', preview }, { status: 400 });
    }

    // Commit: upsert all records by immutable keys
    const results = {
      courses: { created: 0, updated: 0 },
      lessons: { created: 0, updated: 0 },
      teaching_beats: { created: 0, updated: 0 },
      transcripts: { created: 0, updated: 0 },
      chunks: { created: 0, updated: 0 },
      coverage_links: { created: 0, updated: 0 },
      lesson_versions: { created: 0, updated: 0 }
    };

    for (const course of courses) {
      const existing = await base44.asServiceRole.entities.Course.filter({ course_key: course.course_key });
      if (existing.length > 0) {
        await base44.asServiceRole.entities.Course.update(existing[0].id, course);
        results.courses.updated++;
      } else {
        await base44.asServiceRole.entities.Course.create(course);
        results.courses.created++;
      }
    }

    for (const lesson of lessons) {
      const existing = await base44.asServiceRole.entities.LessonContent.filter({ lesson_key: lesson.lesson_key });
      if (existing.length > 0) {
        await base44.asServiceRole.entities.LessonContent.update(existing[0].id, lesson);
        results.lessons.updated++;
      } else {
        await base44.asServiceRole.entities.LessonContent.create(lesson);
        results.lessons.created++;
      }
    }

    for (const beat of teaching_beats) {
      const existing = await base44.asServiceRole.entities.TeachingBeat.filter({ lesson_key: beat.lesson_key, beat_number: beat.beat_number });
      if (existing.length > 0) {
        await base44.asServiceRole.entities.TeachingBeat.update(existing[0].id, beat);
        results.teaching_beats.updated++;
      } else {
        await base44.asServiceRole.entities.TeachingBeat.create(beat);
        results.teaching_beats.created++;
      }
    }

    for (const transcript of transcripts) {
      const existing = await base44.asServiceRole.entities.SourceTranscript.filter({ transcript_key: transcript.transcript_key });
      if (existing.length > 0) {
        await base44.asServiceRole.entities.SourceTranscript.update(existing[0].id, transcript);
        results.transcripts.updated++;
      } else {
        await base44.asServiceRole.entities.SourceTranscript.create(transcript);
        results.transcripts.created++;
      }
    }

    for (const chunk of chunks) {
      const existing = await base44.asServiceRole.entities.SourceChunk.filter({ chunk_id: chunk.chunk_id });
      if (existing.length > 0) {
        const { chunk_id, ...updateData } = chunk;
        await base44.asServiceRole.entities.SourceChunk.update(existing[0].id, updateData);
        results.chunks.updated++;
      } else {
        await base44.asServiceRole.entities.SourceChunk.create(chunk);
        results.chunks.created++;
      }
    }

    for (const link of coverage_links) {
      const existing = await base44.asServiceRole.entities.CoverageLink.filter({ chunk_id: link.chunk_id, lesson_key: link.lesson_key });
      if (existing.length > 0) {
        await base44.asServiceRole.entities.CoverageLink.update(existing[0].id, link);
        results.coverage_links.updated++;
      } else {
        await base44.asServiceRole.entities.CoverageLink.create(link);
        results.coverage_links.created++;
      }
    }

    for (const lv of lesson_versions) {
      const existing = await base44.asServiceRole.entities.LessonVersion.filter({ lesson_key: lv.lesson_key, version: lv.version, language: lv.language });
      if (existing.length > 0) {
        await base44.asServiceRole.entities.LessonVersion.update(existing[0].id, lv);
        results.lesson_versions.updated++;
      } else {
        await base44.asServiceRole.entities.LessonVersion.create(lv);
        results.lesson_versions.created++;
      }
    }

    return Response.json({ results, preview });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});