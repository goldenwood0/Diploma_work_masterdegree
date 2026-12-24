import { Check, Copy, Link2 } from 'lucide-react';
import { useState } from 'react';
import { ApiError } from '../api/client';
import { setCardLink } from '../api/levelCard';
import { cardLink } from '../app/levelCard';
import { useLanguage } from '../i18n/LanguageProvider';

export default function CardLink({ token, onChange }: { token: string | null; onChange: (token: string | null) => void }) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  async function toggle(on: boolean) {
    setBusy(true); setError(''); setCopied(false);
    try { onChange(await setCardLink(on)); }
    catch (err) { setError(err instanceof ApiError ? err.message : 'Не удалось изменить ссылку.'); }
    finally { setBusy(false); }
  }
  async function copy() {
    if (!token) return;
    setError('');
    try { await navigator.clipboard.writeText(cardLink(token)); setCopied(true); }
    catch { setError('Не удалось скопировать. Выделите ссылку и скопируйте вручную.'); }
  }
  const button = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border px-5 font-bold text-dark-green hover:bg-secondary disabled:opacity-50';
  return <div className="space-y-3 border-t border-border pt-4">
    <h3 className="font-bold">{t('Ссылка для друга')}</h3>
    {token ? <>
      <input readOnly aria-label={t('Ссылка для друга')} value={cardLink(token)} onFocus={event => event.target.select()} className="w-full rounded-xl border border-border bg-background p-3 text-sm" />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={button} onClick={() => void copy()}>{copied ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}{t(copied ? 'Скопировано' : 'Скопировать')}</button>
        <button type="button" disabled={busy} className="min-h-11 underline disabled:opacity-50" onClick={() => void toggle(false)}>{t('Отключить ссылку')}</button>
      </div>
      <p className="text-sm text-muted-foreground">{t('Карточку увидит любой, у кого есть ссылка. После отключения она перестанет открываться.')}</p>
    </> : <>
      <p className="text-sm text-muted-foreground">{t('Друг откроет вашу карточку, сравнит её со своей и сможет соревноваться с вами.')}</p>
      <button type="button" disabled={busy} className={button} onClick={() => void toggle(true)}><Link2 size={20} aria-hidden="true" />{t('Создать ссылку')}</button>
    </>}
    <p role="status" className="sr-only">{copied ? t('Скопировано') : ''}</p>
    {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-danger">{t(error)}</p>}
  </div>;
}
