import { splitPhrases, type SpeechLang } from "../app/pronunciation"
import { useLanguage } from "../i18n/LanguageProvider"
import PronunciationCheck from "./PronunciationCheck"
import SpeechNotice from "./SpeechNotice"

/** Say each phrase of a reading block aloud. */
export default function PhrasePractice({ text, lang }: { text: string; lang?: SpeechLang }) {
  const { t } = useLanguage()
  const phrases = splitPhrases(text)
  if (!phrases.length) return null
  return (
    <section
      aria-label={t("Произнесите вслух")}
      className="space-y-4 rounded-xl border border-border p-5"
    >
      <h3 className="text-lg font-semibold">{t("Произнесите вслух")}</h3>
      <ul className="space-y-4">
        {phrases.map((phrase) => (
          <li key={phrase} className="space-y-2">
            <p lang={lang ?? "zh-CN"} className="sc-text text-xl">
              {phrase}
            </p>
            <PronunciationCheck text={phrase} lang={lang} />
          </li>
        ))}
      </ul>
      <SpeechNotice />
    </section>
  )
}
