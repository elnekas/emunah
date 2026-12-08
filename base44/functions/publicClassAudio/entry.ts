import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// The owner approved the 60 recordings in this frozen Source Library release,
// not arbitrary Drive files, raw transcripts, or later SourceTranscript imports.
const approved = /^(?:T(?:0[1-9]|[12][0-9]|3[0-9])|EMU-L26-R0(?:4[0-79]|5[0-9]|6[01]))$/;
const driveId = /^[A-Za-z0-9_-]{20,120}$/;
const rangeSyntax = /^bytes=(?:\d{1,11}-\d{0,11}|-\d{1,11})$/;
const audioMime: Record<string,string> = {
  'application/ogg': 'audio/ogg', 'audio/ogg': 'audio/ogg', 'audio/opus': 'audio/ogg',
  'audio/mpeg': 'audio/mpeg', 'audio/mp3': 'audio/mpeg', 'audio/wav': 'audio/wav',
  'audio/x-wav': 'audio/wav', 'audio/mp4': 'audio/mp4', 'audio/m4a': 'audio/mp4',
  'audio/x-m4a': 'audio/mp4', 'audio/aac': 'audio/aac', 'audio/webm': 'audio/webm',
  'video/mp4': 'audio/mp4', 'audio/flac': 'audio/flac',
};

export default async function(req: Request): Promise<Response> {
  const problem = (status: number, error: string) => Response.json({ error }, {
    status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
  if (req.method !== 'GET' && req.method !== 'HEAD') return problem(405, 'Method not allowed.');
  const params = new URL(req.url).searchParams;
  const key = params.get('source') || '';
  if (!approved.test(key) || params.getAll('source').length !== 1) return problem(404, 'Recording not available.');
  const range = req.headers.get('Range');
  if (range && !rangeSyntax.test(range)) return problem(416, 'Unsupported audio range.');
  let step = 'client';
  try {
    const base44 = createClientFromRequest(req);
    // The public endpoint admits only the fixed, approved catalogue above.
    step = 'record';
    const rows = await base44.asServiceRole.entities.SourceTranscript.filter({ transcript_key: key });
    const original = rows.length === 1 ? rows[0].audio_source_id : null;
    if (typeof original !== 'string' || !driveId.test(original)) return problem(404, 'Recording not available.');
    step = 'connector';
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googledrive');
    if (!accessToken) return problem(503, 'Audio is temporarily unavailable.');
    const headers: Record<string,string> = { Authorization: 'Bearer ' + accessToken };
    if (range || req.method === 'HEAD') headers.Range = range || 'bytes=0-0';
    step = 'media';
    let url = new URL('https://www.googleapis.com/drive/v3/files/' + original + '?alt=media&supportsAllDrives=true');
    let response: Response | undefined;
    for (let hop = 0; hop < 4; hop++) {
      const withToken = ['www.googleapis.com','content.googleapis.com'].includes(url.hostname);
      const requestHeaders = withToken ? headers : headers.Range ? { Range: headers.Range } : {};
      response = await fetch(url, { headers: requestHeaders, redirect: 'manual' });
      if (![301,302,303,307,308].includes(response.status)) break;
      const where = response.headers.get('Location');
      await response.body?.cancel();
      if (!where) return problem(502, 'Recording could not be played.');
      url = new URL(where, url);
      if (url.protocol !== 'https:' || url.username || url.password || url.port || !(['www.googleapis.com','content.googleapis.com','drive.google.com','drive.usercontent.google.com','docs.google.com','googleusercontent.com'].includes(url.hostname) || url.hostname.endsWith('.googleusercontent.com'))) {
        return problem(502, 'Recording could not be played.');
      }
    }
    if (!response) return problem(502, 'Recording could not be played.');
    if (response.status === 416) return problem(416, 'Audio range is outside the recording.');
    if (!response.ok) return problem(response.status === 404 ? 404 : 502, 'Recording could not be played.');
    const rawType = (response.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
    const type = audioMime[rawType] || (rawType === 'application/octet-stream' ? (key.startsWith('T') ? 'audio/ogg' : 'audio/mp4') : '');
    if (!type) { await response.body?.cancel(); return problem(422, 'Unsupported recording format.'); }
    const playback = new Headers({
      'Content-Type': type,
      'Accept-Ranges': 'bytes',
      // Short browser cache only; revoking availability doesn't leave a public CDN copy.
      'Cache-Control': 'private, max-age=300',
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': 'inline',
    });
    for (const name of ['Content-Range', 'Content-Length']) {
      const value = response.headers.get(name);
      if (value) playback.set(name, value);
    }
    if (req.method === 'HEAD') { await response.body?.cancel(); return new Response(null, { status: response.status, headers: playback }); }
    return new Response(response.body, { status: response.status, headers: playback });
  } catch (e) {
    console.warn('publicClassAudio', step, e instanceof Error ? e.name : 'error', (e as {status?:number})?.status ?? 'unknown');
    return problem(503, 'Audio is temporarily unavailable.');
  }
}
