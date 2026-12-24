import { useState, type FormEvent } from 'react';
import { authAction, saveName, type Account } from '../api/auth';
import { ApiError } from '../api/client';
import { useLanguage } from '../i18n/LanguageProvider';

// For accounts named before names were checked.
export default function NameChange({ onSaved, onSignedOut }: { onSaved: (account: Account) => void; onSignedOut: () => Promise<void> }) {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run(action: () => Promise<void>, fallback: string) {
    setBusy(true); setError('');
    try { await action(); }
    catch (err) { setError(err instanceof ApiError ? err.message : fallback); setBusy(false); }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!busy) void run(async () => onSaved(await saveName(name.trim())), 'Не удалось сохранить имя.');
  }
  return <main className="mx-auto max-w-xl px-4 py-10">
    <form onSubmit={submit} className="space-y-5 rounded-3xl border border-border bg-card p-6 tablet:p-8">
      <h1 className="text-2xl font-bold">{t('Выберите другое имя')}</h1>
      <p>{t('На сайте появилась проверка имён, и ваше имя её не прошло: в нём есть грубое слово. Напишите другое имя и продолжайте учиться. Уроки, слова и очки сохранятся.')}</p>
      <label className="block font-medium">{t('Новое имя')}
        <input required maxLength={80} autoComplete="nickname" value={name} onChange={event => setName(event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-background p-3" />
      </label>
      {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-danger">{t(error)}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={busy} className="min-h-12 rounded-xl bg-primary px-5 font-bold text-primary-foreground disabled:opacity-50">{t(busy ? 'Сохранение…' : 'Сохранить')}</button>
        <button type="button" disabled={busy} className="min-h-11 underline disabled:opacity-50" onClick={() => void run(async () => { await authAction('logout'); await onSignedOut(); }, 'Не удалось выйти. Попробуйте ещё раз.')}>{t('Выйти')}</button>
      </div>
    </form>
  </main>;
}
