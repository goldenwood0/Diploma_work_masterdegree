import { useEffect, useMemo, useRef, useState } from 'react';
import { useSimple } from '../../app/appearance';
import { readingLang, isPinyinSign } from '../../app/course';
import { choicesFor, type Front } from '../../app/studySession';
import { languageTag, play, stopSound } from '../../app/speech';
import type { Card, Rating } from '../../api/reviews';
import type { Memory } from '../../content/memory';
import { useLanguage } from '../../i18n/LanguageProvider';
import CourseText from '../CourseText';
import CharacterPractice from '../CharacterPractice';
import Cognate from '../Cognate';
import HskBadge from '../HskBadge';
import ListenButton from './ListenButton';
import MemoryHint from './MemoryHint';
import NativeVideos from './NativeVideos';
import WordPicture from './WordPicture';
import { ratingLabels } from './ratings';

const styles: Record<Rating, string> = {
  again: 'border-danger bg-danger-soft text-danger',
  hard: 'border-border bg-card text-foreground',
  good: 'border-primary bg-secondary text-primary',
  easy: 'border-primary bg-primary text-primary-foreground',
};
const simpleRatings: [Rating, string][] = [['again', 'Не помню'], ['good', 'Помню']];
function Writing({ text }: { text: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  return <details className="min-w-0 rounded-2xl border border-border px-4 py-1" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary className="cursor-pointer py-2.5 font-medium text-primary">{t('Практика письма')}</summary>
    {open && <div className="my-4"><CharacterPractice text={text} /></div>}
  </details>;
}

// Mount with a new key for every showing: the answer is closed again and the options are new.
export default function StudyCard({ card, cards, front, memory, recording, busy, onRate, onNote }: { card: Card; cards: Card[]; front: Front; memory?: Memory; recording?: string; busy: boolean; onRate: (rating: Rating) => void; onNote: (note: string) => void }) {
  const { t, explanationLanguage: lang } = useLanguage();
  const [revealed, setRevealed] = useState(false);
  const [clue, setClue] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const simple = useSimple();
  const ratings = simple ? simpleRatings : Object.entries(ratingLabels) as [Rating, string][];
  const answer = useRef<HTMLDivElement>(null);
  const { hanzi, pinyin, translation } = card.content;
  // Options must not move while the card is open, even when the list of cards is updated.
  const options = useMemo(() => front === 'choice' ? choicesFor(card, cards, lang) : [], []);
  const suggested: Rating | null = chosen === null ? null : chosen === card.id ? 'good' : 'again';
  // The previous rating was a tap, so the browser allows sound here.
  useEffect(() => { if (front === 'audio') play(hanzi, card.language, recording); return stopSound; }, []);
  function reveal(option: string | null = null) { setChosen(option); setRevealed(true); }
  useEffect(() => { if (!revealed) return;
    answer.current?.focus({ preventScroll: true });
    // On a phone the page header would leave no room for the hint.
    if (window.innerHeight < 900) answer.current?.closest('article')?.scrollIntoView({ block: 'start' });
  }, [revealed]);
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || !(event.target instanceof HTMLElement)) return;
      if (event.target.closest('input, textarea, select, [role="dialog"]')) return;
      const index = Number(event.key) - 1;
      if (!revealed) {
        if (options[index]) reveal(options[index].id);
        else if (event.key === ' ' && !options.length && !event.target.closest('button, a, summary')) { event.preventDefault(); reveal(); }
      } else if (index >= 0 && index < ratings.length && !busy) onRate(ratings[index][0]);
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const reading = readingLang(card.language, pinyin);
  const word = <p lang={languageTag(card.language)} className="sc-text text-6xl leading-tight font-medium wrap-anywhere">{hanzi}</p>;
  const interval = (rating: Rating) => { const days = card.next?.[rating]; return days === undefined ? '' : days ? `${days} ${t('дн.')}` : `10 ${t('мин.')}`; };
  return <article className="space-y-5 rounded-3xl border border-border bg-card p-5 text-center shadow-sm sm:p-8">
    {!revealed ? <div className="flex min-h-72 flex-col items-center justify-center gap-6">
      {front === 'audio' ? <ListenButton text={hanzi} language={card.language} recording={recording} large /> : front === 'meaning' ? <><WordPicture memory={memory} /><p className="text-3xl"><CourseText text={translation[lang]} /></p></> : front === 'reading' ? <p lang={reading} className="text-4xl">{pinyin}</p> : word}
      {clue && front !== 'meaning' && <WordPicture memory={memory} />}
      {options.length > 0 ? <><p className="text-muted-foreground">{t('Что значит это слово?')}</p><div className="grid w-full gap-3 sm:grid-cols-2">{options.map((option, index) => <button type="button" key={option.id} onClick={() => reveal(option.id)} className="min-h-14 rounded-xl border border-border px-4 py-3 text-left hover:bg-secondary"><span className="mr-2 text-muted-foreground" aria-hidden="true">{index + 1}</span><CourseText text={option.content.translation[lang]} /></button>)}</div></>
        : <><p className="text-muted-foreground">{t(front === 'meaning' ? 'Вспомните слово и как оно читается.' : 'Вспомните значение, затем откройте ответ.')}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {memory?.image && !clue && front !== 'meaning' && <button type="button" onClick={() => setClue(true)} className="min-h-12 rounded-xl border border-border px-5">{t('Подсказка-картинка')}</button>}
            <button type="button" onClick={() => reveal()} className="min-h-12 rounded-xl bg-primary px-8 font-bold text-primary-foreground">{t('Показать ответ')}</button>
          </div></>}
    </div> : <div ref={answer} tabIndex={-1} className="study-answer space-y-5">
      {chosen !== null && <p role="status" className={`font-semibold ${chosen === card.id ? 'text-primary' : 'text-danger'}`}>{chosen === card.id ? `✓ ${t('Верно')}` : `✕ ${t('Вы выбрали')}: ${cards.find(option => option.id === chosen)?.content.translation[lang]}`}</p>}
      <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8"><WordPicture memory={memory} size="medium" /><div className="flex flex-col items-center gap-2">{word}<p lang={reading} className="text-xl text-primary">{pinyin}</p><p className="text-xl"><CourseText text={translation[lang]} /></p>
        <div className="flex flex-wrap items-center justify-center gap-3">{!isPinyinSign(card.language, hanzi) && <HskBadge word={hanzi} />}<ListenButton text={hanzi} language={card.language} recording={recording} /></div></div></div>
      {!simple && <><Cognate word={card.content} />
      <MemoryHint card={card} memory={memory} onNote={onNote} />
      <NativeVideos word={hanzi} reading={pinyin} meaning={translation[lang]} language={card.language} />
      <Writing text={hanzi} /></>}
      <div role="group" aria-label={t('Насколько хорошо вы знаете слово?')} className="study-ratings sticky -mx-2 space-y-2 rounded-2xl bg-card p-2">
        <p className="font-medium max-sm:text-sm">{t('Насколько хорошо вы знаете слово?')}</p>
        <div className={`grid gap-2 ${simple ? 'grid-cols-2' : 'grid-cols-4'}`}>{ratings.map(([rating, label], index) => <button type="button" key={rating} disabled={busy} aria-keyshortcuts={String(index + 1)} onClick={() => onRate(rating)} className={`flex min-h-16 flex-col items-center justify-center rounded-xl border-2 px-1 py-2 disabled:opacity-40 ${styles[rating]} ${suggested === rating ? 'ring-4 ring-ring' : ''}`}><span className="text-sm leading-tight font-bold sm:text-base">{t(label)}</span>{!simple && <span className="text-xs">{interval(rating)}</span>}</button>)}</div>
      </div>
    </div>}
  </article>;
}
