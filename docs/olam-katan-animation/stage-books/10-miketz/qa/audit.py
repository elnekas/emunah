from pathlib import Path
import json,re,hashlib,collections
q=Path(__file__).resolve().parent
p=q.parent
maxv={41:57,42:38,43:34,44:34}
bounds=[(41,1,41,14),(41,15,41,38),(41,39,41,52),(41,53,42,18),(42,19,43,15),(43,16,43,29),(43,30,44,17)]
def seq(c,v,d,w):
 return [(i,j) for i in range(c,d+1) for j in range(v if i==c else 1,(w if i==d else maxv[i])+1)]
def refseq(ref):
 m=re.fullmatch(r'Genesis\s+(\d+):(\d+)(?:[-–](?:(\d+):)?(\d+))?',ref)
 assert m,ref
 c,v,e,w=m.groups();c=int(c);v=int(v);return seq(c,v,int(e or c),int(w or v))
wordpat=r"[\w]+(?:['’–-][\w]+)*"
rates={'en':(186.3,166.8,201.1),'es':(209.3,196.2,241.7),'he':(130.8,116.1,148.5)}
out=[]
for n,bo in enumerate(bounds,1):
 f=p/f'aliyah-{n}.json';m=json.loads(f.read_text());bs=m['beats']
 expected=seq(*bo);verses=[v for b in bs for v in refseq(b['refs'])]
 counts=collections.Counter(verses);dupes={f'{a}:{b}':c for (a,b),c in counts.items() if c>1}
 assert sorted(counts)==expected,(n,sorted(set(expected)-set(counts)),sorted(set(counts)-set(expected)))
 assert all(b.get(lang) and isinstance(b[lang],str) for b in bs for lang in rates)
 assert len({b['id'] for b in bs})==len(bs)
 assert all(not re.search(r'\bG[- ]?d\b|\bGod\b',b['en']) for b in bs)
 durations={}
 for lang,(rate,low,high) in rates.items():
  words=sum(len(re.findall(wordpat,b[lang])) for b in bs)
  durations[lang]={'words':words,'speechEstimateSec':round(words*60/rate,1),'speechRateLowHighSec':[round(words*60/high,1),round(words*60/low,1)],'illustrativeFilmEstimateSec':[round(words*60/rate+len(bs)+2,1),round(words*60/rate+2*len(bs)+4,1)]}
 out.append({'aliyah':n,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'beats':len(bs),'uniqueVerses':len(counts),'duplicates':dupes,'timing':durations})
(q/'script-audit.json').write_text(json.dumps({'scope':'Reference/coverage and estimate only; actual narration/ASR/runtime not tested. Film range assumes 1–2s holds per beat and 2–4s start/end; actual acting cadence must be designed.','totalUniqueVerses':sum(x['uniqueVerses'] for x in out),'totalBeats':sum(x['beats'] for x in out),'aliyot':out},indent=2)+'\n')
for x in out:print(x['aliyah'],x['beats'],x['uniqueVerses'],x['duplicates'], [(l,v['words'],v['speechEstimateSec'],v['illustrativeFilmEstimateSec']) for l,v in x['timing'].items()])
