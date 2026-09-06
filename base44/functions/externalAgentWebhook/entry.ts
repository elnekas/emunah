import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { secrets } from 'base44:runtime';
import { prepareCorpus, commitCorpus } from '../../shared/corpus.ts';

export default async function(req) {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Use POST.' }, { status: 405 });
    const expected = secrets.get('EXTERNAL_AGENT_SECRET_KEY');
    const provided = req.headers.get('secret_key');
    if (!expected || !provided || provided !== expected) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const entities = base44.asServiceRole.entities;
    const plan = await prepareCorpus(entities, body.data || body.records);
    if (body.commit === false) return Response.json({ preview: plan.preview });
    if (plan.preview.duplicates.length || plan.preview.orphans.length) return Response.json({ error: 'Resolve duplicate keys and broken references before importing.', preview: plan.preview }, { status: 400 });
    const results = await commitCorpus(entities, plan);
    const names = { courses: 'Course', lessons: 'LessonContent', teaching_beats: 'TeachingBeat', transcripts: 'SourceTranscript', chunks: 'SourceChunk', coverage_links: 'CoverageLink', lesson_versions: 'LessonVersion' };
    return Response.json({ success: true, results: Object.fromEntries(Object.entries(results).filter(([key]) => plan.preview.counts[key]).map(([key, value]) => [names[key], value])) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: error.status || 500 });
  }
}