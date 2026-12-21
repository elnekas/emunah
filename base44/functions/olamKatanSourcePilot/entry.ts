import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { answerPilot, sanitizeInput, libraryFetch } from './logic.mjs';
import { discoverSources, DISCOVERY_TERMS } from './discover.mjs';

const pace = new Map<string, { used: number; until: number }>();
const noCache = { 'Cache-Control': 'private, no-store' };
const error = (status: number, message: string) => Response.json({ error: message }, { status, headers: noCache });

export default async function (req: Request) {
  if (req.method !== 'POST') return error(405, 'Method not allowed');
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch(() => null);
  if (!user?.id) return error(401, 'Sign in to use the source pilot');
  if (user.role !== 'admin') return error(403, 'The source pilot is for app administrators');
  let raw;
  try {
    const body = await req.text();
    if (body.length > 9500) return error(413, 'Message too long');
    raw = JSON.parse(body);
  } catch { return error(400, 'Invalid request'); }
  const input = sanitizeInput(raw);
  if (!input) return error(400, 'Invalid persona, scope or message');
  const now = Date.now();
  for (const [key, limit] of pace) if (limit.until <= now) pace.delete(key);
  const budget = pace.get(user.id) || { used: 0, until: now + 60000 };
  if (budget.used >= 10) return error(429, 'Too many trial messages; try again shortly');
  budget.used++;
  pace.set(user.id, budget);
  try {
    console.info('olam-katan-source-pilot: scope and reflection revision accepted');
    const reply = await answerPilot(input, {
      fetcher: libraryFetch,
      discover: discoverSources,
      vocabulary: DISCOVERY_TERMS,
      verifiedSnapshot: true,
      trace: (meta: {scope: number|null; expanded: boolean; intent: string}) =>
        console.info('olam-katan: scope decision', input.personaId, meta.scope, meta.expanded, meta.intent),
      invoke: (body: Parameters<typeof base44.asServiceRole.integrations.Core.InvokeLLM>[0]) => base44.asServiceRole.integrations.Core.InvokeLLM(body),
    });
    console.info('olam-katan: reply outcome', reply.status);
    return Response.json(reply, { headers: noCache });
  } catch {
    console.warn('olamKatanSourcePilot reply service unavailable');
    return error(503, 'The source pilot could not complete this reply');
  }
}
