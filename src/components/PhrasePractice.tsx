import { useCourse } from "../app/course"
import { canCheck, splitPhrases, type SpeechLang } from "../app/pronunciation"
import { useLanguage } from "../i18n/LanguageProvider"
import PronunciationCheck from "./PronunciationCheck"
import SpeechNotice from "./SpeechNotice"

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
              {phrase.text}
            </p>
            <PronunciationCheck text={phrase.text} reading={phrase.reading} />
          </li>
        ))}
      </ul>
      <SpeechNotice />
    </section>
  )
}
