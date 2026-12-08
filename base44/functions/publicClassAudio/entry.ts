import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// The owner approved the 60 recordings in this frozen Source Library release,
// not arbitrary Drive files, raw transcripts, or later SourceTranscript imports.
const approved: Record<string,[string,number]> = {
  "T01": [
    "audio/ogg",
    4629192
  ],
  "T02": [
    "audio/mp4",
    22454145
  ],
  "T03": [
    "audio/mp4",
    51015054
  ],
  "T04": [
    "audio/ogg",
    6170890
  ],
  "T05": [
    "audio/mp4",
    62456637
  ],
  "T06": [
    "audio/mp4",
    82064164
  ],
  "T07": [
    "audio/mp4",
    73231020
  ],
  "T08": [
    "audio/mp4",
    23819459
  ],
  "T09": [
    "audio/mp4",
    16254481
  ],
  "T10": [
    "audio/mp4",
    25571807
  ],
  "T11": [
    "audio/mp4",
    14569995
  ],
  "T12": [
    "audio/mp4",
    28294249
  ],
  "T13": [
    "audio/mp4",
    19256493
  ],
  "T14": [
    "audio/mp4",
    19256493
  ],
  "T15": [
    "audio/mp4",
    17761551
  ],
  "T16": [
    "audio/ogg",
    7214247
  ],
  "T17": [
    "audio/mp4",
    12923805
  ],
  "T18": [
    "audio/mp4",
    45455540
  ],
  "T19": [
    "audio/mp4",
    88603984
  ],
  "T20": [
    "audio/mp4",
    84953652
  ],
  "T21": [
    "audio/mp4",
    19022751
  ],
  "T22": [
    "audio/mp4",
    23057076
  ],
  "T23": [
    "audio/ogg",
    7403814
  ],
  "T24": [
    "audio/mp4",
    23281296
  ],
  "T25": [
    "audio/mp4",
    22646848
  ],
  "T26": [
    "audio/mp4",
    18800536
  ],
  "T27": [
    "audio/mp4",
    21675463
  ],
  "T28": [
    "audio/mp4",
    25556048
  ],
  "T29": [
    "audio/mp4",
    20501596
  ],
  "T30": [
    "audio/mp4",
    26285868
  ],
  "T31": [
    "audio/mp4",
    18193525
  ],
  "T32": [
    "audio/mp4",
    24755522
  ],
  "T33": [
    "audio/mp4",
    41583037
  ],
  "T34": [
    "audio/mp4",
    23107824
  ],
  "T35": [
    "audio/mp4",
    15755964
  ],
  "T36": [
    "audio/mp4",
    25441655
  ],
  "T37": [
    "audio/mp4",
    21751063
  ],
  "T38": [
    "audio/mp4",
    29101885
  ],
  "T39": [
    "audio/mp4",
    32632817
  ],
  "EMU-L26-R040": [
    "audio/mp4",
    27524634
  ],
  "EMU-L26-R041": [
    "audio/mp4",
    19709980
  ],
  "EMU-L26-R042": [
    "audio/mp4",
    24439253
  ],
  "EMU-L26-R043": [
    "audio/mp4",
    22564929
  ],
  "EMU-L26-R044": [
    "audio/mp4",
    21118663
  ],
  "EMU-L26-R045": [
    "audio/mp4",
    26711905
  ],
  "EMU-L26-R046": [
    "audio/mp4",
    26157533
  ],
  "EMU-L26-R047": [
    "audio/mp4",
    22945705
  ],
  "EMU-L26-R049": [
    "audio/mp4",
    20164427
  ],
  "EMU-L26-R050": [
    "audio/mp4",
    22660864
  ],
  "EMU-L26-R051": [
    "audio/mp4",
    19197565
  ],
  "EMU-L26-R052": [
    "audio/mp4",
    21391420
  ],
  "EMU-L26-R053": [
    "audio/mp4",
    19511965
  ],
  "EMU-L26-R054": [
    "audio/mp4",
    22202895
  ],
  "EMU-L26-R055": [
    "audio/mp4",
    22666293
  ],
  "EMU-L26-R056": [
    "audio/mp4",
    18313145
  ],
  "EMU-L26-R057": [
    "audio/mp4",
    23003583
  ],
  "EMU-L26-R058": [
    "audio/mp4",
    19681703
  ],
  "EMU-L26-R059": [
    "audio/mp4",
    21555730
  ],
  "EMU-L26-R060": [
    "audio/mp4",
    28876167
  ],
  "EMU-L26-R061": [
    "audio/mp4",
    20897635
  ]
};
const driveId = /^[A-Za-z0-9_-]{20,120}$/;
const rangeSyntax = /^bytes=(?:\d{1,11}-\d{0,11}|-\d{1,11})$/;

export default async function(req: Request): Promise<Response> {
  const problem = (status: number, error: string) => Response.json({ error }, {
    status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
  if (req.method !== 'GET' && req.method !== 'HEAD') return problem(405, 'Method not allowed.');
  const params = new URL(req.url).searchParams;
  const key = params.get('source') || '';
  if (!Object.hasOwn(approved, key) || params.getAll('source').length !== 1) return problem(404, 'Recording not available.');
  const [type, expectedBytes] = approved[key];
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
    const reported = response.headers.get('Content-Range')?.split('/').at(-1) || response.headers.get('Content-Length');
    if (Number(reported) !== expectedBytes) {
      await response.body?.cancel();
      return problem(409, 'This recording changed and needs review.');
    }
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
    if (req.method === 'HEAD') {
      await response.body?.cancel();
      playback.delete('Content-Range');
      playback.set('Content-Length', String(expectedBytes));
      return new Response(null, { status: 200, headers: playback });
    }
    return new Response(response.body, { status: response.status, headers: playback });
  } catch (e) {
    console.warn('publicClassAudio', step, e instanceof Error ? e.name : 'error', (e as {status?:number})?.status ?? 'unknown');
    return problem(503, 'Audio is temporarily unavailable.');
  }
}
