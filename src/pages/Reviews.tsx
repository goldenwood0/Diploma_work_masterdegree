import HskBadge from '../components/HskBadge';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageProvider';
import { editCard, loadReviews, rateCard, type Card, type Rating, type ReviewData } from '../api/reviews';
import { ApiError } from '../api/client';
import Cognate from '../components/Cognate';
import { isPinyinSign, readingLang, useCourse } from '../app/course';
import StudyTimeTracker from '../components/StudyTimeTracker';
import CharacterPractice from '../components/CharacterPractice';
import StudySession from '../components/study/StudySession';
import PictureCredits from '../components/study/PictureCredits';
import VoiceCredits from '../components/study/VoiceCredits';
import WordPicture from '../components/study/WordPicture';
import { ratingLabels } from '../components/study/ratings';
import { advance, shortSession, startOf } from '../app/studySession';
import { languageTag } from '../app/speech';
import { useMemory, type Memory } from '../content/memory';
function ReviewWriting({ text }: { text: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  return <details className="min-w-0 rounded-xl border border-border bg-card p-4" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary className="cursor-pointer py-2.5 font-medium text-primary">{t('Практика письма')}</summary>
    {open && <div className="mt-4"><CharacterPractice key={text} text={text} /></div>}
  </details>;
}
function DictionaryCard({ card, memory, onChange }: { card: Card; memory?: Memory; onChange: (value: Card) => void }) {
  const { t, explanationLanguage } = useLanguage();
  const [note, setNote] = useState(card.note);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  async function save(data: { note?: string; favorite?: boolean }) {
    if (busy) return; setBusy(true); setError(''); setSaved(false);
    try { await editCard(card.id, data); onChange({ ...card, ...data }); setSaved(true); }
    catch (err) { setError(err instanceof ApiError ? err.message : 'Не удалось сохранить карточку.'); }
    finally { setBusy(false); }
  }
  return <article className="rounded-xl border border-border bg-card p-5 space-y-3"><div className="flex justify-between gap-3"><WordPicture memory={memory} size="small" credit={false} /><div className="min-w-0 flex-1"><p lang={languageTag(card.language)} className="text-3xl">{card.content.hanzi}</p>{!isPinyinSign(card.language, card.content.hanzi) && <HskBadge word={card.content.hanzi} />}<p lang={readingLang(card.language, card.content.pinyin)} className="text-primary">{card.content.pinyin}</p><p>{card.content.translation[explanationLanguage]}</p><Cognate word={card.content} /></div><button disabled={busy} aria-pressed={card.favorite} onClick={() => void save({ favorite: !card.favorite })} className="self-start min-h-11 border border-border rounded-lg px-3 py-2">{card.favorite ? '★' : '☆'} {t('Избранное')}</button></div>
    <label className="block"><span className="text-sm">{t('Заметка')}</span><textarea maxLength={2000} value={note} onChange={e => { setNote(e.target.value); setSaved(false); }} className="w-full border border-border bg-background rounded-lg p-2" /></label>
    <button disabled={busy || note === card.note} onClick={() => void save({ note })} className="min-h-11 text-primary underline disabled:opacity-40">{t('Сохранить заметку')}</button>
    {saved && <p role="status">{t('Сохранено')}</p>}{error && <p role="alert">{t(error)}</p>}
    <ReviewWriting text={card.content.hanzi} />
  </article>;
}
export default function Reviews() {
  const { t, language } = useLanguage();
  const [data, setData] = useState<ReviewData | null>(null);
  const [answers, setAnswers] = useState<{ cardId: string; rating: Rating }[]>([]);
  const [start] = useState(() => startOf(window.location.hash));
  const [rest, setRest] = useState(0);
  const [tab, setTab] = useState<'study' | 'cards'>('study');
  const [reload, setReload] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState(false);
  const lifecycle = useRef<AbortController | null>(null);
  const pending = useRef(false);
  const retry = useRef<{ key: string; id: string } | null>(null);
  const memories = useMemory(useCourse().language);
  useEffect(() => {
    const controller = new AbortController(); lifecycle.current = controller; setError(''); setData(null); setAnswers([]); setBusy(false); pending.current = false;
    loadReviews(controller.signal).then(value => { if (controller.signal.aborted) return; const queue = start === 'short' ? value.queue.slice(0, shortSession) : value.queue; setRest(value.queue.length - queue.length); setData({ ...value, queue }); }).catch(err => { if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Не удалось загрузить карточки.'); });
    return () => controller.abort();
  }, [reload]);
  const card = data?.cards.find(c => c.id === data.queue[0]);
  async function rate(rating: Rating) {
    if (!card || pending.current || !lifecycle.current) return;
    const signal = lifecycle.current.signal; const key = `${card.id}:${card.version}:${rating}`;
    if (retry.current?.key !== key) retry.current = { key, id: crypto.randomUUID() };
    const requestId = retry.current.id;
    pending.current = true; setBusy(true); setError('');
    try {
      const result = await rateCard(card.id, { rating, version: card.version, requestId }, signal);
      if (!signal.aborted) {
        const event = { id: requestId, cardId: card.id, rating, createdAt: new Date().toISOString(), result };
        setData(current => current ? { ...current, cards: current.cards.map(c => c.id === card.id ? { ...c, ...result } : c), queue: advance(current.queue, card.id, rating === 'again'), reviewedToday: current.reviewedToday + 1, remainingNew: Math.max(0, current.remainingNew - (card.version === 0 ? 1 : 0)), history: [event, ...current.history].slice(0, 30) } : current);
        setAnswers(current => [...current, { cardId: card.id, rating }]);
      }
    } catch (err) { if (!signal.aborted) setError(err instanceof ApiError ? err.message : 'Не удалось сохранить карточку.'); }
    finally { if (!signal.aborted) { pending.current = false; setBusy(false); } }
  }
  const update = (id: string, change: Partial<Card>) => setData(current => current ? { ...current, cards: current.cards.map(old => old.id === id ? { ...old, ...change } : old) } : current);
  const query = search.trim().toLocaleLowerCase();
  const filtered = data?.cards.filter(c => (!favorites || c.favorite) && [c.content.hanzi, c.content.pinyin, ...Object.values(c.content.translation)].some(value => value.toLocaleLowerCase().includes(query))) ?? [];
  const date = (value: string) => new Date(value).toLocaleString(language === 'kk' ? 'kk-KZ' : language, { timeZone: data?.timezone });
  const label = (rating: string) => t(ratingLabels[rating as Rating] ?? rating);
  return <section className="mx-auto max-w-3xl space-y-5"><h1 className="text-3xl font-bold text-dark-green">{t('Повторение')}</h1>
    <div className="flex flex-wrap items-center gap-2">
      {([['study', 'Учить'], ['cards', 'Мои карточки']] as const).map(([value, name]) => <button type="button" key={value} aria-pressed={tab === value} onClick={() => setTab(value)} className={`min-h-11 rounded-xl border px-4 ${tab === value ? 'border-primary bg-secondary font-semibold text-primary' : 'border-border bg-card'}`}>{t(name)}{value === 'cards' && data ? ` · ${data.cards.length}` : ''}</button>)}
      <a href="#/dictionary" className="ml-auto inline-flex min-h-11 items-center text-primary underline">{t('Весь словарь')} →</a>
    </div>
    {error && <div role="alert"><p>{t(error)}</p><button disabled={busy} className="underline" onClick={() => setReload(n => n + 1)}>{t('Обновить карточки')}</button></div>}
    {!data && !error && <p role="status">{t('Загрузка…')}</p>}
    {data && tab === 'study' && <><p className="text-muted-foreground">{t('Повторений сегодня')}: {data.reviewedToday} · {t('Новых осталось')}: {data.remainingNew}/{data.newLimit}</p>
      <StudySession data={data} rest={rest} startWithGame={start === 'game'} answers={answers} busy={busy} date={date} onRate={rating => void rate(rating)} onNote={(id, note) => update(id, { note })} onReload={() => setReload(n => n + 1)} /></>}
    {data && tab === 'cards' && <><label className="block">{t('Поиск слова')}<input type="search" value={search} onChange={e => setSearch(e.target.value)} className="block w-full border border-border rounded-xl p-3 mt-2" /></label><label className="flex min-h-11 cursor-pointer items-center gap-2"><input type="checkbox" className="size-5 accent-primary" checked={favorites} onChange={e => setFavorites(e.target.checked)} />{t('Только избранное')}</label>
      {filtered.length === 0 && <p>{t('Слова не найдены.')}</p>}<div className="grid sm:grid-cols-2 gap-4">{filtered.map(c => <DictionaryCard key={c.id} card={c} memory={memories[c.content.hanzi]} onChange={value => update(value.id, { note: value.note, favorite: value.favorite })} />)}</div>
      <details className="border border-border rounded-xl p-4"><summary className="cursor-pointer py-2.5">{t('Последние 30 повторений')}</summary><ul className="space-y-2 mt-4">{data.history.map(e => <li key={e.id}>{data.cards.find(c => c.id === e.cardId)?.content.hanzi} · {label(e.rating)} · {date(e.createdAt)} → {date(e.result.dueAt)}</li>)}</ul></details><PictureCredits /><VoiceCredits />
    </>}
    {data && data.cards.length > 0 && !error && <StudyTimeTracker source="reviews" />}
  </section>;
}
