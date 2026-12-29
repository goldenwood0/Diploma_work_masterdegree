import { useCourse } from '../app/course';
import { useLanguage } from '../i18n/LanguageProvider';

const script = /([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}ー々]+(?:[\s，。！？、：…]*[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}ー々]+)*[，。！？、…]*)/u;

/**
 * An explanation with words of the course language inside. Those words get their own `lang`:
 * screen readers and "Read aloud" switch the voice, and the characters get the right font.
 */
export default function CourseText({ text }: { text: string }) {
  const course = useCourse();
  const { language, explanationLanguage } = useLanguage();
  return <span lang={explanationLanguage === language ? undefined : explanationLanguage}>
    {text.split(script).map((part, index) => index % 2 ? <span key={index} lang={course.lang}>{part}</span> : part)}
  </span>;
}
