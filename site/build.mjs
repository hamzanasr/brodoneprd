// Renders docs/prd/*.md into a static site in dist/.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'docs/prd');
const out = join(root, 'dist');
// The published site shows pictures only. The clickable prototype is built just for site/shots.mjs, which photographs it.
const withPrototype = process.env.PROTOTYPE === '1';
const modules = join(root, 'node_modules');

const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plain = (s) => s.replace(/[`*]/g, '').trim();
const REQ = /\b(?:CUS|MER|RID|ADM|PAY|ORD|NFR|MKT|INT|TRK|AI)-\d+\b/g;

// "10.7 ..." becomes s-10-7, so links survive a reworded heading.
const slug = (text) => {
  const num = text.match(/^(\d+(?:\.\d+)*)\.?\s/);
  if (num) return `s-${num[1].replaceAll('.', '-')}`;
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
};

// Reading order, short names and a one-line summary per file. A file missing here still appears, under "أقسام أخرى".
const GROUPS = [
  ['الفكرة', [
    ['01-vision', 'الفكرة والأهداف', 'المشكلة، والحل، وكم يوفر المطعم، وما الذي لن نبنيه.'],
    ['02-personas', 'من يستخدم Brodone', 'ست شخصيات، ويوم كل واحدة منها مع التطبيق.'],
    ['12-benchmark', 'دراسة المنافسين', 'ماذا يقدم Foodhub و ChowNow و Revio، وما الذي أخذناه أو استبعدناه ولماذا.'],
    ['00-intro', 'القرارات المعتمدة', 'قراراتك التسعة، والقيود الستة قبل البرمجة، وجدول الأرقام الافتراضية.'],
  ]],
  ['العميل والمندوب', [
    ['17-customer-screens', 'شاشات العميل والمندوب', 'ما يظهر في كل شاشة، من أول فتح للتطبيق حتى الاستلام.', '03-customer'],
    ['03-customer', 'قواعد تطبيق العميل', 'كيف يعمل التسجيل والبحث والسلة والدفع والتتبع والشكاوى.', '17-customer-screens'],
    ['05-rider', 'قواعد تطبيق المندوب', 'التوصيل بشركة مرخصة في 1.1، ثم تطبيق مندوب المطعم في 2.0.'],
  ]],
  ['التاجر', [
    ['16-merchant-screens', 'شاشات التاجر', 'كل صفحة في لوحة التاجر وتابلت الكاشير، وما فيها.', '04-merchant'],
    ['04-merchant', 'قواعد لوحة التاجر', 'كيف يستقبل المطعم الطلبات ويدير المنيو والأوقات والموظفين.', '16-merchant-screens'],
    ['19-tools', 'أدوات التاجر', 'ما يشغّله التاجر لمتجره بنفسه: ختم الزيارة، وبطاقة المحفظة، وشاشة الفرع، وغيرها.'],
    ['13-growth', 'العملاء والولاء والحملات', 'كيف يعرف التاجر عملاءه وأرقامهم ويعيدهم بنفسه.'],
    ['14-integrations', 'الربط والتتبع', 'الأدوات التي تربطها أنت وحدك، ومعرفة مصدر كل طلب.'],
    ['15-ai', 'أدوات الذكاء', 'يسأل التاجر عن مطعمه ويحصل على جواب من أرقامه.'],
  ]],
  ['إدارة Brodone', [
    ['18-admin-screens', 'شاشات الإدارة', 'كل صفحة في لوحتك أنت وفريقك.', '06-admin'],
    ['06-admin', 'قواعد الإدارة', 'اعتماد المطاعم والمنتجات، والأسعار، والشكاوى، والمراقبة.', '18-admin-screens'],
    ['11-ideas-marketing', 'تسويق المنصة وأفكار مضافة', 'العروض والكوبونات وقياس حملاتك، وما تأجل أو أُلغي.'],
  ]],
  ['الطلب والمال', [
    ['08-orders', 'مراحل الطلب', 'ماذا يحدث من الدفع حتى الاستلام، وعند كل مشكلة.'],
    ['07-payments', 'الدفع والتسويات', 'أين يذهب كل ريال، ومتى يصل إلى المطعم.'],
  ]],
  ['التنفيذ', [
    ['20-problems', 'المشاكل وحلولها', '33 مشكلة متوقعة، منها نقص الكباتن، وحل كل واحدة، وأسئلة جاهزة للجهات.'],
    ['10-nfr-roadmap', 'خطة الإطلاق والمخاطر', 'الإصدارات والمواعيد والمخاطر والأسئلة التي تنتظر قرارك.'],
    ['09-architecture', 'قاعدة البيانات', 'للمطورين: الجداول والواجهات البرمجية والخدمات.'],
  ]],
];
const known = new Map(GROUPS.flatMap(([group, list]) => list.map(([name, title, sum, pair]) => [name, { group, title, sum, pair }])));

// Screen pictures, made by site/shots.mjs. "-m" is the same screen on a phone, shown to phone readers.
const pictures = new Map(readdirSync(join(src, 'images')).filter((f) => f.endsWith('.webp')).map((f) => {
  const b = readFileSync(join(src, 'images', f));
  const kind = b.toString('latin1', 12, 16);
  const [w, h] = kind === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind !== 'VP8X' && kind !== 'VP8 ') throw new Error(`${f}: expected a WebP file from site/shots.mjs`);
  return [f.slice(0, -5), { w: w / 2, h: h / 2 }]; // taken at double size
}));
const shot = (name, text, lazy = true) => {
  const size = pictures.get(name);
  if (!size) throw new Error(`Missing picture ${name}.webp`);
  const small = pictures.get(`${name}-m`);
  return `<figure class="shot${size.w < 500 ? ' tall' : ''}"><picture>${small ? `<source media="(max-width:640px)" srcset="/images/${name}-m.webp" width="${small.w}" height="${small.h}">` : ''}<img src="/images/${name}.webp" alt="${esc(text)}" width="${size.w}" height="${size.h}"${lazy ? ' loading="lazy"' : ''}></picture><figcaption>${esc(text)}</figcaption></figure>`;
};

const lexer = new Marked();
const files = readdirSync(src).filter((f) => f.endsWith('.md')).sort().map((file) => {
  // The files wrap their content in <div dir="rtl"> for GitHub; the site sets direction itself.
  const md = readFileSync(join(src, file), 'utf8')
    .replace(/^\s*<div dir="rtl">/, '').replace(/<\/div>\s*$/, '');
  const tokens = lexer.lexer(md);
  const seen = new Map();
  for (const t of tokens) {
    if (t.type !== 'heading') continue;
    const base = slug(plain(t.text));
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    t.id = n ? `${base}-${n + 1}` : base;
  }
  const name = file.replace(/\.md$/, '');
  const h1 = plain(tokens.find((t) => t.type === 'heading' && t.depth === 1).text);
  const info = known.get(name) ?? { group: 'أقسام أخرى', title: h1.replace(/^\d+\.\s*/, '').replace(/\s*\([^)]*\)\s*$/, ''), sum: '' };
  return { file, name, tokens, h1, ...info, num: String(Number(name.slice(0, 2))), url: `/${name}`, out: `${name}.html` };
});

const order = [...known.keys()];
const rank = (p) => (known.has(p.name) ? order.indexOf(p.name) : order.length);
const pages = files.sort((a, b) => rank(a) - rank(b));
const page = (name) => pages.find((p) => p.name === name);

// Where each requirement ID (CUS-14) and numbered section (10.7) is defined.
const targets = new Map();
for (const p of [...pages].sort((a, b) => a.num - b.num)) {
  for (const t of p.tokens) {
    if (t.type !== 'heading') continue;
    const link = `${p.url}#${t.id}`;
    const num = t.text.match(/^(\d+\.\d+)\s/);
    if (num) targets.set(num[1], link);
    for (const id of t.text.match(REQ) ?? []) if (!targets.has(id)) targets.set(id, link);
  }
}

const render = (page) => {
  let mermaid = false;
  let inHeading = false;
  let inLink = false;
  const md = new Marked({
    renderer: {
      heading(t) {
        // "4.4 إدارة المنيو — `MER-03` (MVP)": the ID and release move to a quiet line of their own.
        const [name, meta] = t.depth > 1 ? t.text.split(/\s+—\s+(?=`)/) : [t.text];
        inHeading = true;
        const body = meta ? md.parseInline(name) : this.parser.parseInline(t.tokens);
        inHeading = false;
        return `<h${t.depth} id="${t.id}">${body}${t.depth > 1 ? ` <a class="anchor" href="#${t.id}" aria-label="رابط هذا العنوان">#</a>` : ''}</h${t.depth}>\n${meta ? `<p class="hmeta">${esc(plain(meta)).replace(/\s*\(([^)]*)\)/, ' · $1')}</p>\n` : ''}`;
      },
      // Acceptance criteria are for developers and testers, so they stay folded.
      list(t) {
        if (!t.items.every((i) => /^\*\*AC/.test(i.text))) return false;
        return `<details class="fold"><summary>معايير القبول للمطورين (${t.items.length})</summary><ul>${t.items.map((i) => this.listitem(i)).join('')}</ul></details>\n`;
      },
      // A paragraph that holds only pictures becomes a row of framed pictures.
      paragraph(t) {
        const pics = t.tokens.filter((x) => x.type === 'image');
        if (!pics.length || t.tokens.some((x) => x.type !== 'image' && x.raw.trim())) return false;
        return `<div class="shots">${pics.map((x) => shot(x.href.replace(/^.*\/|\.webp$/g, ''), x.text)).join('')}</div>\n`;
      },
      link(t) {
        inLink = true;
        const body = this.parser.parseInline(t.tokens);
        inLink = false;
        const local = t.href.match(/^(?:\.\/)?([\w-]+\.md)(#.*)?$/);
        const target = local && pages.find((p) => p.file === local[1]);
        const href = target ? target.url + (local[2] ?? '') : t.href;
        return `<a href="${esc(href)}"${/^https?:/.test(href) ? ' rel="noopener noreferrer"' : ''}>${body}</a>`;
      },
      codespan(t) {
        const code = `<code>${esc(t.text)}</code>`;
        const to = !inHeading && !inLink && targets.get(t.text);
        return to ? `<a class="ref" href="${to}">${code}</a>` : code;
      },
      text(t) {
        if (t.tokens) return this.parser.parseInline(t.tokens);
        const html = t.escaped ? t.text : esc(t.text);
        if (inHeading || inLink) return html;
        return html.replace(/((?:القسم|قسم)\s+)(\d+\.\d+)(?![\d.]*\d)/g, (all, word, num) =>
          targets.has(num) ? `<a href="${targets.get(num)}">${word}${num}</a>` : all);
      },
      code(t) {
        if (t.lang === 'mermaid') {
          mermaid = true;
          return `<div class="scroll diagram" tabindex="0"><pre class="mermaid">${esc(t.text)}</pre></div>\n`;
        }
        const code = `<div class="code" dir="ltr"><button type="button" class="copy" dir="rtl">نسخ</button><pre tabindex="0"><code>${esc(t.text)}</code></pre></div>\n`;
        const lines = t.text.split('\n').length;
        return lines > 30 ? `<details class="fold"><summary>كود للمطورين (${lines} سطرًا)</summary>${code}</details>\n` : code;
      },
      table(t) {
        const heads = t.header.map((c) => esc(plain(c.text)));
        // Numbered lists of text (problems, decisions) must show every column without sideways scrolling: cards on phones.
        const list = ['#', 'الترتيب'].includes(heads[0]) ? ' list' : t.align.filter((x) => x === 'right').length > 2 ? ' nums' : '';
        const row = (cells, tag) => `<tr>${cells.map((c, i) => `<${tag}${tag === 'th' ? ' scope="col"' : ` data-h="${heads[i]}"`}>${this.parser.parseInline(c.tokens)}</${tag}>`).join('')}</tr>`;
        return `<div class="scroll table${list}" tabindex="0"><table class="c${Math.min(t.header.length, 6)}"><thead>${row(t.header, 'th')}</thead><tbody>${t.rows.map((r) => row(r, 'td')).join('')}</tbody></table></div>\n`;
      },
    },
  });
  return { html: md.parser(page.tokens.filter((t) => !(t.type === 'heading' && t.depth === 1))), mermaid };
};

const head = (title, css = '') => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)} | وثائق Brodone</title>
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/fonts/400.css">
<link rel="stylesheet" href="/assets/fonts/700.css">
<link rel="stylesheet" href="/assets/style.css">${css}
</head>
<body>
`;

const layout = ({ page, title, body, toc = '', mermaid = false, home = false }) => `${head(title)}<a class="skip" href="#content">انتقل إلى المحتوى</a>
<header class="top">
<button type="button" id="menu" aria-expanded="false" aria-controls="nav">الأقسام</button>
<a class="brand" href="/">Brodone <span>وثيقة المتطلبات</span></a>
<div class="find" role="search">
<input id="q" type="search" placeholder="ابحث في الوثائق" aria-label="ابحث في الوثائق" autocomplete="off">
<div id="results" hidden></div>
</div>
</header>
<div class="shell${toc ? '' : ' wide'}">
<nav id="nav" aria-label="أقسام الوثيقة">
<a href="/"${home ? ' aria-current="page"' : ''}>نظرة عامة</a>
${[...new Set(pages.map((p) => p.group))].map((g) => `<h2>${g}</h2><ul>${pages.filter((p) => p.group === g).map((p) => `<li><a href="${p.url}"${p === page ? ' aria-current="page"' : ''}>${esc(p.title)}</a></li>`).join('')}</ul>`).join('\n')}
</nav>
<main id="content" tabindex="-1">
${body}
</main>
${toc}
</div>
${mermaid ? '<script src="/assets/mermaid.min.js" defer></script>\n' : ''}<script src="/assets/app.js" defer></script>
</body>
</html>
`;

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'assets/fonts/files'), { recursive: true });

const index = [];
pages.forEach((page, i) => {
  const { html, mermaid } = render(page);
  const heads = page.tokens.filter((t) => t.type === 'heading' && t.depth === 2);
  const list = `<ul>${heads.map((t) => `<li><a href="#${t.id}">${esc(plain(t.text).replace(/^\d+\.\d+\s+/, '').replace(/\s+—.*$/, '').replace(/\s*\([^)]*\)\s*$/, ''))}</a></li>`).join('')}</ul>`;
  const toc = `<aside class="toc" aria-label="في هذه الصفحة"><strong>في هذه الصفحة</strong>${list}</aside>`;
  const pair = page.pair && pages.find((p) => p.name === page.pair);
  const top = `<header class="lead"><p>${esc(page.group)} · القسم ${page.num}</p><h1>${esc(page.title)}</h1>${page.sum ? `<p class="sum">${esc(page.sum)}</p>` : ''}${pair ? `<p>اقرأ معه: <a href="${pair.url}">${esc(pair.title)}</a></p>` : ''}</header><details class="fold here"><summary>في هذه الصفحة (${heads.length})</summary>${list}</details>`;
  const prev = pages[i - 1];
  const next = pages[i + 1];
  const pager = `<nav class="pager" aria-label="التنقل بين الأقسام">${prev ? `<a href="${prev.url}"><small>السابق</small>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="${next.url}"><small>التالي</small>${esc(next.title)}</a>` : ''}</nav>`;
  writeFileSync(join(out, page.out), layout({ page, title: page.title, body: `${top}<article>${html}</article>${pager}`, toc, mermaid }));

  let section;
  for (const t of page.tokens) {
    if (t.type === 'heading') index.push(section = { u: `${page.url}#${t.id}`, h: plain(t.text), p: page.title, t: '' });
    else if (section && t.type !== 'space') section.t += ` ${t.raw.replace(/\]\([^)]*\)/g, ' ').replace(/[`*|[\]]|-{3,}/g, ' ').replace(/\s+/g, ' ')}`;
  }
});

// The home page explains the product in plain words. Open decisions come from section 10.11, so they never drift.
const roadmap = page('10-nfr-roadmap').tokens;
const open = roadmap.slice(roadmap.findIndex((t) => t.type === 'heading' && t.text.startsWith('10.11 '))).find((t) => t.type === 'table').rows.map((row) => row.map((c) => plain(c.text)));
const urgent = ['5', '7', '10', '11'].map((n) => open.find((row) => row[0] === n)).filter(Boolean);
const faces = [
  ['لوحة التاجر', 'موقع ويب لصاحب المطعم: يعرف مبيعاته، ويدير المنيو والعملاء والإعلانات. لا تُستقبل الطلبات منه.', '1.0', '16-merchant-screens', [['merchant-home', 'الداشبورد: أول ما يراه التاجر'], ['merchant-tools', 'أدوات يشغّلها التاجر بنفسه (الإصدار 1.2)'], ['merchant-marketing', 'الحملات والولاء (الإصدار 1.2)']]],
  ['تطبيق العميل', 'يختار المطعم ويدفع ويتابع طلبه.', '1.0', '17-customer-screens', [['customer-home', 'الرئيسية'], ['customer-store', 'المطعم'], ['customer-item', 'الصنف'], ['customer-cart', 'السلة']]],
  ['تطبيق التاجر', 'هنا فقط تُستقبل طلبات العملاء، على تابلت أو جوال: يصل الطلب بصوت واضح، فيقبله الكاشير ويجهّزه.', '1.0', '16-merchant-screens#s-16-12', [['tablet-new-order', 'لحظة وصول طلب جديد'], ['tablet-board', 'الطلبات حسب حالتها']]],
  ['لوحة الإدارة', 'أنت وفريقك: الموافقات والأسعار والشكاوى.', '1.0', '18-admin-screens', [['admin-queue', 'قائمة العمل اليومية'], ['admin-money', 'إيراد المنصة والأسعار'], ['admin-integrations', 'الربط وبيانات كل المتاجر، لك وحدك']]],
  ['تطبيق المندوب', 'لمندوب المطعم نفسه، وهو مؤجل. قبله يبدأ التوصيل في 1.1 بشركات مرخصة.', '2.0', '05-rider', []],
];
const releases = [
  ['1.0', 'الاستلام من الفرع', 'المنيو والدفع والعروض والباركود والتقارير. حي واحد و30 مطعمًا.'],
  ['1.1', 'التوصيل', 'شركات توصيل مرخصة، والكوبونات، وسعة المطبخ. يبدأ بعد الترخيص.'],
  ['1.2', 'النمو والذكاء', 'العملاء والولاء والحملات، وأدوات الفرع، والمساعد الذكي.'],
  ['2.0', 'التوسع', 'ربط نقاط البيع، والاستلام من السيارة، وشاشة المطبخ، والطلب من الطاولة، والمناسبات، وتطبيق مندوب المطعم.'],
];
writeFileSync(join(out, 'index.html'), layout({ home: true, title: 'نظرة عامة', body: `<div class="home">
<header class="lead"><h1>كل مطاعمك في تطبيق واحد، دون نسبة من مبيعات المطعم</h1>
<p class="sum">يطلب العميل من Brodone ويستلم من الفرع. يستلم المطعم قيمة الطلب مباشرة، ويدفع لنا ريالًا عن كل طلب مكتمل دائمًا، ومعه اشتراك 99 ريالًا شهريًا بعد أول 6 أشهر. الفاتورة واحدة نهاية كل شهر.</p>
<p class="acts"><a class="btn main" href="/00-intro">القرارات المعتمدة</a></p><p>الأسماء والأرقام في صور الشاشات تجريبية، والرسومات مكان صور المطاعم.</p></header>
${faces.map(([n, d, v, spec, pics], i) => `<section class="face"><h2>${n}</h2><p>${d} <small>الإصدار ${v}</small> <a href="/${spec}">التفاصيل</a></p>${pics.length ? `<div class="shots">${pics.map(([f, t], k) => shot(f, t, i + k > 0)).join('')}</div>` : ''}</section>`).join('\n')}
<section><h2>كيف يمر الطلب</h2><ol class="flow"><li><b>العميل يطلب ويدفع</b>من التطبيق، ويرى الإجمالي قبل الدفع.</li><li><b>المطعم يقبل</b>خلال 3 دقائق، وإلا يُعاد المبلغ.</li><li><b>العميل يستلم</b>من الفرع برقم الطلب.</li><li><b>المال يصل للمطعم</b>من مزود الدفع مباشرة، ولا يمر بحساب Brodone.</li></ol></section>
<section><h2>متى نطلق ماذا</h2><ol class="plan">${releases.map(([v, t, d]) => `<li><small>${v}</small><b>${t}</b>${d}</li>`).join('')}</ol></section>
<section><h2>قرارات تنتظرك</h2><ul class="asks">${urgent.map(([, q, now]) => `<li><b>${esc(q)}</b><span>حتى تقرر: ${esc(now)}</span></li>`).join('')}</ul><p><a href="/10-nfr-roadmap#s-10-11">كل الأسئلة المفتوحة (${open.length})</a></p></section>
</div>` }));
cpSync(join(src, 'images'), join(out, 'images'), { recursive: true });
writeFileSync(join(out, 'assets/search.json'), JSON.stringify(index));
writeFileSync(join(out, '404.html'), layout({ title: 'الصفحة غير موجودة', body: '<article><h1>الصفحة غير موجودة</h1><p>قد يكون الرابط قديمًا. ارجع إلى <a href="/">النظرة العامة</a> أو اختر قسمًا من القائمة.</p></article>' }));
if (withPrototype) writeFileSync(join(out, 'prototype.html'), `${head('النموذج التفاعلي', '\n<link rel="stylesheet" href="/assets/prototype.css">')}<header class="top"><a class="brand" href="/">Brodone <span>النموذج التفاعلي</span></a><a class="back" href="/">الوثائق</a></header>
<main class="proto">
<h1>جرّب شاشات Brodone</h1>
<p class="lead">أربع واجهات تعمل معًا، والأسماء والأرقام تجريبية.</p>
<div id="app"><noscript>يحتاج النموذج إلى تفعيل JavaScript.</noscript></div>
</main>
<script src="/assets/prototype.js" type="module"></script>
</body>
</html>
`);
writeFileSync(join(out, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n');

for (const f of ['style.css', 'app.js', 'icon.svg', ...(withPrototype ? ['prototype.css', 'prototype.js'] : [])]) cpSync(join(root, 'site', f), join(out, 'assets', f));
cpSync(join(modules, 'mermaid/dist/mermaid.min.js'), join(out, 'assets/mermaid.min.js'));
const font = join(modules, '@fontsource/ibm-plex-sans-arabic');
for (const w of ['400', '700']) {
  const css = readFileSync(join(font, `${w}.css`), 'utf8');
  writeFileSync(join(out, `assets/fonts/${w}.css`), css);
  for (const [, f] of css.matchAll(/url\(\.\/(files\/[^)]+)\)/g)) cpSync(join(font, f), join(out, 'assets/fonts', f));
}
console.log(`Built ${pages.length} pages into dist/`);
