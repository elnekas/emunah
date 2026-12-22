"""Compile text/metadata recovery only. Does not touch application, make narration, or upload."""
from pathlib import Path
import json,hashlib,csv,zipfile
P=Path(__file__).resolve().parent
def load(f):return json.loads((P/f).read_text())
def sha(b):return hashlib.sha256(b).hexdigest()
def write(f,d):(P/f).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
native=load('native-and-assets.json'); book=load('stage-book.json'); q=load('qa/script-audit.json')
sectors=[set(c['id'] for c in group['sectors']) for group in native['settingAndCastPlan']]
mapping={
1:[['egypt-private-court-plea']]*6,
2:[['egypt-private-court-plea']]*2+[['egypt-private-revelation']]*4,
3:[['egypt-private-revelation']]*5+[['egypt-royal-offer']],
4:[['egypt-provision-departure']]*4+[['canaan-yaakov-reports']]*2,
5:[['canaan-yaakov-reports'],['beersheva-night'],['beersheva-night'],['family-journey'],['family-journey'],['family-journey']],
6:[['goshen-reunion']]*3+[['egypt-pharaoh-audience']]*3,
7:[['goshen-settlement']]+[['egypt-famine-exchange']]*4+[['goshen-settlement']]}
beats=list(csv.DictReader((P/'beat-and-stage-index.csv').open()))
assert len(beats)==book['beatCount']==q['totalBeats']==42 and q['totalUniqueVerses']==106
for b in book['sourceAndContentHashByAliyah']:
 assert b['contentSHA256']==sha((P/('aliyah-%d.json'%b['aliyah'])).read_bytes())==q['aliyot'][b['aliyah']-1]['sha256']
rows=[]; holds=[];times=load('timing-estimates.json')['estimates']
for n in range(1,8):
 sc=load('aliyah-%d.json'%n);bs=sc['beats']
 assert len(bs)==len(mapping[n])
 for i,(b,r) in enumerate(zip(bs,mapping[n])):
  assert set(r)<=sectors[n-1]
  rows.append(dict(aliyah=n,beat=b['id'],verses=b['refs'],nativeSector=' > '.join(r),framing=b['setting'],cast='; '.join(b['cast']),props='; '.join(b['props']),action=b['action']))
 for l in ('en','es','he'):
  t=next(m for m in times if m['aliyah']==n and m['language']==l)
  assert t['insideTarget']
  ws=[len(b[l].split()) for b in bs];expected=sum(ws)
  # This is an animatic planning handoff, not pre-baked timing. Audio boundaries replace it later.
  holds.append({'aliyah':n,'locale':l,'filmTargetSec':t['plannedSeconds'],'audioClock':None,'beats':[{'id':b['id'],'speechWordCount':v,'speechFraction':round(v/expected,4),'narration':b[l]} for b,v in zip(bs,ws)]})
with (P/'stage-cue-routing.csv').open('w',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
write('beat-planning.json',{'status':'Indicative pacing only; derive real frame markers from actual recorded words in this locale, retain meaningful time to see the hands/face/setting. Original class timing may not be substituted.','perLocale':holds})
totals={l:round(sum(t['plannedSeconds'] for t in times if t['language']==l),1) for l in ['en','es','he']}
book.update({'distinctPlannedNativeSectors':len(set.union(*sectors)),'castAndPropInventoryRecords':len(native['assets']),'fullParshaEstimatedSecondsByLanguage':totals,'actualAudioRenders':0,'actualSceneIntegrations':0,'narratorIsNotTeacherRecording':True});write('stage-book.json',book)
files={str(f.relative_to(P)):f.read_bytes() for f in P.rglob('*') if f.is_file() and f.suffix not in {'.zip','.pyc'} and '__pycache__' not in str(f) and not f.name.startswith('.')}
files['SHA256SUMS.txt']=''.join(sha(v)+'  '+k+'\n' for k,v in sorted(files.items())).encode()
o=P/'Olam-Katan-Vayigash-seven-aliyot-stage-book.zip'
with zipfile.ZipFile(o,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6)as z:
 for k,raw in sorted(files.items()):
  zi=zipfile.ZipInfo(k,(2026,12,22,0,0,0));zi.compress_type=zipfile.ZIP_DEFLATED;z.writestr(zi,raw)
with zipfile.ZipFile(o)as z:
 assert not z.testzip()
 for line in z.read('SHA256SUMS.txt').decode().splitlines():
  h,k=line.split('  ',1);assert sha(z.read(k))==h
print(f'{len(files)} files; {len(rows)} beats; {len(set.union(*sectors))} sector configurations; estimated running times: {totals}')
for f in [o,P/'Olam-Katan-Vayigash-stage-reader.pdf']:print(f.name, f.stat().st_size,sha(f.read_bytes()))
