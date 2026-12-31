import { useEffect, useState } from 'react';
import { saveHskProgram, type Account } from '../api/auth';
import { useCourse, type HskProgram } from '../app/course';
import { useLanguage } from '../i18n/LanguageProvider';
import HskProgramPicker from './HskProgramPicker';

// The page is loaded again for the new program: the focus goes back to the choice, not to the top of the page.
let switched = false;

/** The choice above the catalog: saved at once. */
export default function HskProgramSwitch({ onSwitched }: { onSwitched: (account: Account) => void }) {
  const { t } = useLanguage();
  const { program } = useCourse();
  const [restore] = useState(switched);
  useEffect(() => { switched = false; }, []);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function change(next: HskProgram) {
    if (busy || next === program) return;
    setBusy(true); setFailed(false);
    try { const account = await saveHskProgram(next); switched = true; onSwitched(account); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  }
  return <div className="space-y-2">
    <HskProgramPicker value={program} onChange={next => void change(next)} disabled={busy} autoFocus={restore} />
    {failed && <p role="alert">{t('Не удалось сменить программу. Попробуйте ещё раз.')}</p>}
  </div>;
}
