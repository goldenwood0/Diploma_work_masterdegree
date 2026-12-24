import { Camera, Image } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Account } from '../api/auth';
import type { CardProfile, OwnProfile } from '../api/levelCard';
import { useLanguage } from '../i18n/LanguageProvider';
import CardAvatar from './CardAvatar';
import type { EditorPart } from './ProfileEditor';
import ProfileBackground from './ProfileBackground';

export default function ProfileHeader({ account, profile, hidden, ready, onEdit, children }: {
  account: Account; profile: CardProfile; hidden: OwnProfile['hidden']; ready: boolean; onEdit: (part: EditorPart) => void; children?: ReactNode;
}) {
  const { t } = useLanguage();
  const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 font-bold text-dark-green hover:bg-secondary disabled:opacity-50';
  return <header className="overflow-hidden rounded-3xl border border-border bg-card">
    <ProfileBackground background={profile.background} className="aspect-[5/2] w-full tablet:aspect-[3/1]" />
    <div className="px-5 pb-6 tablet:px-6">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <button type="button" disabled={!ready} aria-label={t('Сменить аватар')} title={t('Сменить аватар')} onClick={() => onEdit('avatar')} className="group relative -mt-14 rounded-full tablet:-mt-16">
          <CardAvatar profile={profile} className="size-28 border-4 border-card text-6xl tablet:size-32 tablet:text-7xl" />
          <span aria-hidden="true" className="absolute bottom-0 right-0 flex size-10 items-center justify-center rounded-full border-3 border-card bg-primary text-primary-foreground group-hover:bg-dark-green"><Camera size={19} /></span>
        </button>
        <div className="flex flex-wrap gap-2 pt-3">
          <button type="button" disabled={!ready} className={button} onClick={() => onEdit('avatar')}><Camera size={19} aria-hidden="true" />{t('Сменить аватар')}</button>
          <button type="button" disabled={!ready} className={button} onClick={() => onEdit('background')}><Image size={19} aria-hidden="true" />{t('Сменить фон')}</button>
        </div>
      </div>
      <h1 className="mt-4 break-words text-2xl font-bold">{account.name}</h1>
      {profile.nickname && <p className="break-words font-medium">{t('Ник')}: {profile.nickname}</p>}
      <p className="break-all text-muted-foreground">{account.email}</p>
      {hidden?.nickname && <p role="status" className="mt-4 rounded-xl bg-danger-soft p-3 text-danger">{t('Ваш ник не подходит: в нём есть грубое слово. Другие его не видят. Нажмите «Сменить аватар» и выберите другой ник.')}</p>}
      {hidden?.photo && <p role="status" className="mt-4 rounded-xl bg-secondary p-3">{t('Ваше фото ещё не проверено, поэтому его видите только вы. Нажмите «Сменить аватар», затем «Сохранить», и мы его проверим.')}</p>}
    </div>
    {children}
  </header>;
}
