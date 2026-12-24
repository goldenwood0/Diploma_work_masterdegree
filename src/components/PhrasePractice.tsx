import { useCourse } from "../app/course"
import { isSyllable } from "../app/kanaTable"
import { canCheck, splitPhrases, type SpeechLang } from "../app/pronunciation"
import { useLanguage } from "../i18n/LanguageProvider"
import PronunciationCheck from "./PronunciationCheck"
import SpeechNotice from "./SpeechNotice"

// A row of kana is a list of syllables, so it is written with gaps: あ い う え お.
function spaced(text: string, reading = "") {
  const signs = text.replace(/\s/g, "").match(/.[ゃゅょャュョァィゥェォ]?/gu) ?? []
  const syllables = reading.split(/[\s,]+/).filter(Boolean).length
  return signs.length > 1 && syllables >= signs.length && signs.every(isSyllable) ? signs.join(" ") : text
}

/** Say each phrase of a reading block aloud. */
export default function PhrasePractice({
  text,
  reading,
}: {
  text: string
  reading?: string
}) {
  const { t } = useLanguage()
  const { lang } = useCourse()
  const phrases = splitPhrases(text, reading).filter((phrase) =>
    canCheck(phrase.text, lang as SpeechLang),
  )
  if (!phrases.length) return null
  return (
    <section
      aria-label={t("Произнесите вслух")}
      className="space-y-4 rounded-xl border border-border p-5"
    >
      <h3 className="text-lg font-semibold">{t("Произнесите вслух")}</h3>
      <ul className="space-y-4">
        {phrases.map((phrase) => (
          <li key={phrase.text} className="space-y-2">
            <p lang={lang} className="sc-text text-xl">
              {spaced(phrase.text, reading)}
            </p>
            <PronunciationCheck text={phrase.text} reading={phrase.reading} />
          </li>
        ))}
      </ul>
      <SpeechNotice />
    </section>
  )
}
