// Korean course: Hangul, sound changes, TOPIK 1 lessons, words by theme and exam practice.
// Offline content only: writes docs/ko-content/*.json, src/content/rules/ko.json, src/content/hangul.json
// and src/content/memory/ko.json; never touches the database.
// DRAFT: needs a teacher's review of Korean and ru/kk/en (Kazakh was not written by a native speaker).
// Usage (Node 22.18+, after server:build): node scripts/ko-lessons.mjs, then python scripts/ko-audio.py for new recordings
// and node scripts/import-ko-strokes.mjs for new syllables.
import { mkdir, writeFile } from 'node:fs/promises';
import { writeModule } from './lesson-kit.mjs';
import { lessonOf, recordings } from './ko/engine.mjs';
import { groups, rules } from './ko/rules.mjs';
import { themeLessons } from './ko/themes.mjs';
import { memory } from './ko/memory.mjs';
import { hangulTable } from './ko/table.mjs';
import hangul from './ko/hangul.mjs';
import sounds from './ko/sounds.mjs';
import first from './ko/topik1-module1.mjs';
import second from './ko/topik1-module2.mjs';
import third from './ko/topik1-module3.mjs';
import exam from './ko/topik1-exam.mjs';

const files = [['hangul', 'ko-hangul', hangul], ['sounds', 'ko-sounds', sounds], ['topik1-module1', 'ko-t1-first', first], ['topik1-module2', 'ko-t1-second', second],
  ['topik1-module3', 'ko-t1-third', third], ['topik1-words', 'ko-t1-words', themeLessons], ['topik1-exam', 'ko-t1-exam', exam]];
for (const [name, unit, lessons] of files) await writeModule(`docs/ko-content/${name}.json`, unit, lessons);
for (const rule of rules) if (!lessonOf[rule.id]) throw new Error(`Rule ${rule.id} is not used in any lesson`);
await mkdir('src/content/rules', { recursive: true });
await writeFile('src/content/rules/ko.json', JSON.stringify({ groups, rules: rules.map(rule => ({ ...rule, lesson: lessonOf[rule.id] })) }, null, 2) + '\n');
await writeFile('src/content/hangul.json', JSON.stringify(hangulTable) + '\n');
await writeFile('src/content/memory/ko.json', '{\n' + Object.entries(memory).map(([word, item]) => `  ${JSON.stringify(word)}: ${JSON.stringify(item)}`).join(',\n') + '\n}\n');
await writeFile('docs/ko-content/recordings.json', JSON.stringify(Object.fromEntries([...recordings].sort(([a], [b]) => a < b ? -1 : 1)), null, 1) + '\n');
console.log(`${rules.length} rules, ${recordings.size} recordings, ${Object.keys(memory).length} memory hints.`);
