import { useEffect, useState } from 'react';
import { recordPractice } from '../../api/stats';
import { languageTag } from '../../app/speech';
import { pairsFor } from '../../app/studySession';
import type { Card } from '../../api/reviews';
import type { Memory } from '../../content/memory';
import { useLanguage } from '../../i18n/LanguageProvider';
import PictureCredits from './PictureCredits';
import WordPicture from './WordPicture';

// Practice without ratings: the review schedule does not change.
export default function MatchGame({ preferred, cards, memories, onClose }: { preferred: Card[]; cards: Card[]; memories: Record<string, Memory>; onClose: () => void }) {
  const { t, explanationLanguage: lang } = useLanguage();
  const [round, setRound] = useState(() => pairsFor(preferred, cards, lang));
  const [word, setWord] = useState<string | null>(null);
  const [meaning, setMeaning] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const [found, setFound] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const done = found.length === round.words.length;
  const [counted, setCounted] = useState(false);
  // A finished game is a study day even without rated cards.
  useEffect(() => {
    if (!done || counted || !round.words.length) return;
    let current = true;
    recordPractice().then(() => { if (current) setCounted(true); }).catch(() => {});
    return () => { current = false; };
  }, [done]);
  function pick(nextWord: string | null, nextMeaning: string | null) {
    setWrong(false);
    if (!nextWord || !nextMeaning) { setWord(nextWord); setMeaning(nextMeaning); return; }
    if (nextWord === nextMeaning) setFound(list => [...list, nextWord]);
    else { setWrong(true); setMistakes(count => count + 1); }
    setWord(null); setMeaning(null);
  }
  function restart() { setRound(pairsFor([], cards, lang)); setFound([]); setMistakes(0); setWrong(false); }
  const tile = (selected: boolean, matched: boolean) => `flex h-24 w-full items-center justify-center gap-3 rounded-xl border-2 p-2 text-center transition-colors ${matched ? 'border-primary bg-secondary opacity-60' : selected ? 'border-primary bg-secondary' : 'border-border bg-card hover:bg-secondary'}`;
  return <section aria-labelledby="match-title" className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
    <div className="flex items-center justify-between gap-3"><h2 id="match-title" className="text-xl font-bold">{t('Найдите пары')}</h2><button type="button" className="min-h-11 px-2 underline" onClick={onClose}>{t('Закрыть')}</button></div>
    <p className="text-muted-foreground">{t('Выберите слово и его значение. На расписание повторений игра не влияет.')}</p>
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-3">{round.words.map(card => <button type="button" key={card.id} disabled={found.includes(card.id)} aria-pressed={word === card.id} onClick={() => pick(word === card.id ? null : card.id, meaning)} className={tile(word === card.id, found.includes(card.id))}><span lang={languageTag(card.language)} className="sc-text text-2xl">{card.content.hanzi}</span></button>)}</div>
      <div className="space-y-3">{round.meanings.map(card => <button type="button" key={card.id} disabled={found.includes(card.id)} aria-pressed={meaning === card.id} onClick={() => pick(word, meaning === card.id ? null : card.id)} className={`${tile(meaning === card.id, found.includes(card.id))}`}><WordPicture memory={memories[card.content.hanzi]} size="small" credit={false} /><span className="min-w-0 line-clamp-4 text-sm leading-tight wrap-anywhere">{card.content.translation[lang]}</span></button>)}</div>
    </div>
    <p role="status" className={wrong ? 'font-semibold text-danger' : 'font-semibold'}>{done ? `${t('Все пары найдены!')} ${t('Ошибок')}: ${mistakes}` : wrong ? t('Не та пара. Попробуйте ещё.') : `${found.length} / ${round.words.length}`}</p>
    {done && counted && <p role="status">{t('Сегодня занятие засчитано.')}</p>}
    {done && <button type="button" onClick={restart} className="min-h-11 rounded-xl bg-primary px-5 font-bold text-primary-foreground">{t('Сыграть ещё раз')}</button>}
    <PictureCredits />
  </section>;
}
