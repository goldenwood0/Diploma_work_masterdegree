import { BadRequestException } from '@nestjs/common';

// Screens names and nicknames for obscene words in Russian, Kazakh and English.
// Works on word shapes, not on a list of exact words: look-alike letters, digits, transliteration, stars,
// repeated letters and letters written apart are undone first. Roots are tied to the start of a word or to
// known prefixes, because the same letters occur in ordinary names (Глеб, Себастьян, Fukuda, Yoshitaka, Huy).

const kazakh: Record<string, string> = { қ: 'к', ә: 'а', ө: 'о', ұ: 'у', ү: 'у', ғ: 'г', ң: 'н', і: 'и', һ: 'х', ё: 'е', є: 'е', ї: 'и' };
// Latin letters and digits that look like Cyrillic ones: xyй, cyka, е6лан.
const lookalike: Record<string, string> = { a: 'а', b: 'б', c: 'с', e: 'е', h: 'н', k: 'к', m: 'м', n: 'п', o: 'о', p: 'р', r: 'г', t: 'т', u: 'и', x: 'х', y: 'у', i: 'и', l: 'л', d: 'д', g: 'д', s: 'с', z: 'з', '0': 'о', '1': 'и', '3': 'з', '4': 'ч', '6': 'б', '8': 'в', '9': 'я', '@': 'а', '!': 'и', '$': 'с', '|': 'л' };
const digraphs: Array<[RegExp, string]> = [[/shch|sch/g, 'щ'], [/zh/g, 'ж'], [/kh/g, 'х'], [/ch/g, 'ч'], [/sh/g, 'ш'], [/ts/g, 'ц'], [/y[ao]|j[ao]/g, 'я'], [/yu|ju/g, 'ю'], [/y[e]|j[e]/g, 'е']];
const sounds: Record<string, string> = { a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'х', y: 'й', z: 'з', '0': 'о', '1': 'и', '3': 'е', '4': 'а', '6': 'б', '@': 'а', '!': 'и', '$': 'с' };
const leet: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '!': 'i', '$': 's' };
const mapped = (word: string, table: Record<string, string>) => [...word].map(char => table[char] ?? char).join('');

// Any spelling, including transliteration.
const russian = [
  /^(?:за|на|вы|у|до|по|про|при|пере|недо|ни|ра[зс][ъь]?|от[ъь]?|об[ъь]|под[ъь]?|в[ъь]|с[ъь]|из[ъь]?|долбо|далбо|долба|далба|дол|мозго|ско[тд]о|зае?)?[йь]?еб(?:а(?!нкс|р|с)|ас[кп]|л(?!е)|у(?!бек|р|с)|и(?!с|на|ко|зу|хар|$)|ы|о[мкт]|н(?:у|и|ы|а|я|ут)|ш|ск|$)/,
  /[аеиоуыэюя]еб(?:ан[аоуыи]?|ат|л[аоиу]|уч)/,
  /^(?:д[ао]л[бп][ао])?й[ое]б/, /^(?:д[ао]л[бп][ао])[йь]?[ео]б/,
  /п[ие]зд/, /^(?:вы)?бля(?:д|т|$)/, /^блядь?/, /^бл[еэ]ат/,
  /ху[йие]?(?:сос|лан|плет)/, /^(?:на|по|о|до|ни|за|а|от|ра[зс])ху(?:й|и|е|я|л)/, /^ху[йие](?:л[оаи]|н[яеию]$|в|т[ао]|к|с|щ|ч)/,
  /^муд(?:ак|ач|ил[аоы]|о(?:з|е))/, /^пид[аоеы]?р(?!с)/, /^п[еи]дик/, /^п[еи]д[ие]р[аи]ст/, /^педрил/,
  /^г[ао]в(?:н[оаю]|ен)/, /^жоп/, /^залуп/, /^(?:за|по|на|по?д)?дроч/, /^шлю[хш]/, /^шалав/, /^г[ао]ндон/, /^ублюд/, /^мразот/,
  /^су(?:ка|чк[аи]|чара)$/, /^чмо(?:шник)?$/, /^(?:на|по|о)хер/, /^херн[яюе]/, /^хер(?:ов.*|ач.*)$/, /^(?:за|на|об|у)?сра(?:н|ть|к)/,
  /^(?:за|от|вы)?трах(?:а|н)/, /^ниг[г]?(?:ер$|га)/, /^гитлер/, /^порн(?:о|ух)/, /^ф[ау]к(?:$|ю|инг|ер)/, /^манд(?:авош|ень)/, /^минет/, /^проститут/,
  /^кот[аи]к?бас/, /^сикт(?:и|ы)р/, /^сиг[еиы](?:й|л)/, /^ж[аея]леп/, /^каншык/, /^амын(?:а|ды)(?!й|л)/, /^шешен(?:ди|ни|нин|с)/,
];
// Only when written with Cyrillic letters: in Latin these are real names or words (Huy, Hui, Manda, Suki, Kotak).
const cyrillicOnly = [/ху[йи](?!с?[аио]н)/, /^ху[яею]/, /^суки$/, /^хер$/, /^манда$/, /^котак/, /^кутак/];
const kazakhOnly = [/^көт(?:$|і|бас|ке|ің)/, /^боқ(?:$|та|бас|та?н)/, /^қотақ/];
const english = [
  /fuck/, /^f+[uv]?c+k/, /phuck/, /^fuk(?:k|er|ing|you)/, /^(?:bull)?shit(?:s|ty|head|face|bag)?$/, /^cunt/, /bitch/, /^whore/, /^sluts?$/,
  /^dick(?:head|s$|sucker)/, /cocksuck/, /^as+hole/, /^pus+y/, /^penis/, /^vagina/, /^dildo/, /^fag+ots?$/, /^fag$/, /n[i]gg(?:er|a|uh)/,
  /^wank(?:er|s)?$/, /^bastard/, /^retard/, /^rapist/, /^porn(?:o.*|hub|star)?$/, /motherf/, /^hitler/, /^qotaq/, /^siktir/, /^cum$/, /^blowjob/, /^milf$/,
];

// "х*й": a star stands for a letter, most often a vowel.
function withoutStars(word: string) {
  let words = [word];
  for (let i = 0; i < 2; i++) words = words.flatMap(item => item.includes('*') ? [...'аеиоуйяaeiou', ''].map(letter => item.replace('*', letter)) : [item]);
  return words.map(item => item.replaceAll('*', ''));
}
function tokens(value: string) {
  const text = value.normalize('NFKC').replace(/\p{Cf}/gu, '')
    .replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').toLowerCase()
    // Accents hide letters, but й is a letter of its own.
    .replace(/[^\u0430-\u04ff]/gu, char => char.normalize('NFKD').replace(/\p{M}/gu, ''));
  const words = text.split(/\s+/).flatMap(part => {
    const clean = part.replace(/^[^\p{L}\p{N}@$]+|[^\p{L}\p{N}@$*]+$/gu, '');
    // One word cut by dots or dashes counts both in parts and whole.
    const parts = clean.split(/[^\p{L}\p{N}@!$|*]+/u);
    return parts.length > 1 ? [...parts, parts.join('')] : parts;
  }).filter(Boolean);
  const apart = text.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  for (let start = 0; start < apart.length; start++) {
    let end = start;
    while (end < apart.length && apart[end].length === 1) end++;
    if (end - start >= 3) words.push(apart.slice(start, end).join(''));
    start = Math.max(start, end - 1);
  }
  return words;
}
const matches = (patterns: RegExp[], word: string) => {
  const single = word.replace(/(.)\1+/gu, '$1');
  return patterns.some(pattern => pattern.test(word) || pattern.test(single));
};

export function isOffensiveName(value: string): boolean {
  if (/3[.,]?14\s*[зz][дd]/iu.test(value)) return true;
  // The capital in the middle may only be decoration (хУй), so the unsplit word is read too.
  return [...new Set([...tokens(value), ...tokens(value.toLowerCase())])].flatMap(withoutStars).some(word => {
    if (/[\u0400-\u04ff]/.test(word)) {
      const plain = mapped(mapped(word, kazakh), lookalike);
      return matches(kazakhOnly, word) || matches(russian, plain) || matches(cyrillicOnly, plain);
    }
    if (!/[a-z]/.test(word)) return false;
    const phonetic = mapped(digraphs.reduce((text, [from, to]) => text.replace(from, to), word), sounds);
    return matches(english, mapped(word, leet)) || matches(russian, phonetic) || /^(?:cy[kч]a|xy[uйi]|xye[cv].*|n[uи]3d.*|6l.?a(?:d|t).*)$/.test(word);
  });
}

export const offensiveNameMessage = 'Такое имя не подходит: в нём есть грубое слово. Выберите другое.';
export function checkName(value: string) {
  if (isOffensiveName(value)) throw new BadRequestException(offensiveNameMessage);
}

// Names saved before this check stay in the database; their owners are asked to choose another one.
export const withNameCheck = <T extends { name: string }>(user: T) => ({ ...user, nameNeedsChange: isOffensiveName(user.name) });
