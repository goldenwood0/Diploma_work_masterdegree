const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { JSDOM } = require('../outputs/quiz-test-runtime/node_modules/jsdom');
const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost' });
Object.assign(global, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
dom.window.HTMLElement.prototype.scrollIntoView = () => {};
const React = require('react');
const { createRoot } = require('react-dom/client');
function load(file, deps) {
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  const scope = { exports: {}, require: id => deps[id] ?? require(id), AbortController, window: dom.window, HTMLElement: dom.window.HTMLElement, crypto: require('node:crypto').webcrypto };
  vm.runInNewContext(code, scope); return scope.exports;
}
const empty = { __esModule: true, default: () => null };
const cards = ['你', '好'].map((hanzi, i) => ({ id: String(i), language: 'zh', version: 0, repetitions: 0, note: '', favorite: false, dueAt: '2026-10-25T12:00:00Z', content: { hanzi, pinyin: 'test', translation: { ru: `слово ${i}`, kk: 'сөз', en: 'word' } } }));
const rated = [];
const shared = {
  '../i18n/LanguageProvider': { useLanguage: () => ({ t: x => x, explanationLanguage: 'ru', language: 'ru' }) },
  '../api/client': { ApiError: Error },
  '../app/studySession': load('src/app/studySession.ts', {}),
  '../app/speech': { languageTag: x => x, play() {}, stopSound() {}, useVoice: () => false },
  '../content/memory': { useMemory: () => ({}) },
  '../content/voices': { useRecordings: () => () => undefined },
  '../components/CharacterPractice': { __esModule: true, default: ({ text }) => React.createElement('div', { 'data-writing': text }, text) },
  '../components/HskBadge': empty,
  '../components/Cognate': empty,
  '../app/course': { useCourse: () => ({ language: 'zh', lang: 'zh-CN' }) },
  '../components/StudyTimeTracker': empty,
  '../api/reviews': { loadReviews: async () => ({ cards, queue: ['0', '1'], history: [], reviewedToday: 0, remainingNew: 10, newLimit: 10, timezone: 'Asia/Qyzylorda' }), editCard: async () => {}, rateCard: async (id, { rating, version }) => { rated.push([id, rating]); return { version: version + 1, interval: rating === 'again' ? 0 : 2, repetitions: 0, dueAt: '2026-10-25T12:00:00Z' }; } },
};
const ratings = load('src/components/study/ratings.ts', {});
const inner = Object.fromEntries(Object.entries(shared).map(([key, value]) => [`../${key}`, value]));
const study = { ...inner, '../CharacterPractice': shared['../components/CharacterPractice'], '../HskBadge': empty, '../Cognate': empty, './ListenButton': empty, './MemoryHint': empty, './NativeVideos': empty, './WordPicture': empty, './MatchGame': empty, './ratings': ratings };
const StudyCard = load('src/components/study/StudyCard.tsx', study);
const StudySession = load('src/components/study/StudySession.tsx', { ...study, './StudyCard': StudyCard });
const Reviews = load('src/pages/Reviews.tsx', { ...shared, '../components/study/StudySession': StudySession, '../components/study/WordPicture': empty, '../components/study/PictureCredits': empty, '../components/study/VoiceCredits': empty, '../components/study/ratings': ratings }).default;
const button = text => [...document.querySelectorAll('button')].find(b => b.textContent.startsWith(text));
const click = text => React.act(async () => button(text).click());
(async () => {
  const root = createRoot(document.getElementById('root'));
  await React.act(async () => root.render(React.createElement(Reviews)));
  assert.ok(!document.body.textContent.includes('Asia/Qyzylorda'));
  assert.equal(document.querySelectorAll('article').length, 1, 'One card at a time');
  assert.ok(!document.body.textContent.includes('слово 0'), 'The answer is hidden');
  assert.equal(button('Хорошо'), undefined, 'No rating before the answer');
  await click('Показать ответ');
  assert.ok(document.body.textContent.includes('слово 0'));
  assert.equal(document.querySelector('[data-writing]'), null, 'Writing opens on demand');
  await React.act(async () => { const d = document.querySelector('article details'); d.open = true; d.dispatchEvent(new dom.window.Event('toggle')); });
  assert.equal(document.querySelector('[data-writing]').getAttribute('data-writing'), '你'); assert.equal(rated.length, 0);
  await click('Не знаю');
  assert.ok(document.querySelector('article').textContent.includes('好')); assert.equal(document.querySelector('[data-writing]'), null);
  await click('Показать ответ'); await click('Хорошо');
  assert.ok(document.querySelector('article').textContent.includes('你'), 'A forgotten card returns in the same session');
  await click('Показать ответ'); await click('Отлично');
  assert.deepEqual(rated, [['0', 'again'], ['1', 'good'], ['0', 'easy']]);
  assert.equal(document.querySelector('article'), null); assert.ok(document.body.textContent.includes('Готово на сегодня!'));
  await click('Мои карточки'); assert.equal(document.querySelectorAll('article').length, 2);
  await React.act(async () => root.unmount());
  console.log('PASS review session: one card, hidden answer, lazy writing, forgotten card returns, summary, card list, hidden timezone');
})().catch(e => { console.error(e); process.exitCode = 1; });
