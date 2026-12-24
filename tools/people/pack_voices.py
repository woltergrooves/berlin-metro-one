"""Makes the finished voices (voices.py) small enough for a phone: mono mp3 of 40 kbit/s, all equally loud, plus voices.json { text: [file, m or f] }.
    python3 tools/people/pack_voices.py /home/claude/lab/voices public/assets/voices"""
import json, os, subprocess, sys
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); cast = json.load(open(f'{src}/cast.json')); L = {}
for k, (text, g, _, s) in cast.items():
    wav, mp3 = f'{src}/{k}.wav', f'{out}/{k}.mp3'
    if not os.path.exists(wav) or s > len(text) * 0.16 + 4: continue   # a voice that went on and on
    if not os.path.exists(mp3): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-19:TP=-2:LRA=7', '-ar', '24000', '-ac', '1', '-b:a', '40k', mp3], check=True)
    L[text] = [k, g]
json.dump(L, open(f'{out}/voices.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(len(L), 'voices', sum(os.path.getsize(f'{out}/{f}') for f in os.listdir(out)) // 1024, 'KB')
