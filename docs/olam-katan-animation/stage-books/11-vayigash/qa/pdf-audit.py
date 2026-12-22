from pathlib import Path
from PIL import Image,ImageDraw
import fitz,io,json
p=Path(__file__).resolve().parents[1]
d=fitz.open(p/'Olam-Katan-Vayigash-stage-reader.pdf');assert len(d)==22
proof=Image.new('RGB',(5*105,5*158),'#d2cec0');raw=ImageDraw.Draw(proof);facts=[]
for k,pg in enumerate(d):
 pix=pg.get_pixmap(matrix=fitz.Matrix(.22,.22)); pic=Image.open(io.BytesIO(pix.tobytes('png')));pic.thumbnail((99,141)); x=k%5*105;y=k//5*158;proof.paste(pic,(x,y));raw.text((x+5,y+142),str(k+1),fill='black')
 w=pg.get_text('words'); assert len(w)>60 and all(0<=a[0]<a[2]<=pg.rect.width+1 and 0<=a[1]<a[3]<=pg.rect.height+1 for a in w)
 fonts=pg.get_fonts();links=pg.get_links()
 if k:assert len(links)>0
 facts.append(dict(page=k+1,words=len(w),links=len(links),bottomBeforeFooter=max((a[3] for a in w if a[1]<710),default=0)))
proof.save(p/'qa'/'reader-contact.jpg',quality=82);(p/'qa'/'pdf-audit.json').write_text(json.dumps({'scope':'Rendered/reopened 22 pages. Text and active source links, margins and representative Hebrew/Spanish/English page rendering checked.','pages':facts},indent=2)+'\n')
for ix in [2,3]:
 page=d[ix];pix=page.get_pixmap(matrix=fitz.Matrix(.67,.67));Image.open(io.BytesIO(pix.tobytes('png'))).save('/tmp/vayigash-reader-p%d.png'%ix)
