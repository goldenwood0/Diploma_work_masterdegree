// Accessibility modes and fonts: saved choices, text contrast of every mode, and what "Read aloud" speaks.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const ts = require('typescript');

// 1. public/theme.js keeps every choice apart from the others.
const theme = fs.readFileSync('public/theme.js', 'utf8');
function setup(saved = {}) {
  const events = {}, links = [], root = { dataset: {}, style: {} };
  const window = { matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener: (name, f) => { events[name] = f; }, dispatchEvent() {} };
  const document = { documentElement: root, createElement: () => ({}), head: { append: link => links.push(link.href) } };
  vm.runInNewContext(theme, { window, document, Event: class {}, localStorage: { getItem: key => saved[key] ?? null, setItem: (key, value) => { saved[key] = value; } } });
  return { data: root.dataset, links, saved, set: (name, detail) => events[`zhpath-${name}-change`]({ detail }), event: (name, value) => events[name](value) };
}
let page = setup();
for (const mode of ['contrast', 'reading', 'simple', 'speech']) assert.equal(page.data[mode], 'off');
assert.deepEqual([page.data.font, page.data.hanzi, page.data.size, page.data.rate], ['style', 'style', '100', '1']);
assert.equal(page.links.length, 0, 'optional fonts must not load by default');
page.set('contrast', 'on'); page.set('reading', 'on'); page.set('size', '150');
assert.deepEqual([page.data.contrast, page.data.reading, page.data.simple, page.data.size, page.data.style], ['on', 'on', 'off', '150', 'jade']);
page.set('size', '999'); assert.equal(page.data.size, '150');
page.set('font', 'clear'); page.set('font', 'plain'); page.set('font', 'clear');
assert.equal(page.links.length, 1, 'a font loads once');
page.event('zhpath-fonts-preview'); assert.equal(page.links.length, 3);
assert.equal(setup(page.saved).data.contrast, 'on', 'the choice is lost after a reload');
page.event('storage', { key: null, newValue: null }); assert.equal(page.data.contrast, 'off');

// 2. The picker offers exactly the values theme.js accepts.
function load(file, require = () => ({})) {
  const scope = { exports: {}, require };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, scope);
  return scope.exports;
}
const appearance = load('src/app/appearance.ts');
for (const [name, items] of [['font', appearance.fonts], ['hanzi', appearance.hanziFonts], ['size', appearance.sizes]])
  assert.deepEqual([...items].map(item => item.id), theme.match(new RegExp(`'zhpath-${name}-change', values: \\[(.*?)\\]`))[1].match(/\w+/g), name);

// 3. Contrast: at least 7:1 (WCAG AAA) in the high contrast mode, 4.5:1 (AA) on the calm background of the reading mode.
const css = { themes: fs.readFileSync('src/themes.css', 'utf8'), modes: fs.readFileSync('src/accessibility.css', 'utf8') };
function palette(source, selector) {
  const start = source.indexOf(`\n${selector} {`); assert.ok(start >= 0, `no block ${selector}`);
  return Object.fromEntries([...source.slice(start, source.indexOf('\n}', start)).matchAll(/--color-([\w-]+): #(\w{6});/g)].map(m => [m[1], m[2]]));
}
const luminance = hex => { const [r, g, b] = hex.match(/\w\w/g).map(x => parseInt(x, 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return r * .2126 + g * .7152 + b * .0722; };
const contrast = (x, y) => { const a = luminance(x), b = luminance(y); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
const pairs = [...['background', 'card', 'secondary', 'muted'].flatMap(bg => ['foreground', 'dark-green', 'muted-foreground', 'primary'].map(fg => [fg, bg])),
  ['primary-foreground', 'primary'], ['primary-accent', 'primary'], ['accent-foreground', 'accent'], ['danger', 'danger-soft'], ['danger', 'card']];
function check(name, colors, minimum) {
  const worst = pairs.map(([fg, bg]) => [contrast(colors[fg], colors[bg]), `${fg} on ${bg}`]).sort((a, b) => a[0] - b[0])[0];
  assert.ok(worst[0] >= minimum, `${name}: ${worst[1]} is ${worst[0].toFixed(2)}, needs ${minimum}`);
  console.log(`${name}: lowest ${worst[0].toFixed(2)} (${worst[1]})`);
}
const light = palette(css.modes, ':root[data-contrast="on"][data-theme="light"]');
assert.deepEqual(Object.keys(light).sort(), Object.keys(palette(css.themes, '[data-style="jade"]')).sort(), 'incomplete high contrast palette');
check('contrast light', light, 7);
check('contrast dark', { ...light, ...palette(css.modes, ':root[data-contrast="on"][data-theme="dark"]') }, 7);
for (const { id } of appearance.styles)
  check(`reading ${id}`, { ...palette(css.themes, `[data-style="${id}"]`), ...palette(css.modes, ':root[data-reading="on"][data-theme="light"][data-contrast="off"]') }, 4.5);

// 4. Read aloud: voices change with the language, transcription is not repeated, long text is cut at words.
const { splitText, joinParts } = load('src/app/readAloud.ts');
const plain = value => JSON.parse(JSON.stringify(value));
assert.deepEqual(plain(splitText('Привет.  Это урок!\n—')), ['Привет.', 'Это урок!']);
assert.deepEqual(plain(splitText('你好！再见。')), ['你好！', '再见。']);
const long = 'слово '.repeat(100).trim();
assert.ok(splitText(long).every(piece => piece.length <= 180 && !piece.startsWith(' ')));
assert.equal(splitText(long).join(' '), long);
assert.deepEqual(plain(splitText('字'.repeat(400))).map(piece => piece.length), [180, 180, 40]);
assert.deepEqual(plain(joinParts([{ text: 'Слово ', lang: 'ru' }, { text: '1', lang: 'ru' }, { text: '你好', lang: 'zh-CN' }, { text: 'nǐ hǎo', lang: 'zh-Latn' }, { text: ' — ', lang: 'ru' }])),
  [{ text: 'Слово 1', lang: 'ru' }, { text: '你好', lang: 'zh-CN' }]);
console.log('PASS accessibility: saved choices, fonts on demand, mode contrast, read aloud text');
