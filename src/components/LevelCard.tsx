import { Download, ImagePlus, Pencil, Share2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { avatars, getLevelCard, saveLevelCard, type CardProfile, type LevelCardData } from '../api/levelCard';
import { getStats, type LearningStats } from '../api/stats';
import { avatarStyle, cardFile, cardHeight, cardWidth, drawLevelCard, preparePhoto, type CardContent } from '../app/levelCardImage';
import { useLanguage } from '../i18n/LanguageProvider';

const blank: CardProfile = { nickname: '', avatar: 'panda', photo: null };

export default function LevelCard() {
  const { t, language } = useLanguage();
  const [data, setData] = useState<{ card: LevelCardData; stats: LearningStats } | null>(null);
  const [draft, setDraft] = useState<CardProfile | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    Promise.all([getLevelCard(controller.signal), getStats(controller.signal)])
      .then(([card, stats]) => {
        if (controller.signal.aborted) return;
        setData({ card, stats });
        if (!card.profile) setDraft(blank);
      })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Не удалось загрузить учебные данные.'); });
    return () => controller.abort();
  }, [attempt]);

  const content = useMemo<CardContent | null>(() => {
    if (!data) return null;
    const { card, stats } = data;
    const profile = draft ?? card.profile ?? blank;
    const started = card.courses.filter(course => course.knownWords > 0 || course.completedLessons > 0);
    const courses = (started.length ? started : card.courses.slice(0, 1)).slice(0, 3);
    return {
      profile: { ...profile, nickname: profile.nickname.trim() || t('Ваш ник') },
      heading: t('Карточка уровня'),
      level: `${t('Уровень')} ${stats.points.level}`,
      levelProgress: stats.points.levelXp / stats.points.nextLevelXp,
      points: `${t('Очки')}: ${stats.points.xp}`,
      wordsLabel: t('слов знаю'),
      courses: courses.map(course => ({
        name: course.title[language].split(' · ')[0],
        level: courseLevelName(course.id, course.courseLevel, t('Кана')),
        words: course.knownWords, total: course.totalWords,
        totalLabel: `${t('Слов в курсе')}: ${course.totalWords}`,
      })),
      footer: [
        { label: t('Дней подряд'), value: String(stats.streak) },
        { label: t('Пройдено уроков'), value: String(card.courses.reduce((sum, course) => sum + course.completedLessons, 0)) },
      ],
      // Digits read the same in all three languages; some browsers have no Kazakh month names.
      date: new Intl.DateTimeFormat('ru', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: stats.timezone }).format(new Date(stats.serverNow)),
    };
  }, [data, draft, language, t]);

  useEffect(() => {
    if (!content || !canvas.current) return;
    let current = true;
    void drawLevelCard(canvas.current, content, () => current);
    return () => { current = false; };
  }, [content]);

  async function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    try { const photo = await preparePhoto(file); setDraft(value => value && { ...value, photo }); }
    catch { setError('Не удалось открыть фото. Выберите файл JPG или PNG.'); }
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!draft || busy) return;
    setBusy(true); setError('');
    try {
      const profile = await saveLevelCard({ ...draft, nickname: draft.nickname.trim() });
      setData(value => value && { ...value, card: { ...value.card, profile } });
      setDraft(null);
    } catch (err) { setError(err instanceof ApiError ? err.message : 'Не удалось сохранить карточку.'); }
    finally { setBusy(false); }
  }
  async function download() {
    if (!canvas.current) return;
    setError('');
    try {
      const url = URL.createObjectURL(await cardFile(canvas.current));
      const link = document.createElement('a');
      link.href = url; link.download = 'zhpath-level.png'; link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch { setError('Не удалось создать картинку.'); }
  }
  async function share() {
    if (!canvas.current) return;
    setError('');
    try { await navigator.share({ files: [await cardFile(canvas.current)], text: t('Мой уровень в ZhPath. А какой у тебя?') }); }
    catch (err) { if (!(err instanceof DOMException && err.name === 'AbortError')) setError('Не удалось поделиться. Скачайте картинку и отправьте её другу.'); }
  }

  // Sharing files needs https or localhost and a supporting browser; everywhere else the download remains.
  const canShare = useMemo(() => {
    try { return !!navigator.canShare?.({ files: [new File([''], 'zhpath-level.png', { type: 'image/png' })] }); } catch { return false; }
  }, []);
  const primary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 font-bold text-primary-foreground disabled:opacity-50';
  const secondary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border px-5 font-bold text-dark-green hover:bg-secondary disabled:opacity-50';

  return <section id="level-card" aria-labelledby="level-card-title" className="scroll-mt-24 space-y-4">
    <h2 id="level-card-title" className="text-2xl font-bold text-dark-green">{t('Карточка уровня')}</h2>
    {!data && !error && <p role="status">{t('Загрузка…')}</p>}
    {!data && error && <div role="alert" className="space-y-2"><p>{t(error)}</p><button type="button" className="min-h-11 underline" onClick={() => setAttempt(n => n + 1)}>{t('Повторить загрузку')}</button></div>}
    {data && content && <div className="grid items-start gap-6 rounded-3xl border border-border bg-card p-5 tablet:grid-cols-2 tablet:p-6">
      <canvas ref={canvas} width={cardWidth} height={cardHeight} role="img" className="w-full rounded-2xl"
        aria-label={[content.profile.nickname, content.level, content.points, ...content.courses.map(c => `${c.name}, ${c.level}, ${content.wordsLabel}: ${c.words}`), ...content.footer.map(f => `${f.label}: ${f.value}`)].join('. ')} />
      <div className="min-w-0 space-y-4">
        {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-danger">{t(error)}</p>}
        {draft ? <form onSubmit={event => void save(event)} className="space-y-5">
          <label className="block font-medium">{t('Ник')}
            <input required maxLength={24} autoComplete="off" value={draft.nickname} onChange={event => setDraft({ ...draft, nickname: event.target.value })}
              className="mt-2 w-full rounded-xl border border-border bg-background p-3" />
          </label>
          <p className="text-sm text-muted-foreground">{t('На карточке видны только ник, аватар и учебные результаты. Имя и email на неё не попадают.')}</p>
          <fieldset>
            <legend className="font-medium">{t('Аватар')}</legend>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {avatars.map(key => <label key={key} title={t(avatarStyle[key].label)}
                className="flex aspect-square cursor-pointer items-center justify-center rounded-2xl border-2 border-transparent text-3xl has-checked:border-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
                style={{ backgroundColor: avatarStyle[key].color }}>
                <input type="radio" name="avatar" className="sr-only" checked={!draft.photo && draft.avatar === key} aria-label={t(avatarStyle[key].label)}
                  onChange={() => setDraft({ ...draft, avatar: key, photo: null })} />
                <span aria-hidden="true">{avatarStyle[key].emoji}</span>
              </label>)}
            </div>
          </fieldset>
          <label className={`${secondary} w-full cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary`}>
            <ImagePlus size={20} aria-hidden="true" />{t(draft.photo ? 'Выбрать другое фото' : 'Загрузить своё фото')}
            <input type="file" accept="image/*" className="sr-only" onChange={event => void pickPhoto(event)} />
          </label>
          <div className="flex flex-wrap gap-3">
            <button disabled={busy} className={primary}>{t(busy ? 'Сохранение…' : 'Сохранить карточку')}</button>
            {data.card.profile && <button type="button" disabled={busy} className={secondary} onClick={() => { setDraft(null); setError(''); }}>{t('Отмена')}</button>}
          </div>
        </form> : <>
          <p>{t('Отправьте карточку другу и сравните, кто знает больше слов.')}</p>
          <div className="flex flex-wrap gap-3">
            {canShare && <button type="button" className={primary} onClick={() => void share()}><Share2 size={20} aria-hidden="true" />{t('Поделиться')}</button>}
            <button type="button" className={canShare ? secondary : primary} onClick={() => void download()}><Download size={20} aria-hidden="true" />{t('Скачать картинку')}</button>
            <button type="button" className={secondary} onClick={() => setDraft(data.card.profile ?? blank)}><Pencil size={20} aria-hidden="true" />{t('Изменить')}</button>
          </div>
          <p className="text-sm text-muted-foreground">{t('Слово считается выученным, если вы отметили его как известное, прошли по нему тест или повторение отложено на 4 дня и больше.')}</p>
        </>}
      </div>
    </div>}
  </section>;
}

function courseLevelName(courseId: string, level: number | null, alphabet: string) {
  if (level === null) return '';
  if (courseId === 'jlpt') return level === 0 ? alphabet : `JLPT N${6 - level}`;
  return `HSK ${level}`;
}
