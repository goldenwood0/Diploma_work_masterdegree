import { useId, useState } from 'react';
import { Keyboard } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageProvider';
import { searchPinyin } from '../app/pinyinSearch';

// Expert review П1: a beginner without a Chinese keyboard could not answer "input" and "dictation" tasks.
// The helper works like a pinyin keyboard: the learner still has to know the pinyin, then picks the characters.
export default function PinyinHelper({ onPick, onErase, disabled }: { onPick: (hanzi: string) => void; onErase: () => void; disabled: boolean }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const panel = useId();
  const results = searchPinyin(query);
  return <div className="space-y-3">
    <button type="button" aria-expanded={open} aria-controls={panel} disabled={disabled} onClick={() => setOpen(value => !value)}
      className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 font-semibold text-primary hover:bg-secondary disabled:opacity-40">
      <Keyboard size={20} aria-hidden="true" />{t(open ? 'Скрыть помощник ввода' : 'Нет китайской клавиатуры? Наберите пиньинь')}
    </button>
    {open && <div id={panel} className="space-y-3 rounded-xl bg-secondary p-4">
      <label className="block space-y-2"><span className="font-medium">{t('Пиньинь без тонов')}</span>
        <input value={query} onChange={e => setQuery(e.target.value)} disabled={disabled} autoComplete="off" autoCapitalize="none" spellCheck={false} lang="en"
          placeholder="nihao" className="w-full rounded-lg border border-border bg-background p-3 text-lg" /></label>
      {query.trim() && (results.length
        ? <div className="flex flex-wrap gap-2" aria-label={t('Подходящие иероглифы')} role="group">
          {results.map(entry => <button key={entry.hanzi + entry.key} type="button" disabled={disabled} onClick={() => { onPick(entry.hanzi); setQuery(''); }}
            className="flex min-h-12 flex-col items-center justify-center rounded-lg border border-border bg-card px-4 py-1 hover:border-primary disabled:opacity-40">
            <span lang="zh" className="text-xl">{entry.hanzi}</span><span className="text-xs text-muted-foreground">{entry.pinyin}</span></button>)}
        </div>
        : <p className="text-sm text-muted-foreground" role="status">{t('Такого слова нет в уроках. Проверьте пиньинь.')}</p>)}
      <button type="button" disabled={disabled} onClick={onErase} className="min-h-11 underline">{t('Стереть последний иероглиф')}</button>
      <p className="text-sm text-muted-foreground">{t('Нажмите на слово — оно добавится в ответ. Можно также включить китайскую раскладку: Windows — «Microsoft Pinyin», Android — Gboard «Китайский (пиньинь)», iPhone — «Китайская, упрощённая (пиньинь)».')}</p>
    </div>}
  </div>;
}
