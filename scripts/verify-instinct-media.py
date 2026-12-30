#!/usr/bin/env python3
"""Validate deployed Olam Katan media and reference coverage using Python's stdlib."""
import argparse, hashlib, json, pathlib, re, sys
p=argparse.ArgumentParser()
p.add_argument('media_root',type=pathlib.Path,default=pathlib.Path('public/olam-katan/media/instinct-en'),nargs='?')
p.add_argument('--complete',action='store_true',help='require all 50 delivered portions and 21 profiles')
a=p.parse_args(); root=a.media_root.resolve(); catalog=json.loads((root/'catalog.json').read_text()); seen=set(); profiles=set(); parshas=set(); durations=[0.,0.]; sizes=[0,0]
def check(track,rel,kind):
 if track.get('src')!=rel or rel in seen:raise ValueError(f'Misrouted or duplicate file: {rel}')
 if not re.fullmatch('[0-9a-f]{64}',track['sha256']) or not isinstance(track['duration'],(int,float)) or not (0<track['duration']<21600):raise ValueError(f'Bad metadata for {rel}')
 file=(root/rel).resolve();file.relative_to(root)
 if hashlib.sha256(file.read_bytes()).hexdigest()!=track['sha256']:raise ValueError(f'Checksum mismatch: {rel}')
 seen.add(rel);durations[kind]+=track['duration'];sizes[kind]+=file.stat().st_size
if catalog.get('version')!=1:raise ValueError('Unrecognized catalog version')
for key,tracks in catalog['parshiyot'].items():
 if key!=str(int(key)) or int(key) not in (set(range(1,55))-{9,10,11,12}):raise ValueError(f'Invalid portion {key}')
 if set(tracks)!={str(k) for k in range(1,8)}:raise ValueError(f'Incomplete aliyot: {key}')
 for aliyah,track in tracks.items():check(track,f'p{int(key):02}/a{aliyah}.mp3',0)
 parshas.add(int(key))
for char,modes in catalog['characters'].items():
 if not re.fullmatch('[a-z][a-z0-9-]*',char) or set(modes)!={'story','inner'}:raise ValueError(f'Invalid character mapping: {char}')
 for mode,track in modes.items():check(track,f'profiles/{char}/{mode}.mp3',1)
 profiles.add(char)
if a.complete and (len(parshas),len(profiles),len(seen))!=(50,21,392):raise ValueError(f'Incomplete release: {len(parshas)} portions, {len(profiles)} profiles, {len(seen)} files')
orphans={str(f.relative_to(root)) for f in root.rglob('*.mp3')}-seen
if orphans:raise ValueError(f'{len(orphans)} unindexed audio files')
print(f'{len(parshas)} English portions; {len(profiles)} profiles; {len(seen)} verified MP3s; {sum(sizes):,} bytes. Stage narration {durations[0]/3600:.2f} h; character recordings {durations[1]/60:.2f} min.')
