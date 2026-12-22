# Berlin Life: builds public/assets/radio/<id>.mp3 from scripts.py. One loop per station; the game starts it at the place that fits the real clock.
#   pip install kokoro-onnx soundfile numpy scipy; model files: github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
#   python3 build_radio.py <folder with kokoro.onnx and voices.bin> <out folder> [id ...]
# Voices: Kokoro 82M (Apache 2.0), computer made, no real person. Music and jingles: worked out below, own notes.
import sys, os, json, hashlib, subprocess, re
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scripts import STATIONS
SR = 44100
# voice, speed, German accent (0/1), telephone (0/1), gain
VOICES = dict(
    host_f=('bf_emma', 1.05, 0, 0, 1), host_m=('am_michael', 1.0, 1, 0, 1), guest_f=('af_sky', 1.05, 0, 1, 1), guest_m=('am_puck', 1.08, 0, 0, 1), ad=('am_fenrir', 1.12, 0, 0, 1),
    clerk=('bf_isabella', 0.92, 1, 0, 1), caller=('am_eric', 1.05, 0, 1, 1), whisper=('af_nicole', 0.95, 0, 0, 1.15), keeper=('bm_george', 0.92, 1, 0, 1),
    door=('am_onyx', 0.85, 1, 0, 1), critic=('bm_fable', 0.95, 1, 0, 1), show=('am_adam', 1.15, 0, 0, 1), flat_f=('af_kore', 0.95, 1, 0, 1), flat_m=('am_liam', 0.88, 1, 0, 1),
    founder=('am_echo', 1.18, 0, 0, 1), pitch=('af_bella', 1.08, 0, 0, 1))
SHOW_GUESTS = {'door', 'flat', 'pivot'}   # guests in the studio, not on the telephone

# German names are read out the German way
NAMES = ['Westkreuz', 'Leipziger Straße', 'Prenzlauer Berg', 'Tempelhof', 'Torsten']
def phonemes(K, text, lang):
    parts = re.split('(' + '|'.join(NAMES) + ')', text)
    return ' '.join(K.tokenizer.phonemize(p, 'de' if p in NAMES else lang).strip() for p in parts if p.strip()).replace(' ,', ',').replace(' .', '.').replace(' ?', '?')

def accent(ph):
    """A light German accent: th becomes s or z, w becomes v, the last consonant of a word goes hard."""
    ph = ph.replace('θ', 's').replace('ð', 'z').replace('w', 'v').replace('ʤ', 'ʧ')
    return re.sub(r'([bdɡvz])(?=[\s,.!?;:]|$)', lambda m: dict(b='p', d='t', ɡ='k', v='f', z='s')[m[1]], ph)

def band(x, lo, hi, sr=SR, n=2): return sosfilt(butter(n, [lo, hi], 'band', fs=sr, output='sos'), x)
def low(x, hi, n=2): return sosfilt(butter(n, hi, 'low', fs=SR, output='sos'), x)
def high(x, lo, n=2): return sosfilt(butter(n, lo, 'high', fs=SR, output='sos'), x)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
rng = np.random.default_rng(7)

def tone(kind, n, sec):
    t = np.arange(int(sec * SR)) / SR; f = hz(n)
    if kind == 'pluck':   # a plucked string
        p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.empty(len(t)); i = 0
        while i < len(t): k = min(p, len(t) - i); out[i:i + k] = buf[:k]; buf = 0.497 * (buf + np.roll(buf, 1)); i += p
        return out * 0.8
    if kind == 'ep': return np.exp(-t * 2.6) * np.sin(2 * np.pi * f * t + 1.6 * np.exp(-t * 5) * np.sin(2 * np.pi * f * 2 * t)) * 0.5
    if kind == 'organ': return sum(a * np.sin(2 * np.pi * f * h * t + 0.15 * np.sin(2 * np.pi * 6 * t)) for h, a in ((1, .4), (2, .25), (3, .14), (4, .06))) * np.minimum(1, t * 90) * np.minimum(1, (sec - t) * 40)
    if kind == 'bass': return np.tanh(1.6 * np.sin(2 * np.pi * f * t)) * np.exp(-t * 3) * 0.7
    if kind == 'saw': return low(sum(2 * ((f * d * t) % 1) - 1 for d in (0.996, 1, 1.005)) / 3, 2600) * np.minimum(1, t * 120) * np.minimum(1, (sec - t) * 25) * 0.55
    if kind == 'pad': return sum(np.sin(2 * np.pi * f * d * t) for d in (0.997, 1, 1.004)) / 3 * np.sin(np.pi * np.clip(t / sec, 0, 1)) ** 0.7 * 0.5
    if kind == 'bell': return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 3.2) * 0.45
def kick(): t = np.arange(int(.3 * SR)) / SR; return np.sin(2 * np.pi * (46 * t + 9.5 * (1 - np.exp(-t * 28)) / 2.4)) * np.exp(-t * 11)
def noise(sec, lo, d): t = np.arange(int(sec * SR)) / SR; return high(rng.uniform(-1, 1, len(t)), lo) * np.exp(-t * d)
def put(buf, at, x, g=1):
    i = int(at * SR); x = x[:max(0, len(buf) - i)]; buf[i:i + len(x)] += x * g

def bed(kind):
    """Sixteen bars that can be repeated."""
    bpm, beats, chords = dict(shuffle=(104, 4, [[48, 64, 67, 70], [53, 63, 69, 72], [48, 64, 67, 70], [55, 62, 65, 71]]), hold=(96, 3, [[48, 64, 67, 72], [45, 60, 64, 69], [50, 62, 65, 69], [43, 59, 62, 67]]),
        soft=(52, 4, [[41, 60, 64, 69], [38, 60, 65, 69], [43, 59, 62, 67], [36, 59, 64, 67]]), techno=(132, 4, [[33, 57, 60, 64]] * 3 + [[31, 55, 58, 62]]), show=(128, 4, [[48, 64, 67, 72], [53, 65, 69, 72], [50, 62, 66, 69], [55, 62, 67, 71]]),
        shiny=(112, 4, [[48, 64, 67, 72], [43, 62, 67, 71], [45, 64, 69, 72], [41, 65, 69, 72]]))[kind]
    b = 60 / bpm; bars = 16; out = np.zeros(int(bars * beats * b * SR)); melody = [0, 2, 1, 3, 2, 1, 3, 0]
    for k in range(bars):
        c = chords[k % 4]; t0 = k * beats * b; full = k >= 4
        if kind == 'shuffle':
            for q in range(4):
                put(out, t0 + q * b, tone('bass', c[0] - 12 + [0, 4, 7, 9][q], b * .9), .8)
                put(out, t0 + (q + .66) * b, noise(.05, 7000, 70), .3); put(out, t0 + q * b, noise(.05, 7000, 60), .25)
                if q % 2: put(out, t0 + q * b, noise(.15, 1500, 25), .4)
                if full or q % 2: [put(out, t0 + (q + .66) * b, tone('organ', m, b * .3), .3) for m in c[1:]]
            if k % 8 > 5: [put(out, t0 + (j * .66) * b, tone('organ', c[1 + melody[(j + k) % 8] % 3] + 12, b * .5), .3) for j in range(6)]
        elif kind == 'hold':
            put(out, t0, tone('ep', c[0], b * 3), .9)
            for q in (1, 2): [put(out, t0 + q * b, tone('ep', m, b), .33) for m in c[1:]]
            for j, m in enumerate([c[3] + 12, c[2] + 12, c[1] + 12][: 3 if k % 4 < 3 else 1]): put(out, t0 + j * b, tone('bell', m, b * 1.6), .7)
        elif kind == 'soft':
            for m in c[1:]: put(out, t0, tone('pad', m, beats * b * 1.15), .5)
            put(out, t0, tone('pad', c[0], beats * b * 1.1), .6)
            for j in (0, 2.5): put(out, t0 + j * b, tone('bell', c[1 + melody[(k * 2 + int(j)) % 8] % 3] + 12, 2.5), .25)
        elif kind == 'techno':
            for q in range(4):
                put(out, t0 + q * b, kick(), 1); put(out, t0 + (q + .5) * b, noise(.09, 7500, 40), .32)
                for s in (1, 2, 3): put(out, t0 + (q + s / 4) * b, low(tone('saw', c[0] + (12 if s == 3 and k % 2 else 0), b * .24), 500 + 60 * k), 1.0)
                if full and q % 2: put(out, t0 + q * b, noise(.16, 1200, 22), .4)
            if k >= 6: [put(out, t0 + s * b, tone('saw', m, b * .2), .22) for s in (.75, 1.5, 2.75, 3.5) for m in c[1:]]
        elif kind == 'show':
            for q in range(4):
                put(out, t0 + q * b, kick(), .8); put(out, t0 + (q + .5) * b, noise(.05, 7000, 60), .3); put(out, t0 + q * b, tone('bass', c[0] - 12, b * .45), .6); put(out, t0 + (q + .5) * b, tone('bass', c[0], b * .45), .5)
                if q % 2: put(out, t0 + q * b, noise(.16, 1300, 22), .5)
            for s in ((0, 1.5, 3) if k % 2 else (0, .75, 1.5, 3.5)): [put(out, t0 + s * b, tone('saw', m, b * .35), .33) for m in c[1:]]
        elif kind == 'shiny':
            for s in range(8): [put(out, t0 + s * b / 2 + j * .012, tone('pluck', m + 12, b * .8), .22 if s % 2 else .32) for j, m in enumerate(c[1:])]
            put(out, t0, tone('bass', c[0], b * 1.5), .7); put(out, t0 + 2.5 * b, tone('bass', c[0], b), .5)
            for q in (1, 3): put(out, t0 + q * b, noise(.12, 1100, 30), .45); put(out, t0 + q * b + .012, noise(.1, 1400, 30), .3)
            for q in range(4): put(out, t0 + q * b, kick(), .45)
            if full: [put(out, t0 + j * b, tone('bell', c[1 + melody[(j + k) % 8] % 3] + 12, 1), .45) for j in range(0, 4, 1 if k % 2 else 2)]
    if kind == 'hold': out = band(np.tanh(out * 1.4), 320, 3300) * 1.3
    if kind == 'soft': out *= .8
    return out / np.abs(out).max() * .8

def sound(name, kind):
    out = np.zeros(int(2.4 * SR)); v = {'techno': 'saw', 'hold': 'ep', 'shiny': 'pluck'}.get(kind, 'organ')
    if name == 'jingle': [put(out, j * .17, tone(v, m, .16 if j < 4 else 1.2), .6) for j, m in enumerate([67, 71, 74, 71, 79])]; [put(out, .68, tone(v, m, 1.2), .4) for m in (67, 71, 74)]
    elif name == 'sting': out = out[: int(.9 * SR)]; [put(out, j * .09, tone(v, m, .3), .5) for j, m in enumerate([72, 76, 79])]
    elif name == 'ding': out = out[: int(1.3 * SR)]; put(out, 0, tone('bell', 88, 1.3), 1)
    elif name == 'number': out = out[: int(1.6 * SR)]; put(out, 0, tone('bell', 79, 1.2), 1); put(out, .42, tone('bell', 75, 1.2), 1)
    elif name == 'buzz': out = out[: int(.8 * SR)]; put(out, 0, tone('saw', 41, .6), 1); put(out, 0, tone('saw', 42, .6), 1)
    return out

def speech(K, who, text, sid):
    voice, speed, ger, phone, gain = VOICES[who]
    if sid in SHOW_GUESTS and who.startswith('guest'): phone = 0
    key = hashlib.md5(f'{who}{VOICES[who]}{text}{[n for n in NAMES if n in text]}'.encode()).hexdigest(); os.makedirs('/tmp/radio-cache', exist_ok=True); fn = f'/tmp/radio-cache/{key}.npy'
    if os.path.exists(fn): x = np.load(fn)
    else:
        lang = 'en-gb' if voice[0] == 'b' else 'en-us'; ph = phonemes(K, text, lang)
        x, sr = K.create(accent(ph) if ger else ph, voice=voice, speed=speed, lang=lang, is_phonemes=True); x = resample_poly(np.asarray(x, float).ravel(), 147, 80); np.save(fn, x)
    x = high(x, 80); x = band(np.tanh(x * 3), 380, 3200) if phone else x; r = np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)) or 1; return np.tanh(x / r * .17 * gain * 1.1) / 1.1

def build(K, sid, out):
    S = STATIONS[sid]; parts = []; at = 0.4; duck = []; prev = None
    for line in S['lines']:
        if isinstance(line, tuple): x = speech(K, line[0], line[1], sid); at += .12 if prev and prev != line[0] else .3; parts.append((at, x)); duck.append((at - .15, at + len(x) / SR + .1)); at += len(x) / SR; prev = line[0]
        elif line.startswith('music:'): at += float(line[6:]); prev = None
        else: x = sound(line, S['bed']); parts.append((at + .15, x * .55)); duck.append((at, at + len(x) / SR * .8)); at += len(x) / SR * .85; prev = None
    n = int(at * SR); B = np.tile(bed(S['bed']), 40)[:n]; under = dict(hold=.0, techno=.1, soft=.14).get(S['bed'], .09); g = np.full(n // 441 + 2, .42)
    for a, b in duck: g[int(a * 100): int(b * 100) + 25] = under * .42 / .42 * .8
    g = np.convolve(np.pad(g, 15, 'edge'), np.ones(31) / 31, 'valid'); mix = B * np.interp(np.arange(n), np.arange(len(g)) * 441, g)
    for a, x in parts: put(mix, a, x)
    f = int(.35 * SR); mix[:f] *= np.linspace(0, 1, f); mix[-f:] *= np.linspace(1, 0, f)
    sf.write('/tmp/radio.wav', np.clip(mix, -1, 1), SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/radio.wav', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=9', '-ar', '44100', '-ac', '1', '-b:a', '80k', '-map_metadata', '-1', f'{out}/{sid}.mp3'], check=True)
    print(sid, S['name'], round(n / SR, 1), 's', os.path.getsize(f'{out}/{sid}.mp3') // 1024, 'KB', flush=True)

if __name__ == '__main__':
    from kokoro_onnx import Kokoro
    m, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); K = Kokoro(f'{m}/kokoro.onnx', f'{m}/voices.bin')
    for sid in sys.argv[3:] or STATIONS: build(K, sid, out)
