import { useState } from 'react';
import { playSyllable, type KanaCell } from '../app/kanaTable';
import { useLanguage } from '../i18n/LanguageProvider';

/** Separate signs (kana by default) with the reading under each one; a tap plays the sound. */
export default function KanaGrid({ rows, katakana = (text: string) => text, lang = 'ja-JP', play = playSyllable }: { rows: (KanaCell | null)[][]; katakana?: (text: string) => string; lang?: string; play?: (sign: string) => void }) {
  const { t } = useLanguage();
  const [pressed, setPressed] = useState('');
  const columns = Math.max(...rows.map(row => row.length));
  return <div className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
    {rows.flatMap((row, y) => Array.from({ length: columns }, (_, x) => {
      const cell = row[x], id = `${y}-${x}`;
      if (!cell) return <span key={id} aria-hidden="true" />;
      const sign = katakana(cell[0]);
      return <button key={id} type="button" aria-label={`${t('Послушать')}: ${sign === cell[1] ? sign : `${sign}, ${cell[1]}`}`} onClick={() => { setPressed(id); play(sign); }}
        className={`flex min-h-16 min-w-0 flex-col items-center justify-center rounded-xl border bg-card px-0.5 py-2 hover:border-primary ${pressed === id ? 'border-primary ring-2 ring-ring' : 'border-border'}`}>
        <span lang={lang} className={`sc-text leading-tight whitespace-nowrap ${sign.length > 1 ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'}`}>{sign}</span>
        {sign !== cell[1] && <span className="text-base text-primary">{cell[1]}</span>}
      </button>;
    }))}
  </div>;
}
