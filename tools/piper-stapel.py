# Hilfsskript für tools/erzeuge-audio.mjs: erzeugt viele Sätze mit einer Piper-Stimme,
# die nur einmal geladen wird. Eingabe (stdin): je Zeile {"text": "...", "sprich": "(optional, so wird gesprochen)", "wav": "/pfad.wav"}.
# Aufruf: python3 tools/piper-stapel.py <stimme.onnx> <length_scale>
import json
import sys
import wave

try:
    from piper_tts import PiperVoice, SynthesisConfig
except ImportError:
    from piper import PiperVoice, SynthesisConfig

stimme = PiperVoice.load(sys.argv[1])
config = SynthesisConfig(length_scale=float(sys.argv[2]))
for zeile in sys.stdin:
    if not zeile.strip():
        continue
    auftrag = json.loads(zeile)
    with wave.open(auftrag["wav"], "wb") as datei:
        stimme.synthesize_wav(auftrag.get("sprich", auftrag["text"]), datei, syn_config=config)
