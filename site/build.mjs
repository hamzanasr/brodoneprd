// Renders docs/prd/*.md into a static site in dist/. The first file is the home page.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'docs/prd');
const out = join(root, 'dist');
const modules = join(root, 'node_modules');

const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plain = (s) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\]\([^)]*\)/g, '').replace(/[`*[\]]/g, '').trim();
const slug = (s) => plain(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
const noRelease = (s) => s.replace(/\s*\(الإصدار [\d.]+\)$/, '');

// Screen pictures, made by site/shots.mjs. "-m" is the same screen on a phone, shown to phone readers.
const pictures = new Map(readdirSync(join(src, 'images')).filter((f) => f.endsWith('.webp')).map((f) => {
  const b = readFileSync(join(src, 'images', f));
  const kind = b.toString('latin1', 12, 16);
  if (kind !== 'VP8X' && kind !== 'VP8 ') throw new Error(`${f}: expected a WebP file from site/shots.mjs`);
  const [w, h] = kind === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  return [f.slice(0, -5), { w: w / 2, h: h / 2 }]; // taken at double size
}));
const shot = (href, text) => {
  const name = href.replace(/^.*\/|\.webp$/g, '');
  const size = pictures.get(name);
  if (!size) throw new Error(`Missing picture ${name}.webp`);
  const small = pictures.get(`${name}-m`);
  return `<picture class="shot${size.w < 500 ? ' tall' : ''}">${small ? `<source media="(max-width:720px)" srcset="/images/${name}-m.webp" width="${small.w}" height="${small.h}">` : ''}<img src="/images/${name}.webp" alt="${esc(text)}" width="${size.w}" height="${size.h}" loading="lazy"></picture>`;
};
const onlyPicture = (t) => t.type === 'paragraph' && t.tokens.length === 1 && t.tokens[0].type === 'image';

const lexer = new Marked();
const pages = readdirSync(src).filter((f) => f.endsWith('.md')).sort().map((file, i) => {
  // The files wrap their content in <div dir="rtl"> for GitHub; the site sets the direction itself.
  const text = readFileSync(join(src, file), 'utf8').replace(/\r\n/g, '\n').replace(/^\s*<div dir="rtl">/, '').replace(/<\/div>\s*$/, '')
    // Markdown joins two numbered lists that only a blank line separates. A drawn list must end at its own blank line,
    // or the rules under it are squeezed into the drawing.
    .replace(/(<!--\s*(?:flow|steps)\s*-->\n\n(?:\d+\. .*\n)+)/g, '$1\n<!-- -->\n');
  const tokens = lexer.lexer(text);
  // "<!-- flow -->" or "<!-- steps -->" before a numbered list draws the list as a diagram.
  let look;
  for (const t of tokens) {
    const mark = t.type === 'html' && t.text.match(/<!--\s*(flow|steps)\s*-->/);
    if (mark) look = mark[1];
    else if (t.type === 'list' && look) { t.look = look; look = undefined; }
    if (t.type === 'heading') t.id = slug(t.text);
  }
  const name = file.replace(/^\d+-|\.md$/g, '');
  const title = plain(tokens.find((t) => t.type === 'heading' && t.depth === 1).text);
  return { file, tokens, title, url: i ? `/${name}` : '/', out: i ? `${name}.html` : 'index.html' };
});

const md = new Marked({
  renderer: {
    heading(t) {
      // "العملاء (الإصدار 1.2)": the release becomes a quiet note beside the title.
      const body = this.parser.parseInline(t.tokens);
      const name = noRelease(body);
      const release = body.slice(name.length).replace(/[()]/g, '').trim();
      return `<h${t.depth} id="${t.id}">${name}${release ? ` <small>${release}</small>` : ''}</h${t.depth}>\n`;
    },
    list(t) {
      if (!t.look) return false;
      const items = t.items.map((i) => {
        const inline = i.tokens.flatMap((x) => x.tokens ?? []);
        const pic = inline.find((x) => x.type === 'image');
        return `<li>${pic ? shot(pic.href, pic.text) : ''}<div>${this.parser.parseInline(inline.filter((x) => x !== pic))}</div></li>`;
      });
      return `<ol class="${t.look}" style="--n:${items.length}">${items.join('')}</ol>\n`;
    },
    paragraph(t) {
      return onlyPicture(t) ? `${shot(t.tokens[0].href, t.tokens[0].text)}\n` : false;
    },
    link(t) {
      const local = /^[\w-]+\.md$/.test(t.href);
      const target = local && pages.find((p) => p.file === t.href);
      if (local && !target) throw new Error(`Broken link to ${t.href}`);
      return `<a href="${esc(target ? target.url : t.href)}"${target ? '' : ' rel="noopener noreferrer"'}>${this.parser.parseInline(t.tokens)}</a>`;
    },
    table(t) {
      const heads = t.header.map((c) => esc(plain(c.text)));
      const cell = (c, i, tag) => `<${tag}${t.align[i] ? ` class="${t.align[i]}"` : ''}${tag === 'td' && heads[i] ? ` data-h="${heads[i]}"` : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`;
      const row = (cells, tag) => `<tr>${cells.map((c, i) => cell(c, i, tag)).join('')}</tr>`;
      // Wide tables become stacked rows on a phone, so nothing scrolls sideways.
      return `<div class="table${heads.length > 3 ? ' stack' : ''}"><table><thead>${row(t.header, 'th')}</thead><tbody>${t.rows.map((r) => row(r, 'td')).join('')}</tbody></table></div>\n`;
    },
    html: () => '',
  },
});

// Each h2 opens a section. A section with a phone screen shows it beside its text.
const render = (page) => {
  const parts = [[]];
  for (const t of page.tokens) {
    if (t.type === 'heading' && t.depth === 2) parts.push([]);
    parts.at(-1).push(t);
  }
  return parts.map((tokens, i) => {
    const html = md.parser(tokens);
    if (!i) return `<header class="lead">${html}</header>`;
    const beside = tokens.some(onlyPicture) && html.includes('shot tall');
    return `<section${beside ? ' class="beside"' : ''}>${html}</section>`;
  }).join('\n');
};

const layout = (page, body) => {
  const i = pages.indexOf(page);
  const heads = page ? page.tokens.filter((t) => t.type === 'heading' && t.depth === 2) : [];
  const step = (p, word) => (p ? `<a href="${p.url}"><small>${word}</small>${esc(p.title)}</a>` : '<span></span>');
  const inside = heads.length > 2 ? `<ul>${heads.map((t) => `<li><a href="#${t.id}">${esc(noRelease(plain(t.text)))}</a></li>`).join('')}</ul>` : '';
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(page ? page.title : 'الصفحة غير موجودة')} | Brodone</title>
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/fonts/400.css">
<link rel="stylesheet" href="/assets/fonts/700.css">
<link rel="stylesheet" href="/assets/style.css">
</head>
<body>
<a class="skip" href="#content">انتقل إلى المحتوى</a>
<header class="top"><a class="brand" href="/">Brodone</a><button type="button" id="menu" aria-expanded="false" aria-controls="nav">الصفحات</button></header>
<div class="shell">
<nav id="nav" aria-label="الصفحات">
<ul>${pages.map((p) => `<li><a href="${p.url}"${p === page ? ' aria-current="page"' : ''}>${esc(p.title)}</a>${p === page ? inside : ''}</li>`).join('\n')}</ul>
</nav>
<main id="content" tabindex="-1">
<article>${body}</article>
${page ? `<nav class="pager" aria-label="السابق والتالي">${step(pages[i - 1], 'السابق')}${step(pages[i + 1], 'التالي')}</nav>` : ''}
<footer><p>الأسماء والأرقام في الشاشات أمثلة. صور الطعام من مصادر مفتوحة، وقُصّت لتناسب الشاشات: Joan Namunina و Andy Li و Jakub Kapusnak و Brian Chan و rawpixel برخصة CC0، و Vyacheslav Argenberg برخصة <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer">CC BY 4.0</a>، و TheCulinaryGeek و Chris Brown برخصة <a href="https://creativecommons.org/licenses/by/2.0/" rel="noopener noreferrer">CC BY 2.0</a>.</p></footer>
</main>
</div>
<script src="/assets/app.js" defer></script>
</body>
</html>
`;
};

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'assets/fonts/files'), { recursive: true });
for (const page of pages) writeFileSync(join(out, page.out), layout(page, render(page)));
writeFileSync(join(out, '404.html'), layout(null, '<header class="lead"><h1>الصفحة غير موجودة</h1><p>قد يكون الرابط قديمًا. <a href="/">ابدأ من صفحة «ما هو Brodone؟»</a></p></header>'));
writeFileSync(join(out, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n');
cpSync(join(src, 'images'), join(out, 'images'), { recursive: true });
for (const f of ['style.css', 'app.js', 'icon.svg']) cpSync(join(root, 'site', f), join(out, 'assets', f));
const font = join(modules, '@fontsource/ibm-plex-sans-arabic');
for (const w of ['400', '700']) {
  const css = readFileSync(join(font, `${w}.css`), 'utf8');
  writeFileSync(join(out, `assets/fonts/${w}.css`), css);
  for (const [, f] of css.matchAll(/url\(\.\/(files\/[^)]+)\)/g)) cpSync(join(font, f), join(out, 'assets/fonts', f));
}
console.log(`Built ${pages.length} pages into dist/`);
