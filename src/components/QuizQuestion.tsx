import { useRef, useState } from 'react';
import type { Answer, Question } from '../api/quiz';
import { useLanguage } from '../i18n/LanguageProvider';
import { isSiteAudio } from '../api/media';
import { useCourse, type CourseLanguage } from '../app/course';
import CourseText from './CourseText';
import PinyinHelper from './PinyinHelper';
import KanaHelper from './KanaHelper';
import HangulHelper from './HangulHelper';
import { keyLetter, typeLetter } from '../app/hangul';

const synthesized: Partial<Record<CourseLanguage, string>> = { ja: 'HTS Voice “Mei”, Open JTalk, CC BY 3.0', ko: 'Supertonic 3, Supertone Inc., OpenRAIL-M' };
// Letters typed on a Latin layout become the letters of the same keys of the Korean one, as on a phone with a Korean keyboard.
const hangulInput = (before: string, after: string) => after.length === before.length + 1 && after.startsWith(before) && keyLetter(after.at(-1)!) ? typeLetter(before, keyLetter(after.at(-1)!)!) : after;

export default function QuizQuestion({ question: q, value, onChange, disabled, number }: { question: Question; value: Answer | undefined; onChange: (value: Answer) => void; disabled: boolean; number: number }) {
  const { t, explanationLanguage: lang } = useLanguage();
  const course = useCourse();
  const InputHelper = course.language === 'ja' ? KanaHelper : PinyinHelper;
  const audio = useRef<HTMLAudioElement>(null);
  const [audioError, setAudioError] = useState(false);
  const values = Array.isArray(value) ? value : [];
  const text = typeof value === 'string' ? value : '';
  const typed = ['gap', 'input', 'dictation'].includes(q.kind);
  return <fieldset disabled={disabled} className="space-y-4">
    <legend className="mb-4 whitespace-pre-line text-2xl font-bold text-dark-green tablet:text-3xl"><span className="sr-only">{number}. </span><CourseText text={q.prompt[lang]} /></legend>
    {q.kind === 'choice' && q.audioUrl && <div className="space-y-2"><audio ref={audio} controls preload="none" src={q.audioUrl} aria-label={t('Запись к заданию')} className="w-full" onError={() => setAudioError(true)} onLoadedMetadata={() => setAudioError(false)} />
      {audioError && <p role="alert">{t('Аудио недоступно. Проверьте соединение и повторите.')} <button type="button" className="underline" onClick={() => audio.current?.load()}>{t('Повторить')}</button></p>}
      <p className="text-xs text-muted-foreground">{q.audioUrl.startsWith('/audio/words/zh/') ? <>{t('Голос носителя')}: Audio-CMN, CC BY-SA 4.0</> : <>{t('Синтезированный голос')}: {synthesized[course.language]}</>}</p></div>}
    {q.kind === 'choice' && <div className="space-y-3">{q.options.map(o => <label key={o.id} className={`flex min-h-14 w-full cursor-pointer items-center gap-4 rounded-xl border-2 px-4 py-3 text-lg transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-primary ${value === o.id ? 'border-primary bg-secondary font-bold text-dark-green' : 'border-border bg-card hover:bg-secondary'}`}><input type="radio" name={q.id} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="size-6 shrink-0 accent-[var(--color-primary)] focus-visible:outline-none" /><span><CourseText text={o.text[lang]} /></span></label>)}</div>}
    {q.kind === 'match' && q.left.map((left, i) => <label key={left.id} className="grid grid-cols-2 gap-3 items-center"><span><CourseText text={left.text[lang]} /></span><select className="border border-border rounded-lg bg-background p-3 min-w-0" value={values[i] ?? ''} onChange={e => { const next = q.left.map((_, n) => values[n] ?? ''); next[i] = e.target.value; onChange(next); }}><option value="">{t('Выберите перевод')}</option>{q.right.map(o => <option key={o.id} value={o.id} disabled={values.includes(o.id) && values[i] !== o.id}>{o.text[lang]}</option>)}</select></label>)}
    {q.kind === 'order' && <><p className="text-sm text-muted-foreground">{t('Нажимайте слова в нужном порядке.')}</p><div className="min-h-14 rounded-lg bg-secondary p-3 text-xl" aria-live="polite"><CourseText text={values.map(id => q.options.find(o => o.id === id)?.text[lang]).join(' ') || '…'} /></div><div className="flex flex-wrap gap-2">{q.options.map(o => <button key={o.id} type="button" disabled={disabled || values.includes(o.id)} onClick={() => onChange([...values, o.id])} className="min-h-12 border border-border rounded-lg bg-card px-4 py-3 text-lg disabled:opacity-40"><CourseText text={o.text[lang]} /></button>)}</div><button type="button" className="min-h-11 underline" onClick={() => onChange(values.slice(0, -1))}>{t('Убрать последнее слово')}</button></>}
    {q.kind === 'dictation' && <div className="space-y-2"><audio ref={audio} controls preload="none" src={q.audioUrl} aria-label={t('Запись для диктанта')} className="w-full" onError={() => setAudioError(true)} onLoadedMetadata={() => setAudioError(false)} />
      {audioError && <p role="alert">{t('Аудио недоступно. Проверьте соединение и повторите.')} <button type="button" className="underline" onClick={() => audio.current?.load()}>{t('Повторить')}</button></p>}
      <p className="text-xs text-muted-foreground"><a className="underline" href={q.sourceUrl} target="_blank" rel="noreferrer">{q.author}{!isSiteAudio(q.audioUrl) && ' · Wikimedia Commons'}</a> · <a className="underline" href={q.licenseUrl} target="_blank" rel="noreferrer">{q.license}</a> · {t(isSiteAudio(q.audioUrl) ? 'Синтезированный голос' : 'Запись без изменений')}</p></div>}
    {typed && <label className="block space-y-2"><span>{t('Ваш ответ')}</span><input maxLength={500} autoComplete="off" spellCheck={false} lang={course.lang} className="w-full rounded-lg border border-border bg-background p-3 text-xl" value={text} onChange={e => onChange(course.language === 'ko' ? hangulInput(text, e.target.value) : e.target.value)} /></label>}
    {typed && !disabled && (course.language === 'ko' ? <HangulHelper value={text} disabled={disabled} onChange={next => onChange(next.slice(0, 500))} />
      : <InputHelper disabled={disabled} onPick={hanzi => onChange(`${text}${hanzi}`.slice(0, 500))} onErase={() => onChange([...text].slice(0, -1).join(''))} />)}
  </fieldset>;
}
