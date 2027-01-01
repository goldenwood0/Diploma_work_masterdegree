import { useEffect, useMemo, useState } from 'react';
import { ApiError } from '../api/client';
import { addCardFriend, compareCards, getSharedCard, type CardComparison, type LevelCardData } from '../api/levelCard';
import { blankProfile, cardContent, completedLessons, rememberCard } from '../app/levelCard';
import type { Screen } from '../app/routes';
import LanguageSelect from '../components/LanguageSelect';
import LevelCardCanvas from '../components/LevelCardCanvas';
import { useLanguage } from '../i18n/LanguageProvider';

// A friend's card opened by link: anyone sees the card, a signed-in learner also sees the comparison.
export default function SharedCard({ token, signedIn, onNavigate }: { token: string; signedIn: boolean; onNavigate: (screen: Screen) => void }) {
  const { t, language } = useLanguage();
  const [data, setData] = useState<{ theirs: LevelCardData; comparison: CardComparison | null } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError(''); setData(null);
    const load = signedIn
      ? compareCards(token, controller.signal).then(comparison => ({ theirs: comparison.theirs, comparison }))
      : getSharedCard(token, controller.signal).then(theirs => ({ theirs, comparison: null }));
    load.then(value => { if (!controller.signal.aborted) setData(value); })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Не удалось загрузить карточку.'); });
    return () => controller.abort();
  }, [token, signedIn, attempt]);
  const content = useMemo(() => data && cardContent(data.theirs, data.theirs.profile ?? blankProfile, t, language, 'Ученик'), [data, t, language]);
  async function compete() {
    setBusy(true); setError('');
    try {
      await addCardFriend(token);
      setData(value => value?.comparison ? { ...value, comparison: { ...value.comparison, relation: 'friend' } } : value);
    } catch (err) { setError(err instanceof ApiError ? err.message : 'Не удалось добавить друга.'); }
    finally { setBusy(false); }
  }
  const primary = 'inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 font-bold text-primary-foreground disabled:opacity-50';
  const comparison = data?.comparison;
  const body = <div className="mx-auto max-w-3xl space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold text-dark-green tablet:text-3xl">{t(comparison?.relation === 'self' ? 'Так вашу карточку видит друг' : 'Карточка друга')}</h1>
      {!signedIn && <LanguageSelect />}
    </div>
    {!data && !error && <p role="status">{t('Загрузка…')}</p>}
    {!data && error && <div role="alert" className="space-y-2"><p>{t(error)}</p><button type="button" className="min-h-11 underline" onClick={() => setAttempt(n => n + 1)}>{t('Повторить загрузку')}</button></div>}
    {data && content && <div className="grid items-start gap-6 rounded-3xl border border-border bg-card p-5 tablet:grid-cols-2 tablet:p-6">
      <LevelCardCanvas content={content} />
      <div className="min-w-0 space-y-4">
        {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-danger">{t(error)}</p>}
        {!comparison && <>
          <p className="text-lg">{t('Учите китайский, японский или корейский в ZhPath и сравните свой уровень с этой карточкой.')}</p>
          <button type="button" className={primary} onClick={() => { rememberCard(token); onNavigate('login'); }}>{t('Войти и сравнить')}</button>
        </>}
        {comparison && comparison.relation !== 'self' && <>
          <Comparison mine={comparison.mine} theirs={comparison.theirs} />
          {comparison.relation === 'friend'
            ? <><p role="status" className="font-medium">{t('Вы соревнуетесь. Места видны в профиле.')}</p><button type="button" className={primary} onClick={() => onNavigate('profile')}>{t('Открыть список друзей')}</button></>
            : comparison.mine.profile
              ? <><p>{t('Нажмите «Соревноваться», и вы с другом будете видеть карточки друг друга в профиле.')}</p><button type="button" disabled={busy} className={primary} onClick={() => void compete()}>{t('Соревноваться')}</button></>
              : <><p>{t('Чтобы соревноваться, сначала выберите ник и аватар для своей карточки. Потом откройте эту ссылку ещё раз.')}</p><button type="button" className={primary} onClick={() => onNavigate('profile')}>{t('Создать свою карточку')}</button></>}
        </>}
        {comparison?.relation === 'self' && <button type="button" className={primary} onClick={() => onNavigate('profile')}>{t('Вернуться в профиль')}</button>}
      </div>
    </div>}
  </div>;
  return signedIn ? body : <main className="page-container min-h-dvh py-6 tablet:py-10">{body}</main>;
}

function Comparison({ mine, theirs }: { mine: LevelCardData; theirs: LevelCardData }) {
  const { t, language } = useLanguage();
  const courses = theirs.courses.filter(course => course.knownWords > 0 || (mine.courses.find(own => own.id === course.id)?.knownWords ?? 0) > 0);
  const rows = [
    { label: t('Уровень'), mine: mine.points.level, theirs: theirs.points.level },
    { label: t('Очки'), mine: mine.points.xp, theirs: theirs.points.xp },
    ...courses.map(course => ({ label: `${t('Выученные слова')}: ${course.title[language].split(' · ')[0]}`, mine: mine.courses.find(own => own.id === course.id)?.knownWords ?? 0, theirs: course.knownWords })),
    { label: t('Пройдено уроков'), mine: completedLessons(mine), theirs: completedLessons(theirs) },
    { label: t('Дней в серии'), mine: mine.streak, theirs: theirs.streak },
  ];
  const cell = (own: number, rival: number) => `py-3 pl-3 text-right text-lg tabular-nums ${own > rival ? 'font-bold text-dark-green' : 'text-muted-foreground'}`;
  return <table className="w-full">
    <thead><tr className="border-b border-border text-sm">
      <th className="py-2 text-left"><span className="sr-only">{t('Показатель')}</span></th>
      <th className="py-2 pl-3 text-right">{t('Вы')}</th>
      <th className="max-w-28 py-2 pl-3 text-right break-words">{theirs.profile?.nickname || t('Друг')}</th>
    </tr></thead>
    <tbody>{rows.map(row => <tr key={row.label} className="border-b border-border">
      <th scope="row" className="py-3 text-left font-medium">{row.label}</th>
      <td className={cell(row.mine, row.theirs)}>{row.mine}</td>
      <td className={cell(row.theirs, row.mine)}>{row.theirs}</td>
    </tr>)}</tbody>
  </table>;
}
