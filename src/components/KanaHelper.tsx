import { useId, useState } from 'react';
import { Keyboard } from 'lucide-react';
import { toKana } from '../app/kana';
import { useLanguage } from '../i18n/LanguageProvider';

// The Japanese counterpart of PinyinHelper: typed romaji becomes kana.
export default function KanaHelper({ onPick, onErase, disabled }: { onPick: (kana: string) => void; onErase: () => void; disabled: boolean }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [katakana, setKatakana] = useState(false);
  const panel = useId();
  const { kana, rest } = toKana(query, katakana);
  function add() { if (!kana || rest) return; onPick(kana); setQuery(''); }
  return <div className="space-y-3">
    <button type="button" aria-expanded={open} aria-controls={panel} disabled={disabled} onClick={() => setOpen(value => !value)}
      className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-left font-semibold text-primary hover:bg-secondary disabled:opacity-40">
      <Keyboard size={20} aria-hidden="true" className="shrink-0" />{t(open ? 'Скрыть помощник ввода' : 'Нет японской клавиатуры? Наберите латиницей')}
    </button>
    {open && <div id={panel} className="space-y-3 rounded-xl bg-secondary p-4">
      <div role="group" aria-label={t('Азбука')} className="flex gap-2">{([[false, 'Хирагана', 'あ'], [true, 'Катакана', 'ア']] as const).map(([value, label, sample]) =>
        <button key={label} type="button" disabled={disabled} aria-pressed={katakana === value} onClick={() => setKatakana(value)}
          className={`min-h-11 rounded-xl border px-4 ${katakana === value ? 'border-primary bg-primary font-bold text-primary-foreground' : 'border-border bg-card'}`}><span lang="ja">{sample}</span> {t(label)}</button>)}</div>
      <label className="block space-y-2"><span className="font-medium">{t('Чтение латиницей')}</span>
        <input value={query} maxLength={100} onChange={e => setQuery(e.target.value)} disabled={disabled} autoComplete="off" autoCapitalize="none" spellCheck={false} lang="en"
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
          placeholder={katakana ? 'ko-hi-' : 'gakkou'} className="w-full rounded-lg border border-border bg-background p-3 text-lg" /></label>
      <div className="flex flex-wrap items-center gap-3">
        <output lang="ja" aria-live="polite" className="min-h-9 text-3xl">{kana}<span className="text-xl text-muted-foreground">{rest}</span></output>
        <button type="button" disabled={disabled || !kana || !!rest} onClick={add} className="min-h-11 rounded-xl bg-primary px-4 font-bold text-primary-foreground disabled:opacity-40">{t('Добавить в ответ')}</button>
      </div>
      <button type="button" disabled={disabled} onClick={onErase} className="min-h-11 underline">{t('Стереть последний знак')}</button>
      <p className="text-sm text-muted-foreground">{t('Долгое «о» набирайте как ou, удвоение — двумя согласными (kitte), долготу в катакане — чертой (ke-ki). Можно также включить японскую раскладку на компьютере или телефоне.')}</p>
    </div>}
  </div>;
}
