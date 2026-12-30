// Photographs site/screens.mjs into docs/prd/images. Run it after changing a screen: node site/shots.mjs
// Needs Chrome and playwright-core on the machine (set PLAYWRIGHT to its folder if it is not installed here).
// The site build needs neither: the pictures are committed.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PHONE, WIDE } from './screens.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright-core');
const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, '../docs/prd/images');
mkdirSync(dir, { recursive: true });

const data = (type, file) => `data:${type};base64,${readFileSync(file).toString('base64')}`;
const font = join(here, '../node_modules/@fontsource/ibm-plex-sans-arabic');
const faces = ['400', '700'].map((w) => readFileSync(join(font, `${w}.css`), 'utf8')
  .replace(/url\(\.\/(files\/[^)]+\.woff2)\)/g, (_, f) => `url(${data('font/woff2', join(font, f))})`)).join('');
const css = faces + readFileSync(join(here, 'screens.css'), 'utf8');
const html = (body, cls) => `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>${css}</style><body class="${cls}">${body
  .replace(/photos\/(\w+)\.webp/g, (_, n) => data('image/webp', join(here, 'photos', `${n}.webp`)))}</body></html>`;

const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext({ viewport: { width: 1400, height: 1600 }, deviceScaleFactor: 2 })).newPage();
let count = 0;
const shoot = async (file, body, cls = '') => {
  await page.setContent(html(body, cls));
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  // Text pushed out of the picture is the commonest mistake, so it is reported.
  const cut = await page.evaluate(() => {
    const box = document.body.firstElementChild.getBoundingClientRect();
    return [...document.querySelectorAll('body *')].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width && !e.closest('svg') && (r.left < box.left - 1 || r.right > box.right + 1);
    }).map((e) => e.textContent.trim().slice(0, 30)).slice(0, 3);
  });
  if (cut.length) console.warn(`${file}: outside the picture: ${cut.join(' | ')}`);
  const png = await page.locator('body > div').screenshot({ omitBackground: true });
  const webp = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.86).split(',')[1];
  }, png.toString('base64'));
  writeFileSync(join(dir, `${file}.webp`), Buffer.from(webp, 'base64'));
  count += 1;
};
for (const [name, body] of Object.entries(PHONE)) await shoot(name, body);
for (const [name, body] of Object.entries(WIDE)) {
  await shoot(name, body);
  await shoot(`${name}-m`, body, 'm'); // the same screen on a phone
}
await browser.close();
console.log(`Saved ${count} pictures to docs/prd/images`);
