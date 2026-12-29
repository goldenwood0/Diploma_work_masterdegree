// Runs before rendering so a saved look does not flash the default page.
// Independent choices: brightness (data-theme), style (data-style, see src/themes.css), fonts, text size
// and the accessibility modes (see src/accessibility.css). Everything stays in this browser.
(() => {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const settings = {
    theme: { key: 'zhpath-theme', event: 'zhpath-theme-change', values: ['system', 'light', 'dark'] },
    style: { key: 'zhpath-style', event: 'zhpath-style-change', values: ['jade', 'ink', 'indigo', 'sakura'] },
    font: { key: 'zhpath-font', event: 'zhpath-font-change', values: ['style', 'plain', 'clear', 'book', 'casual'] },
    hanzi: { key: 'zhpath-hanzi', event: 'zhpath-hanzi-change', values: ['style', 'print', 'book', 'brush'] },
    size: { key: 'zhpath-size', event: 'zhpath-size-change', values: ['100', '115', '130', '150'] },
    contrast: { key: 'zhpath-contrast', event: 'zhpath-contrast-change', values: ['off', 'on'] },
    reading: { key: 'zhpath-reading', event: 'zhpath-reading-change', values: ['off', 'on'] },
    simple: { key: 'zhpath-simple', event: 'zhpath-simple-change', values: ['off', 'on'] },
    speech: { key: 'zhpath-speech', event: 'zhpath-speech-change', values: ['off', 'on'] },
    rate: { key: 'zhpath-rate', event: 'zhpath-rate-change', values: ['1', '0.75', '1.25'] },
  };
  // Fonts that are only needed after a choice are not loaded for everyone.
  const extraFonts = {
    'font:clear': 'Fira+Sans:wght@400;500;700',
    'font:casual': 'Balsamiq+Sans:wght@400;700',
    'hanzi:brush': 'Ma+Shan+Zheng&family=Klee+One:wght@400;600&family=Gaegu:wght@400;700',
  };
  const loaded = new Set();
  const loadFont = id => {
    if (!extraFonts[id] || loaded.has(id)) return;
    loaded.add(id);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${extraFonts[id]}&display=swap`;
    document.head.append(link);
  };
  // The first value of each list is the default.
  const clean = ({ values }, value) => (values.includes(value) ? value : values[0]);
  const apply = () => {
    const theme = settings.theme.value;
    const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
    root.dataset.theme = resolved;
    root.dataset.themePreference = theme;
    for (const [name, setting] of Object.entries(settings)) {
      if (name !== 'theme') root.dataset[name] = setting.value;
      loadFont(`${name}:${setting.value}`);
    }
    root.style.colorScheme = resolved;
    window.dispatchEvent(new Event('zhpath-theme-applied'));
  };
  for (const setting of Object.values(settings)) {
    let saved = null;
    try { saved = localStorage.getItem(setting.key); } catch {}
    setting.value = clean(setting, saved);
    window.addEventListener(setting.event, event => {
      if (!setting.values.includes(event.detail)) return;
      setting.value = event.detail;
      try { localStorage.setItem(setting.key, setting.value); } catch {}
      apply();
    });
  }
  window.addEventListener('storage', event => {
    // key === null means the whole storage was cleared.
    const changed = Object.values(settings).filter(({ key }) => event.key === key || event.key === null);
    if (!changed.length) return;
    for (const setting of changed) setting.value = clean(setting, event.newValue);
    apply();
  });
  // The font picker shows every font in its own letters.
  window.addEventListener('zhpath-fonts-preview', () => Object.keys(extraFonts).forEach(loadFont));
  media.addEventListener('change', apply);
  apply();
})();
