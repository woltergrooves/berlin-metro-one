# Berlin Life: the voices of people you pass (src/street/Passing.js). Runs on an ordinary computer without a graphics card, about 6 s of work per second of speech.
#   python3 tools/people/voices.py <lines.json: list of texts> <folder for wav and cast.json>        goes on where it stopped
# Model: Qwen3-TTS 1.7B VoiceDesign (Apache 2.0). The voices are described in words, nobody real is imitated.
import hashlib, json, os, sys, time
import soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

CAST = [('m1', 'm', 'A man of about sixty from Berlin with a deep, raspy, dry voice. He speaks English with a clear German accent, grumpy but warm.'),
        ('f1', 'f', 'A woman of about thirty-five from Berlin, lively and quick, speaks English with a light German accent, slightly ironic.'),
        ('m2', 'm', 'A young man of about twenty-five, relaxed and a little sleepy, speaks English with a light German accent, as if talking on the phone.'),
        ('f2', 'f', 'An old woman of about seventy-five from Berlin, small clear voice, friendly and cheeky, speaks English with a strong German accent.'),
        ('m3', 'm', 'A man of about forty, fast, slightly stressed, normal conversational tone, speaks English with a German accent.'),
        ('f3', 'f', 'A young woman of about twenty-two, casual and amused, soft voice, speaks English with a light German accent.')]
torch.set_num_threads(2); torch.manual_seed(7); out = sys.argv[2]; os.makedirs(out, exist_ok=True); lines = json.load(open(sys.argv[1])); book = {}
if os.path.exists(out + '/cast.json'): book = json.load(open(out + '/cast.json'))
model = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.bfloat16)
for i, t in enumerate(lines):
    k = hashlib.sha1(t.encode()).hexdigest()[:10]
    if k in book: continue
    v, g, how = CAST[(i * 5 + i // 6) % 6]; t0 = time.time(); w, sr = model.generate_voice_design(text=t, language='English', instruct=how, max_new_tokens=180); sf.write(f'{out}/{k}.wav', w[0], sr); book[k] = [t, g, v, round(len(w[0]) / sr, 2)]; json.dump(book, open(out + '/cast.json', 'w'), ensure_ascii=False); print(i, k, v, round(len(w[0]) / sr, 1), 's in', round(time.time() - t0), t[:50], flush=True)
