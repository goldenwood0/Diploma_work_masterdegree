import { pronounce } from "./hangul"

export type SpeechLang = "zh-CN" | "ja-JP" | "ko-KR"
/** ok: matches; tone: right syllable, wrong tone; miss: another sound or not heard. */
export type MarkStatus = "ok" | "tone" | "miss"
export type Mark = { char: string; status: MarkStatus; expected?: string; heard?: string }
export type Assessment = {
  verdict: "correct" | "close" | "wrong"
  heard: string
  marks: Mark[]
}
/** Numbered pinyin ("hao3", neutral tone 0), one entry per character. */
export type ToPinyin = (text: string) => string[]

/** How a language turns written text into sounds; only the one for the course is needed. */
export type Sounds = { toPinyin?: ToPinyin; toKana?: (text: string) => string }

/** `sound`: how a Korean syllable is really said in this phrase. */
type Unit = { char: string; sound?: string; base?: string; tone?: string; label?: string }

const DIGITS = "零一二三四五六七八九"

/** 0–9999 in characters. Chinese writes 一百零五, Japanese 百五. */
export function numberToHanzi(value: number, lang: SpeechLang): string {
  if (value === 0) return "零"
  let result = ""
  let gap = false
  for (const [size, unit] of [[1000, "千"], [100, "百"], [10, "十"], [1, ""]] as const) {
    const digit = Math.floor(value / size) % 10
    if (!digit) {
      gap = result !== ""
      continue
    }
    if (gap && lang === "zh-CN") result += "零"
    gap = false
    const silentOne =
      digit === 1 && size > 1 && (lang === "ja-JP" || (size === 10 && !result))
    result += (silentOne ? "" : DIGITS[digit]) + unit
  }
  return result
}

const KOREAN = "영일이삼사오육칠팔구"
const NATIVE = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"]
const NATIVE_TENS = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"]
/** 0–99,999,999 in Hangul: 이십삼 for dates, money and minutes, 스물세 before counters and hours. */
export function numberToHangul(value: number, native = false): string {
  if (value === 0) return "영"
  if (native && value < 100) {
    if (value === 20) return "스무"
    return NATIVE_TENS[Math.floor(value / 10)] + NATIVE[value % 10]
  }
  if (value >= 10000) return (value < 20000 ? "" : numberToHangul(Math.floor(value / 10000))) + "만" + (value % 10000 ? numberToHangul(value % 10000) : "")
  return [[1000, "천"], [100, "백"], [10, "십"], [1, ""]].map(([size, unit]) => {
    const digit = Math.floor(value / Number(size)) % 10
    return digit ? (digit === 1 && unit ? "" : KOREAN[digit]) + unit : ""
  }).join("")
}
const COUNTERS = /^\s*(시간|시|개|명|마리|권|잔|병|장|대|살|그릇)/
function koreanUnits(text: string): Unit[] {
  const written = text.normalize("NFKC")
    .replace(/(?<=\d),(?=\d{3})/g, "")
    .replace(/(\d{1,2}):00/g, "$1시")
    .replace(/(\d{1,2}):(\d{2})/g, "$1시 $2분")
    .replace(/0\d{1,3}(?:-\d+)+|\d+/g, (digits, offset: number, all: string) => /^0\d|-/.test(digits) || digits.length > 8
      ? [...digits.replace(/-/g, "")].map((d) => (d === "0" ? "공" : KOREAN[Number(d)])).join("")
      : numberToHangul(Number(digits), COUNTERS.test(all.slice(offset + digits.length))))
  // ㅐ and ㅔ, ㅙ, ㅚ and ㅞ sound the same today, so mixing them up is not a mistake of pronunciation.
  const merged = (char: string) => {
    const code = char.charCodeAt(0) - 0xac00, vowel = Math.floor(code / 28) % 21
    return String.fromCharCode(0xac00 + code + (({ 1: 5, 3: 7, 10: 15, 11: 15 } as Record<number, number>)[vowel] - vowel || 0) * 28)
  }
  // Pronunciation keeps one syllable for each written one, so the two lines match sign by sign.
  const sounds = [...pronounce(written)], chars = [...written]
  return chars.flatMap((char, index) => /[가-힣]/.test(char) ? [{ char, sound: merged(sounds.length === chars.length ? sounds[index] : char) }] : [])
}

// Recognizers write numbers and times with digits, lessons write them in characters.
function expandNumbers(text: string, lang: SpeechLang, target: string) {
  const hour = lang === "zh-CN" ? "点" : "時"
  return text
    .replace(/(?<=\d),(?=\d{3})/g, "")
    .replace(/[¥￥](\d+)/g, lang === "zh-CN" ? "$1块" : "$1円")
    .replace(/(\d{1,2}):00/g, `$1${hour}`)
    .replace(/(\d{1,2}):(\d{2})/g, `$1${hour}$2分`)
    .replace(/\d+/g, (digits, offset: number, all: string) => {
      const yearInChinese =
        lang === "zh-CN" && digits.length === 4 && all[offset + 4] === "年"
      if (digits.length > 4 || yearInChinese || /^0\d/.test(digits))
        return [...digits].map((d) => DIGITS[Number(d)]).join("")
      if (digits === "2" && lang === "zh-CN" && target.includes("两")) return "两"
      return numberToHanzi(Number(digits), lang)
    })
}

export function normalize(text: string, lang: SpeechLang, target = text): string {
  let value = expandNumbers(text.normalize("NFKC"), lang, target)
  value = value.replace(/(?<=[点時])三十分/g, "半")
  if (lang === "ja-JP")
    value = value
      .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
      // These pairs sound the same.
      .replace(/[をぢづ]/g, (c) => ({ を: "お", ぢ: "じ", づ: "ず" })[c] ?? c)
  value = value.replace(/[^\p{Script=Han}\p{Script=Hiragana}ー々]/gu, "")
  // The erhua suffix is a regional habit, not a mistake.
  return lang === "zh-CN" ? value.replace(/(?<=[点哪这那玩会事花])儿/g, "") : value
}

function units(text: string, lang: SpeechLang, toPinyin?: ToPinyin): Unit[] {
  const chars = [...text]
  if (lang === "ja-JP") return chars.map((char) => ({ char }))
  const syllables = toPinyin?.(text) ?? []
  return chars.map((char, index) => {
    const label = syllables[index] ?? ""
    const match = /^(.+?)([0-5])$/.exec(label)
    return match ? { char, base: match[1], tone: match[2], label } : { char }
  })
}

function compare(target: Unit, heard: Unit): MarkStatus {
  if (target.char === heard.char || (target.sound && target.sound === heard.sound)) return "ok"
  if (!target.base || target.base !== heard.base) return "miss"
  // An unstressed syllable has no tone of its own to be wrong about.
  return target.tone === heard.tone || target.tone === "0" ? "ok" : "tone"
}

const COST = { ok: 0, tone: 0.5, miss: 1 }

function align(target: Unit[], heard: Unit[]) {
  const cost = Array.from({ length: target.length + 1 }, (_, i) =>
    Array.from({ length: heard.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  for (let i = 1; i <= target.length; i++)
    for (let j = 1; j <= heard.length; j++)
      cost[i][j] = Math.min(
        cost[i - 1][j - 1] + COST[compare(target[i - 1], heard[j - 1])],
        cost[i - 1][j] + 1,
        cost[i][j - 1] + 1,
      )
  const marks: Mark[] = []
  let i = target.length
  let j = heard.length
  while (i > 0) {
    const unit = target[i - 1]
    const status = j > 0 ? compare(unit, heard[j - 1]) : "miss"
    if (j > 0 && cost[i][j] === cost[i - 1][j - 1] + COST[status]) {
      marks.unshift({
        char: unit.char,
        status,
        expected: unit.label,
        heard: heard[j - 1].label,
      })
      i--
      j--
    } else if (j > 0 && cost[i][j] === cost[i][j - 1] + 1) j--
    else {
      marks.unshift({ char: unit.char, status: "miss", expected: unit.label })
      i--
    }
  }
  return { marks, cost: cost[target.length][heard.length] }
}

/**
 * Compares what the recognizer heard with the expected phrase. Chinese is compared by sound
 * (他 and 她 are equal), Japanese by spelling or by kana, Korean by spelling or by the sound of each syllable
 * (같이 and 가치 are equal).
 */
export function assess(
  input: { text: string; reading?: string; lang: SpeechLang },
  alternatives: string[],
  { toPinyin, toKana }: Sounds,
): Assessment | null {
  const { lang } = input
  const spellings = (text: string, target?: string) => {
    const written = normalize(text, lang, target)
    return lang === "ja-JP" && toKana ? [written, normalize(toKana(written), lang)] : [written]
  }
  const korean = lang === "ko-KR"
  const targets = korean ? [] : spellings(input.text)
  if (lang === "ja-JP" && input.reading && !/[a-z]/i.test(input.reading))
    targets.push(normalize(input.reading, lang))
  const expected = korean ? [koreanUnits(input.text)].filter((list) => list.length) : targets.filter(Boolean).map((text) => units(text, lang, toPinyin))
  if (!expected.length) return null

  const results = alternatives.filter((text) => text.trim()).map((heard) => {
    const spoken = korean ? [koreanUnits(heard)] : spellings(heard, input.text).map((text) => units(text, lang, toPinyin))
    return expected
      .flatMap((target) => spoken.map((said) => ({ target, said })))
      .map(({ target, said }) => {
        const { marks, cost } = align(target, said)
        const score = 1 - cost / Math.max(target.length, said.length)
        const toneOnly =
          target.length === said.length && marks.every((mark) => mark.status !== "miss")
        const verdict: Assessment["verdict"] =
          cost === 0 ? "correct" : toneOnly || score >= 0.6 ? "close" : "wrong"
        return { verdict, heard, marks, score, toneOnly }
      })
      .reduce((best, item) => (item.score > best.score ? item : best))
  })
  if (!results.length) return null
  // The first guess is the only evidence about tones: a later guess with the "right" tone is
  // just the recognizer listing homophones. For other mismatches the closest guess wins.
  const best = results[0].toneOnly
    ? results[0]
    : results.reduce((a, b) => (b.score > a.score ? b : a))
  return { verdict: best.verdict, heard: best.heard, marks: best.marks }
}

/** Replaces known kanji words with kana, longest first; other characters stay. */
export function kanaConverter(readings: Record<string, string>) {
  const longest = Math.max(...Object.keys(readings).map((word) => word.length))
  return (text: string) => {
    let result = ""
    for (let i = 0; i < text.length; ) {
      let size = Math.min(longest, text.length - i)
      while (size > 0 && readings[text.slice(i, i + size)] === undefined) size--
      result += size ? readings[text.slice(i, i + size)] : text[i]
      i += size || 1
    }
    return result
  }
}

/** Recognizers return words, so a lone kana sign cannot be checked fairly. */
export function canCheck(text: string, lang: SpeechLang): boolean {
  // Letters and syllables of pinyin are not words a recognizer can return.
  if (lang === "zh-CN") return /\p{Script=Han}/u.test(text)
  // A separate letter or one syllable is too short to check fairly.
  if (lang === "ko-KR") return (text.match(/[가-힣]/g) ?? []).length > 1 && text.split(/\s+/).some((part) => (part.match(/[가-힣]/g) ?? []).length > 1)
  return text.split(/\s+/).some((part) => {
    const sounds = normalize(part, lang).replace(/[ゃゅょぁぃぅぇぉ]/g, "")
    return sounds.length > 1 || /\p{Script=Han}/u.test(sounds)
  })
}

/** Splits a lesson text into phrases short enough to say in one breath. */
export function splitPhrases(text: string, reading = ""): { text: string; reading?: string }[] {
  const split = (value: string) =>
    value
      .split(/\n|(?<=[。？！?!])|(?<=[가-힣]\.)\s/)
      .map((part) => part.replace(/^\s*[A-ZＡ-Ｚ]\s*[：:]\s*/, "").trim())
      .filter((part) => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}가-힣]/u.test(part))
  const phrases = split(text)
  const readings = split(reading)
  return phrases
    .map((phrase, index) => ({
      text: phrase,
      reading: readings.length === phrases.length ? readings[index] : undefined,
    }))
    .filter((item, index) => phrases.indexOf(item.text) === index)
}
