# Piper (sherpa-onnx) TTS: python3 tools/tts_sherpa.py script/voice.txt public/voice_en.wav <model_dir> <speed>
import sys, os, re, subprocess, numpy as np, sherpa_onnx, soundfile as sf
txt, out, md, speed = sys.argv[1], sys.argv[2], os.path.expanduser(sys.argv[3]), float(sys.argv[4])
onnx = [f for f in os.listdir(md) if f.endswith(".onnx")][0]
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
    vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{md}/{onnx}", tokens=f"{md}/tokens.txt", data_dir=f"{md}/espeak-ng-data",
        noise_scale=0.667, noise_scale_w=0.8, length_scale=1.0), num_threads=2), max_num_sentences=1))
paras = [p.strip() for p in re.sub(r"\[[^\]]+\]\s*", "", open(txt).read()).split("\n\n") if p.strip()]
chunks = []
for p in paras:
    a = tts.generate(p, sid=0, speed=speed); sr = a.sample_rate
    chunks += [np.array(a.samples, dtype=np.float32), np.zeros(int(sr * 0.3), np.float32)]
y = np.concatenate(chunks); y = y / max(1e-6, np.abs(y).max()) * 0.9
sf.write("/tmp/tts_raw.wav", y, sr)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/tts_raw.wav", "-ar", "44100", out], check=True)
print("voice ->", out, round(len(y) / sr, 1), "s")
