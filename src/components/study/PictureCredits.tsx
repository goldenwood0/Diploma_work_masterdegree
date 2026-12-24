import images from '../../content/memory/images.json';
import { useLanguage } from '../../i18n/LanguageProvider';

const photos = (Object.values(images) as { kind: string; author?: string; source?: string }[]).filter(image => image.kind === 'photo');
// Small pictures have no caption, so pages that show them carry the full list of authors.
export default function PictureCredits() {
  const { t } = useLanguage();
  return <details className="text-sm text-muted-foreground"><summary className="cursor-pointer py-2.5">{t('Авторы фото и рисунков')}</summary>
    <p>{t('Рисунки')}: <a className="underline" href="https://github.com/microsoft/fluentui-emoji" target="_blank" rel="noreferrer">Microsoft Fluent Emoji</a>, MIT. {t('Фото')}: Flickr / Open Images, <a className="underline" href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a>, {t('обрезано')}:</p>
    <p className="wrap-anywhere">{photos.map((photo, index) => <span key={photo.source}>{index > 0 && ', '}<a className="underline" href={photo.source} target="_blank" rel="noreferrer">{photo.author}</a></span>)}</p>
  </details>;
}
