import { useEffect, useRef, useState } from "react"
import { Mic, Square } from "lucide-react"
import {
  assess,
  canCheck,
  kanaConverter,
  type Assessment,
  type MarkStatus,
  type Sounds,
  type SpeechLang,
} from "../app/pronunciation"
import SpeechChecker, {
  browserSpeechEnvironment,
  type SpeechState,
} from "../app/speechChecker"
import { useCourse } from "../app/course"
import { useLanguage } from "../i18n/LanguageProvider"

const errors = {
  permission:
    "Доступ к микрофону не разрешён. Разрешите его в настройках сайта и попробуйте снова.",
  device: "Микрофон не найден или занят другим приложением.",
  unsupported:
    "Этот браузер не умеет проверять речь. Откройте сайт в Google Chrome или Safari.",
  silence: "Речь не услышана. Говорите чуть громче и ближе к микрофону.",
  service:
    "Служба распознавания речи не ответила. Проверьте интернет или откройте сайт в Google Chrome.",
  language: "Браузер не распознаёт этот язык. Попробуйте Google Chrome.",
  failed: "Не удалось проверить речь. Попробуйте ещё раз.",
}
const verdicts = {
  correct: "Верно! Вас понятно.",
  close: "Почти верно. Повторите отмеченное.",
  wrong: "Пока не похоже. Попробуйте ещё раз, медленнее.",
}
const markText: Record<MarkStatus, string> = {
  ok: "верно",
  tone: "другой тон",
  miss: "другой звук",
}
const markSign: Record<MarkStatus, string> = { ok: "✓", tone: "~", miss: "✗" }
const markStyle: Record<MarkStatus, string> = {
  ok: "border-primary text-primary",
  tone: "border-dashed border-foreground",
  miss: "border-danger bg-danger-soft text-danger",
}

function toneName(label?: string) {
  const tone = label?.slice(-1)
  return tone && /[1-4]/.test(tone) ? tone : "0"
}

// The dictionaries are large, so they load only when speech is checked.
async function loadSounds(lang: SpeechLang): Promise<Sounds> {
  if (lang === "ja-JP")
    return { toKana: kanaConverter((await import("../api/jaReadings.json")).default) }
  if (lang === "ko-KR") return {}
  const { pinyin } = await import("pinyin-pro")
  return { toPinyin: (text) => pinyin(text, { toneType: "num", type: "array", v: true }) }
}

/** The learner says `text`; the browser's speech recognition shows whether it was understood. */
export default function PronunciationCheck({
  text,
  reading,
  lang: requested,
  disabled = false,
  onActiveChange,
}: {
  text: string
  /** Kana for Japanese; Chinese pinyin is computed from the text. */
  reading?: string
  /** Defaults to the course language. */
  lang?: SpeechLang
  disabled?: boolean
  onActiveChange?: (active: boolean) => void
}) {
  const { t } = useLanguage()
  const course = useCourse()
  const lang = requested ?? (course.lang as SpeechLang)
  const checker = useRef<SpeechChecker | null>(null)
  const notify = useRef(onActiveChange)
  notify.current = onActiveChange
  const [state, setState] = useState<SpeechState>({
    status: "idle",
    alternatives: [],
    error: null,
  })
  const [result, setResult] = useState<Assessment | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const value = new SpeechChecker(browserSpeechEnvironment(), (next) => {
      setState(next)
      notify.current?.(next.status === "listening" || next.status === "processing")
    })
    checker.current = value
    setState(value.state)
    const hide = () => {
      if (document.hidden) value.cancel()
    }
    document.addEventListener("visibilitychange", hide)
    return () => {
      document.removeEventListener("visibilitychange", hide)
      value.dispose()
      notify.current?.(false)
    }
  }, [text, lang])
  useEffect(() => {
    setResult(null)
    setFailed(false)
    if (state.status !== "done") return
    let current = true
    loadSounds(lang)
      .then((sounds) => {
        if (!current) return
        const value = assess({ text, reading, lang }, state.alternatives, sounds)
        setResult(value)
        setFailed(!value)
      })
      .catch(() => {
        if (current) setFailed(true)
      })
    return () => {
      current = false
    }
  }, [state, text, reading, lang])

  if (!canCheck(text, lang)) return null
  const listening = state.status === "listening"
  const waiting = state.status === "processing"
  const tones = result?.marks.filter((mark) => mark.status === "tone") ?? []
  const error = failed ? "failed" : state.error
  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={waiting || (disabled && !listening)}
        aria-label={`${t(listening ? "Готово, проверить" : "Произнести и проверить")}: ${text}`}
        className={`flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 font-semibold disabled:opacity-40 ${
          listening
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-card text-primary"
        }`}
        onClick={() => {
          if (listening) {
            checker.current?.stop()
            return
          }
          window.speechSynthesis?.cancel()
          checker.current?.start(lang)
        }}
      >
        {listening ? (
          <Square aria-hidden="true" size={16} />
        ) : (
          <Mic aria-hidden="true" size={18} />
        )}
        {t(listening ? "Готово, проверить" : result ? "Сказать ещё раз" : "Произнести")}
      </button>
      <div role="status" className="space-y-3 empty:hidden">
        {listening && <p>{t("Слушаю… Говорите.")}</p>}
        {waiting && <p>{t("Проверяю…")}</p>}
        {result && (
          <>
            <p
              className={`font-semibold ${result.verdict === "wrong" ? "text-danger" : "text-primary"}`}
            >
              {t(verdicts[result.verdict])}
            </p>
            {result.verdict !== "correct" && (
              <ul className="flex flex-wrap gap-2">
                {result.marks.map((mark, index) => (
                  <li
                    key={index}
                    className={`flex items-center gap-1 rounded-lg border px-2 py-1 ${markStyle[mark.status]}`}
                  >
                    <span lang={lang} className="sc-text text-xl">
                      {mark.char}
                    </span>
                    <span aria-hidden="true">{markSign[mark.status]}</span>
                    <span className="sr-only">{t(markText[mark.status])}</span>
                  </li>
                ))}
              </ul>
            )}
            {tones.map((mark, index) => (
              <p key={index} className="text-sm">
                <span lang={lang}>{mark.char}</span>: {t("нужен тон")}{" "}
                {toneName(mark.expected)}, {t("услышан тон")} {toneName(mark.heard)}
              </p>
            ))}
            {result.verdict !== "correct" && (
              <p className="text-sm">
                {t("Браузер услышал")}: <span lang={lang}>{result.heard}</span>
              </p>
            )}
            {lang === "ja-JP" && result.verdict === "wrong" && (
              <p className="text-sm text-muted-foreground">
                {t(
                  "Если услышано слово с тем же чтением, но другими кандзи, произношение верное.",
                )}
              </p>
            )}
          </>
        )}
      </div>
      {error && <p role="alert">{t(errors[error])}</p>}
    </div>
  )
}
