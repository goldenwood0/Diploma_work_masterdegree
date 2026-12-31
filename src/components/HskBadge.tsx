import hsk2015 from '../api/hsk2015.json';
import hsk30 from '../api/hsk30.json';
import { useLanguage } from '../i18n/LanguageProvider';
import { useCourse, type HskProgram } from '../app/course';
const exact = hsk2015 as Record<string, number>;
// The list annotates some headwords: 得（助词）, 因为……所以……. Lessons teach the bare words (得, 因为, 所以),
// so index those too, with the lowest level when several headwords share one form.
const bare = new Map<string, number>();
for (const [headword, level] of Object.entries(exact)) {
  if (!/[（…]/.test(headword)) continue;
  for (const form of headword.replace(/（.*?）/g, '').split(/…+/).filter(Boolean)) bare.set(form, Math.min(bare.get(form) ?? 7, level));
}
// HSK 3.0: words of each level in one line; 7 stands for the joint levels 7–9.
const words30 = new Map(Object.entries(hsk30 as Record<string, string>).flatMap(([level, words]) => words.split(' ').map(word => [word, Number(level)] as const)));
export function hskLevel(word: string, program: HskProgram): number | undefined {
  const key = word.trim();
  if (program === 'hsk2015') return exact[key] ?? bare.get(key);
  // The new list writes some words with 儿 (面条儿) that the 2015 lessons teach without it.
  return words30.get(key) ?? words30.get(`${key}儿`);
}
export const hskLabel = (level: number, program: HskProgram) =>
  program === 'hsk2015' ? `HSK ${level} · 2015` : `HSK ${level === 7 ? '7–9' : level} · 3.0`;
export default function HskBadge({ word }: { word: string }) {
  const { t } = useLanguage();
  // The lists cover Chinese words only.
  const { language, program } = useCourse();
  if (language !== 'zh') return null;
  const level = hskLevel(word, program);
  return <span className="inline-block rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium">{level ? hskLabel(level, program) : t('HSK не указан')}</span>;
}
