#!/usr/bin/env python3
"""Generate the handoff register from the ledger, staged queue, and a live export."""
import argparse
import json
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1]
audio = root / 'data/audio'
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--live', type=Path, default=audio / 'section_audio.json')
p.add_argument('--as-of', required=True, help='UTC date or timestamp of verified readback/export')
args = p.parse_args()
def load(path):
    return json.loads(path.read_text(encoding='utf-8'))
def clean(value):
    return str(value).replace('|', '\\|').replace('\n', ' ')
def row(*cells):
    return '| ' + ' | '.join(map(clean, cells)) + ' |'
def clock(s):
    ms = round(s*1000)
    mins, rest = divmod(ms,60000)
    return f'{mins}:{rest/1000:06.3f}'

lessons = sorted(load(root / 'data/ledger/lessons.json'), key=lambda x: x['lesson_key'])
queued = load(audio / 'ready/manifest.json')
live = load(args.live)
if not isinstance(live, list):
    raise SystemExit('Expected a complete JSON array of SectionAudio rows.')
slots = {}
for lesson in lessons:
    for lang in ('en', 'es'):
        visuals = lesson.get(f'section_visuals_{lang}') or []
        if isinstance(visuals, dict):
            visuals = visuals.get('sections', [])
        for n, v in enumerate(visuals, 1):
            slots[f"{lesson['lesson_key']}#s{n}@{lang}"] = (lesson['lesson_key'], lang, n, v['heading'])

all_live = Counter(x['section_key'] for x in live)
verified = {x['section_key'] for x in live if x['status'] == 'verified'}
stage = {x['section_key']:x for x in queued}
if len(stage) != len(queued):
    raise SystemExit('Duplicate queued section key.')
for k, x in stage.items():
    if k not in slots or (x['lesson_key'], x['lang'], x['ordinal'], x['heading']) != slots[k]:
        raise SystemExit(f'Queued row does not match ledger: {k}')

# Duplicated/draft live records are issues, not an instruction to change them.
def status(k):
    if all_live[k] > 1 or (all_live[k] and k not in verified):
        return 'Review live record'
    if k in verified:
        return 'Live — verified record'
    if k in stage:
        return 'Ready to import'
    return 'Not cut yet'

totals = Counter(status(k) for k in slots)
lines = [
    '# Emunah lesson-audio register',
    '', f'Live record snapshot: **{args.as_of}** (record readback, not a playback test).',
    '', f"**{len(slots)}** section-language slots · **{totals['Live — verified record']}** verified live records · "
    f"**{totals['Ready to import']}** ready to import · **{totals['Not cut yet']}** not cut yet"
    + (f" · **{totals['Review live record']}** need record review." if totals['Review live record'] else '.'),
    '', '## Handoff for the Base44 agent',
    '', '1. Use [the queue manifest](ready/manifest.json) as input. Match by the exact section key, not by heading text alone. Check the live lesson heading and language before writing. Do not substitute the full Drive recording.',
    '2. Check whether the earlier audio workflow is still active. Use one writer at a time. Skip verified rows already present, and flag duplicates, drafts, or changed headings rather than replacing them.',
    '3. Import one ready clip first using [the import instructions](ready/README.md). Verify the uploaded audio, the exact live row, and playback from the student lesson page in the correct language. Then finish the queue and report any exceptions.',
    '4. Export the resulting live SectionAudio rows and regenerate this register with the export as `--live` and its UTC date as `--as-of`. Do not mark a clip live just because its MP3 is present in Git.',
    '', 'See [audio matching notes](REVIEW_NOTES.md) for known source gaps and cautions.',
    '', '## Cut and paired',
    '', row('Section key', 'Lesson heading', 'Audio', 'Source and exact excerpt', 'Duration (s)', 'Status'),
    row(*['---']*6),
]
for k,x in sorted(stage.items(), key=lambda pair: slots[pair[0]][:3]):
    src = f"{x['source']} {clock(x['start'])}–{clock(x['end'])} ({', '.join(x['chunks'])})"
    lines.append(row(k, x['heading'], f"[{x['file']}](ready/{x['file']})", src, f"{x['duration_seconds']:.3f}", status(k)))
lines += ['', '## Remaining coverage by lesson', '', 'The numbers under Open are teaching-section ordinals. Not all open slots necessarily have a suitable original excerpt.', '',
          row('Lesson', 'Language', 'Verified / Ready / Open / Review', 'Open section ordinals'), row(*['---']*4)]
for lesson in lessons:
    for lang in ('en', 'es'):
        subset = [(k,info) for k,info in slots.items() if info[:2] == (lesson['lesson_key'],lang)]
        n = Counter(status(k) for k,_ in subset)
        pending = ', '.join(str(x[2]) for k,x in subset if status(k)=='Not cut yet') or '—'
        lines.append(row(lesson['lesson_key'],lang, ' / '.join(str(n[s]) for s in ('Live — verified record','Ready to import','Not cut yet','Review live record')),pending))
lines += ['', '## Live record baseline', '', row('Section key', 'Lesson heading', 'Live status'), row(*['---']*3)]
for k in sorted(all_live.keys() & slots.keys(), key=lambda key: slots[key][:3]):
    lines.append(row(k, slots[k][3], status(k)))
unknown = sorted((set(all_live) | set(stage)) - set(slots))
if unknown:
    lines += ['', '## Keys outside the ledger', '', *[f'- `{key}`' for key in unknown]]
(audio / 'REGISTER.md').write_text('\n'.join(lines)+'\n', encoding='utf-8')
