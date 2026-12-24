// Runs before rendering so a saved look does not flash the default page.
// Two independent choices: brightness (data-theme) and style (data-style, see src/themes.css).
(() => {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const settings = {
    theme: { key: 'zhpath-theme', event: 'zhpath-theme-change', values: ['system', 'light', 'dark'] },
    style: { key: 'zhpath-style', event: 'zhpath-style-change', values: ['jade', 'ink', 'indigo', 'sakura'] },
  };
  // The first value of each list is the default.
  const clean = ({ values }, value) => (values.includes(value) ? value : values[0]);
  const apply = () => {
    const theme = settings.theme.value;
    const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
    root.dataset.theme = resolved;
    root.dataset.themePreference = theme;
    root.dataset.style = settings.style.value;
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
  media.addEventListener('change', apply);
  apply();
})();
