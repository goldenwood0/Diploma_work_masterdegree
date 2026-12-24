import { ImagePlus } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { avatars, backgrounds, saveLevelCard, type CardProfile, type OwnProfile } from '../api/levelCard';
import { scenes } from '../app/cardScenes';
import { avatarStyle, preparePhoto } from '../app/levelCardImage';
import { useLanguage } from '../i18n/LanguageProvider';
import ProfileBackground from './ProfileBackground';

export type EditorPart = 'avatar' | 'background';

// Nickname, avatar and background. The draft lives in the page, so the header and the card show every change at once.
export default function ProfileEditor({ draft, savedPhoto, part, onChange, onSaved, onCancel }: {
  draft: CardProfile; savedPhoto: string | null; part: EditorPart;
  onChange: (draft: CardProfile) => void; onSaved: (own: OwnProfile) => void; onCancel: () => void;
}) {
  const { t } = useLanguage();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const chosen = useRef<HTMLFieldSetElement>(null);
  const problem = useRef<HTMLParagraphElement>(null);
  useEffect(() => { chosen.current?.focus({ preventScroll: true }); chosen.current?.scrollIntoView({ block: 'nearest' }); }, [part]);
  useEffect(() => { if (error) problem.current?.scrollIntoView({ block: 'nearest' }); }, [error]);

  async function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    try { onChange({ ...draft, photo: await preparePhoto(file) }); }
    catch { setError('Не удалось открыть фото. Выберите файл JPG или PNG.'); }
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try { onSaved(await saveLevelCard({ ...draft, nickname: draft.nickname.trim() })); }
    catch (err) { setError(err instanceof ApiError ? err.message : 'Не удалось сохранить профиль.'); setBusy(false); }
  }

  const focusable = 'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary';
  const avatarPart = <fieldset key="avatar" ref={part === 'avatar' ? chosen : undefined} tabIndex={-1} className="outline-none">
    <legend className="font-medium">{t('Аватар')}</legend>
    <div className="mt-2 grid grid-cols-4 gap-2 tablet:grid-cols-8">
      {avatars.map(key => <label key={key} title={t(avatarStyle[key].label)}
        className={`flex aspect-square cursor-pointer items-center justify-center rounded-2xl border-3 border-transparent text-3xl has-checked:border-primary ${focusable}`}
        style={{ backgroundColor: avatarStyle[key].color }}>
        <input type="radio" name="avatar" className="sr-only" checked={!draft.photo && draft.avatar === key} aria-label={t(avatarStyle[key].label)}
          onChange={() => onChange({ ...draft, avatar: key, photo: null })} />
        <span aria-hidden="true">{avatarStyle[key].emoji}</span>
      </label>)}
    </div>
    <label className={`mt-3 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border px-5 font-bold text-dark-green hover:bg-secondary tablet:w-auto ${focusable}`}>
      <ImagePlus size={20} aria-hidden="true" />{t(draft.photo ? 'Выбрать другое фото' : 'Загрузить своё фото')}
      <input type="file" accept="image/*" className="sr-only" onChange={event => void pickPhoto(event)} />
    </label>
    <p className="mt-2 text-sm text-muted-foreground">{t('Перед публикацией фото проверит ИИ Claude (Anthropic). Туда уходит только сама картинка, без имени и email.')}</p>
  </fieldset>;
  const backgroundPart = <fieldset key="background" ref={part === 'background' ? chosen : undefined} tabIndex={-1} className="outline-none">
    <legend className="font-medium">{t('Фон')}</legend>
    <div className="mt-2 grid grid-cols-2 gap-3 tablet:grid-cols-4">
      {backgrounds.map(key => <label key={key} className={`cursor-pointer overflow-hidden rounded-2xl border-3 border-border text-sm font-medium has-checked:border-primary ${focusable}`}>
        <input type="radio" name="background" className="sr-only" checked={draft.background === key} onChange={() => onChange({ ...draft, background: key })} />
        <ProfileBackground background={key} width={480} height={240} className="aspect-[2/1] w-full" />
        <span className="block px-3 py-2">{t(scenes[key].label)}</span>
      </label>)}
    </div>
  </fieldset>;

  return <form aria-label={t('Аватар и фон')} onSubmit={event => void save(event)} className="space-y-6 border-t border-border p-5 tablet:p-6">
    <label className="block font-medium">{t('Ник')}
      <input required maxLength={24} autoComplete="off" value={draft.nickname} onChange={event => onChange({ ...draft, nickname: event.target.value })}
        className="mt-2 w-full rounded-xl border border-border bg-background p-3" />
      <span className="mt-2 block text-sm font-normal text-muted-foreground">{t('Друзья видят только ник, аватар, фон и учебные результаты. Имя и email им не видны.')}</span>
    </label>
    {part === 'background' ? [backgroundPart, avatarPart] : [avatarPart, backgroundPart]}
    {error && <p ref={problem} role="alert" className="rounded-xl bg-danger-soft p-3 text-danger">{t(error)}</p>}
    <div className="flex flex-wrap gap-3">
      <button disabled={busy} className="min-h-12 rounded-xl bg-primary px-5 font-bold text-primary-foreground disabled:opacity-50">{t(!busy ? 'Сохранить' : draft.photo && draft.photo !== savedPhoto ? 'Проверяем фото…' : 'Сохранение…')}</button>
      <button type="button" disabled={busy} className="min-h-12 rounded-xl border border-border px-5 font-bold text-dark-green hover:bg-secondary disabled:opacity-50" onClick={onCancel}>{t('Отмена')}</button>
    </div>
  </form>;
}
