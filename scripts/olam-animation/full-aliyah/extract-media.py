"""Verified transfer. No credentials, source code or third-party script evaluation."""
import sys,zipfile,hashlib,json,pathlib,os
HERE=pathlib.Path(__file__).resolve().parent; lock=json.loads((HERE/'media-lock.json').read_text()); archive=pathlib.Path(sys.argv[1]);root=pathlib.Path(sys.argv[2]).resolve(); apply='--apply' in sys.argv[3:]
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(archive.read_bytes())==lock['sha256'] and archive.stat().st_size==lock['bytes'],'Wrong archive'
with zipfile.ZipFile(archive) as z:
 assert sorted(z.namelist())==sorted(lock['files'])
 good=[]
 for name,info in lock['files'].items():
  dst=(root/lock['targetDirectory']/name).resolve();assert dst.is_relative_to(root/lock['targetDirectory']) and dst.suffix in {'.mp3','.webp'}
  b=z.read(name);assert len(b)==info['size'] and sha(b)==info['sha256'],name
  if dst.exists(): assert sha(dst.read_bytes())==info['sha256'],'Nonidentical existing media '+name
  good.append((dst,b))
 if apply:
  for dst,b in good:
   if dst.exists():continue
   dst.parent.mkdir(parents=True,exist_ok=True);tmp=dst.with_name(dst.name+'.film-'+str(os.getpid()));tmp.write_bytes(b);tmp.replace(dst)
 print(len(good),'media files verified;','extracted' if apply else 'dry-run only')
