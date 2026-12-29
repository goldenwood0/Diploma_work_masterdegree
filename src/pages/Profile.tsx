import { useRef, useState } from 'react';
import { authAction, type Account } from '../api/auth';
import type { CardProfile } from '../api/levelCard';
import { blankProfile } from '../app/levelCard';
import type { OwnCard } from '../app/useCardProfile';
import ProfileForm from '../components/ProfileForm';
import { useLanguage } from '../i18n/LanguageProvider';
import AccessibilityLink from '../components/AccessibilityLink';
import { googleResult } from '../app/googleResult';
import GoogleConnection from '../components/GoogleConnection';
import AppearancePicker from '../components/AppearancePicker';
import CardFriends from '../components/CardFriends';
import LevelCard from '../components/LevelCard';
import ProfileEditor, { type EditorPart } from '../components/ProfileEditor';
import ProfileHeader from '../components/ProfileHeader';
import ProgressSection from '../components/ProgressSection';

export default function Profile({ account, card, onSignedOut, onSaved }: { account: Account; card: OwnCard; onSignedOut: () => Promise<void>; onSaved: (account: Account) => void }) {
  const { t } = useLanguage();
  const [error, setError] = useState('');
  // The page opens at the top after Google, far from the account section below.
  const [google] = useState(googleResult);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<{ part: EditorPart; draft: CardProfile } | null>(null);
  const profile = editing?.draft ?? card.value?.profile ?? blankProfile;
  const top = useRef<HTMLDivElement>(null);
  // The closed form leaves the page shorter: go back to the header, where the result is visible.
  function close() { setEditing(null); top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView(); }
  const edit = (part: EditorPart) => setEditing({ part, draft: profile });
  async function logout(all: boolean) {
    setBusy(true); setError('');
    try { await authAction(all ? 'logout-all' : 'logout'); await onSignedOut(); }
    catch { setError('Не удалось выйти. Попробуйте ещё раз.'); }
    finally { setBusy(false); }
  }
  return <div className="max-w-3xl mx-auto space-y-8 pb-20">
    {google && <p role={google.ok ? 'status' : 'alert'} className={`rounded-xl p-4 ${google.ok ? 'bg-sage' : 'bg-coral/10 text-dark-green'}`}>{t(google.text)}</p>}
    <div ref={top} tabIndex={-1} className="scroll-mt-24 outline-none">
    <ProfileHeader account={account} profile={profile} hidden={card.value?.hidden ?? null} ready={!!card.value} onEdit={edit}>
      {card.error && <div role="alert" className="space-y-2 border-t border-border p-5"><p>{t(card.error)}</p><button type="button" className="min-h-11 underline" onClick={card.reload}>{t('Повторить загрузку')}</button></div>}
      {editing && <ProfileEditor draft={editing.draft} part={editing.part} savedPhoto={card.value?.profile?.photo ?? null}
        onChange={draft => setEditing(value => value && { ...value, draft })} onSaved={own => { card.accept(own); close(); }} onCancel={close} />}
    </ProfileHeader>
    </div>
    <LevelCard profile={profile} saved={!!card.value?.profile} onEdit={() => edit('avatar')} />
    <CardFriends own={card.value?.profile ?? null} />
    <ProgressSection />
    <section aria-labelledby="settings-title" className="space-y-4">
      <h2 id="settings-title" className="text-2xl font-bold text-dark-green">{t('Настройки')}</h2>
      <section aria-labelledby="appearance-title" className="rounded-3xl border border-border bg-card p-6 space-y-5">
        <h3 id="appearance-title" className="text-xl font-bold">{t('Оформление')}</h3>
        <AppearancePicker />
        <AccessibilityLink />
      </section>
      <ProfileForm account={account} onSaved={onSaved} />
    </section>
    <section className="bg-card rounded-3xl border p-6 space-y-4">
      <h2 className="font-bold text-xl">{t('Безопасность аккаунта')}</h2>
      <GoogleConnection account={account} onSaved={onSaved} />
      {error && <p role="alert">{t(error)}</p>}
      <div className="flex flex-wrap gap-4">
        <button disabled={busy} className="min-h-11 text-primary underline disabled:opacity-50" onClick={() => void logout(false)}>{t('Выйти')}</button>
        <button disabled={busy} className="min-h-11 text-primary underline disabled:opacity-50" onClick={() => void logout(true)}>{t('Выйти со всех устройств')}</button>
      </div>
    </section>
  </div>;
}
