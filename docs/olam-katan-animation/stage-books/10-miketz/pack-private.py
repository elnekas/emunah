"""Text/metadata packaging. No hosted writes, speech, images or game renders; no unpublished app source in archive."""
from pathlib import Path
import json,hashlib,csv,zipfile,re,os
P=Path(__file__).resolve().parent
def load(f):return json.loads((P/f).read_text())
def sha(b):return hashlib.sha256(b).hexdigest()
def write(f,d):(P/f).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
native=load('source/native-and-assets.json');book=load('stage-book.json');audit=load('qa/script-audit.json');time=load('timing-estimates.json')['estimates']
def ints(r):
 x=re.fullmatch(r'(?:Genesis )?(\d+):(\d+)(?:[–-](?:(\d+):)?(\d+))?',r);assert x,r
 a,b,c,d=x.groups();return (int(a)*100+int(b),int(c or a)*100+int(d or b))
rows=[];plan=[];allsectors=set()
for n in range(1,8):
 f=P/('aliyah-%d.json'%n);script=load(f.name);s=native['settingAndCastPlan'][n-1]['sectors'];allsectors.update(c['id'] for c in s)
 assert book['sourceAndContentHashByAliyah'][n-1]['contentSHA256']==sha(f.read_bytes())==audit['aliyot'][n-1]['sha256']
 for b in script['beats']:
  l,h=ints(b['refs']);ss=[c['id'] for c in s if ints(c['refs'])[0]<=h and ints(c['refs'])[1]>=l];assert ss,(b['id'],s)
  rows.append(dict(aliyah=n,beat=b['id'],verses=b['refs'],sectors=' > '.join(ss),view=b['setting'],cast='; '.join(b['cast']),props='; '.join(b['props']),action=b['action']))
 for lang in ('en','es','he'):
  t=next(i for i in time if i['language']==lang and i['aliyah']==n);assert t['insideTarget']
  ws=[len(b[lang].split()) for b in script['beats']];plan.append({'aliyah':n,'locale':lang,'estimatedSeconds':t['plannedSeconds'],'verifiedAudioStartSec':None,'beatTimingBasis':'Relative script weight only. Timecode must be measured from later real localized narration.','beats':[dict(id=b['id'],words=w,wordsFraction=round(w/sum(ws),4)) for b,w in zip(script['beats'],ws)]})
with (P/'stage-cue-routing.csv').open('w',newline='')as f:
 w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
write('beat-planning.json',dict(status='Planning without rendered audio.',tracks=plan))
tot={l:round(sum(t['plannedSeconds'] for t in time if t['language']==l),1) for l in ('en','es','he')}
book.update(distinctPlannedNativeSectors=len(allsectors),castAndPropInventoryRecords=len(native['assets']),estimatedSecondsByLanguage=tot,actualAudioRenders=0,actualSceneIntegrations=0)
assert book['beatCount']==len(rows)==audit['totalBeats']==42 and book['totalVerses']==audit['totalUniqueVerses']==146
write('stage-book.json',book)
files={str(f.relative_to(P)):f.read_bytes() for f in P.rglob('*') if f.is_file() and f.suffix not in {'.zip','.pyc'} and not any(x in {'__pycache__','work'} for x in f.relative_to(P).parts)}
assert 'qa/FINAL-SCRIPT-QA.md' in files and 'README.md' in files
files['SHA256SUMS.txt']=''.join(sha(v)+'  '+k+'\n' for k,v in sorted(files.items())).encode()
zpath=P/'Olam-Katan-Miketz-seven-aliyot-stage-book.zip'
with zipfile.ZipFile(zpath,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6)as z:
 for k,raw in sorted(files.items()):
  item=zipfile.ZipInfo(k,(2026,12,22,0,0,0));item.compress_type=zipfile.ZIP_DEFLATED;z.writestr(item,raw)
with zipfile.ZipFile(zpath)as z:
 assert not z.testzip()
 for line in z.read('SHA256SUMS.txt').decode().splitlines():
  h,k=line.split('  ',1);assert sha(z.read(k))==h
print(f"{len(files)} files; {len(allsectors)} verified sector plans; {len(rows)} beats. {tot}")
for f in (zpath,P/'Olam-Katan-Miketz-stage-reader.pdf'):print(f.name,f.stat().st_size,sha(f.read_bytes()))
