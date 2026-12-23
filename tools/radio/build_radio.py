# Berlin Life: mixes Delay FM. Lines (voices.py) + music under the talk + songs -> public/assets/radio/delay/<n>.mp3 (talk + song, or talk and song apart for the request) and src/data/delayFm.js.
#   pip install numpy scipy soundfile; python3 build_radio.py <folder with the lines> <folder for downloads> [block ...]
import sys, os, subprocess, hashlib, json
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.dirname(os.path.dirname(here)); sys.path.insert(0, here)
from scripts import BLOCKS, BEDS, PHONE
SR = 44100; lines_dir, cache = sys.argv[1:3]; os.makedirs(cache, exist_ok=True); OUT = f'{repo}/public/assets/radio/delay'; os.makedirs(OUT, exist_ok=True)

from scripts import VOICES
name = lambda who, text: f"{lines_dir}/{who}-{hashlib.md5((text + str(VOICES[who])).encode()).hexdigest()[:10]}.wav"
rng = np.random.default_rng(3)
def filt(kind, f, x, n=2): return sosfilt(butter(n, f, kind, fs=SR, output='sos'), x, axis=0)
def ff(path, *a): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, *a, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def music(url):
    fn = f"{cache}/{hashlib.md5(url.encode()).hexdigest()[:10]}.mp3"
    if not os.path.exists(fn): subprocess.run(['curl', '-sfL', '--retry', '3', '-o', fn, url], check=True)
    x = ff(fn); loud = np.sqrt(np.mean(x ** 2)) or 1; x = x * (0.16 / loud); p = np.abs(x).max(); x = np.tanh(x) if p > .95 else x
    a = np.nonzero(np.abs(x).max(1) > 0.004)[0]; return x[max(0, a[0] - 200): a[-1] + 1]
def trim(x):
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); k = np.nonzero(e > 0.006)[0]; return x[max(0, k[0] - 700): k[-1] + 2200] if len(k) else x
def level(x, rms=0.15):
    """One loudness for everybody, with the squeeze of a radio studio."""
    e = np.sqrt(np.convolve(x ** 2, np.ones(2205) / 2205, 'same')) + 1e-5; x = x * (np.maximum(e, 0.012) / 0.1) ** -0.45; r = np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)); return np.tanh(x / r * rms * 1.15) / 1.05
def line(who, text):
    small = who == 'small'; x, sr = sf.read(name('ad' if small else who, text)); x = trim(resample_poly(x, 147, 80) if sr == 24000 else x)
    if small: p = '/tmp/small.wav'; sf.write(p, x, SR); x = ff(p, '-af', 'atempo=1.55')[:, 0]
    x = filt('high', 85, x)
    if who in PHONE: x = filt('band', [330, 3300], np.tanh(level(x) * 2.2), 3); return level(x, 0.13)
    if who == 'guenther': x *= .5
    low = filt('low', 220, x); return level(x + 0.35 * low, 0.115 if small else 0.15)
def place(kind, n):
    """Where the caller stands: a real platform (field recording) or a courtyard."""
    x = ff(f"{repo}/public/assets/sound/{'u-platform' if kind == 'platform' else 'yard'}.mp3"); x = np.tile(x, (n // len(x) + 1, 1))[:n]; x = filt('band', [300, 3000], x.mean(1)); return x / (np.sqrt(np.mean(x ** 2)) or 1) * 0.022
def fade(x, a, b):
    x = x.copy(); a, b = int(a * SR), int(b * SR)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None] ** 1.5
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None] ** 1.5
    return x
def talk(B):
    at = 0.25; put = []; beds = []; places = []; bed = spot = None; last = None
    for l in B['talk']:
        if isinstance(l, str):
            k, v = l.split(':')
            if k == 'pause': at += float(v)
            elif k == 'bed':
                if bed: beds.append((*bed, at + .3)); bed = None
                if v: bed = (v, max(0, at - .1)); at += .35
            elif k == 'at':
                if spot: places.append((*spot, at)); spot = None
                if v: spot = (v, at)
            last = None; continue
        who, text = l[:2]; x = line(who, text)
        if who == 'station': j = music(BEDS['jingle'][0])[: int((len(x) / SR + 2.1) * SR)] * BEDS['jingle'][1]; d = np.ones(len(j)); d[int(.75 * SR): int(.95 * SR) + len(x)] = .45; put.append((at, fade(j * d[:, None], .01, .9))); at += .85; put.append((at, np.repeat(x[:, None], 2, 1))); at += len(x) / SR + .75; last = who; continue
        gap = l[2] if len(l) > 2 else (rng.uniform(.1, .24) if last and last != who else rng.uniform(.25, .4)); at = max(0, at + gap); pan = {'torsten': .08, 'nadja': -.08}.get(who, 0); put.append((at, np.stack([x * (1 - pan), x * (1 + pan)], 1))); at += len(x) / SR; last = who
    if bed: beds.append((*bed, at))
    if spot: places.append((*spot, at))
    n = int((at + .1) * SR); mix = np.zeros((n, 2))
    for t, x in put: i = int(t * SR); x = x[: n - i]; mix[i: i + len(x)] += x
    for v, a, b in beds: u, g = BEDS[v]; m = music(u); k = int((b - a) * SR); m = np.tile(m, (k // len(m) + 1, 1))[:k]; i = int(a * SR); m = fade(m * g * 1.25, .05 if v.startswith(('ad', 'news')) else .5, .9 if k > 2 * SR else .1)[: n - i]; mix[i: i + len(m)] += m
    for v, a, b in places: k = int((b - a) * SR); i = int(a * SR); x = fade(np.repeat(place(v, k)[:, None], 2, 1), .15, .15)[: n - i]; mix[i: i + len(x)] += x
    return mix
def save(x, fn): sf.write('/tmp/radio.wav', np.clip(x, -1, 1), SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/radio.wav', '-af', 'alimiter=limit=0.89:level=disabled', '-c:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1', f'{OUT}/{fn}.mp3'], check=True); return round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{OUT}/{fn}.mp3'], capture_output=True, text=True).stdout), 2)
parts = []
only = [int(x) for x in sys.argv[3:]]
for i, B in enumerate(BLOCKS, 1):
    if only and i not in only: continue
    T = talk(B); title, by, lic, url = B['song']; S = fade(music(url), 0, 2.5); t = len(T) / SR
    if B.get('request'): parts.append({'file': f'{i}a', 'len': save(T, f'{i}a')}); parts.append({'file': f'{i}b', 'len': save(S, f'{i}b'), 'song': 0, 'title': title, 'by': by, 'request': 1})
    else:   # the song starts under the last sentence
        over = int(1.6 * SR); n = len(T) - over + len(S); mix = np.zeros((n, 2)); mix[: len(T)] = T; g = np.ones(len(S)); g[: over] = .3; r = int(.7 * SR); g[over: over + r] = np.linspace(.3, 1, r); mix[len(T) - over:] += S * g[:, None]; parts.append({'file': str(i), 'len': save(mix, str(i)), 'song': round(t - .3, 1), 'title': title, 'by': by})
    print(i, title, round(t), 's talk', parts[-1]['len'], 's', flush=True)
if only: sys.exit()
js = lambda v: json.dumps(v, ensure_ascii=False)
open(f'{repo}/src/data/delayFm.js', 'w').write('// Made by tools/radio/build_radio.py. One round of Delay FM: file, seconds, second at which the song starts, title, artist; request = here your own music plays, if you have any.\nexport const DELAY_FM = [\n' + ''.join('  { ' + ', '.join(f'{k}: {js(v)}' for k, v in p.items()) + ' },\n' for p in parts) + '];\n')
print('round', round(sum(p['len'] for p in parts) / 60, 1), 'min', sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) // 1024 // 1024, 'MB')
