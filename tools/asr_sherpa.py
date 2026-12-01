# Пословные тайминги через sherpa-onnx (замена whisper, когда huggingface недоступен).
#   python3 tools/asr_sherpa.py public/voice.mp3 ~/asr/sherpa-onnx-zipformer-ru-2024-09-18  → audio/words.json
import sys, json, subprocess, os
import numpy as np
import sherpa_onnx

src, md = sys.argv[1], os.path.expanduser(sys.argv[2])
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", src, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, dtype=np.float32)
import glob
g = lambda n: sorted(glob.glob(f"{md}/{n}*int8.onnx"))[0]
rec = sherpa_onnx.OfflineRecognizer.from_transducer(
    encoder=g("encoder"), decoder=g("decoder"), joiner=g("joiner"),
    tokens=f"{md}/tokens.txt", num_threads=2, decoding_method="greedy_search")
SR, CH = 16000, 20.0
# режем по тихим местам ~каждые 20 с
cuts, pos = [0], 0
while pos + CH * SR < len(audio):
    lo, hi = int(pos + (CH - 4) * SR), int(pos + CH * SR)
    win = 400
    e = [np.sum(audio[i:i + win] ** 2) for i in range(lo, hi - win, win)]
    pos = lo + int(np.argmin(e)) * win + win // 2
    cuts.append(pos)
cuts.append(len(audio))
words = []
for a, b in zip(cuts, cuts[1:]):
    s = rec.create_stream(); s.accept_waveform(SR, audio[a:b]); rec.decode_stream(s)
    r = s.result
    off = a / SR
    for tok, ts in zip(r.tokens, r.timestamps):
        t = off + ts
        if tok[:1] in ("▁", " ") or not words:
            words.append({"t": tok.lstrip("▁ "), "s": round(t, 2), "e": round(t + 0.3, 2)})
        else:
            words[-1]["t"] += tok
            words[-1]["e"] = round(t + 0.12, 2)
words = [w for w in words if w["t"]]
for i in range(len(words) - 1):
    words[i]["e"] = round(min(words[i]["e"] + 0.1, words[i + 1]["s"]), 2)
os.makedirs("audio", exist_ok=True)
json.dump(words, open("audio/words.json", "w"), ensure_ascii=False, indent=1)
print(len(words), "слов")
print(" | ".join(f"{w['s']:.1f} {w['t']}" for w in words))
