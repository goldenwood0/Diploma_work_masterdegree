import { useEffect, useId } from 'react';
import { fonts, hanziFonts, sizes, styles, themes, useResolvedTheme, useSetting } from '../app/appearance';
import { useLanguage } from '../i18n/LanguageProvider';
import ChoiceGroup from './ChoiceGroup';

const focus = 'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary';

/** Style, brightness, fonts and text size. Each preview is drawn with the real tokens of its choice. */
export default function AppearancePicker({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const [style, setStyle] = useSetting('style');
  const [theme, setTheme] = useSetting('theme');
  const resolvedTheme = useResolvedTheme();
  const id = useId();
  return <div className="space-y-5">
    <fieldset>
      <legend className="mb-2 font-medium">{t('Стиль')}</legend>
      <div className={`grid grid-cols-2 gap-3 ${compact ? '' : 'tablet:grid-cols-4'}`}>
        {styles.map(item => <label key={item.id}
          className={`cursor-pointer overflow-hidden rounded-xl border-2 ${focus} ${style === item.id ? 'border-primary' : 'border-border hover:border-muted-foreground'}`}>
          <input type="radio" name={`${id}-style`} value={item.id} checked={style === item.id} onChange={() => setStyle(item.id)} className="sr-only" />
          <span aria-hidden="true" data-style={item.id} data-theme={resolvedTheme} className="block bg-background p-2">
            <span className="hero-pattern flex h-14 items-center justify-between rounded-lg bg-primary px-3 text-primary-foreground">
              <span lang="zh-CN" className="sc-text text-2xl font-bold">字</span>
              <span className="size-4 rounded-full bg-accent" />
            </span>
          </span>
          <span className={`flex min-h-11 items-center px-3 text-sm ${style === item.id ? 'bg-secondary font-bold' : 'font-medium'}`}>{t(item.label)}</span>
        </label>)}
      </div>
    </fieldset>
    <ChoiceGroup legend="Яркость" items={themes} value={theme} onChange={setTheme} />
    <TextSettings />
    <p className="text-sm text-muted-foreground">{t('Оформление применяется сразу и запоминается в этом браузере.')}</p>
  </div>;
}

/** Fonts and text size; also part of the accessibility page. */
export function TextSettings() {
  const { t } = useLanguage();
  const [style] = useSetting('style');
  const [font, setFont] = useSetting('font');
  const [hanzi, setHanzi] = useSetting('hanzi');
  const [size, setSize] = useSetting('size');
  useEffect(() => { window.dispatchEvent(new Event('zhpath-fonts-preview')); }, []);
  // "As in the style" shows the font of the style, whatever is chosen now.
  const own = (item: { id: string }) => item.id === 'style' ? { 'data-style': style } : {};
  return <>
    <ChoiceGroup legend="Размер текста" items={sizes} value={size} onChange={setSize}
      sample={item => <span aria-hidden="true" className="font-bold" style={{ fontSize: `${Number(item.id) / 100}em` }}>А</span>} />
    <ChoiceGroup legend="Шрифт текста" items={fonts} value={font} onChange={setFont}
      sample={item => <span aria-hidden="true" lang="kk" data-font={item.id} {...own(item)} className="font-sans text-lg">Аәғқ</span>} />
    <ChoiceGroup legend="Шрифт иероглифов, каны и хангыля" items={hanziFonts} value={hanzi} onChange={setHanzi}
      sample={item => <span aria-hidden="true" data-hanzi={item.id} {...own(item)} className="text-xl"><span lang="zh-CN" className="sc-text">汉</span><span lang="ja-JP">あ</span><span lang="ko-KR">한</span></span>} />
    <p className="rounded-xl bg-secondary p-3">{t('Так выглядит текст.')} <span lang="zh-CN" className="sc-text">你好</span> <span lang="zh-Latn">nǐ hǎo</span> · <span lang="ja-JP">こんにちは</span> · <span lang="ko-KR">안녕하세요</span></p>
  </>;
}
