#!/usr/bin/env python3
"""Bake eight current Olam Katan study islands to one material/draw per LOD.
Usage: python3 build-miniatures.py --inputs /dir/containing/9.glb…16.glb --out /output
Offline dependencies: numpy, scipy, Pillow (no network). No production access.
The output orientation is the active stage at Aliyah 1 including Vayeshev's idle yaw.
"""
import argparse,json,struct,hashlib,math,io,pathlib
import numpy as np
from PIL import Image, ImageDraw
from scipy.spatial.transform import Rotation
from scipy.spatial import cKDTree
from hashlib import sha256
NAMES=['Vayeshev','Miketz','Vayigash','Vayechi','Shemot','Vaera','Bo','Beshalach']
SOURCES=['stage/miketz-local/a1-media/789c95f779de-beitssohar-reference.glb','stage/miketz-local/miketz-relief.glb','stage/vayigash-local/source/vayigash/vayigash_relief_review.glb','stage/vayechi-local/source/vayechi/vayechi_strata_review.glb','stage/exodus/13-island.glb','stage/exodus/14.glb','stage/exodus/15.glb','stage/exodus/16-island.glb']
A1={9:-(math.atan2(-1.515,-1.061)+math.pi)+math.pi/6,10:math.radians(-18),11:-.25,12:0,13:math.radians(-60),14:math.radians(-120),15:0,16:math.radians(-300)}
def unpack_glb(b):
 magic,v,sz,n,typ=struct.unpack_from('<4s4I',b)
 assert magic==b'glTF' and v==2 and sz==len(b) and typ==0x4e4f534a
 return json.loads(b[20:20+n]),b[28+n:]
def scene(raw,id):
 j,body=unpack_glb(raw)
 assert all(not x.get('uri') for x in j['buffers']) and len(j['buffers'])==1
 views=j['bufferViews']
 types={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}
 def attr(i):
  a=j['accessors'][i]; assert 'sparse' not in a
  v=views[a['bufferView']];dt=np.dtype(types[a['componentType']]);d={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
  t=np.ndarray(shape=(a['count'],d),dtype=dt,buffer=body,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',d*dt.itemsize),dt.itemsize))
  return t.astype(float)/np.iinfo(dt).max if a.get('normalized') else t
 def texload(i):
  v=views[i['bufferView']];o=v.get('byteOffset',0);im=Image.open(io.BytesIO(body[o:o+v['byteLength']])).convert('RGB')
  im.thumbnail((128,128),Image.Resampling.LANCZOS);return np.asarray(im)/255.
 tex=[texload(i) for i in j.get('images',[])]
 pbuf=[];fbuf=[];cb=[];added=0
 def walk(i,M):
  nonlocal added
  n=j['nodes'][i]
  if 'matrix' in n:T=np.array(n['matrix']).reshape(4,4).T
  else:
   T=np.eye(4);T[:3,:3]=Rotation.from_quat(n.get('rotation',[0,0,0,1])).as_matrix()@np.diag(n.get('scale',[1]*3));T[:3,3]=n.get('translation',[0]*3)
  M=M@T
  if 'mesh' in n:
   for s in j['meshes'][n['mesh']]['primitives']:
    assert s.get('mode',4)==4
    a=s['attributes'];p=attr(a['POSITION']).astype(float);w=p@M[:3,:3].T+M[:3,3]
    f=(attr(s['indices']).ravel() if 'indices' in s else np.arange(len(p))).astype(int).reshape(-1,3)
    mat=j['materials'][s.get('material',0)];m=mat.get('pbrMetallicRoughness',{});color=np.ascontiguousarray(attr(a['COLOR_0'])[:,:3],dtype=float) if 'COLOR_0' in a else np.ones_like(p)
    color=color*np.asarray(m.get('baseColorFactor',[1,1,1,1]))[:3]
    if 'baseColorTexture' in m:
     ref=m['baseColorTexture'];im=tex[j['textures'][ref['index']]['source']];uv=attr(a['TEXCOORD_'+str(ref.get('texCoord',0))])%1
     H,W=im.shape[:2];srgb=im[(uv[:,1]*H).astype(int),(uv[:,0]*W).astype(int)];color*=np.where(srgb<=.04045,srgb/12.92,((srgb+.055)/1.055)**2.4)
    if 'NORMAL' in a and 'KHR_materials_unlit' not in mat.get('extensions',{}):
     normal=attr(a['NORMAL'])@np.linalg.inv(M[:3,:3]);normal/=np.maximum(1e-10,np.linalg.norm(normal,axis=1,keepdims=True))
     amb,light,v=((.71,.44,[-.48,.8,.36]) if id==9 else (.73,.39,[-.44,.81,.38]) if id==10 else (.73,.32,[-.39,.85,.35]))
     color*= (amb+light*np.maximum(0,normal@v))[:,None]
    pbuf.append(w);cb.append(color.clip(0,1));fbuf.append(f+added);added+=len(p)
  for k in n.get('children',[]):walk(k,M)
 for i in j['scenes'][j.get('scene',0)]['nodes']:walk(i,np.eye(4))
 p=np.concatenate(pbuf)@Rotation.from_rotvec([0,A1[id],0]).as_matrix().T; f=np.concatenate(fbuf); c=np.concatenate(cb)
 tri=p[f]; good=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)>1e-9
 return p,f[good],c
def reduce(p,f,c,budget):
 # Cell collapse shares the same geometric position across material boundaries.
 # Protect support extrema from shortening; keep surface area seams rather than
 # blindly dropping triangles. Bake pigment after collapse to avoid material draws.
 span=np.ptp(p,axis=0);ext=span.max();origin=p.min(axis=0)
 area=np.linalg.norm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),axis=1)
 # A weighted mean biases toward the silhouette of large surfaces; incidence weights
 # on duplicated source vertices prevent density from distorting the silhouette.
 w=np.bincount(f.ravel(),np.repeat(np.sqrt(area),3),minlength=len(p)).clip(1e-6)
 tri_color=c[f].mean(axis=1)
 def calc(n,render):
  cell=ext/n
  v=np.floor((p-origin)/cell+.5).astype('int32')
  code=v[:,0]+(n+3)*(v[:,1]+(n+3)*v[:,2]);_,inv=np.unique(code,return_inverse=True)
  faces=inv[f]; valid=(faces[:,0]!=faces[:,1])&(faces[:,0]!=faces[:,2])&(faces[:,1]!=faces[:,2]);faces=faces[valid]
  sortface=np.sort(faces,axis=1);capacity=int(inv.max()+1);key=sortface[:,0]+np.int64(capacity)*(sortface[:,1]+np.int64(capacity)*sortface[:,2])
  order=np.argsort(-area[valid],kind='stable');_,unique=np.unique(key[order],return_index=True);sel=order[unique]
  if not render:return len(sel)
  total=np.bincount(inv,w);q=np.column_stack([np.bincount(inv,p[:,d]*w)/total for d in range(3)])
  for d in range(3):
   for idx in [np.argmin(p[:,d]),np.argmax(p[:,d])]:q[inv[idx],d]=p[idx,d]
  return q,faces[sel],c[f[valid][sel]].copy()
 lo,hi=6,90
 while lo<hi:
  m=(lo+hi+1)//2
  if calc(m,False)>budget:hi=m-1
  else:lo=m
 q,faces,col=calc(lo,True); idx=np.unique(faces);mn=q[idx].min(axis=0);mx=q[idx].max(axis=0)
 # Vertices may carry different source paints across a sharp material boundary.
 # Linear RGB24/opaque; GLTF normalized RGBA U8 has a four-byte aligned stride.
 rgb=np.uint8(np.rint(255*col.clip(0,1)));a=np.empty((len(faces),3,4),np.uint8);a[:,:,:3]=rgb;a[:,:,3]=255
 packed=a.view('<u4').reshape(-1).astype(np.int64);k=faces.ravel().astype(np.int64)+(len(q)+1)*packed
 _,i,rev=np.unique(k,return_index=True,return_inverse=True)
 return q[faces.ravel()[i]].astype('<f4'),rev.reshape(-1,3).astype('<u2'),a.reshape(-1,4)[i].copy(),lo
def make_glb(p,f,c,meta):
 assert len(p)<65535 and f.max()<len(p)
 blobs=[p.astype('<f4').tobytes(),c.tobytes(),f.astype('<u2').tobytes()]
 buf=b'';v=[]
 for i,b in enumerate(blobs):
  v.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(b),'target':34963 if i==2 else 34962});buf+=b+b'\0'*(-len(b)%4)
 j={'asset':{'version':'2.0','generator':'Olam Katan native island LOD baker'},'scene':0,'scenes':[{'nodes':[0]}],
  'extensionsUsed':['KHR_materials_unlit'],'nodes':[{'mesh':0,'name':meta['name']+' current miniature'}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'COLOR_0':1},'indices':2,'material':0}]}],
  'materials':[{'name':'Baked native pigments','doubleSided':True,'extensions':{'KHR_materials_unlit':{}},'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':0,'roughnessFactor':1}}],
  'bufferViews':v,'buffers':[{'byteLength':len(buf)}],
  'accessors':[{'bufferView':0,'componentType':5126,'count':len(p),'type':'VEC3','min':p.min(axis=0).tolist(),'max':p.max(axis=0).tolist()},{'bufferView':1,'componentType':5121,'count':len(c),'type':'VEC4','normalized':True},{'bufferView':2,'componentType':5123,'count':f.size,'type':'SCALAR'}],'extras':meta}
 jb=json.dumps(j,separators=(',',':')).encode();jb+=b' '*(-len(jb)%4);return struct.pack('<4s4I',b'glTF',2,28+len(jb)+len(buf),len(jb),0x4e4f534a)+jb+struct.pack('<II',len(buf),0x004e4942)+buf
def render(p,f,c,projection,bb=None):
 ax,el=projection;right=np.array([math.cos(ax),0,-math.sin(ax)]);up=np.array([-math.sin(ax)*math.sin(el),math.cos(el),-math.cos(ax)*math.sin(el)]);look=np.cross(right,up)
 xy=np.column_stack((p@right,-p@up))
 if bb is None:bb=xy.min(axis=0),xy.max(axis=0)
 low,high=bb;ratio=122/max(high-low);pix=(xy-(low+high)/2)*ratio+64;col=c[f,:3].mean(axis=1)
 col=np.where(col<=.0031308,col*12.92,1.055*col.clip(0,1)**(1/2.4)-.055)
 col=(col*255).round().clip(0,255).astype(np.uint8);img=Image.new('RGB',(128,128),(14,20,32));d=ImageDraw.Draw(img)
 pts=np.rint(pix).astype(int).tolist(); polys=f[np.argsort((p@look)[f].mean(axis=1))];ci=np.argsort((p@look)[f].mean(axis=1))
 for t,k in zip(polys,ci): d.polygon([tuple(pts[n]) for n in t],fill=tuple(col[k]))
 return img,bb
def main():
 a=argparse.ArgumentParser();a.add_argument('--inputs',type=pathlib.Path,required=True);a.add_argument('--out',type=pathlib.Path,required=True);a.add_argument('--preview',type=pathlib.Path);a.add_argument('--budget',type=int,default=4200);opt=a.parse_args()
 opt.out.mkdir(exist_ok=True,parents=True);manifest={};plate=Image.new('RGB',(4*128,8*128));scores=[]
 for i in range(9,17):
  b=(opt.inputs/f'{i}.glb').read_bytes();src=sha256(b).hexdigest()
  if i==13 and src!='1f59a52b2f88943b564a410242bc49c61b034c6eeb12af4e28e3d0216044a537':raise ValueError('requires corrected Shemot r42')
  p,f,c=scene(b,i);q,t,r,grid=reduce(p,f,c,opt.budget)
  meta={'parsha':i,'name':NAMES[i-9],'source':SOURCES[i-9],'sourceSha256':src,'sourceTriangles':len(f),'triangles':len(t),'orientation':'A1 study yaw baked; no extra rotation','yawRadians':A1[i],'grid':grid}
  glb=make_glb(q,t,r,meta);(opt.out/f'{i}.glb').write_bytes(glb);scores=[]
  for k,angle in enumerate([0,math.pi/2,math.pi,3*math.pi/2]):
   img,bb=render(p,f,c,(angle,.40));im2,_=render(q,t,r/255,(angle,.40),bb)
   x=np.asarray(img);y=np.asarray(im2);X=(x!=[14,20,32]).any(axis=-1);Y=(y!=[14,20,32]).any(axis=-1);scores.append(round(float((X&Y).sum()/(X|Y).sum()),4))
   if k<2:
    plate.paste(img,(k*256,(i-9)*128));plate.paste(im2,(k*256+128,(i-9)*128))
  meta.update(sha256=sha256(glb).hexdigest(),bytes=len(glb),silhouetteIoU=scores)
  assert min(scores)>.88,(i,scores)
  manifest[str(i)]=meta;print(i,len(t),len(glb),scores,flush=True)
 (opt.out/'source-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
 if opt.preview:plate.save(opt.preview)
if __name__=='__main__':main()
