import { useState } from 'react';
import { useSimple } from '../../app/appearance';
import { useCourse } from '../../app/course';
import { choicesFor, frontOf, type StudyMode } from '../../app/studySession';
import { useVoice } from '../../app/speech';
import type { Card, Rating, ReviewData } from '../../api/reviews';
import { useMemory } from '../../content/memory';
import { useRecordings } from '../../content/voices';
import { useLanguage } from '../../i18n/LanguageProvider';
import MatchGame from './MatchGame';
import StudyCard from './StudyCard';
import { ratingLabels } from './ratings';

const modes: [StudyMode, string][] = [['mixed', 'Смешанный'], ['word', 'Слово'], ['meaning', 'Значение и картинка'], ['reading', 'Чтение'], ['audio', 'На слух'], ['choice', 'Выбор ответа']];

// `rest`: cards left out of a short session.
// One card at a time. The page owns the data and saves ratings; `answers` are the ratings of this visit.
export default function StudySession({ data, rest = 0, startWithGame = false, answers, busy, date, onRate, onNote, onReload }: { data: ReviewData; rest?: number; startWithGame?: boolean; answers: { cardId: string; rating: Rating }[]; busy: boolean; date: (value: string) => string; onRate: (rating: Rating) => void; onNote: (id: string, note: string) => void; onReload: () => void }) {
  const { t, explanationLanguage: lang } = useLanguage();
  // "Simple screen": choosing an answer is easier than recalling it, and there is nothing to set up.
  const simple = useSimple();
  const [selected, setMode] = useState<StudyMode>('mixed');
  const mode = simple ? 'choice' : selected;
  const [game, setGame] = useState(startWithGame);
  const card = data.cards.find(item => item.id === data.queue[0]);
  const { language } = useCourse();
  const memories = useMemory(language);
  const voice = useVoice(language);
  const recordingOf = useRecordings(language);
  const seen = data.cards.filter(item => answers.some(answer => answer.cardId === item.id));
  const finished = seen.filter(item => !data.queue.includes(item.id)).length;
  const total = finished + data.queue.length;
  const playable = data.cards.length > 0 && choicesFor(data.cards[0], data.cards, lang).length > 0;
  if (game && playable) return <MatchGame preferred={seen} cards={data.cards} memories={memories} onClose={() => setGame(false)} />;
  const next = data.cards.filter(item => item.version > 0).map(item => item.dueAt).sort()[0];
  const play = playable && <button type="button" onClick={() => setGame(true)} className="min-h-12 rounded-xl border border-primary px-5 font-semibold text-primary">{t('Игра: найдите пары')}</button>;
  if (!card) return <div className="space-y-4 rounded-3xl border border-border bg-card p-6 text-center sm:p-8">
    <h2 className="text-2xl font-bold">{t(answers.length && rest ? 'Короткое занятие закончено!' : answers.length ? 'Готово на сегодня!' : data.cards.length ? 'Сейчас повторять нечего' : 'Карточек пока нет')}</h2>
    {answers.length > 0 && <dl className="grid grid-cols-4 gap-2">{(Object.entries(ratingLabels) as [Rating, string][]).map(([rating, label]) => <div key={rating} className="rounded-xl bg-secondary p-3"><dt className="text-sm">{t(label)}</dt><dd className="text-2xl font-bold">{answers.filter(answer => answer.rating === rating).length}</dd></div>)}</dl>}
    <p role="status">{rest ? `${t('Сегодня занятие засчитано.')} ${t('Карточек осталось')}: ${rest}` : t(data.cards.length ? 'Очередь завершена. Возвращайтесь к следующему повторению.' : 'Завершите урок, чтобы добавить слова.')}</p>
    {next && !rest && <p>{t('Ближайшее повторение')}: {date(next)}</p>}
    <div className="flex flex-wrap items-center justify-center gap-3">{play}<button type="button" className="min-h-12 px-3 underline" onClick={onReload}>{t(rest ? 'Повторить ещё' : 'Обновить карточки')}</button><a className="inline-flex min-h-12 items-center px-3 text-primary underline" href="#/courses">{t('Курсы')}</a></div>
  </div>;
  const recording = recordingOf(card.content);
  const front = frontOf(card, mode, { audio: voice || !!recording, choice: choicesFor(card, data.cards, lang).length > 0 });
  return <div className="space-y-4">
    <div className="flex items-center gap-3">
      <div role="progressbar" aria-label={t('Прогресс повторения')} aria-valuemin={0} aria-valuemax={total} aria-valuenow={finished} className="h-3 flex-1 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${total ? finished / total * 100 : 0}%` }} /></div>
      <span className="tabular-nums">{finished} / {total}</span>
    </div>
    {!simple && <div className="flex flex-wrap items-center justify-between gap-3"><label className="flex min-w-0 max-w-full flex-wrap items-center gap-2"><span>{t('Режим')}</span><select disabled={busy} value={mode} onChange={event => setMode(event.target.value as StudyMode)} className="min-h-11 rounded-lg border border-border bg-background px-3 py-2">{modes.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}</select></label><div className="max-sm:hidden">{play}</div></div>}
    <StudyCard key={`${card.id}:${card.version}:${mode}:${front}`} card={card} cards={data.cards} front={front} memory={memories[card.content.hanzi]} recording={recording} busy={busy} onRate={onRate} onNote={note => onNote(card.id, note)} />
    {!simple && <><p className="text-center text-sm text-muted-foreground max-tablet:hidden">{t('Клавиши: пробел — ответ, 1–4 — оценка.')}</p>
    <div className="text-center sm:hidden">{play}</div></>}
  </div>;
}
