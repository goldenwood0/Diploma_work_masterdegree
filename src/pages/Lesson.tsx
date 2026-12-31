import { useSimple } from "../app/appearance";
import CourseText from "../components/CourseText";
import HskBadge from '../components/HskBadge';
import { useEffect, useRef, useState } from "react"
import { ArrowLeft, CheckCircle2, Volume2 } from "lucide-react"
import { completeBlock, getCatalog, getLesson, type LessonData } from "../api/learning"
import { ApiError } from "../api/client"
import type { Screen } from "../app/routes"
import { useLanguage } from "../i18n/LanguageProvider"
import { canCheck, type SpeechLang } from "../app/pronunciation"
import { CourseProvider, courses, readingLang, isPinyinSign } from "../app/course"
import Cognate from "../components/Cognate"
import WordPicture from "../components/study/WordPicture"
import ListenButton from "../components/study/ListenButton"
import { useMemory } from "../content/memory"
import { useRecordings } from "../content/voices"
import LessonAudio from "../components/LessonAudio"
import KanaGrid from "../components/KanaGrid"
import KanaTableButton from "../components/KanaTableButton"
import SignTableButton from "../components/SignTableButton"
import HangulTable from "../components/HangulTable"
import { hangulRows, playHangul } from "../app/hangulTable"
import { soundNote } from "../app/hangul"
import { play } from "../app/speech"
import { isSyllable, kanaRows, playSyllable } from "../app/kanaTable"
import QuizPanel from '../components/QuizPanel'
import PhrasePractice from "../components/PhrasePractice"
import PronunciationCheck from "../components/PronunciationCheck"
import SpeechNotice from "../components/SpeechNotice"
import CharacterPractice from "../components/CharacterPractice"
import StudyTimeTracker from "../components/StudyTimeTracker"
import LessonWarmup from "../components/LessonWarmup"

/** Pinyin syllables written as they are read ("tāng táng") are shown as buttons with a sound. */
const pinyinRows = (text: string, reading: string): [string, string][][] | null =>
  text === reading && !/\p{Script=Han}/u.test(text) ? text.split("\n").map((row) => row.split(" ").map((sign) => [sign, sign])) : null

export default function Lesson({
  slug,
  userId,
  onNavigate,
  onReviewMistakes,
}: {
  slug: string
  userId: string
  onNavigate: (screen: Screen) => void
  onReviewMistakes?: (questionId?: string) => void
}) {
  const { t, language, explanationLanguage } = useLanguage()
  const [lesson, setLesson] = useState<LessonData | null>(null)
  const memories = useMemory(lesson?.language ?? "zh")
  const recordingOf = useRecordings(lesson?.language ?? "zh")
  const [index, setIndex] = useState(0)
  // "Simple screen": one word at a time, the same two buttons lead through words and blocks.
  const simple = useSimple()
  const [step, setStep] = useState({ block: 0, word: 0 })
  const heading = useRef<HTMLHeadingElement>(null)
  const place = useRef<string | null>(null)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const lifetime = useRef<AbortController | null>(null)
  const pending = useRef(false)
  // Expert review П4: after a passed test offer the next lesson directly instead of the catalog.
  const [nextLesson, setNextLesson] = useState<{ slug: string; title: LessonData["title"] } | null>(null)
  const completedAt = lesson?.progress.completedAt ?? null
  useEffect(() => {
    setNextLesson(null)
    if (!completedAt) return
    const controller = new AbortController()
    getCatalog(controller.signal)
      .then((catalog) => {
        if (controller.signal.aborted) return
        const ordered = catalog.curricula.flatMap((c) => c.levels.flatMap((l) => l.units.flatMap((u) => u.lessons)))
        const position = ordered.findIndex((item) => item.slug === slug)
        const next = position === -1 ? undefined : ordered.slice(position + 1).find((item) => !item.progress.completedAt && !item.optional)
        if (next && !next.locked) setNextLesson({ slug: next.slug, title: next.title })
      })
      .catch(() => { /* The catalog button below stays available. */ })
    return () => controller.abort()
  }, [slug, completedAt])
  useEffect(() => {
    const controller = new AbortController()
    lifetime.current = controller
    setLesson(null)
    setError("")
    setSaving(false)
    pending.current = false
    getLesson(slug, controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) {
          setLesson(value)
          setIndex(Math.min(value.progress.nextBlock, value.blocks.length - 1))
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted)
          setError(
            err instanceof ApiError
              ? err.message
              : "Не удалось загрузить учебные данные.",
          )
      })
    return () => controller.abort()
  }, [slug, userId, attempt])
  async function advance() {
    if (!lesson || pending.current || !lifetime.current) return
    const signal = lifetime.current.signal
    if (index < lesson.progress.nextBlock) {
      setIndex((i) => Math.min(i + 1, lesson.blocks.length - 1))
      return
    }
    pending.current = true
    setSaving(true)
    setError("")
    try {
      const progress = await completeBlock(
        lesson,
        lesson.blocks[index].id,
        signal,
      )
      if (!signal.aborted) {
        setLesson({ ...lesson, progress })
        setIndex(Math.min(progress.nextBlock, lesson.blocks.length - 1))
      }
    } catch (err) {
      if (!signal.aborted)
        setError(
          err instanceof ApiError
            ? err.message
            : "Не удалось сохранить прогресс.",
        )
    } finally {
      if (!signal.aborted) {
        pending.current = false
        setSaving(false)
      }
    }
  }
  const block = lesson?.blocks[index]
  const rowsOf = { zh: pinyinRows, ja: kanaRows, ko: hangulRows }[lesson?.language ?? "zh"]
  const signs = block?.kind === "reading" ? rowsOf(block.content.hanzi, block.content.pinyin) : null
  const words = block?.kind === "vocabulary" ? block.content.words : []
  const word = step.block === index ? Math.min(step.word, Math.max(0, words.length - 1)) : 0
  const moreWords = simple && word < words.length - 1
  // After a step focus goes to the new heading: a screen reader reads it, and the keyboard continues from it.
  useEffect(() => {
    if (!lesson) return
    const now = `${index}:${word}`
    if (place.current !== null && place.current !== now) {
      heading.current?.focus({ preventScroll: true })
      heading.current?.scrollIntoView({ block: "nearest" })
    }
    place.current = now
  }, [!lesson, index, word])
  return (
    <CourseProvider language={lesson?.language ?? "zh"}>
    <section className="max-w-3xl mx-auto space-y-6">
      {lesson && !error && <StudyTimeTracker source="lesson" lessonSlug={slug} />}
      <button
        className="-ml-2 flex min-h-11 items-center gap-2 rounded-lg px-2 text-primary hover:bg-secondary"
        onClick={() => onNavigate("catalog")}
      >
        <ArrowLeft size={18} />
        {t("Курсы")}
      </button>
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-border p-4 space-y-2"
        >
          <p>{t(error)}</p>
          <button
            disabled={saving}
            className="underline"
            onClick={() => setAttempt((a) => a + 1)}
          >
            {t("Обновить урок")}
          </button>
        </div>
      )}
      {!lesson && !error && <p role="status">{t("Загрузка…")}</p>}
      {lesson && block && (
        <>
          <h1 className="text-3xl font-bold text-dark-green">
            {lesson.title[language]}
          </h1>
          {!simple && lesson.language === "ja" && lesson.quiz?.kind !== "module" && <KanaTableButton katakana={slug.startsWith("ja-katakana")} />}
          {!simple && lesson.language === "ko" && lesson.quiz?.kind !== "module" && <SignTableButton title={t("Таблица хангыля")}><HangulTable /></SignTableButton>}
          {!simple && index === 0 && !lesson.progress.completedAt && <LessonWarmup />}
          <div>
            <div className="flex justify-between text-sm mb-2">
              {!simple && <span>{t("Прогресс сохранён в аккаунте")}</span>}
              <span>
                {simple ? `${t("Шаг")} ${index + 1} / ${lesson.blocks.length}` : `${lesson.progress.nextBlock}/${lesson.blocks.length}`}
              </span>
            </div>
            <progress
              aria-label={t("Прогресс урока")}
              value={lesson.progress.nextBlock}
              max={lesson.blocks.length}
              className="w-full h-2 accent-primary"
            />
          </div>
          {lesson.progress.completedAt && (
            <div className="rounded-xl border border-primary p-4 space-y-3">
              <p role="status" className="flex items-center gap-2 text-primary">
                <CheckCircle2 size={22} />
                {t(lesson.quiz?.kind === "module" ? "Пилотный модуль завершён." : "Урок завершён. Можно повторить материал.")}
              </p>
              <p>{t(lesson.quiz?.kind === "module"
                ? "Результат сохранён. Это итог модуля, а не всего уровня. Следующий шаг — повторение изученных слов."
                : "Результат сохранён. Откройте каталог, чтобы перейти к следующему уроку, или повторите изученные слова.")}</p>
              <div className="flex flex-wrap gap-4">
                <button className="min-h-11 underline" onClick={() => onNavigate("reviews")}>{t("Повторить слова")}</button>
                <button className="min-h-11 underline" onClick={() => onNavigate("catalog")}>{t("Открыть каталог")}</button>
              </div>
            </div>
          )}
          {!simple && <div
            role="group"
            aria-label={t("Блоки урока")}
            className="flex flex-wrap gap-2"
          >
            {lesson.blocks.map((b, i) => (
              <button
                key={b.id}
                aria-current={i === index ? "step" : undefined}
                disabled={saving || i > lesson.progress.nextBlock}
                onClick={() => setIndex(i)}
                className={`size-11 rounded-full border border-border disabled:opacity-40 ${
                  index === i ? "bg-primary text-primary-foreground" : "bg-card"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>}
          <article
            className="bg-card border border-border rounded-2xl p-5 sm:p-8 space-y-6"
            key={block.id}
          >
            <h2 ref={heading} tabIndex={-1} className="text-xl font-bold scroll-mt-24">
              <CourseText text={block.content.title[explanationLanguage]} />
              {simple && words.length > 1 && <span className="mt-1 block text-base font-normal">{t("Слово")} {word + 1} / {words.length}</span>}
            </h2>
            {block.kind === "vocabulary" && (
              <div className={simple ? "" : "grid sm:grid-cols-2 gap-4"}>
                {(simple ? words.slice(word, word + 1) : words).map((word) => (
                  <div key={word.hanzi} className="flex flex-col gap-3 rounded-xl bg-secondary p-5">
                    <WordPicture memory={memories[word.hanzi]} />
                    <div><p lang={courses[lesson.language].lang} className="text-4xl sc-text">
                      {word.hanzi}
                    </p>
                    {!isPinyinSign(lesson.language, word.hanzi) && <HskBadge word={word.hanzi} />}<p lang={readingLang(lesson.language, word.pinyin)} className="text-primary text-lg my-2">{word.pinyin}{lesson.language === "ko" && soundNote(word.hanzi) && <span lang="ko-KR" className="ml-2 text-base text-muted-foreground"><span className="sr-only">{t("Звучит как")} </span>{soundNote(word.hanzi)}</span>}</p>
                    <p><CourseText text={word.translation[explanationLanguage]} /></p>
                    {memories[word.hanzi]?.hint && <p className="mt-2 text-sm text-muted-foreground"><CourseText text={memories[word.hanzi].hint?.[explanationLanguage] ?? ""} /></p>}
                    {lesson.language === "ja" && isSyllable(word.hanzi) ? <button type="button" onClick={() => playSyllable(word.hanzi)}
                      className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-primary hover:border-primary"><Volume2 size={20} aria-hidden="true" />{t("Послушать")}</button>
                      : <div className="mt-3 empty:hidden"><ListenButton text={word.hanzi} language={lesson.language} recording={recordingOf(word)} /></div>}
                    {!simple && <><Cognate word={word} />
                    <div className="mt-3 empty:hidden"><PronunciationCheck text={word.hanzi} reading={word.pinyin} /></div></>}</div>
                  </div>
                ))}
              </div>
            )}
            {block.kind === "reading" && (
              <>
                <p className="whitespace-pre-line leading-relaxed">
                  <CourseText text={block.content.text[explanationLanguage]} />
                </p>
                <div className="bg-secondary rounded-xl p-5 space-y-3">
                  {signs ? <>
                    <p className="text-sm">{t("Каждый знак читается отдельно. Нажмите на него, чтобы услышать.")}</p>
                    <KanaGrid rows={signs} {...(lesson.language === "ko" ? { lang: "ko-KR", play: playHangul } : lesson.language === "zh" ? { lang: "zh-Latn", play: (sign: string) => play(sign, "zh", recordingOf({ hanzi: sign, pinyin: sign })) } : {})} />
                  </> : <><p
                    lang={courses[lesson.language].lang}
                    className="text-3xl sc-text whitespace-pre-line leading-relaxed"
                  >
                    {block.content.hanzi}
                  </p>
                  <p lang={readingLang(lesson.language, block.content.pinyin)} className="text-primary whitespace-pre-line">
                    {block.content.pinyin}
                  </p></>}
                  <p className="whitespace-pre-line">
                    <CourseText text={block.content.translation[explanationLanguage]} />
                  </p>
                </div>
                {!simple && <PhrasePractice text={block.content.hanzi} reading={block.content.pinyin} />}
              </>
            )}
            {block.kind === "audio" && <LessonAudio content={block.content} />}
            {!simple && block.kind === "vocabulary" && block.content.words.some((word) => canCheck(word.hanzi, courses[lesson.language].lang as SpeechLang)) && <SpeechNotice />}
            {!simple && block.kind === "vocabulary" && <CharacterPractice text={block.content.words.map((word) => word.hanzi).join("")} />}
          </article>
          {lesson.quiz && lesson.progress.nextBlock === lesson.blocks.length && index === lesson.blocks.length - 1 && <QuizPanel key={`${lesson.id}-${lesson.revision}`} slug={slug} userId={userId} next={nextLesson ? { href: `#/lessons/${encodeURIComponent(nextLesson.slug)}`, title: nextLesson.title[language] } : undefined} onReviewMistakes={onReviewMistakes} onPassed={at => setLesson(current => current ? { ...current, progress: { ...current.progress, completedAt: current.progress.completedAt ?? at } } : current)} />}
          <div className="flex flex-wrap justify-between gap-3">
            <button
              disabled={(index === 0 && !(simple && word > 0)) || saving}
              className="px-4 py-3 rounded-xl border border-border disabled:opacity-40"
              onClick={() => simple && word > 0 ? setStep({ block: index, word: word - 1 }) : setIndex((i) => i - 1)}
            >
              {t("Назад")}
            </button>
            {!moreWords && (lesson.progress.completedAt || (lesson.quiz && lesson.progress.nextBlock === lesson.blocks.length)) &&
            index === lesson.blocks.length - 1 ? (
              <button
                className="bg-primary text-primary-foreground rounded-xl px-5 py-3"
                onClick={() => onNavigate("catalog")}
              >
                {t("Курсы")}
              </button>
            ) : (
              <button
                disabled={saving}
                className="bg-primary text-primary-foreground rounded-xl px-5 py-3 disabled:opacity-50"
                onClick={() => moreWords ? setStep({ block: index, word: word + 1 }) : void advance()}
              >
                {t(
                  saving
                    ? "Сохранение…"
                    : moreWords ? "Следующее слово"
                    : index === lesson.blocks.length - 1
                      ? lesson.quiz ? "К тесту" : "Завершить урок"
                      : "Продолжить",
                )}
              </button>
            )}
          </div>
        </>
      )}
    </section>
    </CourseProvider>
  )
}
