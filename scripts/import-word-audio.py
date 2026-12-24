"""Copies recordings of native speakers for the course words into public/audio/words and lists them in src/content/voices.

Chinese:  https://github.com/hugolpz/audio-cmn (CC BY-SA 4.0), folder 64k. Files are downloaded into the cache.
Japanese: Kanji alive (CC BY 4.0). Unpack https://media.kanjialive.com/examples_audio/audio-mp3.zip into <cache>/ja and put
          https://github.com/kanjialive/kanji-data-media/blob/master/language-data/ka_data.csv there as well.
Usage: python scripts/import-word-audio.py zh|ja <cache folder> [folder with more course content ...]     (needs ffmpeg)
Words come from docs/*-content. A word without a recording keeps the voice of the device.
"""
import csv, hashlib, json, re, subprocess, sys, unicodedata, urllib.parse, urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

root = Path(__file__).resolve().parent.parent
language, cache = sys.argv[1], Path(sys.argv[2])
out = root / "public/audio/words" / language
listing = root / "src/content/voices" / f"{language}.json"


def course_words():
    words = set()

    def walk(node):
        if isinstance(node, dict):
            if node.get("kind") == "vocabulary":
                words.update((word["hanzi"], word["pinyin"]) for word in node["content"]["words"])
            node = list(node.values())
        if isinstance(node, list):
            for item in node:
                walk(item)

    pattern = "ja-content/*.json" if language == "ja" else "hsk*-content/*.json"
    for folder in [root / "docs", *map(Path, sys.argv[3:])]:
        for file in folder.glob(pattern):
            walk(json.loads(file.read_text("utf-8")))
    if language == "zh":
        walk(json.loads((root / "docs/hsk1-audit/proposed-content.json").read_text("utf-8")))
    return sorted(words)


def syllable(pinyin):
    """hǎo -> hao3; None for a neutral tone."""
    tones = {"\u0304": 1, "\u0301": 2, "\u030c": 3, "\u0300": 4}
    plain, tone = "", None
    for char in unicodedata.normalize("NFD", pinyin.lower()):
        if char in tones:
            tone = tones[char]
        elif char == "\u0308":
            plain = plain[:-1] + "v"
        else:
            plain += char
    return f"{plain}{tone}" if tone and plain.isalpha() else None


def download(name):
    file = cache / "zh" / name
    if not file.exists():
        file.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen("https://raw.githubusercontent.com/hugolpz/audio-cmn/master/64k/" + urllib.parse.quote(name)) as reply:
            file.write_bytes(reply.read())
    return file


def chinese(words):
    api = "https://api.github.com/repos/hugolpz/audio-cmn/git/trees/master?recursive=1"
    names = cache / "zh-files.json"
    if not names.exists():
        names.write_bytes(urllib.request.urlopen(api).read())
    available = {item["path"][4:] for item in json.loads(names.read_text("utf-8"))["tree"] if item["path"].startswith("64k/")}
    found = {}
    for hanzi, pinyin in words:
        # One character can have several readings (还 hái, huán), so its recording is chosen by pinyin.
        # 了, 着, 得, 地, 的, 过 without a tone have no recording of that reading; these particles have only one.
        single = len(hanzi) == 1 and hanzi not in "吗吧呢啊呀"
        name = f"syllabs/cmn-{syllable(pinyin)}.mp3" if single else f"hsk/cmn-{hanzi}.mp3"
        if name in available:
            found[hanzi, pinyin] = name
    with ThreadPoolExecutor(16) as pool:
        files = dict(zip(sorted(set(found.values())), pool.map(download, sorted(set(found.values())))))
    return {word: files[name] for word, name in found.items()}


def japanese(words):
    mp3 = defaultdict(list)
    for file in sorted((cache / "ja").rglob("*.mp3")):
        match = re.fullmatch(r"(.+)_06_([a-l])", file.stem)
        if match and not file.name.startswith("."):
            mp3[unicodedata.normalize("NFC", match[1])].append(file)
    found = {}
    with open(cache / "ja/ka_data.csv", encoding="utf-8", newline="") as table:
        for row in csv.DictReader(table):
            examples, files = json.loads(row["examples"]), mp3[row["kname"]]
            # Letters a, b, c… follow the order of the examples. Another number of files means the order is unknown.
            if len(files) != len(examples):
                print(f"skipped {row['kanji']}: {len(examples)} examples, {len(files)} files")
                continue
            for (example, _), file in zip(examples, files):
                match = re.fullmatch(r"(.+?)（(.+?)）", example.strip())
                if match:
                    found.setdefault((match[1], match[2]), file)
    return {word: found[word] for word in words if word in found}


def convert(source):
    data = source.read_bytes()
    target = out / f"{hashlib.sha256(data).hexdigest()[:12]}.mp3"
    if not target.exists():
        level = subprocess.run(["ffmpeg", "-hide_banner", "-i", source, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
        gain = -1 - float(re.search(r"max_volume: (-?[\d.]+) dB", level)[1])
        quiet = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", source, "-map_metadata", "-1", "-ac", "1", "-ar", "24000", "-b:a", "48k",
                        "-af", f"volume={gain:.1f}dB,{quiet},areverse,{quiet},areverse", target], check=True)
    return target.name


out.mkdir(parents=True, exist_ok=True)
listing.parent.mkdir(parents=True, exist_ok=True)
words = course_words()
recordings = (japanese if language == "ja" else chinese)(words)
with ThreadPoolExecutor(4) as pool:
    names = dict(zip(recordings, pool.map(convert, recordings.values())))
for file in out.glob("*.mp3"):
    if file.name not in names.values():
        file.unlink()
listing.write_text(json.dumps({"|".join(word): name[:-4] for word, name in sorted(names.items())}, ensure_ascii=False, indent=0) + "\n", "utf-8")
print(f"{language}: {len(names)} of {len(words)} words have a recording")
