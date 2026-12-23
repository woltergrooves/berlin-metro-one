# Berlin Life: speaks every line of scripts.py. Slow (about six seconds of work per second of speech on two cores); finished lines are kept.
#   pip install qwen-tts faster-whisper; python3 voices.py <folder for the lines>
# Qwen3-TTS 1.7B (Alibaba, Apache 2.0): the voices are designed from the descriptions in scripts.py, so they belong to nobody.
import sys, os, gc, ctypes, re, time, hashlib, warnings
warnings.filterwarnings('ignore')
import torch, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scripts import VOICES, BLOCKS
out = sys.argv[1]; os.makedirs(out, exist_ok=True); torch.set_num_threads(os.cpu_count())
name = lambda who, text: f"{out}/{who}-{hashlib.md5((text + str(VOICES[who])).encode()).hexdigest()[:10]}.wav"
if __name__ == '__main__':
    from qwen_tts import Qwen3TTSModel
    load = lambda kind: Qwen3TTSModel.from_pretrained(f'Qwen/Qwen3-TTS-12Hz-1.7B-{kind}', device_map='cpu', dtype=torch.bfloat16)
    ref = lambda who: name(who, 'ref' + VOICES[who][1]); todo = [w for w in VOICES if not os.path.exists(ref(w))]
    if todo:
        m = load('VoiceDesign'); torch.manual_seed(11)
        for w in todo: a, sr = m.generate_voice_design(text=VOICES[w][1], language='English', instruct=VOICES[w][0]); sf.write(ref(w), a[0], sr); print('voice', w, round(len(a[0]) / sr, 1), flush=True)
        del m
    lines = [('ad' if l[0] == 'small' else l[0], l[1]) for b in BLOCKS for l in b['talk'] if isinstance(l, tuple)]
    lines = [l for l in dict.fromkeys(lines) if not os.path.exists(name(*l))]; print(len(lines), 'lines to go', flush=True)
    if lines:
        m = load('Base'); from faster_whisper import WhisperModel; ear = WhisperModel('base.en', compute_type='int8', cpu_threads=os.cpu_count()); words = lambda s: re.findall(r"[a-z']+", s.lower())
        for w in VOICES:
            mine = [t for q, t in lines if q == w]
            if not mine: continue
            p = m.create_voice_clone_prompt(ref_audio=ref(w), ref_text=VOICES[w][1])
            best = {}; left = sorted(mine, key=len); from scipy.signal import resample_poly
            for take in range(3):   # a few at a time; listen back; a line that lost words or ran on is done again
                again = []
                while left:
                    part = [left.pop(0)]
                    while left and len(part) < 6 and (len(part) + 1) * len(left[0]) < 330: part.append(left.pop(0))   # memory goes with the longest line times the number of lines
                    t0 = time.time(); torch.manual_seed(100 + take); got, sr = m.generate_voice_clone(text=part, language=['English'] * len(part), voice_clone_prompt=p * len(part))
                    for t, a in zip(part, got):
                        heard = words(' '.join(s.text for s in ear.transcribe(resample_poly(a, 2, 3).astype(np.float32), beam_size=1)[0])); want = words(t); miss = len(set(want) - set(heard)) / max(1, len(set(want))) + max(0, len(heard) - len(want) * 1.3) / max(1, len(want)) + (len(a) / sr > 2.5 + len(t) / 9)
                        if t not in best or miss < best[t][0]: best[t] = (miss, a, sr); sf.write(name(w, t), a, sr)
                        if miss > (0.4 if len(want) > 5 else 1.2): again.append(t)   # short lines are mostly names and times, which the ear spells its own way
                    print(w, len(part), 'lines', round(sum(len(a) for a in got) / sr, 1), 's in', round(time.time() - t0), 's, again:', [t[:30] for t in again], flush=True); del got; gc.collect(); ctypes.CDLL('libc.so.6').malloc_trim(0)
                left = again
                if not left: break
