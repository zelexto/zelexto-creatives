import sys, json, wave, warnings; warnings.filterwarnings("ignore")
from piper import PiperVoice, SynthesisConfig
voice, ls, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
v = PiperVoice.load(f"voices/ml_IN-{voice}-medium.onnx")
cfg = SynthesisConfig(length_scale=ls, noise_scale=0.4, noise_w_scale=0.6, sentence_silence=0.18)
import os; os.makedirs(out, exist_ok=True)
for i, t in enumerate(json.load(open("lines-ml.json")), 1):
    with wave.open(f"{out}/l{i}.wav", "wb") as wf: v.synthesize_wav(t, wf, syn_config=cfg)
    w = wave.open(f"{out}/l{i}.wav"); print(i, round(w.getnframes()/w.getframerate(), 2))
