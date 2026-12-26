// Takes the screen pictures used in docs/prd from the clickable prototype.
// The published site leaves the prototype out, so serve it with: PROTOTYPE=1 npx wrangler dev
// (PowerShell: $env:PROTOTYPE=1; npx wrangler dev), then: node site/shots.mjs [http://localhost:8787]
// Needs Playwright with Chromium on the machine. The site build itself does not need it: the pictures are committed.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] ?? 'http://localhost:8787';
const dir = join(dirname(fileURLToPath(import.meta.url)), '../docs/prd/images');
mkdirSync(dir, { recursive: true });

// [file, screen, clicks before the picture]
const WIDE = [
  ...['home', 'orders', 'menu', 'customers', 'marketing', 'reviews', 'reports', 'ai', 'tools', 'finance', 'settings'].map((v) => [`merchant-${v}`, `merchant/${v}`]),
  ...['visit', 'wallet', 'boost', 'screen', 'design'].map((id) => [`merchant-tools-${id}`, 'merchant/tools', [`[data-act=tool][data-arg=${id}]`, ...(['boost', 'screen'].includes(id) ? ['[data-act=toolsw]'] : [])]]),
  ...['queue', 'pulse', 'merchants', 'approvals', 'money', 'integrations', 'aiops', 'flags'].map((v) => [`admin-${v}`, `admin/${v}`]),
  ['tablet-board', 'tablet/board', ['.newo .main']], ['tablet-scan', 'tablet/scan', ['[data-act=scan]']],
];
const HIDE = '.toast,.sim{display:none!important}';
const FULL = `.inner{height:auto!important;min-height:0!important}.body{overflow:visible!important}.frame{width:1280px;border-radius:0!important;border:0!important}${HIDE}`;
const DEVICE = `.phone{height:820px!important;width:400px!important}${HIDE}`;
// Merchant, tablet and admin screens as they look on a phone, cut at the height of one.
const SMALL = `.inner{height:780px!important;min-height:0!important;grid-template-rows:auto minmax(0,1fr) auto!important}.body{overflow:hidden!important}.newo{max-height:none}${HIDE}`;

let count = 0;
const browser = await chromium.launch();
const save = async (page, sel, file) => {
  const png = await page.locator(sel).screenshot({ omitBackground: true });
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
const open = async (css, width = 1400) => {
  const page = await (await browser.newContext({ viewport: { width, height: 2600 }, deviceScaleFactor: 2, colorScheme: 'light' })).newPage();
  await page.goto(`${base}/prototype`);
  await page.addStyleTag({ content: css });
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const show = async (page, hash) => {
  await page.evaluate((h) => { location.hash = h; }, hash);
  await page.waitForTimeout(150);
};

const wide = async (list, css, width, end = '') => {
  const page = await open(css, width);
  for (const [file, hash, clicks = []] of list) {
    await show(page, hash);
    for (const sel of clicks) { await page.click(`#screen ${sel} >> nth=0`); await page.waitForTimeout(100); }
    await save(page, '.frame', file + end);
    if (clicks.length) await page.reload().then(() => page.addStyleTag({ content: css })); // the next picture starts from the first state
  }
};
// One customer journey, so the cart, payment and tracking screens hold a real order.
const phone = async () => {
  const page = await open(DEVICE);
  const next = () => page.click('.guide .main').then(() => page.waitForTimeout(200));
  await show(page, 'customer/home');
  await save(page, '.phone', 'customer-home');
  for (const v of ['store', 'cards', 'privacy']) { await show(page, `customer/${v}`); await save(page, '.phone', `customer-${v}`); }
  for (const v of ['code', 'pass']) {
    await show(page, 'customer/home');
    await show(page, 'customer/cards');
    await page.evaluate(() => document.querySelector('[data-go=cards][aria-current]').click());
    await page.click(`[data-act=cview][data-arg=${v}]`);
    await page.waitForTimeout(150);
    await save(page, '.phone', `customer-cards-${v}`);
  }
  await show(page, 'customer/store');
  await page.click('.phone .food >> nth=0');
  await page.waitForTimeout(150);
  await save(page, '.phone', 'customer-item');
  await page.click('.guide [data-act=tour]');
  await next();
  await save(page, '.phone', 'customer-cart');
  await page.click('.phone .dock .b');
  await page.waitForTimeout(200);
  await save(page, '.phone', 'customer-pay');
  await show(page, 'customer/cart');
  await next();
  await save(page, '.phone', 'customer-track');
  await next();
  await page.addStyleTag({ content: FULL });
  await page.waitForTimeout(200);
  await save(page, '.frame', 'tablet-new-order');
  await page.setViewportSize({ width: 390, height: 2600 });
  await page.addStyleTag({ content: `${SMALL}.frame{width:auto}` });
  await page.waitForTimeout(300);
  await save(page, '.frame', 'tablet-new-order-m');
};
const half = Math.ceil(WIDE.length / 2);
await Promise.all([wide(WIDE.slice(0, half), FULL), wide(WIDE.slice(half), FULL), wide(WIDE, SMALL, 390, '-m'), phone()]);
await browser.close();
console.log(`Saved ${count} pictures to docs/prd/images`);
