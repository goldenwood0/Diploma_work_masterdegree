import { useCourse } from '../app/course';
import { useLanguage } from '../i18n/LanguageProvider';

type Text = { ru: string; kk: string; en: string };
/** The Chinese word written with the same characters (in Korean, the one the word comes from): a memory hook, or a warning when the meaning differs. */
export default function Cognate({ word }: { word: { cognate?: { hanzi: string; pinyin: string; meaning?: Text } } }) {
  const { t, explanationLanguage } = useLanguage();
  const { language } = useCourse();
  if (language === 'zh' || !word.cognate) return null;
  const { hanzi, pinyin, meaning } = word.cognate;
  return <p className={`mt-2 rounded-lg border px-3 py-2 text-sm ${meaning ? 'border-danger bg-danger-soft text-danger' : 'border-border bg-card'}`}>
    {t(meaning ? 'Ложный друг. По-китайски' : 'В китайском')}: <span lang="zh-CN" className="sc-text text-lg">{hanzi}</span> <span lang="zh-Latn">{pinyin}</span>{meaning && ` — ${meaning[explanationLanguage]}`}
  </p>;
}
