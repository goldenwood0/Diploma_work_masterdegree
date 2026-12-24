import { Download, Pencil, Share2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ApiError } from '../api/client';
import { getLevelCard, type CardProfile } from '../api/levelCard';
import { cardContent } from '../app/levelCard';
import { cardFile } from '../app/levelCardImage';
import CardLink from './CardLink';
import LevelCardCanvas from './LevelCardCanvas';
import { useLanguage } from '../i18n/LanguageProvider';

// The look (nickname, avatar, background) comes from the page and may be an unsaved draft; the results are loaded here.
export default function LevelCard({ profile, saved, onEdit }: { profile: CardProfile; saved: boolean; onEdit: () => void }) {
  const { t, language } = useLanguage();
  const [data, setData] = useState<Awaited<ReturnType<typeof getLevelCard>> | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    getLevelCard(controller.signal)
      .then(card => { if (!controller.signal.aborted) setData(card); })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Не удалось загрузить учебные данные.'); });
    return () => controller.abort();
  }, [attempt]);

  const content = useMemo(() => data && cardContent(data, profile, t, language), [data, profile, language, t]);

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
      <LevelCardCanvas ref={canvas} content={content} />
      <div className="min-w-0 space-y-4">
        {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-danger">{t(error)}</p>}
        {!saved ? <>
          <p>{t('Выберите ник, аватар и фон, и карточку можно будет отправить другу.')}</p>
          <button type="button" className={primary} onClick={onEdit}><Pencil size={20} aria-hidden="true" />{t('Создать карточку')}</button>
        </> : <>
          <p>{t('Отправьте карточку другу и сравните, кто знает больше слов.')}</p>
          <div className="flex flex-wrap gap-3">
            {canShare && <button type="button" className={primary} onClick={() => void share()}><Share2 size={20} aria-hidden="true" />{t('Поделиться')}</button>}
            <button type="button" className={canShare ? secondary : primary} onClick={() => void download()}><Download size={20} aria-hidden="true" />{t('Скачать картинку')}</button>
            <button type="button" className={secondary} onClick={onEdit}><Pencil size={20} aria-hidden="true" />{t('Изменить')}</button>
          </div>
          <p className="text-sm text-muted-foreground">{t('Слово считается выученным, если вы отметили его как известное, прошли по нему тест или повторение отложено на 4 дня и больше.')}</p>
          <CardLink token={data.shareToken} onChange={shareToken => setData(value => value && { ...value, shareToken })} />
        </>}
      </div>
    </div>}
  </section>;
}
