import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { languageTag } from '../../app/speech';
import { ApiError } from '../../api/client';
import { editCard, type Card } from '../../api/reviews';
import type { Memory } from '../../content/memory';
import { useLanguage } from '../../i18n/LanguageProvider';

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
    {memory?.parts && <ul className="flex flex-wrap gap-2">{memory.parts.map((part, index) => <li key={index} className="rounded-xl border border-border bg-card px-3 py-2">
      <span lang={languageTag(card.language)} className="sc-text mr-2 text-xl">{part.text}</span><span className="text-sm">{part.meaning[lang]}</span>
    </li>)}</ul>}
    {memory?.hint && <p>{memory.hint[lang]}</p>}
    {card.note && <p className="border-l-4 border-primary pl-3"><span className="text-sm text-muted-foreground">{t('Моя ассоциация')}: </span>{card.note}</p>}
    <details>
      <summary className="cursor-pointer py-2.5 text-sm text-primary underline">{t(card.note ? 'Изменить мою ассоциацию' : 'Придумать свою ассоциацию')}</summary>
      <label className="mt-2 block text-sm">{t('Моя ассоциация')}<textarea maxLength={2000} rows={2} value={note} onChange={event => setNote(event.target.value)} className="mt-1 block w-full rounded-lg border border-border bg-background p-2 text-base" /></label>
      <button type="button" disabled={busy || note === card.note} onClick={() => void save()} className="min-h-11 text-primary underline disabled:opacity-40">{t('Сохранить')}</button>
      {error && <p role="alert">{t(error)}</p>}
    </details>
  </section>;
}
