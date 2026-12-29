import { ArrowRight, ExternalLink, Volume2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCourse, type CourseLanguage } from '../app/course';
import type { Screen } from '../app/routes';
import { speak, useVoice } from '../app/speech';
import ja from '../content/intro/ja';
import ko from '../content/intro/ko';
import type { LanguageIntro as Intro, PitchWord } from '../content/intro/types';
import zh from '../content/intro/zh';
import { useLanguage } from '../i18n/LanguageProvider';

const intros: Record<CourseLanguage, Intro> = { zh, ja, ko };
const card = 'rounded-2xl border border-border bg-card p-5 tablet:p-6';

// First page of a course: why learn the language, its short history and what a beginner must know at once.
export default function LanguageIntro({ onNavigate }: { onNavigate: (screen: Screen) => void }) {
  const { t, language } = useLanguage();
  const course = useCourse();
  const voice = useVoice(course.language);
  const intro = intros[course.language];

  const sources = (keys: string[] = []) => keys.length > 0 && <p className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
    {keys.map(key => intro.sources[key]).map(source => <a key={source.url} href={source.url} hrefLang={source.lang} target="_blank" rel="noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 underline hover:text-primary">
      <span lang={source.lang}>{source.title}</span> ({source.lang.toUpperCase()})
      <ExternalLink size={14} className="shrink-0" aria-hidden="true" /><span className="sr-only">{t('Откроется в новой вкладке')}</span></a>)}
  </p>;
  const listen = (text: string) => voice && <button type="button" onClick={() => speak(text, course.language)}
    aria-label={`${t('Послушать')}: ${text}`} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary hover:bg-primary hover:text-primary-foreground">
    <Volume2 size={20} aria-hidden="true" /></button>;

  return <article className="space-y-10 break-words tablet:space-y-12">
    <header className="max-w-3xl space-y-3">
      <h1 className="text-3xl font-bold text-dark-green tablet:text-4xl">{intro.title[language]}</h1>
      <p className="text-muted-foreground tablet:text-lg">{intro.lead[language]}</p>
    </header>

    <Section id="intro-why" title={t('Зачем его учить')}>
      <ul className="grid gap-4 tablet:grid-cols-2 tablet:gap-5">
        {intro.why.map(item => <li key={item.title.ru} className={`${card} space-y-2`}>
          <h3 className="text-xl font-bold text-dark-green">{item.title[language]}</h3>
          <p>{item.text[language]}</p>
          {sources(item.sources)}
        </li>)}
      </ul>
    </Section>

    <Section id="intro-basics" title={t('Что важно знать сразу')}>
      <div className={`${card} space-y-5`}>
        <div className="max-w-3xl space-y-2">
          <h3 className="text-xl font-bold text-dark-green">{intro.pitch.title[language]}</h3>
          <p>{intro.pitch.text[language]}</p>
        </div>
        <ul className={`grid grid-cols-2 gap-3 tablet:gap-4 ${intro.pitch.words.length > 2 ? 'desktop:grid-cols-4' : ''}`}>
          {intro.pitch.words.map(word => <li key={word.written} className="flex flex-col gap-2 rounded-xl bg-secondary p-4">
            <p className="font-bold text-dark-green">{word.name[language]}</p>
            <PitchLine contour={word.contour} />
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span lang={course.lang} className={`${course.language === 'zh' ? 'sc-text ' : ''}text-4xl font-bold text-dark-green`}>{word.written}</span>
              <span className="text-xl font-semibold text-primary">{word.reading}</span>
            </p>
            <p>{word.meaning[language]}</p>
            <p className="text-sm text-muted-foreground">{word.hint[language]}</p>
            {voice && <button type="button" onClick={() => speak(word.written, course.language)} aria-label={`${t('Послушать')}: ${word.written}`}
              className="mt-auto flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card font-semibold text-primary hover:border-primary">
              <Volume2 size={20} aria-hidden="true" />{t('Послушать')}</button>}
          </li>)}
        </ul>
        {!voice && <p className="text-sm text-muted-foreground">{t('На этом устройстве нет голоса для этого языка, поэтому кнопки «Послушать» скрыты.')}</p>}
        <ul className="max-w-3xl list-disc space-y-2 pl-5">{intro.pitch.notes.map(note => <li key={note.ru}>{note[language]}</li>)}</ul>
        {sources(intro.pitch.sources)}
      </div>
      <ul className="grid gap-4 tablet:grid-cols-2 tablet:gap-5">
        {intro.features.map(item => <li key={item.title.ru} className={`${card} space-y-3 ${intro.features.length % 2 ? 'tablet:first:col-span-2' : ''}`}>
          <h3 className="text-xl font-bold text-dark-green">{item.title[language]}</h3>
          <p>{item.text[language]}</p>
          <ul className="space-y-3">{item.examples.map(example => <li key={example.written} className="flex items-start gap-3 border-t border-border pt-3">
            <div className="min-w-0 flex-1">
              <p lang={course.lang} className={`${course.language === 'zh' ? 'sc-text ' : ''}text-2xl font-bold text-dark-green`}>{example.written}</p>
              <p className="font-semibold text-primary">{example.reading}</p>
              <p className="text-muted-foreground">{example.meaning[language]}</p>
            </div>
            {!example.written.includes('+') && listen(example.written)}
          </li>)}</ul>
          {sources(item.sources)}
        </li>)}
      </ul>
      {course.language === 'ja' && <a href="#/kana" className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card p-5 font-bold text-primary hover:border-primary">
        <span className="min-w-0 flex-1">{t('Таблица каны: хирагана и катакана со звуком')}</span><ArrowRight size={20} className="shrink-0" aria-hidden="true" /></a>}
      {course.language === 'ko' && <a href="#/hangul" className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card p-5 font-bold text-primary hover:border-primary">
        <span className="min-w-0 flex-1">{t('Таблица хангыля: буквы и слоги со звуком')}</span><ArrowRight size={20} className="shrink-0" aria-hidden="true" /></a>}
      {course.language !== 'zh' && <a href="#/rules" className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card p-5 font-bold text-primary hover:border-primary">
        <span className="min-w-0 flex-1">{t('Подробнее: правила звуков, чтения и грамматики')}</span><ArrowRight size={20} className="shrink-0" aria-hidden="true" /></a>}
    </Section>

    <Section id="intro-history" title={t('Краткая история')}>
      <ol className={`${card} divide-y divide-border`}>
        {intro.history.map(item => <li key={item.when.ru} className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-1 py-4 first:pt-0 last:pb-0 tablet:grid-cols-[11rem_minmax(0,1fr)]">
          <h3 className="font-bold text-primary">{item.when[language]}</h3>
          <div><p>{item.text[language]}</p>{sources(item.sources)}</div>
        </li>)}
      </ol>
    </Section>

    <button type="button" onClick={() => onNavigate('catalog')} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-primary px-6 py-3 text-lg font-bold text-primary-foreground tablet:w-auto">
      {t('Перейти к урокам')}<ArrowRight size={18} aria-hidden="true" /></button>
  </article>;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section aria-labelledby={id} className="space-y-4">
    <h2 id={id} className="text-2xl font-bold text-dark-green tablet:text-3xl">{title}</h2>
    {children}
  </section>;
}

/** Pitch over time; the hint next to it says the same in words. */
function PitchLine({ contour }: { contour: PitchWord['contour'] }) {
  const points = contour.map((level, i) => `${8 + (i * 84) / (contour.length - 1)},${56 - (level - 1) * 12}`);
  return <svg viewBox="0 0 100 64" preserveAspectRatio="xMinYMid" aria-hidden="true" className="h-16 w-full max-w-40 text-primary">
    {[8, 32, 56].map(y => <line key={y} x1="0" x2="100" y1={y} y2={y} className="stroke-border" strokeWidth="1" />)}
    <polyline points={points.join(' ')} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}
