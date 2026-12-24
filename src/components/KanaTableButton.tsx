import { useRef, useState } from 'react';
import { Table2, X } from 'lucide-react';
import KanaTable from './KanaTable';
import { useLanguage } from '../i18n/LanguageProvider';

/** Opens the kana table over the lesson, so the learner does not lose the place. */
export default function KanaTableButton({ katakana = false }: { katakana?: boolean }) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" onClick={() => { setOpen(true); dialog.current?.showModal(); }}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary px-4 font-bold text-primary hover:bg-secondary"><Table2 size={20} aria-hidden="true" />{t('Таблица каны')}</button>
    <dialog ref={dialog} aria-label={t('Таблица каны')} onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      className="m-auto max-h-[90dvh] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-border bg-background p-0 text-foreground backdrop:bg-black/60">
      {open && <div className="px-4 pb-6 sm:px-6">
        <div className="sticky top-0 z-10 -mx-4 mb-4 flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-2 sm:-mx-6 sm:px-6">
          <h2 className="text-2xl font-bold text-dark-green">{t('Таблица каны')}</h2>
          <button type="button" aria-label={t('Закрыть')} onClick={() => dialog.current?.close()} className="flex size-11 items-center justify-center rounded-xl hover:bg-secondary"><X size={24} aria-hidden="true" /></button>
        </div>
        <KanaTable initialKatakana={katakana} />
      </div>}
    </dialog>
  </>;
}
