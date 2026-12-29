import { useState } from 'react';
import { unlinkGoogle, type Account } from '../api/auth';
import { useLanguage } from '../i18n/LanguageProvider';
import GoogleButton, { useGoogleAvailable } from './GoogleButton';

export default function GoogleConnection({ account, onSaved }: { account: Account; onSaved: (account: Account) => void }) {
  const { t } = useLanguage();
  const available = useGoogleAvailable();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function unlink() {
    setBusy(true); setError('');
    try { onSaved(await unlinkGoogle()); }
    catch (err) { setError(err instanceof Error ? err.message : 'Не удалось выполнить действие.'); }
    finally { setBusy(false); }
  }
  if (!available && !account.googleEmail) return null;
  return <div className="space-y-3 border-b border-border pb-4">
    <h3 className="font-bold">{t('Вход через Google')}</h3>
    {error && <p role="alert" className="rounded-xl bg-coral/10 p-3 text-dark-green">{t(error)}</p>}
    {account.googleEmail
      ? <div className="flex flex-wrap items-center justify-between gap-x-4"><p>{t('Подключён')}: <strong className="break-all">{account.googleEmail}</strong></p>
        <button type="button" disabled={busy} className="min-h-11 text-primary underline disabled:opacity-50" onClick={() => void unlink()}>{t('Отключить Google')}</button></div>
      : <><p className="text-muted-foreground">{t('Подключите Google, чтобы входить без пароля. Прогресс и настройки останутся.')}</p>
        <GoogleButton action="link" label="Подключить Google" onError={setError} /></>}
  </div>;
}
