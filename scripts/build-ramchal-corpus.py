#!/usr/bin/env python3
"""Rebuild local Ramchal shelves from identified redistributable editions. No runtime API."""
import collections,concurrent.futures,hashlib,html,json,pathlib,re,time,unicodedata,urllib.parse as Q,urllib.request as U
AUTHOR='moses-chaim-luzzatto-(ramchal)'
BOOKS={
 'my':('Mesillat Yesharim','Shechem Messilat Yesharim','Path of the Just. Trans. Rabbi Yosef Sebag'),
 'dh':('Derekh Hashem','Handwritten Manuscript EH 47 C 32. 1896','Sefaria Edition 2019, Translated by Rabbi Francis Nataf'),
 'ten':('Asarah Perakim LeRamchal','Assarah Perakim -- Torat Emet',None),
 'etz':('Derech Etz Chayim (Ramchal)','Derech Etz Chayim - Wikisource',None),
 'essay':('Essay on Fundamentals','Maamar HaIkarim - Wikisource',None),
 'rhetoric':('Sefer HaMelitzah','Jerusalem, 1949',None),
 'logic':('Sefer HaHiggayon','Jerusalem, 1948',None),
 'openings':('Kalach Pitchei Chokhmah','Kalach Pitchei Chokhmah -- grimoar',None),
}
out=pathlib.Path('public/olam-katan/ramchal');out.mkdir(parents=True,exist_ok=True)
def api(path,params={}):
 url='https://www.sefaria.org/api/'+path+('?'+Q.urlencode(params) if params else '')
 for attempt in range(3):
  try:
   return json.load(U.urlopen(U.Request(url,headers={'User-Agent':'OlamKatan-course-corpus-import/1.0'}),timeout=40))
  except Exception:
   if attempt==2: raise
   time.sleep(1+attempt)
def clear(v):
 v=re.sub(r'<sup\b[^>]*class=["\'][^"\']*footnote[^"\']*["\'][^>]*>.*?</sup>\s*<i\b[^>]*class=["\'][^"\']*footnote[^"\']*["\'][^>]*>.*?</i>', '',v,flags=re.I|re.S)
 return ' '.join(html.unescape(re.sub('<[^>]*>',' ',v)).split())
def flatten(v,loc=()):
 if isinstance(v,str):yield loc,v
 else:
  assert isinstance(v,list)
  for i,t in enumerate(v,1):yield from flatten(t,(*loc,i))
def schema(n,path):
 if not n.get('nodes'): yield path,n['depth']; return
 for child in n['nodes']:
  eng=next((t['text'] for t in child.get('titles',[]) if t['lang']=='en' and t.get('primary')), child.get('sharedTitle') or child.get('key'))
  assert eng
  yield from schema(child,path if child.get('default') else path+', '+eng)
def version(ref,lang,edition):
 d=api('v3/texts/'+Q.quote(ref),{'version':lang+'|'+edition});v=next(v for v in d['versions'] if v['versionTitle']==edition)
 assert d['ref']==ref and v['actualLanguage']==('he' if lang=='hebrew' else 'en') and not d.get('index_offsets_by_depth'),(ref,d.get('ref'))
 assert v['license'] in (['Public Domain','CC0','CC-BY-SA'] if lang=='hebrew' else ['Public Domain','CC0','CC-BY']),v['license']
 return v
stop=set('a an as at is to of was not with their by from also that which who they may what all than would thus even he in the its his you are our those through about for then only when will were have this there him these and can has for be not out unto but one how been such does should upon ones said more our them shall shall into no same it or i your themselves say said because some any been over very therefore they me myself we our us thus man person'.split())
def words(s):
 return [w for w in re.findall('[a-z]+',s.lower()) if len(w)>=3 and w not in stop]
def pieces(s):
 while len(s)>1450:
  pos=max(s.rfind(' ',0,1450),0) or 1450; yield s[:pos];s=s[pos:].lstrip()
 if s:yield s
def compact(o):return json.dumps(o,ensure_ascii=False,separators=(',',':'))
manifest={'format':1,'provider':'Sefaria','author':'Ramchal','books':[]}
for id,(title,he,en) in BOOKS.items():
 ix=api('v2/raw/index/'+Q.quote(title));assert ix['authors']==[AUTHOR]
 leaves=list(schema(ix['schema'],title));rows=[];nodeInfo=[];total_n=0;ameta={}
 def readleaf(arg):
  i,(ref,depth)=arg
  hv=version(ref,'hebrew',he)
  ev=version(ref,'english',en) if en else None
  return i,ref,depth,hv,ev
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  for i,ref,depth,hv,ev in pool.map(readleaf,enumerate(leaves)):
   if i==0:
    ameta={'license':hv['license'],'version':he,'versionSource':hv['versionSource']}
    if ev:ameta['keywordEdition']={'title':en,'license':ev['license'],'versionSource':ev.get('versionSource'),'credit':en,'licenseUrl':'https://creativecommons.org/licenses/by/4.0/','changes':'English search terms selected and reordered from the aligned translation; not displayed as quotations.'}
   enSeg=dict(flatten(ev['text'])) if ev else {}
   count=0
   for loc,h in flatten(hv['text']):
    # Sefaria's book catalog also contains publisher paratext; it is not the teacher speaking.
    if (id=='openings' and loc==(104,3)) or ref=='Sefer HaMelitzah, Epilogue' or (id=='ten' and loc in ((1,1),(1,2))) or (id=='etz' and loc==(1,)):continue
    h=clear(h)
    if not re.search('[א-ת]',h):continue
    assert len(loc)==depth
    fullref=ref+' '+':'.join(map(str,loc))
    # Search-only terms from the aligned, credited translation; never a translation attributed to the teacher.
    terms=sorted(set(words(clear(enSeg.get(loc,'')))))
    for j,piece in enumerate(pieces(h)):
     rows.append([i,'.'.join(map(str,loc)),j+1,piece,terms])
    total_n+=1;count+=1
   nodeInfo.append([ref,count])
 shards=[];start=0
 while start<len(rows):
  end=start;size=0
  while end<len(rows) and size<185000:
   size+=len(compact(rows[end]).encode());end+=1
  blob=compact(rows[start:end]).encode();dg=hashlib.sha256(blob).hexdigest();name=id+'-'+dg[:16]+'.json'
  (out/name).write_bytes(blob);shards.append({'path':name,'count':end-start,'sha256':dg});start=end
 manifest['books'].append(dict(id=id,title=title,nodes=nodeInfo,segments=total_n,excerpts=len(rows),shards=shards,**ameta))
 print(id,title,total_n,len(rows),len(shards),flush=True)
# Additional primary edition where Sefaria's Hebrew license is unknown.
import subprocess,sys
daatfile=pathlib.Path('/tmp/ramchal-daat-wikisource.json')
subprocess.run([sys.executable,str(pathlib.Path(__file__).with_name('fetch-ramchal-daat.py')),str(daatfile)],check=True)
data=json.loads(daatfile.read_text())
assert len(data['sections'])==195 and data['license']=='CC BY-SA 4.0'
book=dict(id='daat',title=data['title'],license=data['license'],licenseUrl=data['licenseUrl'],version=data['version'],
 versionSource=data['source'],attribution=data['attribution'],changes=data['changes'],history=data['history'],nodes=[[data['title'],195]],
 segments=195,shards=[],sectionMeta=[[x['numeral'],x['speaker']] for x in data['sections']])
rows=[]
for x in data['sections']:
 fragment=0
 paras=[]
 for para in x['paragraphs']:
  if not re.search('[א-ת]',para) and paras:paras[-1]+=' '+para
  else:paras.append(para)
 for para in paras:
  for piece in pieces(para):
   fragment+=1
   rows.append([0,str(x['section']),fragment,piece,[]])
book['excerpts']=len(rows)
for k in range(0,len(rows),84):
 sub=rows[k:k+84];blob=compact(sub).encode();dg=hashlib.sha256(blob).hexdigest();name='daat-'+dg[:16]+'.json'
 (out/name).write_bytes(blob);book['shards'].append(dict(path=name,count=len(sub),sha256=dg))
manifest['books'].append(book)
(out/'manifest.json').write_text(compact(manifest))
tracked={s['path'] for b in manifest['books'] for s in b['shards']}
for file in out.glob('*.json'):
 if re.fullmatch(r'[a-z]+-[0-9a-f]{16}\.json',file.name) and file.name not in tracked:file.unlink()
credits=['# Local Ramchal source editions','Texts: Moshe Chaim Luzzatto. Search and typography normalization and excerpt boundaries: Olam Katan.','Normalized and split derived CC BY-SA text portions are offered under their original share-alike terms.']
for b in manifest['books']:
 credits.append(b['title']+' · '+b['version']+' · '+b['license']+' · '+b['versionSource'])
 if 'attribution' in b:credits.append(b['attribution']+' · '+b['licenseUrl']+' · '+b['history']+' · '+b['changes'])
 if b['license']=='CC-BY-SA':credits.append('Wikisource contributors · '+b['versionSource']+' · https://creativecommons.org/licenses/by-sa/ · whitespace and presentation markup normalized.')
 if b.get('keywordEdition'):
  c=b['keywordEdition'];credits.append(c['title']+' · '+c['license']+' · '+c['licenseUrl']+' · '+c['versionSource']+' · '+c['changes'])
(out/'CREDITS.txt').write_text('\n\n'.join(credits)+'\n')


