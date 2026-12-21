#!/usr/bin/env python3
"""Verified Hebrew Wikisource edition. Run with output JSON path under /tmp."""
import hashlib,html,json,re,sys
from pathlib import Path
from urllib.parse import quote,urlencode
from urllib.request import Request,urlopen
from html.parser import HTMLParser
REV=2904949
ROOT='https://he.wikisource.org/'
def get(url):
 return urlopen(Request(url,headers={'User-Agent':'OlamKatanResearch/1.0 (educational text corpus)'}),timeout=35).read()
def fetch():
 uri=ROOT+'w/api.php?'+urlencode(dict(action='parse',format='json',prop='text|revid',oldid=REV))
 x=json.loads(get(uri))['parse']; assert x['revid']==REV and x['title']=='דעת תבונות שלם'
 return x['text']['*']
class Clean(HTMLParser):
 def __init__(self):super().__init__();self.ignore=0;self.out=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  ign=tag in ('script','style','figure','audio','sup','ol','table') or 'mw-references-wrap' in a.get('class','') or 'reflist' in a.get('class','')
  if tag not in ('br','hr','img','input','source','meta','link','wbr','track'):
   if self.ignore or ign:self.ignore+=1
  if not self.ignore and tag in ('br','p','hr','h2','h3'):self.out.append('\n')
 def handle_endtag(self,t):
  if t in ('br','hr','img','input','source','meta','link','wbr','track'):return
  if self.ignore:self.ignore-=1
  elif t=='p':self.out.append('\n')
 def handle_data(self,d):
  if not self.ignore:self.out.append(d)
 def handle_startendtag(self,t,a):
  self.handle_starttag(t,a)
  self.handle_endtag(t)
def value(s):
 vals=dict(zip('אבגדהוזחטיכלמנסעפצקרשת',list(range(1,10))+list(range(10,100,10))+list(range(100,500,100))))
 return sum(vals[c] for c in s)
def extract(h):
 parser=Clean();parser.feed(h);s=''.join(parser.out)
 spans=list(re.finditer(r'(?m)^\s*\(([א-ת]{1,4})\)\s*[.\s]*(אמר(?:ה)?\s+(?:הנשמה|השכל))',s))
 assert [value(m[1]) for m in spans]==list(range(1,196))
 rows=[]
 for i,m in enumerate(spans):
  sec=s[m.start(2):spans[i+1].start() if i<194 else len(s)]
  pars=[re.sub(r'\s+',' ',l.strip()) for l in sec.splitlines() if l.strip()]
  assert pars and not any(x in '\n'.join(pars) for x in ('ראו בדף השיחה','ויקיטקסט','עריכת קוד','NewPP','wikimedia','^'))
  refurl=ROOT+'wiki/'+quote('דעת_תבונות_'+m[1])
  rows.append(dict(section=i+1,numeral=m[1],reference=f"Da'at Tevunot {i+1}",speaker=m[2],url=refurl,paragraphs=pars))
 assert rows[-1]['paragraphs'][-1].endswith('אמן ואמן.')
 assert 'מאן דאכיל' in ' '.join(rows[17]['paragraphs'])
 return rows
def run():
 h=fetch(); rows=extract(h)
 out=dict(title="Da'at Tevunot",heTitle='דעת תבונות',author='Moshe Chaim Luzzatto',version='Hebrew Wikisource, complete Hebrew edition (revision 2904949)',license='CC BY-SA 4.0',licenseUrl='https://creativecommons.org/licenses/by-sa/4.0/',attribution='Moshe Chaim Luzzatto; Hebrew Wikisource contributors',history=ROOT+'w/index.php?title='+quote('דעת_תבונות_שלם')+'&action=history',source=ROOT+'w/index.php?oldid='+str(REV),changes='Stripped presentation markup, audio, editorial footnotes and UI; normalized whitespace and separated numbered dialogue turns. Paragraph breaks are local, not Sefaria numbering.',sections=rows)
 outpath=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/ramchal-daat-wikisource.json')
 assert outpath.resolve().parent==Path('/tmp')
 payload=json.dumps(out,ensure_ascii=False,separators=(',',':')).encode()
 outpath.write_bytes(payload)
 print('sections',len(rows),'paragraphs',sum(len(x['paragraphs']) for x in rows),'chars',sum(len(p) for x in rows for p in x['paragraphs']),'json sha256',hashlib.sha256(payload).hexdigest())
if __name__=='__main__':run()

