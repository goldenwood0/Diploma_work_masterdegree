"""Voices the recordings listed in docs/ko-content/recordings.json and the table of syllables into public/audio/ko,
and the words of the lessons into public/audio/words/ko.

Setup: python -m venv .venv-tts && .venv-tts/bin/pip install sherpa-onnx==2.0.4 soundfile numpy; ffmpeg in PATH.
The model is Supertonic 3 for sherpa-onnx (Supertone Inc., weights under OpenRAIL-M): a folder with duration_predictor.onnx,
text_encoder.onnx, vector_estimator.onnx, vocoder.onnx, tts.json, unicode_indexer.bin and voice.bin.
Usage: python scripts/ko-audio.py <model folder>     (existing files are kept, files no longer listed are removed)
Speaker A is a man, speaker B and single words are a woman.
Short words that speech recognition (whisper-small) misheard were voiced again with a full stop after the word, some with voice 0,
and the clearest take was kept: do not delete those files without checking the new ones.
"""
import hashlib, json, shutil, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
import sherpa_onnx
import soundfile

root = Path(__file__).resolve().parent.parent
model = Path(sys.argv[1])
out = root / "public" / "audio" / "ko"
voices = {"A": 5, "B": 2, "": 2}
parts = ["duration_predictor.onnx", "text_encoder.onnx", "vector_estimator.onnx", "vocoder.onnx", "tts.json", "unicode_indexer.bin", "voice.bin"]
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
    supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(*[str(model / part) for part in parts]), num_threads=4)))


def say(text, speaker="", speed=0.9):
    config = sherpa_onnx.GenerationConfig()
    config.sid, config.speed, config.num_steps, config.extra = voices[speaker], speed, 10, {"lang": "ko"}
    result = tts.generate(text, config)
    wave = np.array(result.samples, dtype=np.float64)
    loud = np.where(np.abs(wave) > 0.02 * np.abs(wave).max())[0]
    margin = int(result.sample_rate * 0.05)
    wave = wave[max(0, loud[0] - margin):loud[-1] + margin]
    return wave / np.abs(wave).max() * 0.85, result.sample_rate


def save(waves, rate, target):
    data = np.concatenate([np.zeros(int(rate * 0.15)), *waves])
    with tempfile.NamedTemporaryFile(suffix=".wav") as file:
        soundfile.write(file.name, data, rate, subtype="PCM_16")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", file.name, "-ac", "1", "-ar", "24000", "-b:a", "40k", "-map_metadata", "-1", str(target)], check=True)


recordings = json.loads((root / "docs/ko-content/recordings.json").read_text("utf-8"))
out.mkdir(parents=True, exist_ok=True)
for name, lines in recordings.items():
    target = out / f"{name}.mp3"
    if target.exists():
        continue
    waves = []
    for line in lines:
        wave, rate = say(line["text"], line["speaker"])
        waves += [wave, np.zeros(int(rate * 0.5))]
    save(waves, rate, target)
for old in out.glob("*.mp3"):
    if old.stem not in recordings:
        old.unlink()

syllables = out / "syllables"
syllables.mkdir(exist_ok=True)
table = json.loads((root / "src/content/hangul.json").read_text("utf-8"))
listed = {cell for name, rows in table.items() if name not in ("consonants", "vowels") for row in rows for cell in row if cell}
for syllable in sorted(listed):
    target = syllables / f"{ord(syllable):x}.mp3"
    if not target.exists():
        wave, rate = say(syllable, speed=0.8)
        save([wave, np.zeros(int(rate * 0.2))], rate, target)
for old in syllables.glob("*.mp3"):
    if chr(int(old.stem, 16)) not in listed:
        old.unlink()

# One recording per word card: src/content/voices/ko.json lists them, as for Chinese and Japanese words.
# A separate letter is heard in a syllable: ㅏ → 아, ㄱ → 가, ㅇ → 앙 (letterSyllable in src/app/hangulTable.ts).
words = {}
for path in sorted((root / "docs/ko-content").glob("*.json")):
    data = json.loads(path.read_text("utf-8"))
    for lesson in data.get("lessons", []):
        for block in lesson["draft"]["blocks"]:
            for word in block["content"].get("words", []):
                words[f"{word['hanzi']}|{word['pinyin']}"] = word["hanzi"]
initials, vowels = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"
folder = root / "public/audio/words/ko"
folder.mkdir(parents=True, exist_ok=True)
names = {key: hashlib.sha1(f"ko|{key}".encode()).hexdigest()[:12] for key in sorted(words)}
for key, name in names.items():
    target, text = folder / f"{name}.mp3", words[key]
    if target.exists():
        continue
    if text == "ㅇ":
        text = "앙"
    elif text in vowels:
        text = chr(0xAC00 + (11 * 21 + vowels.index(text)) * 28)
    elif text in initials:
        text = chr(0xAC00 + initials.index(text) * 21 * 28)
    if text in listed:
        shutil.copyfile(syllables / f"{ord(text):x}.mp3", target)
    else:
        wave, rate = say(text, speed=0.85)
        save([wave, np.zeros(int(rate * 0.2))], rate, target)
for old in folder.glob("*.mp3"):
    if old.stem not in names.values():
        old.unlink()
(root / "src/content/voices/ko.json").write_text(json.dumps(names, ensure_ascii=False, indent=1) + "\n", "utf-8")
print(f"{len(recordings)} recordings, {len(listed)} syllables, {len(names)} words.")
