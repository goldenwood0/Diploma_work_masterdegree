import { useEffect, useRef } from 'react';
import type { Screen } from '../app/routes';
import { useLanguage } from '../i18n/LanguageProvider';

const titles: Partial<Record<Screen | 'not-found', string>> = {
  dashboard: 'Главная', catalog: 'Курсы', intro: 'О языке', lesson: 'Урок', profile: 'Профиль', card: 'Карточка друга',
  dictionary: 'Словарь', rules: 'Правила', kana: 'Таблица каны', hangul: 'Таблица хангыля', accessibility: 'Специальные возможности', reviews: 'Повторение',
  content: 'Управление уроками', users: 'Пользователи и роли', media: 'Медиатека', login: 'Войти', register: 'Создать аккаунт',
  forgotPassword: 'Восстановить доступ', resetPassword: 'Новый пароль', verifyEmail: 'Подтверждение email',
  resendVerification: 'Письмо подтверждения', 'not-found': 'Страница не найдена',
};

const content = () => document.getElementById('content');

/** First stop of the Tab key. Not a hash link: the hash is the address of the page. */
export function SkipLink() {
  const { t } = useLanguage();
  return <button type="button" className="skip-link" onClick={() => { content()?.focus(); content()?.scrollIntoView(); }}>{t('Перейти к содержанию')}</button>;
}

/** The title names the page, and after a transition a screen reader starts from the new page. */
export function usePageFocus(screen: Screen | 'not-found' | null, slug: string) {
  const { t } = useLanguage();
  const name = screen && titles[screen];
  const title = screen && (name ? `${t(name)} — ZhPath` : 'ZhPath');
  useEffect(() => { if (title) document.title = title; }, [title]);
  const shown = useRef<string | null>(null);
  useEffect(() => {
    if (!screen) return;
    const page = `${screen}:${screen === 'lesson' ? slug : ''}`;
    // The first page keeps the default order: the skip link is the first stop.
    if (shown.current !== null && shown.current !== page && !content()?.contains(document.activeElement)) content()?.focus({ preventScroll: true });
    shown.current = page;
  }, [screen, slug]);
}
