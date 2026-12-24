import { useId } from 'react';
import { useSetting } from '../app/appearance';
import { useLanguage } from '../i18n/LanguageProvider';

// The names say what changes on the screen. They never name a diagnosis.
const modes = [
  { id: 'contrast', label: 'Крупно и контрастно', text: 'Крупный текст, чёрный на белом или белый на чёрном, заметные рамки и подчёркнутые ссылки.' },
  { id: 'speech', label: 'Чтение вслух', text: 'Вверху страницы появится кнопка «Слушать»: сайт прочитает страницу и покажет, где читает.' },
  { id: 'reading', label: 'Удобное чтение', text: 'Когда буквы путаются или прыгают: простой шрифт, больше места между буквами и строками, спокойный фон.' },
  { id: 'simple', label: 'Простой экран', text: 'Одно слово и одно дело за раз. Лишнее скрыто.' },
] as const;

function Mode({ id, label, text }: (typeof modes)[number]) {
  const { t } = useLanguage();
  const [value, set] = useSetting(id);
  const hint = useId();
  const on = value === 'on';
  return <label className={`flex cursor-pointer items-start gap-4 rounded-xl border-2 p-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary ${on ? 'border-primary bg-secondary' : 'border-border hover:bg-secondary'}`}>
    <input type="checkbox" role="switch" checked={on} aria-describedby={hint} onChange={event => set(event.target.checked ? 'on' : 'off')} className="mt-1 size-6 shrink-0 accent-primary" />
    <span className="min-w-0"><span className="block text-lg font-bold">{t(label)}</span><span id={hint} className="block text-muted-foreground">{t(text)}</span></span>
  </label>;
}

export default function AccessibilityPicker() {
  return <div className="grid gap-3 tablet:grid-cols-2">{modes.map(mode => <Mode key={mode.id} {...mode} />)}</div>;
}
