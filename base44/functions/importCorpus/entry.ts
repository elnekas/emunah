import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { prepareCorpus, commitCorpus } from '../../shared/corpus.ts';

export default async function(req) {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Use POST.' }, { status: 405 });
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden: admin only' }, { status: 403 });
    const { data, commit } = await req.json();
    const entities = base44.asServiceRole.entities;
    const plan = await prepareCorpus(entities, data);
    if (commit !== true) return Response.json({ preview: plan.preview });
    if (plan.preview.duplicates.length || plan.preview.orphans.length) return Response.json({ error: 'Resolve duplicate keys and broken references before importing.', preview: plan.preview }, { status: 400 });
    const results = await commitCorpus(entities, plan);
    return Response.json({ results, preview: plan.preview });
  } catch (error) {
    return Response.json({ error: error.message }, { status: error.status || 500 });
  }
}