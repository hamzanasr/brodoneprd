// Every product screen pictured in the PRD, as plain HTML with sample data. site/shots.mjs photographs them.
const sum = (a) => a.reduce((x, y) => x + y, 0);
const n0 = (v) => v.toLocaleString('en-US');
const sar = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pic = (n) => `<img src="photos/${n}.webp" alt="">`;
const svg = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  home: '<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>',
  bag: '<path d="M5 8h14l-1 12H6zM9 8a3 3 0 016 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  tag: '<path d="M4 4h8l8 8-8 8-8-8zM8 8h.01"/>',
  bell: '<path d="M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4"/>',
  find: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  back: '<path d="M9 5l7 7-7 7"/>',
};
const sw = (on) => `<span class="sw${on ? ' on' : ''}"></span>`;

// ---------- sample data: totals are computed from these ----------
const MENU = [ // photo, name, price, sold this month, available
  ['plate', 'وجبة شاورما عربي', 28, 412, true],
  ['wrap', 'شاورما دجاج', 12, 655, true],
  ['hummus', 'حمص', 12, 240, true],
  ['fattoush', 'سلطة فتوش', 16, 96, false],
  ['fries', 'بطاطس', 8, 318, true],
];
const HOURS = [180, 420, 330, 140, 95, 190, 390, 540, 702]; // today, from 12:00
const LAST = [160, 380, 310, 150, 110, 205, 350, 470, 610, 655, 540, 300, 120]; // last Friday
const SOURCES = [['باركود الكيس', 148], ['إعادة طلب', 121], ['بحث داخل Brodone', 96], ['إعلان سناب', 64], ['خرائط جوجل', 52], ['إنستغرام', 31]];
const CUSTOMERS = [ // name, mobile, orders, spent, last order, points
  ['نورة', '050 000 0001', 11, 524, 'قبل يومين', 245],
  ['خالد', '050 000 0004', 6, 281, 'قبل 41 يومًا', 281],
  ['سعد', '050 000 0002', 3, 139, 'قبل 9 أيام', 139],
  ['ريما', '050 000 0005', 2, 88, 'قبل 95 يومًا', 88],
  ['ليان', '050 000 0003', 1, 40, 'أمس', 40],
];
const today = sum(HOURS);
const before = sum(LAST.slice(0, HOURS.length));
const orders = 62;
const QR = '1fd0ae27f 1042c5b41 17596625d 17523f65d 174467a5d 1050b2941 1fd55557f 1cacc00 affa5bed 800999e3 571a75f5 1803e4f5b a44a7a48 131c7dd5b 1f5c4e6f6 80bc5e52 13e8cdd5a 112192aa a7898187 d0259ea3 1c5645780 29aca1c3 1bdca25d9 f019bd68 11fd6dbf3 1c8791b 1fd0f855e 105a2f911 1748711f8 1753a6852 1741b359d 105b47f00 1fc0fa992';
const qr = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 33 33"><path d="${QR.split(' ').map((h, y) => [...parseInt(h, 16).toString(2).padStart(33, '0')].map((c, x) => (c === '1' ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('')}"/></svg>`;

// ---------- customer app ----------
const nav = (on) => `<div class="nav">${[['home', 'الرئيسية'], ['bag', 'طلباتي'], ['tag', 'العروض'], ['user', 'حسابي']].map(([i, t]) => `<span class="${t === on ? 'on' : ''}">${svg(I[i])}${t}</span>`).join('')}</div>`;
const phone = (body, foot = '') => `<div class="phone"><div class="scr">${body}</div>${foot}</div>`;
const near = [
  ['wrap', 'شاورما الأصيل', '1.2 كم · جاهز خلال 20 دقيقة', '4.6'],
  ['burger', 'ركن البرجر', '1.8 كم · جاهز خلال 15 دقيقة', '4.4'],
  ['chicken', 'بيت البروستد', '2.3 كم · جاهز خلال 25 دقيقة', '4.5'],
  ['coffee', 'مقهى الحي', '2.6 كم · جاهز خلال 10 دقائق', '4.7'],
];
const DEALS = [ // photo, item, restaurant, price, discount %
  ['chicken', 'وجبة بروستد', 'بيت البروستد', 24, 25],
  ['fries', 'بطاطس', 'شاورما الأصيل', 8, 25],
  ['burger', 'برجر لحم', 'ركن البرجر', 26, 20],
];
const cut = (v, p) => v * (1 - p / 100);
const was = (v, p) => `<b>${sar(cut(v, p))}</b> <s>${sar(v)}</s>`;
const tiles = (rows) => `<div class="tiles">${rows.map(([p, t, d]) => `<div>${pic(p)}<b>${t}</b><small>${d}</small></div>`).join('')}</div>`;
const h2 = (t, more) => `<h2 class="h">${t}${more ? `<small>${more}</small>` : ''}</h2>`;
const homeTop = `<div class="where"><div><small>استلم من مطاعم قريبة من</small><h1>العليا، الرياض</h1></div>${svg(I.bell, 26)}</div>
<div class="search">${svg(I.find, 20)}ابحث عن مطعم أو صنف</div>
<div class="live"><div class="sum"><b>طلبك A47 يُجهّز الآن</b><span>جاهز 8:23</span></div><div class="prog"><i class="on"></i><i class="on"></i><i></i><i></i></div></div>
<div class="cats">${[['wrap', 'شاورما'], ['burger', 'برجر'], ['chicken', 'بروستد'], ['fattoush', 'سلطات'], ['coffee', 'قهوة']].map(([p, t]) => `<div>${pic(p)}<span>${t}</span></div>`).join('')}</div>
<div class="ad"><img src="photos/burger.webp" alt=""><div><small>إعلان</small><b>خصم 20% على برجر لحم</b><span>ركن البرجر</span></div></div>
${h2('مطاعم مميزة', 'إعلان')}${tiles([['chicken', 'بيت البروستد', '4.5 · 25 دقيقة'], ['coffee', 'مقهى الحي', '4.7 · 10 دقائق']])}`;
export const PHONE = {
  'customer-home': phone(homeTop, nav('الرئيسية')),
  'customer-home-full': phone(`${homeTop}
${h2('أصناف عليها خصم', 'عرض الكل')}${tiles(DEALS.slice(0, 2).map(([p, t, , v, d]) => [p, t, `${was(v, d)}`]))}
${h2('اطلب مرة ثانية')}<div class="row">${pic('plate')}<div><b>شاورما الأصيل</b><small>وجبة شاورما عربي، حمص</small></div><b>40.00</b></div>
${h2('قريب منك')}${near.map(([p, t, d, r]) => `<div class="row">${pic(p)}<div><b>${t}</b><small>${d}</small></div><b>${r}</b></div>`).join('')}`, nav('الرئيسية')).replace('"phone"', '"phone full"'),

  'customer-offers': phone(`<h1>العروض</h1><p class="dim">قريب من العليا، والأكثر توفيرًا أولًا</p>
<div class="tabs"><span class="on">الكل</span><span>عرض الساعة</span><span>خصومات</span></div>
<div class="flash">${pic('wrap')}<div class="sum"><b>عرض الساعة</b><b><bdi dir="ltr">42:17</bdi></b></div><h3>شاورما دجاج</h3><p>شاورما الأصيل</p><div class="sum"><span>${was(12, 30)} ريال</span><span>بقي 14 من 40</span></div><div class="meter"><i style="width:35%"></i></div></div>
${DEALS.map(([p, t, r, v, d]) => `<div class="row">${pic(p)}<div><b>${t}</b><small>${r}</small><span>${was(v, d)}</span></div><b class="bad">${d}%</b></div>`).join('')}`, nav('العروض')),

  'customer-store': phone(`<img class="cover" src="photos/wrap.webp" alt=""><span class="back">${svg(I.back)}</span>
<h1>شاورما الأصيل</h1><p>4.6 من 212 تقييمًا · 1.2 كم</p>
<p class="dim">مفتوح حتى 1:00 · جاهز خلال 20 دقيقة</p><p class="dim">الأسعار نفس سعر الفرع</p>
<div class="tabs"><span class="on">الأكثر طلبًا</span><span>شاورما</span><span>مقبلات</span><span>بطاطس</span></div>
${MENU.slice(0, 3).map(([p, t, v]) => `<div class="row">${pic(p)}<div><b>${t}</b><small>${sar(v)} ريال</small></div><span class="plus">+</span></div>`).join('')}`,
  '<div class="bar"><span class="btn go split"><span>السلة (2)</span><span>48.00 ريال</span></span></div>'),

  'customer-item': phone(`<img class="cover" src="photos/plate.webp" alt="" style="height:150px"><span class="back">${svg(I.back)}</span>
<h1>وجبة شاورما عربي</h1><p class="dim">شاورما مشكلة مع بطاطس وثوم. 780 سعرة.</p>
<h2>الحجم</h2><div class="opt"><i></i><span>عادي</span><span>28.00</span></div><div class="opt on"><i></i><span>كبير</span><span>33.00</span></div>
<h2>إضافات</h2><div class="opt sq on"><i></i><span>جبن</span><span>+3.00</span></div><div class="opt sq"><i></i><span>ثوم إضافي</span><span>+2.00</span></div>
<h2>بدون</h2><div class="opt sq"><i></i><span>بصل</span></div>`,
  '<div class="bar"><span class="qty"><span>−</span>1<span>+</span></span><span class="btn go">أضف للسلة · 36.00</span></div>'),

  'customer-cart': phone(`<h1>راجع طلبك وادفع</h1><p class="dim">شاورما الأصيل، فرع العليا</p>
<div class="row">${pic('plate')}<div><b>وجبة شاورما عربي</b><small>كبير، جبن</small></div><b>36.00</b></div>
<div class="row">${pic('hummus')}<div><b>حمص</b><small>عادي</small></div><b>12.00</b></div>
<div class="coupon"><span>عندك كوبون؟</span><b class="bad">أضفه</b></div>
<h2>الاستلام</h2><div class="sum"><span>من الفرع، في أقرب وقت</span><b>20 دقيقة</b></div>
<h2>الدفع</h2><div class="opt on"><i></i><span>Apple Pay</span></div><div class="opt"><i></i><span>مدى أو بطاقة</span></div>
<div class="sum t" style="margin-top:22px"><span>الإجمالي مع الضريبة</span><span>48.00 ريال</span></div>
<small style="margin-top:8px">يصل اسمك ورقم جوالك إلى المطعم لتنفيذ الطلب.</small>`,
  '<div class="bar"><span class="btn go">ادفع 48.00 ريال</span></div>'),

  'customer-track': phone(`<p class="dim">اعرض هذا الرقم للكاشير</p><div class="num">A47</div><p style="margin:4px 0 26px">شاورما الأصيل، فرع العليا</p>
<ul class="steps"><li class="on">وصل طلبك إلى المطعم<small>8:02</small></li><li class="on">قبله المطعم<small>8:03</small></li><li class="on now">يُجهّز الآن<small>جاهز حوالي 8:23</small></li><li>جاهز للاستلام</li><li>استلمته</li></ul>
<div style="display:flex;gap:12px;margin-top:6px"><span class="btn" style="flex:1">الطريق إلى الفرع</span><span class="btn" style="flex:1">اتصل بالمطعم</span></div>
<p class="dim" style="margin-top:24px">وجبة شاورما عربي، حمص<br>دفعت 48.00 ريال عبر Apple Pay</p>`, nav('طلباتي')),

  'customer-account': phone(`<h1>نورة</h1><p class="dim"><bdi dir="ltr">050 000 0001</bdi></p>
<h2>نقاطك</h2><div class="sum"><b>شاورما الأصيل</b><b>245 نقطة</b></div><div class="meter"><i style="width:${(245 / 300) * 100}%"></i></div><small>باقي 55 نقطة على حمص مجاني</small>
<div class="sum" style="margin-top:16px"><b>مقهى الحي</b><b>60 نقطة</b></div><div class="meter"><i style="width:40%"></i></div><small>باقي 90 نقطة على قهوة مجانية</small>
<h2>الإعدادات</h2><ul>${['طرق الدفع المحفوظة', 'الإشعارات', 'الخصوصية', 'اللغة', 'المساعدة والشكاوى'].map((t) => `<li class="li"><span>${t}</span></li>`).join('')}</ul>`, nav('حسابي')),
};

// ---------- cashier app ----------
const tbar = (on) => `<div class="tbar"><b>العليا</b>${['الطلبات', 'نفد من المنيو', 'إغلاق الوردية'].map((t) => `<span class="${t === on ? 'on' : ''}">${t}</span>`).join('')}<span class="sp good">متصل</span><span class="btn white">أوقف الاستقبال</span></div>`;
const ord = (id, who, what, note, btn, cls = 'dim') => `<div class="ord"><b>${id}</b> ${who}<p>${what}<small class="${cls}">${note}</small></p><span class="btn go">${btn}</span></div>`;
const cashier = {
  'cashier-new': `<div class="tab"><div class="new"><div><h1>طلب جديد A47</h1><p class="dim big">نورة · <bdi dir="ltr">050 000 0001</bdi> · مدفوع</p>
<ul><li class="li"><b>1</b><span class="g">وجبة شاورما عربي<small>كبير، جبن، <b class="bad">بدون بصل</b></small></span></li><li class="li"><b>1</b><span class="g">حمص</span></li></ul><p class="big">الإجمالي <b>48.00 ريال</b></p></div>
<div><p class="dim big">الوقت المتبقي للقبول</p><div class="clock">2:14</div><p class="dim big">جاهز خلال كم دقيقة؟</p><div class="mins"><span>10</span><span>15</span><span class="on">20</span><span>30</span></div><span class="btn go">اقبل الطلب</span><span class="btn">ارفض مع السبب</span></div></div></div>`,
  'cashier-orders': `<div class="tab">${tbar('الطلبات')}<div class="cols"><section><h2>جديدة (1)</h2>${ord('A48', 'خالد', '3 وجبات شاورما عربي', 'باقي 2:40 للقبول', 'افتح الطلب', 'bad')}</section><section><h2>تُجهّز (2)</h2>${ord('A46', 'سعد', '2 شاورما دجاج، بطاطس', 'متأخر 4 دقائق', 'جاهز', 'bad')}${ord('A47', 'نورة', 'وجبة شاورما عربي، حمص', 'جاهز حوالي 8:23', 'جاهز')}</section><section><h2>تنتظر العميل (1)</h2>${ord('A45', 'ليان', 'وجبة شاورما عربي، حمص', 'جاهز منذ 6 دقائق', 'استلمه العميل')}</section></div></div>`,
  'cashier-stock': `<div class="tab">${tbar('نفد من المنيو')}<div class="pad"><p class="dim big">أطفئ الصنف إذا انتهى، فلا يستطيع العملاء طلبه.</p>${MENU.map(([p, t, , , on]) => `<div class="li tall">${pic(p)}<span class="g">${t}</span><span class="${on ? 'good' : 'bad'}">${on ? 'متوفر' : 'نفد اليوم'}</span>${sw(on)}</div>`).join('')}</div></div>`,
};

// ---------- dashboards ----------
const shell = (name, scope, items, small, on, title, act, body) => `<div class="wide"><div class="side"><b>${name}</b><small>${scope}</small>${items.map(([t, c]) => `<span class="${t === on ? 'on' : ''}">${t}${c ? `<em>${c}</em>` : ''}</span>`).join('')}</div><div class="main"><div class="head"><h1>${title}</h1>${act ? `<div>${act}</div>` : ''}</div>${body}</div><div class="nav mnav">${small.map((t) => `<span class="${t === on ? 'on' : ''}">${t}</span>`).join('')}</div></div>`;
const btn = (t, main) => `<span class="btn${main ? ' go' : ''}">${t}</span>`;
const fig = (l, v, d, big = '') => `<div class="${big}"><span class="dim">${l}</span><b>${v}</b><small>${d}</small></div>`;
const line = (t, v, extra = '') => `<li class="li"><span class="g">${t}</span>${v}${extra}</li>`;
const money = (t, v) => line(t, `<b class="n" dir="ltr">${sar(v)}</b>`);
const table = (heads, rows) => `<table><tr>${heads.map(([t, c = '']) => `<th class="${c}">${t}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((v, i) => `<td class="${heads[i][1] ?? ''}">${v}</td>`).join('')}</tr>`).join('')}</table>`;
const bars = (rows) => {
  const max = Math.max(...rows.map((r) => r[1]));
  return `<div class="bars">${rows.map(([t, v]) => `<span>${t}</span><span><i style="width:${(v / max) * 100}%"></i></span><b class="n">${n0(v)}</b>`).join('')}</div>`;
};
const chart = () => {
  const w = 620, h = 230, step = w / LAST.length, y = (v) => (v / 750) * (h - 28);
  const bar = (x, v, c) => `<rect x="${x}" y="${h - 24 - y(v)}" width="16" height="${y(v)}" fill="${c}"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" font-size="13" direction="ltr">${LAST.map((v, i) => `${bar(i * step + 6, v, '#d5cdca')}${HOURS[i] ? bar(i * step + 23, HOURS[i], '#a3201a') : ''}${i % 2 ? '' : `<text x="${i * step + 22}" y="${h - 4}" text-anchor="middle" fill="#6b625f">${(12 + i) % 24}:00</text>`}`).join('')}</svg>`;
};

const dash = (...a) => shell('شاورما الأصيل', 'فرع العليا', [['اليوم'], ['الطلبات'], ['المنيو'], ['العملاء'], ['العروض والكوبونات'], ['الإعلانات'], ['الرسائل والنقاط'], ['الباركود والروابط'], ['التقييمات', 3], ['المال'], ['الإعدادات']], ['اليوم', 'الطلبات', 'المنيو', 'المزيد'], ...a);
const paid = 8640, fees = -173.88, back = -36, done = 487, vat = done * 0.15; // 1.75% of 8,640 and its VAT
const merchant = {
  'dash-today': dash('اليوم', 'اليوم حتى 9 مساءً', '', `<div class="figs">${fig('المبيعات بالريال', n0(today), `<span class="good">أعلى ${((today / before - 1) * 100).toFixed(1)}% من الجمعة الماضية</span>`, 'big')}${fig('الطلبات', orders, 'الجمعة الماضية 58')}${fig('متوسط الطلب', sar(today / orders), 'ريال')}${fig('التقييم', '4.6', 'من 212 تقييمًا')}</div>
<div class="two"><div><h2>المبيعات كل ساعة</h2><div class="legend"><span><i style="background:#a3201a"></i>اليوم</span><span><i style="background:#d5cdca"></i>الجمعة الماضية</span></div>${chart()}</div>
<div><h2>يحتاج منك</h2><ul>${line('شكوى، رد عليها خلال ساعتين', btn('افتحها', 1))}${line('سلطة فتوش متوقفة منذ الظهر', btn('راجعها'))}${line('3 تقييمات بلا رد', btn('رد عليها'))}</ul></div></div>
<div class="two gap"><div><h2>من أين جاءت الطلبات، آخر 7 أيام</h2>${bars(SOURCES)}</div><div><h2>الأكثر مبيعًا هذا الشهر</h2><ul>${[...MENU].sort((a, b) => b[3] - a[3]).slice(0, 4).map(([p, t, , q]) => `<li class="li">${pic(p)}<span class="g">${t}</span><b class="n">${q}</b></li>`).join('')}</ul></div></div>`),

  'dash-menu': dash('المنيو', 'المنيو', btn('استورد من Excel') + btn('أضف صنفًا', 1), `<div class="tabs"><span class="on">كل الأصناف (6)</span><span>ينتظر الموافقة (1)</span></div>
${table([[''], ['الصنف'], ['السعر', 'n'], ['بيع هذا الشهر', 'n x'], ['الحالة', 'x'], ['متوفر']], [...MENU.map(([p, t, v, q, on]) => [pic(p), `<b>${t}</b>`, sar(v), q, on ? 'يظهر للعملاء' : '<span class="bad">نفد اليوم</span>', sw(on)]), [pic('burger'), '<b>برجر لحم</b>', sar(26), 0, '<span class="warn">ينتظر موافقة Brodone</span>', sw(false)]])}
<p class="dim gap">اضغط على السعر لتغييره، ويراه العميل فورًا. الصنف الجديد فقط يحتاج موافقة Brodone.</p>`),

  'dash-customers': dash('العملاء', 'العملاء', btn('نزّل Excel') + btn('أرسل رسالة', 1), `<div class="tabs"><span class="on">الكل (711)</span><span>جدد (84)</span><span>دائمون (190)</span><span class="x">انقطعوا (437)</span></div>
${table([['الاسم'], ['الجوال'], ['الطلبات', 'n'], ['المشتريات', 'n x'], ['آخر طلب', 'x'], ['النقاط', 'n x']], CUSTOMERS.map(([a, ph, o, s, l, p]) => [`<b>${a}</b>`, `<bdi dir="ltr">${ph}</bdi>`, o, sar(s), l, p]))}
<div class="gap"><h2>نورة</h2><p>تطلب عادة مساء الخميس، وتحب وجبة شاورما عربي. ملاحظتك: تفضل الخبز محمصًا.</p><p class="acts">${btn('اتصل')}${btn('واتساب')}${btn('طلباتها')}</p></div>`),

  'dash-offers': dash('العروض والكوبونات', 'العروض والكوبونات', btn('كوبون جديد') + btn('عرض جديد', 1), `${table([['العرض'], ['الخصم'], ['المدة', 'x'], ['استُخدم', 'n x'], ['الحالة']], [
    ['<b>عرض الساعة</b><small>شاورما دجاج</small>', '30%', 'كل يوم من 4 إلى 5 مساءً', '26 من 40', '<span class="good">يعمل الآن</span>'],
    ['<b>خصم على صنف</b><small>بطاطس</small>', '25%', 'حتى 5 يناير', '38', '<span class="good">يعمل</span>'],
    ['<b>كوبون AHLAN10</b><small>أول طلب من المتجر</small>', '10 ريالات', 'حتى 31 يناير', '22 من 100', '<span class="good">يعمل</span>'],
    ['<b>كوبون FAMILY</b><small>للطلب فوق 120 ريالًا</small>', '15%', 'من 1 إلى 15 يناير', '0 من 200', '<span class="warn">ينتظر موافقة Brodone</span>'],
  ])}
<div class="two even gap"><div><h2>عرض ساعة جديد</h2><div class="pair"><div class="field"><span>الصنف</span><div>حمص، 12.00 ريال</div></div><div class="field"><span>الخصم، من 30% فأكثر</span><div>40%</div></div></div><div class="pair"><div class="field"><span>الوقت</span><div>من 3:00 إلى 4:00 مساءً</div></div><div class="field"><span>كم قطعة؟</span><div>30</div></div></div><div class="field"><span>الأيام</span><div>الأحد، الثلاثاء</div></div><p class="acts">${btn('انشر العرض', 1)}</p></div>
<div><h2>هكذا يراه العميل</h2><div class="li">${pic('hummus')}<span class="g"><b>حمص</b><small>${was(12, 40)} ريال، بقي 30 من 30</small></span></div><p class="dim" style="margin-top:14px">أنت تدفع قيمة الخصم: ${sar(12 * 0.4)} ريال لكل قطعة، و${sar(12 * 0.4 * 30)} ريالًا كحد أقصى في المرة الواحدة.</p></div></div>`),

  'dash-ads': dash('الإعلانات', 'الإعلانات', '', `<div class="two"><div><h2>إعلان جديد</h2><div class="field"><span>أين يظهر؟</span><div>صورة أعلى الرئيسية، 40 ريالًا في اليوم</div></div><div class="pair"><div class="field"><span>من</span><div>4 يناير</div></div><div class="field"><span>إلى</span><div>10 يناير</div></div></div><div class="field"><span>العنوان</span><div>وجبة شاورما عربي بـ 28 ريالًا</div></div><div class="banner"><img src="photos/plate.webp" alt=""><div><small>إعلان</small><b>وجبة شاورما عربي بـ 28 ريالًا</b><span>شاورما الأصيل</span></div></div></div>
<div><h2>التكلفة قبل الإرسال</h2><ul>${money('7 أيام × 40 ريالًا', 280)}${money('ضريبة 15%', 42)}${money('<b>الإجمالي</b>', 322)}</ul><p style="margin-top:12px">لا تدفع شيئًا قبل موافقة Brodone. بعدها يُضاف المبلغ إلى فاتورتك آخر الشهر.</p><p class="acts">${btn('أرسل للموافقة', 1)}</p></div></div>
<h2 class="gap">إعلاناتك</h2>${table([['الإعلان'], ['الحالة'], ['شاهدوه', 'n x'], ['فتحوه', 'n x'], ['طلبوا', 'n'], ['المبيعات بالريال', 'n x']], [
    ['<b>صورة الرئيسية</b><small>من 4 إلى 10 يناير</small>', '<span class="warn">ينتظر الموافقة</span>', '—', '—', '—', '—'],
    ['<b>مطعم مميز</b><small>من 24 إلى 31 ديسمبر</small>', '<span class="good">يعمل</span>', n0(3840), 212, 31, sar(1488)],
    ['<b>صورة الرئيسية</b><small>من 1 إلى 7 ديسمبر</small>', 'انتهى', n0(6120), 348, 47, sar(2256)],
  ])}`),

  'dash-messages': dash('الرسائل والنقاط', 'الرسائل والنقاط', btn('رسالة جديدة', 1), `<div class="two even"><div><h2>رسالة إلى من انقطعوا</h2><div class="field"><span>لمن؟</span><div>من لم يطلب منذ 30 يومًا (437)</div></div><div class="field"><span>نص الرسالة</span><div>اشتقنا لك! حمص مجاني مع أي وجبة حتى الخميس.</div></div><div class="field"><span>متى؟</span><div>اليوم، 6:00 مساءً</div></div><p>تصل إلى <b>248</b> عميلًا وافقوا على رسائلك. إشعار التطبيق بلا تكلفة.</p><p class="acts">${btn('أرسل', 1)}</p></div>
<div><h2>تعمل وحدها</h2><ul>${line('<b>النقاط</b><small>نقطة لكل ريال، و300 نقطة بحمص مجاني</small>', sw(true))}${line('<b>رسالة ترحيب</b><small>بعد يومين من أول طلب</small>', sw(true))}${line('<b>اشتقنا لك</b><small>بعد 30 يومًا دون طلب</small>', sw(true))}${line('<b>دعوة صديق</b><small>خصم 10 ريالات لكل منهما</small>', sw(false))}</ul><h2 class="gap">نتيجة آخر رسالة</h2><p>وصلت إلى 190 عميلًا، وجاء منها 17 طلبًا بـ 816 ريالًا.</p></div></div>`),

  'dash-links': dash('الباركود والروابط', 'الباركود والروابط', btn('رابط جديد', 1), `<div class="two"><div><h2>باركود متجرك</h2><div class="qr">${qr(180)}<div><p>ضعه على الأكياس والطاولات والفواتير. يفتح منيو متجرك مباشرة.</p><p class="acts">${btn('اطبع للكيس')}${btn('اطبع للطاولة')}</p></div></div></div><div><h2>صورة جاهزة للنشر</h2><img class="post" src="photos/wrap.webp" alt=""><p>شاورما دجاج، 12.00 ريال، مع باركود متجرك</p></div></div>
<h2 class="gap">من جاء من كل رابط، آخر 7 أيام</h2>${table([['الرابط'], ['فتحوه', 'n'], ['طلبوا', 'n'], ['المبيعات بالريال', 'n x']], [['باركود الكيس', 1184, 148, 7104], ['إعلان سناب', 960, 64, 3010], ['خرائط جوجل', 410, 52, 2496], ['إنستغرام', 522, 31, 1426]].map(([t, a, o, s]) => [`<b>${t}</b>`, n0(a), o, sar(s)]))}`),

  'dash-money': dash('المال', 'المال', btn('كشف للمحاسب'), `<div class="figs">${fig('يصل إلى حسابك الأحد، بالريال', sar(paid + fees + back), 'من مزود الدفع إلى الآيبان مباشرة', 'big')}${fig('فاتورة Brodone حتى الآن', sar(done + vat), 'تصدر آخر الشهر')}</div>
<div class="two even"><div><h2>كيف حُسب المبلغ القادم</h2><ul>${money('طلبات مدفوعة بمدى', paid)}${money('رسوم الدفع وضريبتها', fees)}${money('مبالغ أُعيدت لعملاء', back)}${money('<b>يصل إلى حسابك</b>', paid + fees + back)}</ul></div>
<div><h2>فاتورة Brodone لشهر ديسمبر</h2><ul>${money(`${done} طلبًا × ريال واحد`, done)}${money('الاشتراك<small>يبدأ بعد 96 يومًا، 99 ريالًا شهريًا</small>', 0)}${money('ضريبة 15%', vat)}${money('<b>الإجمالي حتى الآن</b>', done + vat)}</ul></div></div>`),
};

const adm = (...a) => shell('Brodone', 'لوحة الإدارة', [['ينتظر قرارك', 7], ['المطاعم'], ['الطلبات'], ['الإعلانات'], ['الإشعارات'], ['المال والأسعار'], ['الأدوات المربوطة'], ['الإعدادات']], ['ينتظر قرارك', 'المطاعم', 'الطلبات', 'المزيد'], ...a);
const fee = 4512;
const admin = {
  'admin-tasks': adm('ينتظر قرارك', '7 أمور تنتظر قرارك', '', table([['النوع'], ['التفاصيل'], ['المطعم', 'x'], ['الوقت الباقي'], ['', 'x']], [
    ['شكوى', 'طلب ناقص، والمطعم لم يرد', 'بيت البروستد', '<span class="bad">40 دقيقة</span>', btn('افتحها', 1)],
    ['صنف جديد', 'برجر لحم، 26 ريالًا', 'شاورما الأصيل', '3 ساعات', btn('راجعه')],
    ['صنف جديد', 'كنافة بالجبن، 18 ريالًا', 'حلويات الديرة', '5 ساعات', btn('راجعه')],
    ['إعلان', 'صورة أعلى الرئيسية، 7 أيام', 'شاورما الأصيل', '6 ساعات', btn('راجعه')],
    ['مطعم جديد', 'كل المستندات مكتملة', 'مطبخ أم خالد', 'يوم', btn('راجعه')],
    ['كوبون', 'FAMILY، خصم 15%', 'شاورما الأصيل', 'يوم', btn('راجعه')],
    ['مستند ينتهي', 'الرخصة البلدية', 'مقهى الحي', '7 أيام', btn('ذكّره')],
  ].map(([k, ...r]) => [`<b>${k}</b>`, ...r]))),

  'admin-restaurants': adm('المطاعم', '28 مطعمًا في حي العليا', btn('أضف مطعمًا', 1), `<p class="dim">من يحتاج اتصالًا يظهر أولًا.</p>${table([['المطعم'], ['طلبات 30 يومًا', 'n'], ['قبلها', 'n x'], ['نسبة القبول', 'n x'], ['ما المشكلة؟'], ['', 'x']], [
    ['بيت البروستد', 61, 118, '82%', '<span class="bad">طلباته نزلت إلى النصف</span>', btn('اتصل', 1)],
    ['مقهى الحي', 74, 80, '88%', '<span class="warn">يرفض طلبات كثيرة</span>', btn('اتصل')],
    ['ركن البرجر', 156, 149, '96%', 'لا توجد', btn('افتح')],
    ['حلويات الديرة', 203, 171, '97%', 'لا توجد', btn('افتح')],
    ['شاورما الأصيل', 487, 441, '98%', 'لا توجد', btn('افتح')],
  ].map(([k, ...r]) => [`<b>${k}</b>`, ...r]))}`),

  'admin-money': adm('المال والأسعار', 'المال والأسعار', btn('نزّل Excel'), `<div class="figs">${fig('إيراد Brodone في ديسمبر، بالريال', sar(fee), `${n0(fee)} طلبًا مكتملًا × ريال واحد`, 'big')}${fig('الاشتراكات', '0.00', 'كل المطاعم في أول 6 أشهر')}${fig('مع الضريبة', sar(fee * 1.15), 'تصدر الفواتير آخر الشهر')}</div>
<div class="two even"><div><h2>الأسعار، تغيّرها أنت وحدك</h2><ul>${money('رسم كل طلب مكتمل', 1)}${money('الاشتراك الشهري بعد 6 أشهر', 99)}${money('كل فرع إضافي شهريًا', 49)}${money('الاشتراك السنوي', 990)}</ul><p class="dim">قبل الضريبة.</p></div>
<div><h2>فواتير لم تُسدد</h2><ul>${money('<b>بيت البروستد</b><small>فاتورة نوفمبر، متأخرة 3 أيام</small>', 118 * 1.15)}${money('<b>مقهى الحي</b><small>فاتورة نوفمبر، متأخرة 3 أيام</small>', 80 * 1.15)}</ul></div></div>`),

  'admin-ads': adm('الإعلانات', 'الإعلانات', btn('غيّر الأسعار'), `<h2>ينتظر موافقتك</h2><div class="review"><div class="banner"><img src="photos/plate.webp" alt=""><div><small>إعلان</small><b>وجبة شاورما عربي بـ 28 ريالًا</b><span>شاورما الأصيل</span></div></div><div><p><b>شاورما الأصيل</b></p><p>صورة أعلى الرئيسية، من 4 إلى 10 يناير</p><p>${sar(280)} ريالًا قبل الضريبة</p><p class="acts">${btn('وافق', 1)}${btn('ارفض مع السبب')}</p></div></div>
<div class="two even gap"><div><h2>أماكن الإعلان وأسعارها</h2>${table([['المكان'], ['سعر اليوم', 'n'], ['المحجوز اليوم', 'n']], [['<b>صورة أعلى الرئيسية</b>', '40.00', '1 من 3'], ['<b>مطعم مميز</b>', '25.00', '3 من 4']])}</div>
<div><h2>تعمل الآن</h2><ul>${line('<b>ركن البرجر</b><small>صورة أعلى الرئيسية، حتى 2 يناير</small>', btn('أوقفه'))}${line('<b>بيت البروستد</b><small>مطعم مميز، حتى 5 يناير</small>', btn('أوقفه'))}${line('<b>مقهى الحي</b><small>مطعم مميز، حتى 3 يناير</small>', btn('أوقفه'))}${line('<b>شاورما الأصيل</b><small>مطعم مميز، حتى 31 ديسمبر</small>', btn('أوقفه'))}</ul></div></div>`),

  'admin-alerts': adm('الإشعارات', 'الإشعارات', btn('إشعار جديد', 1), `<h2>تعمل وحدها</h2>${table([['الإشعار'], ['متى يُرسل؟'], ['أُرسل في 30 يومًا', 'n x'], ['جاء منه طلب', 'n x'], ['يعمل']], [
    ['<b>مراحل الطلب</b>', 'عند القبول والجاهزية والإلغاء', n0(9340), '—', sw(true)],
    ['<b>نسيت سلتك</b>', 'بعد ساعة من سلة لم تكتمل', 640, 118, sw(true)],
    ['<b>لم يطلب بعد</b>', 'بعد 24 ساعة من التسجيل', 310, 41, sw(true)],
    ['<b>اشتقنا لك</b>', 'بعد 30 يومًا دون طلب', 205, 22, sw(true)],
    ['<b>تقييم منخفض</b>', 'فورًا، إلى فريق الدعم', 17, '—', sw(true)],
  ])}
<div class="two even gap"><div><h2>إشعار جديد</h2><div class="pair"><div class="field"><span>لمن؟</span><div>من لم يطلب منذ 30 يومًا</div></div><div class="field"><span>متى؟</span><div>الخميس، 7:00 مساءً</div></div></div><div class="field"><span>النص</span><div>عروض نهاية الأسبوع بدأت في العليا.</div></div><p class="acts">${btn('جدوله', 1)}</p></div><div><h2>سيصل إلى 1,240 عميلًا</h2><ul>${line('انقطعوا أكثر من 30 يومًا', '<b class="n">1,890</b>')}${line('لم يوافقوا على رسائل العروض', '<b class="n" dir="ltr">-560</b>')}${line('وصلوا حد الرسائل هذا الأسبوع', '<b class="n" dir="ltr">-90</b>')}</ul></div></div>`),

  'admin-tools': adm('الأدوات المربوطة', 'الأدوات المربوطة', '', `${table([['الأداة'], ['ماذا تفعل'], ['الحالة']], [['ميسر', 'الدفع، ويرسل المال إلى المطعم', 1], ['فورجوالي', 'رمز الدخول برسالة أو واتساب', 1], ['OneSignal', 'إشعارات الطلب والعروض', 1], ['Adjust', 'من أي إعلان أو رابط جاء العميل', 1], ['PostHog', 'أين يتوقف العميل داخل التطبيق', 1], ['Odoo', 'الفواتير والحسابات', 1], ['خرائط جوجل', 'المسافة والطريق إلى الفرع', 1], ['OpenLoyalty', 'النقاط والمكافآت', 0], ['MCP', 'تقارير لمساعدك الذكي', 0]].map(([t, d, on]) => [`<b>${t}</b>`, d, on ? '<span class="good">تعمل</span>' : '<span class="warn">في الإصدار 1.2</span>']))}
<div class="two even gap"><div><h2>كم عميلًا وصل إلى كل خطوة اليوم</h2>${bars([['فتح مطعمًا', 9120], ['فتح صنفًا', 5470], ['أضاف للسلة', 2310], ['بدأ الدفع', 1560], ['قُبل طلبه', 1230]])}</div><div><h2>من أين جاءت الطلبات اليوم</h2>${bars([['باركود الكيس', 402], ['إعادة طلب', 331], ['بحث داخل Brodone', 246], ['إعلانات', 158], ['خرائط جوجل', 93]])}</div></div>`),
};
export const WIDE = { ...cashier, ...merchant, ...admin };
