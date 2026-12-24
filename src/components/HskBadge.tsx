import levels from '../api/hsk2015.json';
import { useLanguage } from '../i18n/LanguageProvider';
import { useCourse } from '../app/course';
const exact = levels as Record<string, number>;
// The list annotates some headwords: 得（助词）, 因为……所以……. Lessons teach the bare words (得, 因为, 所以),
// so index those too, with the lowest level when several headwords share one form.
const bare = new Map<string, number>();
for (const [headword, level] of Object.entries(exact)) {
  if (!/[（…]/.test(headword)) continue;
  for (const form of headword.replace(/（.*?）/g, '').split(/…+/).filter(Boolean)) bare.set(form, Math.min(bare.get(form) ?? 7, level));
}
export function hskLevel(word: string): number | undefined {
  const key = word.trim();
  return exact[key] ?? bare.get(key);
}
export default function HskBadge({ word }: { word: string }) {
  const { t } = useLanguage();
  // The list covers Chinese words only.
  const { language } = useCourse();
  if (language !== 'zh') return null;
  const level = hskLevel(word);
  return <span className="inline-block rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium">{level ? `HSK ${level} · 2015` : t('HSK не указан')}</span>;
}
