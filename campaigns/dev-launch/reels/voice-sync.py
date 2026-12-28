#!/usr/bin/env python3
"""Fit a reel to its voice-over and mix the final MP4.

  python3 voice-sync.py <reelDir> <voiceDir> <out.mp4> [captions.json]

voiceDir holds l1.wav … lN.wav: one line per scene plus one for the end card (N = scenes + 1).
Each scene lasts exactly as long as its line plus a short breath, so the picture follows the voice.
captions.json (optional): N caption strings; burned in as the `vo` of scenes 2…N-1 (scene 1 = hook text, last = end card). Empty string = keep spec.
Works with TTS lines or with your own recordings (one WAV per line).
"""
import json, os, subprocess, sys, wave, shutil

reel, vdir, out = sys.argv[1], sys.argv[2], sys.argv[3]
caps = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else None
HERE = os.path.dirname(os.path.abspath(__file__))
LEAD, TAIL = 0.30, 0.32           # silence before / after each line inside its scene
END_MIN = 4.4

def dur(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True)
    return float(r.stdout.strip())

spec_p = os.path.join(reel, 'spec.json'); spec = json.load(open(spec_p))
NS = len(spec['scenes'])
lines = [os.path.join(vdir, f'l{i}.wav') for i in range(1, NS + 2)]
ld = [dur(p) for p in lines]
starts, t = [], 0.0
for i, sc in enumerate(spec['scenes']):
    sc['dur'] = round(LEAD + ld[i] + TAIL, 2)
    if i > 0: sc['voAt'] = LEAD
    if caps and 0 < i < NS and caps[i]: sc['vo'] = caps[i]
    starts.append(t + LEAD); t += sc['dur']
spec['end']['dur'] = round(max(END_MIN, LEAD + ld[NS] + 1.0), 2)
starts.append(t + LEAD); total = t + spec['end']['dur']
json.dump(spec, open(spec_p, 'w'), ensure_ascii=False, indent=1)
print('scene durations', [s['dur'] for s in spec['scenes']], 'end', spec['end']['dur'], f'total {total:.2f}s')

subprocess.run(['node', os.path.join(HERE, 'build.js'), 'build', os.path.relpath(reel, HERE), '30'], cwd=HERE, check=True)
name = os.path.basename(os.path.normpath(reel))
vid = os.path.join(reel, 'out', f'zelexto-{name}.mp4')

# voice chain: clean, warm, present, even; then lines placed on the timeline
ins, chain = [], []
for i, p in enumerate(lines):
    ins += ['-i', p]
    ms = int(starts[i] * 1000)
    chain.append(f'[{i+1}:a]aresample=48000,adelay={ms}:all=1[l{i}]')
mix = ''.join(f'[l{i}]' for i in range(len(lines)))
fc = ';'.join(chain) + f';{mix}amix=inputs={len(lines)}:normalize=0,' \
     'highpass=f=75,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=7500:t=q:w=2:g=-2,' \
     'acompressor=threshold=-21dB:ratio=3:attack=4:release=140:makeup=2,loudnorm=I=-15:TP=-1.5:LRA=8,asplit=2[vo][sc];' \
     '[0:a]aresample=48000,volume=0.55[mus];' \
     '[mus][sc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=380:makeup=1[duck];' \
     '[duck][vo]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]'
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, *ins, '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
                '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart',
                '-c:a', 'aac', '-b:a', '192k', out], check=True)
print('wrote', out, f'{dur(out):.2f}s')
