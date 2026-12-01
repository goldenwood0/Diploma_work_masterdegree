// Рендерит схемы диссертации из docs/thesis/diagrams/*.html в output/thesis-img/*.png (Playwright).
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const root = path.resolve(__dirname, '..'); const out = path.join(root, 'output', 'thesis-img'); fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(); const page = await browser.newPage({ deviceScaleFactor: 2 });
  for (const name of ['arch', 'er', 'tutor']) {
    await page.goto('file://' + path.join(root, 'docs', 'thesis', 'diagrams', name + '.html'));
    await page.locator('.wrap').screenshot({ path: path.join(out, name + '.png') });
  }
  await browser.close();
})();
