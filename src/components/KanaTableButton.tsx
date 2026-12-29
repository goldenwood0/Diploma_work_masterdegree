import KanaTable from './KanaTable';
import SignTableButton from './SignTableButton';
import { useLanguage } from '../i18n/LanguageProvider';

/** Opens the kana table over the lesson. */
export default function KanaTableButton({ katakana = false }: { katakana?: boolean }) {
  const { t } = useLanguage();
  return <SignTableButton title={t('Таблица каны')}><KanaTable initialKatakana={katakana} /></SignTableButton>;
}
