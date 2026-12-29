import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { languageTag } from '../../app/speech';
import { ApiError } from '../../api/client';
import { editCard, type Card } from '../../api/reviews';
import WordPicture from './WordPicture';
import type { Memory } from '../../content/memory';
import { useLanguage } from '../../i18n/LanguageProvider';

function Tile({ image, language, text, meaning, result = false }: { image?: string; language: string; text: string; meaning: string; result?: boolean }) {
  return <div className={`flex h-full w-24 flex-col items-center gap-1 rounded-xl border bg-card p-2 text-center ${result ? 'border-2 border-primary' : 'border-border'}`}>
    <WordPicture memory={{ image }} size="small" credit={false} />
    <span lang={languageTag(language)} className="sc-text mt-auto text-2xl">{text}</span><span className="text-xs leading-tight wrap-anywhere">{meaning}</span>
  </div>;
}
export default function MemoryHint({ card, memory, onNote }: { card: Card; memory?: Memory; onNote: (note: string) => void }) {
  const { t, explanationLanguage: lang } = useLanguage();
  const [note, setNote] = useState(card.note);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save() {
    if (busy) return;
    setBusy(true); setError('');
    try { await editCard(card.id, { note }); onNote(note); }
    catch (err) { setError(err instanceof ApiError ? err.message : 'Не удалось сохранить карточку.'); }
    finally { setBusy(false); }
  }
  return <section aria-label={t('Как запомнить')} className="space-y-3 rounded-2xl bg-secondary p-4 text-left">
    <h3 className="flex items-center gap-2 font-semibold"><Lightbulb size={20} className="shrink-0 text-primary" aria-hidden="true" />{t('Как запомнить')}</h3>
    {memory?.parts && <ul className="flex flex-wrap items-stretch justify-center gap-2">{memory.parts.map((part, index) => <li key={index} className="flex items-center gap-2">
      {index > 0 && <span aria-hidden="true" className="text-2xl text-muted-foreground">+</span>}
      <Tile image={part.image} language={card.language} text={part.text} meaning={part.meaning[lang]} />
    </li>)}
      <li className="flex items-center gap-2"><span aria-hidden="true" className="text-2xl text-muted-foreground">=</span><Tile image={memory.image} language={card.language} text={card.content.hanzi} meaning={card.content.translation[lang]} result /></li>
    </ul>}
    {memory?.hint && <><p className="text-lg leading-relaxed">{memory.hint[lang]}</p>{card.language !== 'ko' && <p className="text-xs text-muted-foreground">{t('Это образ для запоминания, а не история иероглифа.')}</p>}</>}
    {card.note && <p className="border-l-4 border-primary pl-3"><span className="text-sm text-muted-foreground">{t('Моя ассоциация')}: </span>{card.note}</p>}
    <details>
      <summary className="cursor-pointer py-2.5 text-sm text-primary underline">{t(card.note ? 'Изменить мою ассоциацию' : 'Придумать свою ассоциацию')}</summary>
      <label className="mt-2 block text-sm">{t('Моя ассоциация')}<textarea maxLength={2000} rows={2} value={note} onChange={event => setNote(event.target.value)} className="mt-1 block w-full rounded-lg border border-border bg-background p-2 text-base" /></label>
      <button type="button" disabled={busy || note === card.note} onClick={() => void save()} className="min-h-11 text-primary underline disabled:opacity-40">{t('Сохранить')}</button>
      {error && <p role="alert">{t(error)}</p>}
    </details>
  </section>;
}
