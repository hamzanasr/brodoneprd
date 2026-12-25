const $ = (s) => document.querySelector(s);
const nav = $('#nav');
const menu = $('#menu');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
};
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));

// Search: Arabic spelling variants and diacritics are folded so "الالغاء" finds "الإلغاء".
const fold = (s) => s.toLowerCase().normalize('NFKC').replace(/[\u064B-\u0652\u0640]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660);
const q = $('#q');
const results = $('#results');
let index;
const load = () => (index ??= fetch('/assets/search.json')
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((rows) => rows.map((r) => ({ ...r, fh: fold(r.h), ft: fold(r.t) })))
  .catch((e) => { index = undefined; throw e; }));
const message = (text) => {
  const p = document.createElement('p');
  p.textContent = text;
  results.replaceChildren(p);
};
const search = async () => {
  const words = fold(q.value).split(/\s+/).filter(Boolean);
  results.hidden = !words.length;
  if (!words.length) return;
  const asked = q.value;
  let rows;
  try { rows = await load(); } catch { message('تعذّر تحميل البحث. حاول مرة أخرى.'); return; }
  if (asked !== q.value) return;
  const hits = rows
    .filter((r) => words.every((w) => r.fh.includes(w) || r.ft.includes(w)))
    .map((r) => ({ r, score: words.filter((w) => r.fh.includes(w)).length }))
    .sort((a, b) => b.score - a.score).slice(0, 20);
  if (!hits.length) { message('لا توجد نتائج. جرّب كلمة أخرى أو رقم متطلب مثل CUS-14.'); return; }
  results.replaceChildren(...hits.map(({ r }) => {
    const a = document.createElement('a');
    a.href = r.u;
    const b = document.createElement('b');
    b.textContent = r.h;
    const small = document.createElement('small');
    small.textContent = r.p;
    a.append(b, small);
    return a;
  }));
};
q.addEventListener('input', search);
q.addEventListener('focus', search);
results.addEventListener('click', (e) => { if (e.target.closest('a')) results.hidden = true; });
document.addEventListener('click', (e) => { if (!e.target.closest('.find')) results.hidden = true; });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { results.hidden = true; setMenu(false); }
  if (e.key === '/' && !e.target.closest('input')) { e.preventDefault(); q.focus(); }
});

for (const b of document.querySelectorAll('.copy')) {
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.nextElementSibling.textContent);
      b.textContent = 'تم النسخ';
    } catch { b.textContent = 'تعذّر النسخ'; }
    setTimeout(() => { b.textContent = 'نسخ'; }, 1500);
  });
}

// Highlight the current section in the side list.
const links = new Map([...document.querySelectorAll('aside a')].map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
const heads = [...document.querySelectorAll('article h2')];
const mark = () => {
  const now = heads.findLast((h) => h.getBoundingClientRect().top < 120);
  for (const [id, a] of links) a.classList.toggle('on', id === now?.id);
};
addEventListener('scroll', mark, { passive: true });
mark();

if (window.mermaid) {
  mermaid.initialize({ startOnLoad: false, theme: 'neutral', fontFamily: '"IBM Plex Sans Arabic", Tahoma, sans-serif', flowchart: { useMaxWidth: false }, sequence: { useMaxWidth: false }, state: { useMaxWidth: false }, er: { useMaxWidth: false } });
  // Labels are measured at draw time, so wait for the web font.
  document.fonts.ready.then(() => mermaid.run()).then(() => {
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  });
}
