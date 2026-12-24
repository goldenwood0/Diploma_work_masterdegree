import { Pause, Play, SkipBack, SkipForward, Square } from 'lucide-react';
import { useSetting } from '../app/appearance';
import { useReadAloud } from '../app/readAloud';
import { useVoice } from '../app/speech';
import { useLanguage } from '../i18n/LanguageProvider';

/** Bar of the "Read aloud" mode. Uses the free voices of the device, nothing is sent to our server. */
export default function ReadAloud() {
  const [on] = useSetting('speech');
  return on === 'on' ? <Bar /> : null;
}
function Bar() {
  const { t, language } = useLanguage();
  const [rate, setRate] = useSetting('rate');
  const voice = useVoice(language);
  const reader = useReadAloud(Number(rate), language);
  const playing = reader.state === 'playing';
  const active = reader.state !== 'idle';
  const round = 'flex size-11 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-secondary';
  return <section aria-label={t('Чтение вслух')} data-no-read className="border-t border-border bg-secondary">
    <div className="page-container flex flex-wrap items-center gap-2 py-2">
      {!voice ? <p role="status">{t('На этом устройстве нет голоса для языка сайта. Добавьте его в настройках речи устройства или откройте сайт в Microsoft Edge.')}</p> : <>
        <button type="button" onClick={playing ? reader.pause : reader.play} className="flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 font-bold text-primary-foreground">
          {playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}{t(playing ? 'Пауза' : active ? 'Читать дальше' : 'Слушать')}
        </button>
        {active && <>
          <button type="button" className={round} aria-label={t('Предыдущий фрагмент')} title={t('Предыдущий фрагмент')} onClick={() => reader.move(-1)}><SkipBack size={20} aria-hidden="true" /></button>
          <button type="button" className={round} aria-label={t('Следующий фрагмент')} title={t('Следующий фрагмент')} onClick={() => reader.move(1)}><SkipForward size={20} aria-hidden="true" /></button>
          <button type="button" className={round} aria-label={t('Остановить чтение')} title={t('Остановить чтение')} onClick={reader.stop}><Square size={18} aria-hidden="true" /></button>
        </>}
        <label className="ml-auto flex items-center gap-2"><span className="max-tablet:sr-only">{t('Скорость')}</span>
          <select value={rate} onChange={event => setRate(event.target.value)} className="min-h-11 rounded-xl border border-border bg-card px-2">
            <option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option>
          </select></label>
      </>}
    </div>
  </section>;
}
