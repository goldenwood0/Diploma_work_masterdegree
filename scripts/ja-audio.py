"""Voices the recordings listed in docs/ja-content/recordings.json into public/audio/ja.

Setup: python -m venv .venv-tts && .venv-tts/bin/pip install pyopenjtalk-plus==0.4.1 soundfile numpy; ffmpeg in PATH.
Usage: python scripts/ja-audio.py        (existing files are kept, files no longer listed are removed)
Voice: HTS Voice "Mei" (Nagoya Institute of Technology, CC BY 3.0). Speaker B is the same voice, lower.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
import pyopenjtalk
import soundfile

root = Path(__file__).resolve().parent.parent
out = root / "public" / "audio" / "ja"
recordings = json.loads((root / "docs/ja-content/recordings.json").read_text("utf-8"))


def hiragana(text):
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in text)


def sound(text):
    """Pronunciation without spelling differences: particles, long vowels, spaces and punctuation."""
    kana = hiragana(pyopenjtalk.g2p(text, kana=True))
    return re.sub(r"[^ぁ-ん]", "", kana.replace("を", "お").replace("づ", "ず").replace("ぢ", "じ"))


def loose(text):
    text = re.sub(r"(?<=[おこそとのほもよろごぞどぼぽょ])う|(?<=[えけせてねへめれげぜでべぺ])い|(?<=[うくすつぬふむゆるぐずぶぷゅ])う|(?<=[おこそとのほもよろごぞどぼぽょ])お|[ぁ-ぉ](?<=[ぁぃぅぇぉ])", "", text)
    return text.replace("は", "わ").replace("へ", "え")


def save(parts, rate, target):
    data = np.concatenate([np.zeros(int(rate * 0.15)), *parts])
    soundfile.write("/tmp/ja-audio.wav", (data / max(1.0, np.abs(data).max()) * 0.9 * 32767).astype(np.int16), rate)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/ja-audio.wav", "-ac", "1", "-ar", "24000", "-b:a", "40k", str(target)], check=True)


by_reading = []
out.mkdir(parents=True, exist_ok=True)
for name, lines in recordings.items():
    target = out / f"{name}.mp3"
    parts = []
    for line in lines:
        text = line["text"]
        # The engine guesses readings of kanji: when they differ from the lesson, voice the written reading.
        if re.search(r"[一-龥]", text) and loose(sound(text)) != loose(sound(line["reading"])):
            by_reading.append((text, line["reading"], sound(text)))
            text = line["reading"].replace(" ", "")
        if target.exists():
            continue
        wave, rate = pyopenjtalk.tts(text, speed=0.9, half_tone=-5.0 if line["speaker"] == "B" else 0.0)
        parts += [np.asarray(wave, dtype=np.float64), np.zeros(int(rate * 0.45))]
    if parts:
        save(parts, rate, target)
for old in out.glob("*.mp3"):
    if old.stem not in recordings:
        old.unlink()

# One recording per syllable for the kana table: hiragana and katakana with one sound share a file.
# Katakana is voiced, because the engine could take は or へ for a particle.
kana = out / "kana"
kana.mkdir(exist_ok=True)
for rows in json.loads((root / "src/content/kana.json").read_text("utf-8")).values():
    for sign, romaji in (cell for row in rows for cell in row if cell):
        target = kana / f"{romaji}.mp3"
        if not target.exists():
            wave, rate = pyopenjtalk.tts("".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in sign), speed=0.8)
            save([np.asarray(wave, dtype=np.float64), np.zeros(int(rate * 0.2))], rate, target)
print(f"{len(recordings)} recordings; voiced by the written reading:")
for item in by_reading:
    print(" ", *item, sep=" | ")
