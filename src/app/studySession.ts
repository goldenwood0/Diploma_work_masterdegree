export type StudyMode = 'mixed' | 'word' | 'meaning' | 'reading' | 'audio' | 'choice';
export type Front = Exclude<StudyMode, 'mixed'>;
// Cards in a short session opened from the home page, about five minutes.
export const shortSession = 10;
// #/reviews?start=game | short; anything else opens the usual full queue.
export function startOf(hash: string): 'game' | 'short' | null {
  const match = /\?start=(game|short)$/.exec(hash);
  return match ? match[1] as 'game' | 'short' : null;
}
type Word = { hanzi: string; pinyin: string; translation: Record<string, string> };
type StudyCard = { id: string; language: string; repetitions: number; content: Word };

// A forgotten card returns after a few others; a remembered one leaves the session.
export function advance(queue: string[], id: string, forgotten: boolean, gap = 3): string[] {
  const rest = queue.filter(other => other !== id);
  if (forgotten) rest.splice(Math.min(gap, rest.length), 0, id);
  return rest;
}

const recall: Front[] = ['word', 'choice', 'meaning', 'audio'];
// Mixed mode asks the same word in a new way at each repetition. What cannot be asked falls back to the word itself.
export function frontOf(card: StudyCard, mode: StudyMode, can: { choice: boolean; audio: boolean }): Front {
  const front = mode === 'mixed' ? recall[card.repetitions % recall.length] : mode;
  if ((front === 'choice' && !can.choice) || (mode === 'mixed' && front === 'audio' && !can.audio)) return 'word';
  return front;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
  return result;
}
// Words of the same language whose spelling and translation both differ, so only one answer is right.
function distinct<T extends StudyCard>(first: T[], cards: T[], lang: string): T[] {
  const result = [...first];
  for (const card of cards) if (result.every(other => other.language === card.language && other.content.hanzi !== card.content.hanzi && other.content.translation[lang] !== card.content.translation[lang])) result.push(card);
  return result;
}
export function choicesFor<T extends StudyCard>(card: T, cards: T[], lang: string, random = Math.random): T[] {
  const options = distinct([card], shuffle(cards, random), lang).slice(0, 4);
  return options.length < 4 ? [] : shuffle(options, random);
}
export function pairsFor<T extends StudyCard>(preferred: T[], cards: T[], lang: string, random = Math.random): { words: T[]; meanings: T[] } {
  const words = distinct([], [...shuffle(preferred, random), ...shuffle(cards, random)], lang).slice(0, 5);
  return { words: shuffle(words, random), meanings: shuffle(words, random) };
}
