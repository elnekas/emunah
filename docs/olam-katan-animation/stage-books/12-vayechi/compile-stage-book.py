"""Build repeatable text-only Vayechi preproduction package from seven reviewed source files.
No TTS, camera rendering or service calls, nor any application writes.
"""
from pathlib import Path
import csv, hashlib, json, re, zipfile, sys
P=Path(__file__).resolve().parent; w=P.parent
def read(f):return json.loads(f.read_text())
def put(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def sstr(v):
 if isinstance(v,str):return v
 elif isinstance(v,list):return '; '.join(map(sstr,v))
 elif isinstance(v,dict):return '; '.join(k+': '+sstr(x) for k,x in v.items())
 return str(v)
lang=('en','es','he')
source=read(P/'native-and-assets.json')
native=source['exactNativeParsha']['aliyot'];scripts=[read(P/f'aliyah-{i}.json') for i in range(1,8)]
ref=read(w/'olam-vayeshev-cinematic/audio/audio-timing.json') if (w/'olam-vayeshev-cinematic/audio/audio-timing.json').exists() else read(P/'references'/'timing-vayeshev.json')
cue=read(w/'olam-native-vayechi/audio-production/audio-timing.json') if (w/'olam-native-vayechi/audio-production/audio-timing.json').exists() else read(P/'references'/'timing-crossing.json')
rates={};metrics=[]
for l,v in ref['locales'].items():
 t=sum(b['end']-b['start'] for b in v['beats']);wc=sum(len(b['caption'].split()) for b in v['beats'])
 rates[l]={'auditedReferenceWords':wc,'auditedReferenceSpeechSeconds':round(t,3),'wordsPerMinute':round(wc*60/t,2),'voice':v['voice'],'referenceFullDurationSeconds':v['duration']}
titles=['The last years in Egypt','The crossed hands','A blessing for future families','Calling the sons together','Four more blessings','Machpelah, and the brothers’ fear','The oath in Egypt']
rows=[];out={l:[] for l in lang};crossingMeta={}
for i,(d,n) in enumerate(zip(scripts,native),1):
 assert int(d['aliyah'])==i and d['beats'] and all(d['title'][l].strip() for l in lang)
 assert len(set(b['id'] for b in d['beats']))==len(d['beats'])
 for l in lang:
  chunks=[b[l] for b in d['beats']];assert all(isinstance(s,str) and s.strip() for s in chunks)
  inner=d['inner'][l]; assert isinstance(inner,str) and inner.strip()
  wc=sum(len(s.split()) for s in chunks);bt=len(chunks)
  # EN/ES are fast models; slow only to a modest, indicated figure if a compact script requires it. These are planning durations not shipping audio.
  wpm0=rates[l]['wordsPerMinute']
  holds=3.4+max(0,bt-1)*.95
  pace=wpm0
  fast=wc*60/pace+holds
  if fast<62:pace=max(wpm0*.86,min(pace,wc*60/(62-holds)))
  plan=wc*60/pace+holds
  metrics.append(dict(aliyah=i,language=l,beatCount=bt,words=wc,referenceWPM=wpm0,plannedWPM=round(pace,2),basicActingHoldEstimateSeconds=round(holds,2),empiricalEstimateSeconds=round(fast,1),plannedSeconds=round(plan,1),planningOnly=True,insideTarget=60<=plan<=85,notes='Words, characters, prosody and proper-name aliases vary. No measured audio for this full aliyah. Explicit optional interpretation excluded.'))
  out[l].append(f"## {i}. {d['title'][l]}\n\nGenesis {n['verses']}\n\n"+'\n\n'.join(f"**{b['refs']}**  \n{b[l].strip()}" for b in d['beats'])+({'en':'\n\n*Inner reading · separate from Torah narration*','es':'\n\n*Lectura interior · separada de la narración de la Torá*','he':'\n\n*קריאה פנימית של הקורס, בנפרד מסיפור התורה*'}[l])+f"  \n{inner}\n")
 for b in d['beats']:
  rows.append({'aliyah':i,'id':b['id'],'refs':b['refs'],'setting':sstr(b['setting']),'cast':sstr(b['cast']),'props':sstr(b['props']),'action':sstr(b['action'])})
(P/'references').mkdir(exist_ok=True); put(P/'references'/'timing-vayeshev.json',ref);put(P/'references'/'timing-crossing.json',cue)
for l,chapters in out.items():
 title={'en':'Vayechi · seven aliyot','es':'Vayejí · siete aliyot','he':'ויחי · שבע העליות'}[l]
 (P/f'reader-{l}.md').write_text('# '+title+'\n\n'+'\n'.join(chapters))
with (P/'beat-and-stage-index.csv').open('w',newline='') as f:
 wr=csv.DictWriter(f,fieldnames=list(rows[0]));wr.writeheader();wr.writerows(rows)
put(P/'timing-estimates.json',dict(reference='Measured words per minute in decoded Vayeshev film speech windows only; full Vayechi tracks have not been synthesized.',rates=rates,targetSeconds=[60,85],estimates=metrics))
reuse=dict(note='Use only where exact wording and boundaries match. These are existing four-beat CLIP timings, never timings for full aliyah 2. Do not rerecord or change the old audition. Original SHA references are for the audio profile, not stage code.',aliyah=2,sourceRange=cue['sourceCoverage'],perLocale={})
for l,v in cue['locales'].items():
 matches=[]
 for ob in v['beats']:
  ids=[b['id'] for b in scripts[1]['beats'] if ob['caption'].strip() in b[l]]
  matches.append(dict(oldBeat=ob['id'],caption=ob['caption'],startSeconds=ob['start'],endSeconds=ob['end'],matchedScriptBeats=ids))
 reuse['perLocale'][l]=dict(track=v['file'],sha256=v['sha256'],duration=v['duration'],beats=matches)
put(P/'existing-a2-cue.json',reuse)
s=dict(scope='Private source-locked story planning (not 7 films, recorded narration, or implemented game).',parsha=12,aliyot=7,languageVersions=21,totalVerses=85,beatCount=len(rows),stageDataFile='native-and-assets.json',sourceAndContentHashByAliyah=[{'aliyah':i,'verseRange':n['verses'],'title':d['title'],'beats':len(d['beats']),'contentSHA256':sha(P/f'aliyah-{i}.json'),'estimateSec':{m['language']:m['plannedSeconds'] for m in metrics if m['aliyah']==i}} for i,(d,n) in enumerate(zip(scripts,native),1)],referenceEngineSHA256=source['coreSha256'],sourceAudit='qa/',unmeasuredTrackCount=21)
put(P/'stage-book.json',s)
print('beats',len(rows),'estimate range',min(m['plannedSeconds'] for m in metrics),max(m['plannedSeconds'] for m in metrics));print('timing exceptions',[(m['aliyah'],m['language'],m['plannedSeconds']) for m in metrics if not m['insideTarget']]);print('A2 exact-matched:',{l:sum(bool(b['matchedScriptBeats']) for b in v['beats']) for l,v in reuse['perLocale'].items()})
