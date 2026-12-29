import { useEffect, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import jaRules from '../content/rules/ja.json';
import koRules from '../content/rules/ko.json';
import { courses, readingLang, useCourse, type CourseLanguage } from '../app/course';
import { useLanguage } from '../i18n/LanguageProvider';

const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[\s~〜…]/g, '');

type Rule = Omit<(typeof jaRules.rules)[number], 'level'> & { level?: string };
type Data = { groups: typeof jaRules.groups; rules: Rule[] };
// Rules of each course; the texts name the exam level and give an example of a search.
const references: Partial<Record<CourseLanguage, { data: Data; lead: string; example: string }>> = {
  ja: { data: jaRules, lead: 'Звуки, чтение и грамматика уровней JLPT N5, N4, N3, N2 и N1. Каждое правило отрабатывается в уроке, ссылка — внутри карточки.', example: 'Например: て, частица, прошедшее' },
  ko: { data: koRules, lead: 'Письмо, звуки и грамматика уровня TOPIK 1. Каждое правило отрабатывается в уроке, ссылка — внутри карточки.', example: 'Например: 은/는, частица, прошедшее' },
};

/** Reference of the course rules: sounds, reading and grammar, each linked to the lesson that trains it. */
export default function Rules() {
  const { t, explanationLanguage: lang } = useLanguage();
  const course = useCourse();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('all');
  const [level, setLevel] = useState('all');
  // "#/rules?rule=te-form" opens one rule, for links from other pages.
  useEffect(() => {
    const id = new URLSearchParams(window.location.hash.split('?')[1]).get('rule');
    const element = id && document.getElementById(`rule-${id}`);
    if (element instanceof HTMLDetailsElement) { element.open = true; element.scrollIntoView({ block: 'center' }); }
  }, []);
  const reference = references[course.language];
  if (!reference) return <section className="mx-auto max-w-4xl space-y-4">
    <h1 className="text-3xl font-bold text-dark-green">{t('Правила')}</h1>
    <p>{t('Справочник правил пока есть только для японского и корейского. Переключите язык в шапке, чтобы открыть его.')}</p>
  </section>;
  const { data, lead, example: sample } = reference, script = courses[course.language].lang;
  // Levels are shown only when the course has rules of several levels.
  const levels = [...new Set(data.rules.flatMap(rule => rule.level ?? []))];
  const key = normalize(query);
  const found = data.rules.filter(rule => (group === 'all' || rule.group === group) && (!levels.includes(level) || rule.level === level) && (!key ||
    normalize([rule.form, ...Object.values(rule.title), rule.text[lang], ...rule.examples.flatMap(e => [e.hanzi, e.pinyin, e.translation[lang]])].join(' ')).includes(key)));
  return <section className="mx-auto max-w-4xl space-y-6">
    <h1 className="text-3xl font-bold text-dark-green">{t('Правила')}</h1>
    <p className="text-muted-foreground">{t(lead)}</p>
    <label className="flex min-h-12 items-center gap-2 rounded-xl border border-border bg-card px-3 focus-within:border-primary">
      <Search size={20} aria-hidden="true" className="shrink-0 text-muted-foreground" /><span className="sr-only">{t('Поиск правила')}</span>
      <input type="search" value={query} maxLength={100} onChange={event => setQuery(event.target.value)} placeholder={t(sample)}
        className="min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-muted-foreground" /></label>
    {levels.length > 1 && <div role="group" aria-label={t('Уровень')} className="flex flex-wrap gap-2">
      {['all', ...levels].map(item => <button key={item} type="button" aria-pressed={level === item} onClick={() => setLevel(item)}
        className={`min-h-11 rounded-xl border px-4 ${level === item ? 'border-primary bg-primary font-bold text-primary-foreground' : 'border-border bg-card hover:bg-secondary'}`}>{item === 'all' ? t('Все уровни') : item === 'kana' ? t('Кана') : item}</button>)}
    </div>}
    <div role="group" aria-label={t('Раздел')} className="flex flex-wrap gap-2">
      {[{ id: 'all', title: null }, ...data.groups].map(item => <button key={item.id} type="button" aria-pressed={group === item.id} onClick={() => setGroup(item.id)}
        className={`min-h-11 rounded-xl border px-4 ${group === item.id ? 'border-primary bg-primary font-bold text-primary-foreground' : 'border-border bg-card hover:bg-secondary'}`}>{item.title ? item.title[lang] : t('Все правила')}</button>)}
    </div>
    <p role="status" className="text-sm text-muted-foreground">{t('Найдено правил')}: {found.length}</p>
    {data.groups.map(section => { const rules = found.filter(rule => rule.group === section.id);
      return rules.length > 0 && <section key={section.id} className="space-y-3">
        <h2 className="text-2xl font-bold text-dark-green">{section.title[lang]}</h2>
        {rules.map(rule => <details key={rule.id} id={`rule-${rule.id}`} className="scroll-mt-24 rounded-2xl border border-border bg-card open:border-primary">
          <summary className="cursor-pointer rounded-2xl p-5 hover:bg-secondary"><span className="font-bold">{rule.title[lang]}</span><span lang={script} className="sc-text mt-1 block text-primary">{rule.form}</span></summary>
          <div className="space-y-4 px-5 pb-5">
            <p lang={lang} className="leading-relaxed">{rule.text[lang]}</p>
            <ul className="space-y-3">{rule.examples.map(example => <li key={example.hanzi} className="rounded-xl bg-secondary p-4">
              <p lang={script} className="sc-text text-2xl">{example.hanzi}</p><p lang={readingLang(course.language, example.pinyin)} className="text-primary">{example.pinyin}</p><p>{example.translation[lang]}</p></li>)}</ul>
            <a href={`#/lessons/${rule.lesson}`} className="inline-flex min-h-11 items-center gap-2 font-bold text-primary underline">{t('Отработать в уроке')}<ArrowRight size={18} aria-hidden="true" /></a>
          </div>
        </details>)}
      </section>; })}
  </section>;
}
