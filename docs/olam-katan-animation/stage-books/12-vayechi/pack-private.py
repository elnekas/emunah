from pathlib import Path
import csv, json, hashlib,zipfile
P=Path(__file__).resolve().parent
d=json.loads((P/'native-and-assets.json').read_text());old=json.loads((P/'stage-book.json').read_text())
sectors={c['id'] for r in d['settingAndCastPlan'] for c in r['sectors']}
with (P/'beat-and-stage-index.csv').open() as f:rows=list(csv.DictReader(f))
for b in rows:
 i=int(b['aliyah']);k=b['id']
 if i<=3:ids=['egypt-yaakov-home']
 elif i<=5:ids=['egypt-family-blessing']
 elif i==6:
  if k in ('binyamin-twelve','burial-command','mourning'):ids=['egypt-family-blessing']
  elif k=='permission':ids=['egypt-royal-request']
  elif k=='journey-burial':ids=['burial-procession-goren-ha-atad','cave-machpelah','egypt-reconciliation']
  elif k in ('brothers-plea','intentions'):ids=['egypt-reconciliation']
  else:raise ValueError(k)
 else:ids=['egypt-reconciliation' if k=='sustain' else 'egypt-yosef-final-oath']
 assert set(ids)<=sectors
 b['nativeSettingPlanIds']=' -> '.join(ids)
with (P/'stage-cue-routing.csv').open('w',newline='') as f:
 writer=csv.DictWriter(f,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
assert len(rows)==old['beatCount']==45 and len(sectors)==7
qa=json.loads((P/'qa/script-audit.json').read_text());assert qa['totalBeats']==45 and qa['totalUniqueVerses']==85
for x,y in zip(qa['aliyot'],old['sourceAndContentHashByAliyah']):assert x['sha256']==y['contentSHA256']
a=json.loads((P/'existing-a2-cue.json').read_text());assert all(len(b['matchedScriptBeats'])==1 for v in a['perLocale'].values() for b in v['beats'])
files={str(f.relative_to(P)):f.read_bytes() for f in P.rglob('*') if f.is_file() and f.suffix!='.zip' and '__pycache__' not in str(f)}
sha=lambda a:hashlib.sha256(a).hexdigest()
files['SHA256SUMS.txt']=''.join(sha(v)+'  '+k+'\n' for k,v in sorted(files.items())).encode()
o=P/'Olam-Katan-Vayechi-seven-aliyot-stage-book.zip'
with zipfile.ZipFile(o,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6)as z:
 for k,raw in sorted(files.items()):
  zi=zipfile.ZipInfo(k,(2026,12,22,0,0,0));zi.compress_type=zipfile.ZIP_DEFLATED;z.writestr(zi,raw)
with zipfile.ZipFile(o)as z:
 assert z.testzip() is None
 for line in z.read('SHA256SUMS.txt').decode().splitlines():
  h,k=line.split('  ',1);assert sha(z.read(k))==h
print('assets',len(d['assets']),'files',len(files),'set-configs',len(sectors))
for f in [o,P/'Olam-Katan-Vayechi-stage-reader.pdf']:print(f.name, f.stat().st_size,sha(f.read_bytes()))
