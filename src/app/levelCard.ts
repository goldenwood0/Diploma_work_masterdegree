import type { CardProfile, LevelCardData } from '../api/levelCard';
import type { Language } from '../i18n/translate';
import { levelLabel } from './course';
import type { CardContent } from './levelCardImage';

export const blankProfile: CardProfile = { nickname: '', avatar: 'panda', photo: null, background: 'classic' };
export const knownWords = (card: LevelCardData) => card.courses.reduce((sum, course) => sum + course.knownWords, 0);
export const completedLessons = (card: LevelCardData) => card.courses.reduce((sum, course) => sum + course.completedLessons, 0);

export function cardContent(card: LevelCardData, profile: CardProfile, t: (key: string) => string, language: Language, unnamed = 'Ваш ник'): CardContent {
  const started = card.courses.filter(course => course.knownWords > 0 || course.completedLessons > 0);
  const courses = (started.length ? started : card.courses.slice(0, 1)).slice(0, 3);
  return {
    profile: { ...profile, nickname: profile.nickname.trim() || t(unnamed) },
    heading: t('Карточка уровня'),
    level: `${t('Уровень')} ${card.points.level}`,
    levelProgress: card.points.levelXp / card.points.nextLevelXp,
    points: `${t('Очки')}: ${card.points.xp}`,
    wordsLabel: t('слов знаю'),
    courses: courses.map(course => ({
      name: course.title[language].split(' · ')[0],
      level: course.courseLevel === null ? '' : t(levelLabel(course.language, course.courseLevel)),
      words: course.knownWords, total: course.totalWords,
      totalLabel: `${t('Слов в курсе')}: ${course.totalWords}`,
    })),
    footer: [
      { label: t('Дней в серии'), value: String(card.streak) },
      { label: t('Пройдено уроков'), value: String(completedLessons(card)) },
    ],
    // Digits read the same in all three languages.
    date: card.date.split('-').reverse().join('.'),
  };
}

export const cardLink = (token: string) => `${window.location.origin}${window.location.pathname}#/card/${token}`;

// A friend may have to sign in first; the opened card comes back after that in the same tab.
const pendingKey = 'zhpath-pending-card';
export function rememberCard(token: string) {
  try { sessionStorage.setItem(pendingKey, token); } catch { /* Private mode: the friend opens the link again. */ }
}
export function takePendingCard() {
  try { const token = sessionStorage.getItem(pendingKey); sessionStorage.removeItem(pendingKey); return token; } catch { return null; }
}
