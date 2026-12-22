from pathlib import Path
from html import escape as h
import json,subprocess,tempfile,os
P=Path(__file__).resolve().parent
ledger=json.loads((P/'native-and-assets.json').read_text())['exactNativeParsha']['aliyot']
styles="""@page{size:7.3in 10.5in;margin:0}*{box-sizing:border-box}body{margin:0;color:#1e3634;font-family:"DejaVu Sans","Noto Sans Hebrew",sans-serif}section{position:relative;height:10.5in;break-after:page;padding:0.48in 0.56in 0.55in;overflow:visible}section:last-child{break-after:auto}.cover{background:#143a38;color:#f3eedf;padding:.68in .59in}.cap{font-size:10px;letter-spacing:1.7px;font-weight:bold;color:#9c743e}.cover .cap{color:#dbbd83}.title{font:normal 38px/1.15 Georgia,"DejaVu Serif",serif;margin:16px 0 4px}.cover h1{font:normal 70px/1.07 Georgia,"DejaVu Serif",serif;margin:38px 0 8px}.cover .dek{color:#e0d5bd;font:italic 22px Georgia,serif;margin-bottom:35px}.cover ol{padding:0;list-style:none;margin:24px 0}.cover li{border-top:1px solid #546e66;padding:12px 0;font-size:14px;line-height:1.35;display:flex;align-items:baseline;gap:19px}.cover li b{font-size:12px;color:#dbbd83}.feed{font-size:14px;line-height:1.52;margin:0 0 14px}.ref{color:#8a6437;font-size:10px;margin:0 0 2px;font-weight:bold}.ref a{color:inherit;text-decoration:none}.locator{font-size:13px;color:#687974;margin:10px 0 22px;direction:ltr;unicode-bidi:isolate}.aside{background:#eeeade;padding:13px 16px;border-inline-start:3px solid #a57b43;margin-top:20px}.aside p{font-size:13px;line-height:1.45;margin:5px 0}.aside .cap{font-size:9px}.foot{position:absolute;bottom:.27in;left:.56in;right:.56in;border-top:1px solid #c9c8b9;padding:8px 0 0;font-size:9px;color:#687974;letter-spacing:.5px;direction:ltr}.cover .foot{color:#d8d5c3;border-color:#546e66}.he .title{font-family:"Noto Serif Hebrew","DejaVu Sans",sans-serif;font-size:34px}.he .feed{font-size:16px;line-height:1.49}.he .ref{direction:ltr;text-align:right}.he .locator{text-align:right}.he .cap{letter-spacing:0}.cover small{font-size:12px;line-height:1.6;color:#d1d9cf}"""
ds=[json.loads((P/('aliyah-%d.json'%i)).read_text()) for i in range(1,8)]
parts=['<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>'+styles+'</style></head><body>']
parts+=['<section class="cover"><div class="cap">OLAM KATAN &nbsp; / &nbsp; PRODUCTION READER &nbsp; 11</div><h1>Vayigash</h1><div class="dek">Seven aliyot. Three languages.</div><p>Genesis 44:18–47:27</p><ol>']
for n,d in enumerate(ds,1):parts.append(f"<li><b>{n:02d}</b><span>{h(d['title']['en'])}</span></li>")
parts.append('</ol><small>Read each aliyah in English, Spanish and Hebrew. The Torah narrative and the course’s inner reading are marked separately. These are scripts for the native stages, not finished recordings.</small><div class="foot">PRIVATE STUDY EDITION &nbsp; / &nbsp; TEXT &amp; SCENE PREPARATION</div></section>')
meta={'en':('ENGLISH','Inner reading','NARRATIVE SCRIPT'),'es':('ESPAÑOL','Lectura interior','GUION NARRATIVO'),'he':('עברית','קריאה פנימית','תסריט עלילה')}
for i,d in enumerate(ds,1):
 for j,l in enumerate(meta):
  direction='rtl' if l=='he' else 'ltr';m=meta[l];parts.append(f'<section class="{l}" lang="{l}" dir="{direction}"><div class="cap">{m[0]} &nbsp; / &nbsp; {m[2]} &nbsp; · &nbsp; {i:02d}</div><h1 class="title">{h(d["title"][l])}</h1><p class="locator">Genesis {ledger[i-1]["verses"]}</p>')
  for b in d['beats']:
   ref=b['refs'].replace('Genesis ','').replace('–','-').replace(':','.')
   parts.append(f'<div class="ref"><a href="https://www.sefaria.org/Genesis.{h(ref)}">{h(b["refs"])}</a></div><p class="feed">{h(b[l])}</p>')
  inner=d['inner'][l]
  for prefix in ['Optional Olam Katan reading: ','Lectura opcional de Olam Katan: ']:
   if inner.startswith(prefix):inner=inner[len(prefix):]
  parts.append(f'<div class="aside"><div class="cap">{m[1].upper()}</div><p>{h(inner)}</p></div><div class="foot">OLAM KATAN &nbsp; / &nbsp; VAYIGASH &nbsp; · &nbsp; {i} &nbsp; / &nbsp; {l.upper()} &nbsp;&nbsp; {2+(i-1)*3+j:02d}</div></section>')
parts.append('</body></html>');(P/'stage-reader.html').write_text(''.join(parts))

# PDF uses MuPDF's text shaper for selectable RTL and embedded fonts; HTML remains a separate accessible resource.
import fitz
from xml.sax.saxutils import escape
W,H=526,756; doc=fitz.open(); toc=[]
def rgb(s):return tuple(int(s[i:i+2],16)/255 for i in (0,2,4))
fg=rgb('1e3634');cream=rgb('f7f2df');ink=rgb('193c39');gold=rgb('997038')
def write(page,rect,html,css,lowest=.9):
 y,ratio=page.insert_htmlbox(rect,html,css=css,scale_low=lowest)
 if y < 0: raise ValueError(('overflow',str(html)[:40]))
 return y,ratio
pg=doc.new_page(width=W,height=H);pg.draw_rect(pg.rect,fill=ink,color=ink)
pg.insert_text((37,58),'OLAM KATAN    /    PRODUCTION READER    11',fontname='hebo',fontsize=10,color=rgb('dfba7a'))
pg.insert_text((35,148),'Vayigash',fontname='tiro',fontsize=66,color=cream)
pg.insert_text((39,186),'Seven aliyot. Three languages.',fontname='tiit',fontsize=21,color=cream)
pg.insert_text((39,219),'Genesis 44:18-47:27',fontname='helv',fontsize=12,color=rgb('d0d3bf'))
yy=265
for i,d in enumerate(ds,1):
 pg.draw_line((39,yy-12),(W-38,yy-12),color=rgb('546e66'),width=.5)
 pg.insert_text((39,yy+10),str(i).zfill(2),fontname='hebo',fontsize=10,color=rgb('dbbd83'))
 write(pg,fitz.Rect(73,yy-5,W-36,yy+28),escape(d['title']['en']),'*{color:#f3eedf;font:12pt sans-serif}')
 yy+=45
write(pg,fitz.Rect(38,620,W-43,704),'Read each aliyah in English, Spanish and Hebrew. The Torah narrative and the course’s inner reading are marked separately. These are scripts for the native stages, not finished recordings.','*{color:#e0dfcb;font:11pt sans-serif;line-height:1.5}')
for i,d in enumerate(ds,1):
 for j,l in enumerate(meta):
  pg=doc.new_page(width=W,height=H); rtl=l=='he'; m=meta[l];a='right' if rtl else 'left'; contentDir='rtl' if rtl else 'ltr'
  pg.insert_text((36,39),f'OLAM KATAN    /    VAYIGASH    /    {i:02d}    /    {l.upper()}',fontname='hebo',fontsize=9,color=gold)
  html='<h1 dir="'+contentDir+'">'+h(d['title'][l])+'</h1><div class="sub">Genesis '+ledger[i-1]['verses']+'</div>'
  for b in d['beats']:
   link='https://www.sefaria.org/Genesis.'+b['refs'].replace('Genesis ','').replace(':','.').replace('–','-')
   html+='<div class="r"><a href="'+link+'">'+h(b['refs'])+'</a></div><p dir="'+contentDir+'">'+h(b[l])+'</p>'
  inner=d['inner'][l]
  for pre in ['Optional Olam Katan reading: ','Lectura opcional de Olam Katan: ']:
   if inner.startswith(pre):inner=inner[len(pre):]
  html+='<div class="aside"><b dir="'+contentDir+'">'+h(m[1])+'</b><div dir="'+contentDir+'">'+h(inner)+'</div></div>'
  style="*{font-family:sans-serif;color:#29413d;text-align:"+a+"}h1{font-size:23pt;font-family:serif;line-height:1.1;margin:0 0 4pt}.sub{font-size:10pt;color:#657872;margin:0 0 15pt}.r {font-size:8pt;font-weight:bold;margin:5pt 0 1pt}.r a{color:#8a6437;text-decoration:none}p{font-size:11.25pt;line-height:1.37;margin:0 0 6pt}.aside{background-color:#f1ecdf;padding:7pt 10pt;margin:10pt 0 0;font-size:10.3pt;line-height:1.33}.aside b{color:#855f36}"
  if rtl:style+='h1,p,.aside div,.aside b{text-align:left}' # MuPDF resolves right-hand starts from the RTL base direction.
  spare,scale=write(pg,fitz.Rect(36,56,W-36,H-46),html,style,lowest=.77)
  pg.draw_line((36,H-34),(W-36,H-34),color=rgb('c6c5b7'),width=.5)
  pg.insert_text((36,H-20),'PRIVATE STUDY EDITION     /     TEXT AND SCENE PREPARATION',fontname='helv',fontsize=7,color=rgb('677a75'))
  pg.insert_text((W-48,H-20),str(pg.number+1).zfill(2),fontname='helv',fontsize=8,color=fg)
  toc.append([1 if j==0 else 2,(str(i)+'. ' if j==0 else '')+d['title'][l],pg.number+1])
doc.set_toc(toc);doc.set_metadata({'title':'Vayigash · seven aliyot · production reader','author':'Olam Katan','subject':'Original EN / ES / HE scripts and separate course readings'});doc.subset_fonts();doc.save(P/'Olam-Katan-Vayigash-stage-reader.pdf',garbage=4,deflate=True)
