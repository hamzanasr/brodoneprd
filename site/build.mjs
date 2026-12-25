// Renders docs/prd/*.md into a static site in dist/.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'docs/prd');
const out = join(root, 'dist');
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

const lexer = new Marked();
const pages = readdirSync(src).filter((f) => f.endsWith('.md')).sort().map((file) => {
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
  const intro = name.startsWith('00-');
  const h1 = plain(tokens.find((t) => t.type === 'heading' && t.depth === 1).text);
  const title = intro ? 'المقدمة والقرارات' : h1.replace(/^\d+\.\s*/, '').replace(/\s*\([^)]*\)\s*$/, '');
  return { file, tokens, h1, title, num: intro ? '' : String(Number(name.slice(0, 2))), url: intro ? '/' : `/${name}`, out: intro ? 'index.html' : `${name}.html` };
});

// Where each requirement ID (CUS-14) and numbered section (10.7) is defined.
const targets = new Map([['/prototype', '/prototype']]);
for (const p of pages) {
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
        inHeading = true;
        const body = this.parser.parseInline(t.tokens);
        inHeading = false;
        return `<h${t.depth} id="${t.id}">${body}${t.depth > 1 ? ` <a class="anchor" href="#${t.id}" aria-label="رابط هذا العنوان">#</a>` : ''}</h${t.depth}>\n`;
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
        return `<div class="code" dir="ltr"><button type="button" class="copy" dir="rtl">نسخ</button><pre tabindex="0"><code>${esc(t.text)}</code></pre></div>\n`;
      },
      table(t) {
        const row = (cells, tag) => `<tr>${cells.map((c) => `<${tag}${tag === 'th' ? ' scope="col"' : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`).join('')}</tr>`;
        return `<div class="scroll table" tabindex="0"><table class="c${Math.min(t.header.length, 6)}"><thead>${row(t.header, 'th')}</thead><tbody>${t.rows.map((r) => row(r, 'td')).join('')}</tbody></table></div>\n`;
      },
    },
  });
  return { html: md.parser(page.tokens), mermaid };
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

const layout = ({ page, title, body, toc = '', mermaid = false }) => `${head(title)}<a class="skip" href="#content">انتقل إلى المحتوى</a>
<header class="top">
<button type="button" id="menu" aria-expanded="false" aria-controls="nav">الأقسام</button>
<a class="brand" href="/">Brodone <span>وثيقة المتطلبات</span></a>
<div class="find" role="search">
<input id="q" type="search" placeholder="ابحث في الوثائق" aria-label="ابحث في الوثائق" autocomplete="off">
<div id="results" hidden></div>
</div>
</header>
<div class="shell">
<nav id="nav" aria-label="أقسام الوثيقة"><a class="try" href="/prototype">النموذج التفاعلي</a><ol>
${pages.map((p) => `<li><a href="${p.url}"${p === page ? ' aria-current="page"' : ''}><b>${p.num}</b><span>${esc(p.title)}</span></a></li>`).join('\n')}
</ol></nav>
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
  const toc = `<aside aria-label="في هذه الصفحة"><strong>في هذه الصفحة</strong><ul>${heads.map((t) => `<li><a href="#${t.id}">${esc(plain(t.text).replace(/\s+—.*$/, '').replace(/\s*\([^)]*\)\s*$/, ''))}</a></li>`).join('')}</ul></aside>`;
  const prev = pages[i - 1];
  const next = pages[i + 1];
  const pager = `<nav class="pager" aria-label="التنقل بين الأقسام">${prev ? `<a href="${prev.url}"><small>السابق</small>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="${next.url}"><small>التالي</small>${esc(next.title)}</a>` : ''}</nav>`;
  writeFileSync(join(out, page.out), layout({ page, title: page.title, body: `<article>${html}</article>${pager}`, toc, mermaid }));

  let section;
  for (const t of page.tokens) {
    if (t.type === 'heading') index.push(section = { u: `${page.url}#${t.id}`, h: plain(t.text), p: page.title, t: '' });
    else if (section && t.type !== 'space') section.t += ` ${t.raw.replace(/\]\([^)]*\)/g, ' ').replace(/[`*|[\]]|-{3,}/g, ' ').replace(/\s+/g, ' ')}`;
  }
});
writeFileSync(join(out, 'assets/search.json'), JSON.stringify(index));
writeFileSync(join(out, '404.html'), layout({ title: 'الصفحة غير موجودة', body: '<article><h1>الصفحة غير موجودة</h1><p>قد يكون الرابط قديمًا. ارجع إلى <a href="/">المقدمة</a> أو اختر قسمًا من القائمة.</p></article>' }));
writeFileSync(join(out, 'prototype.html'), `${head('النموذج التفاعلي', '\n<link rel="stylesheet" href="/assets/prototype.css">')}<header class="top"><a class="brand" href="/">Brodone <span>النموذج التفاعلي</span></a><a class="back" href="/">الوثائق</a></header>
<main class="proto">
<h1>جرّب شاشات Brodone</h1>
<p class="lead">اضغط وتنقّل كأنه المنتج. الطلب الذي تدفعه في تطبيق العميل يصل إلى تابلت الكاشير ولوحة التاجر. كل الأسماء والأرقام تجريبية، ولا يُحفظ شيء بعد تحديث الصفحة.</p>
<div id="app"><noscript>يحتاج النموذج إلى تفعيل JavaScript.</noscript></div>
</main>
<script src="/assets/prototype.js" type="module"></script>
</body>
</html>
`);
writeFileSync(join(out, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n');

for (const f of ['style.css', 'app.js', 'prototype.css', 'prototype.js', 'icon.svg']) cpSync(join(root, 'site', f), join(out, 'assets', f));
cpSync(join(modules, 'mermaid/dist/mermaid.min.js'), join(out, 'assets/mermaid.min.js'));
const font = join(modules, '@fontsource/ibm-plex-sans-arabic');
for (const w of ['400', '700']) {
  const css = readFileSync(join(font, `${w}.css`), 'utf8');
  writeFileSync(join(out, `assets/fonts/${w}.css`), css);
  for (const [, f] of css.matchAll(/url\(\.\/(files\/[^)]+)\)/g)) cpSync(join(font, f), join(out, 'assets/fonts', f));
}
console.log(`Built ${pages.length} pages into dist/`);
