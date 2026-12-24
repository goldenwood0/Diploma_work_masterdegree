import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { getCardFriends, removeCardFriend, type CardFriends as Friends, type LevelCardData } from '../api/levelCard';
import { blankProfile, knownWords } from '../app/levelCard';
import { avatarStyle } from '../app/levelCardImage';
import { useLanguage } from '../i18n/LanguageProvider';

const measures = {
  points: { label: 'Очки', value: (card: LevelCardData) => card.points.xp },
  words: { label: 'Выученные слова', value: knownWords },
  streak: { label: 'Дней подряд', value: (card: LevelCardData) => card.streak },
};
type Measure = keyof typeof measures;

export default function CardFriends() {
  const { t } = useLanguage();
  const [data, setData] = useState<Friends | null>(null);
  const [measure, setMeasure] = useState<Measure>('points');
  const [removing, setRemoving] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError('');
    getCardFriends(controller.signal)
      .then(value => { if (!controller.signal.aborted) setData(value); })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Не удалось загрузить список друзей.'); });
    return () => controller.abort();
  }, [attempt]);
  async function remove(id: string) {
    setBusy(true); setError('');
    try { await removeCardFriend(id); setData(value => value && { ...value, friends: value.friends.filter(friend => friend.id !== id) }); setRemoving(''); }
    catch (err) { setError(err instanceof ApiError ? err.message : 'Не удалось убрать друга.'); }
    finally { setBusy(false); }
  }
  const value = measures[measure].value;
  const rows = data ? [{ ...data.me, id: '' }, ...data.friends].sort((a, b) => value(b) - value(a)) : [];
  return <section aria-labelledby="card-friends-title" className="space-y-4">
    <h2 id="card-friends-title" className="text-2xl font-bold text-dark-green">{t('Соревнование с друзьями')}</h2>
    <div className="space-y-4 rounded-3xl border border-border bg-card p-5 tablet:p-6">
      {error && <div role="alert" className="space-y-2"><p>{t(error)}</p>{!data && <button type="button" className="min-h-11 underline" onClick={() => setAttempt(n => n + 1)}>{t('Повторить загрузку')}</button>}</div>}
      {!data && !error && <p role="status">{t('Загрузка…')}</p>}
      {data && !data.friends.length && <p>{t('Пока здесь никого нет. Отправьте другу ссылку на карточку: когда он нажмёт «Соревноваться», вы увидите друг друга в этом списке.')}</p>}
      {data && data.friends.length > 0 && <>
        <label className="block font-medium">{t('Сравнить по')}
          <select value={measure} onChange={event => setMeasure(event.target.value as Measure)} className="mt-2 min-h-11 w-full rounded-xl border border-border bg-background p-3 tablet:w-auto tablet:min-w-56">
            {Object.entries(measures).map(([key, item]) => <option key={key} value={key}>{t(item.label)}</option>)}
          </select>
        </label>
        <ol className="divide-y divide-border">
          {rows.map(card => {
            const profile = card.profile ?? blankProfile;
            // Equal results share a place.
            const place = rows.findIndex(row => value(row) === value(card)) + 1;
            return <li key={card.id} className={`flex flex-wrap items-center gap-3 py-3 ${card.id ? '' : 'font-bold'}`}>
              <span className="w-6 shrink-0 text-center text-lg font-bold tabular-nums">{place}</span>
              <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-2xl" style={{ backgroundColor: avatarStyle[profile.avatar].color }}>
                {profile.photo ? <img src={profile.photo} alt="" className="size-full object-cover" /> : avatarStyle[profile.avatar].emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block break-words">{profile.nickname || t('Вы')}{!card.id && profile.nickname && ` (${t('вы')})`}</span>
                <span className="block text-sm font-normal text-muted-foreground">{t('Уровень')} {card.points.level}</span>
              </span>
              <span className="text-xl font-bold tabular-nums text-dark-green">{value(card)}</span>
              {card.id && (removing === card.id
                ? <span className="flex w-full justify-end gap-4 text-sm">
                    <button type="button" disabled={busy} className="min-h-11 text-danger underline disabled:opacity-50" onClick={() => void remove(card.id)}>{t('Да, убрать')}</button>
                    <button type="button" disabled={busy} className="min-h-11 underline" onClick={() => setRemoving('')}>{t('Отмена')}</button>
                  </span>
                : <button type="button" aria-label={`${t('Убрать')}: ${profile.nickname}`} className="min-h-11 text-sm text-muted-foreground underline" onClick={() => setRemoving(card.id)}>{t('Убрать')}</button>)}
            </li>;
          })}
        </ol>
      </>}
    </div>
  </section>;
}
