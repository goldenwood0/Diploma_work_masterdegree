import { useId, useState } from 'react';
import { ArrowBigUp, Delete, Keyboard } from 'lucide-react';
import { eraseLetter, keyboard, shifted, typeLetter } from '../app/hangul';
import { useLanguage } from '../i18n/LanguageProvider';

// The Korean counterpart of PinyinHelper: an on-screen keyboard that joins letters into syllables.
export default function HangulHelper({ value, onChange, disabled }: { value: string; onChange: (text: string) => void; disabled: boolean }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [shift, setShift] = useState(false);
  const panel = useId();
  const key = 'flex min-h-12 min-w-0 items-center justify-center rounded-lg border border-border bg-card text-xl hover:border-primary disabled:opacity-40';
  const type = (text: string) => { onChange(text); setShift(false); };
  return <div className="space-y-3">
    <button type="button" aria-expanded={open} aria-controls={panel} disabled={disabled} onClick={() => setOpen(value => !value)}
      className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-left font-semibold text-primary hover:bg-secondary disabled:opacity-40">
      <Keyboard size={20} aria-hidden="true" className="shrink-0" />{t(open ? 'Скрыть помощник ввода' : 'Нет корейской клавиатуры? Набирайте на экране')}
    </button>
    {open && <div id={panel} className="space-y-1.5 rounded-xl bg-secondary p-2 sm:p-4">
      {keyboard.map((row, index) => <div key={index} className="flex gap-1">
        {index === 1 && <span aria-hidden="true" className="flex-[0.5]" />}
        {index === 2 && <button type="button" disabled={disabled} aria-pressed={shift} aria-label={t('Двойные буквы')} onClick={() => setShift(value => !value)}
          className={`${key} flex-[1.5] ${shift ? 'border-primary bg-primary text-primary-foreground' : ''}`}><ArrowBigUp size={22} aria-hidden="true" /></button>}
        {row.map(plain => { const letter = shift ? shifted[plain] ?? plain : plain;
          return <button key={plain} type="button" lang="ko-KR" disabled={disabled} onClick={() => type(typeLetter(value, letter))} className={`${key} flex-1`}>{letter}</button>; })}
        {index === 1 && <span aria-hidden="true" className="flex-[0.5]" />}
        {index === 2 && <button type="button" disabled={disabled || !value} aria-label={t('Стереть последнюю букву')} onClick={() => onChange(eraseLetter(value))} className={`${key} flex-[1.5]`}><Delete size={22} aria-hidden="true" /></button>}
      </div>)}
      <div className="flex gap-1">
        {['.', '?'].map(sign => <button key={sign} type="button" disabled={disabled} onClick={() => type(value + sign)} className={`${key} flex-1`}>{sign}</button>)}
        <button type="button" disabled={disabled} onClick={() => type(`${value} `)} className={`${key} flex-[4] text-base`}>{t('Пробел')}</button>
      </div>
      <p className="px-1 pt-2 text-sm text-muted-foreground">{t('Буквы сами складываются в слоги: ㅎ, ㅏ, ㄴ → 한. На компьютере можно печатать и на латинской раскладке: клавиши стоят так же, как на корейской.')}</p>
    </div>}
  </div>;
}
