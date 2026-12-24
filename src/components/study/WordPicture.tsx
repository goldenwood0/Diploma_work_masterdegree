import { pictureOf, type Memory } from '../../content/memory';
import { useLanguage } from '../../i18n/LanguageProvider';

// The translation is always next to the picture, so the picture itself is decorative for screen readers.
export default function WordPicture({ memory, size = 'large', credit = true }: { memory?: Memory; size?: 'large' | 'medium' | 'small'; credit?: boolean }) {
  const { t } = useLanguage();
  const picture = pictureOf(memory);
  if (!picture) return null;
  const photo = picture.kind === 'photo';
  const shape = size === 'small' ? `size-14 sm:size-16 ${photo ? 'rounded-xl object-cover' : 'object-contain'}` : photo ? `aspect-4/3 w-full rounded-2xl object-cover ${size === 'medium' ? 'max-w-40 sm:max-w-64' : 'max-w-64'}` : `object-contain ${size === 'medium' ? 'size-24 sm:size-32' : 'size-32'}`;
  return <figure className="flex shrink-0 flex-col items-center gap-1">
    <img src={picture.src} alt="" loading="lazy" className={shape} />
    {credit && photo && <figcaption className="max-w-64 text-center text-xs text-muted-foreground">{t('Фото')}: <a className="underline" href={picture.source} target="_blank" rel="noreferrer">{picture.author}</a> · <a className="underline" href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a> · {t('обрезано')}</figcaption>}
  </figure>;
}
