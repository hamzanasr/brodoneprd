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
  fork: '<path d="M7 3v18M4 3v5a3 3 0 006 0V3M17 21v-8M17 13c-2 0-3-2-3-5s1-5 3-5z"/>',
  cup: '<path d="M4 9h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5zM16 10h2a2.5 2.5 0 010 5h-2M8 3v3M12 3v3"/>',
  cake: '<path d="M4 20h16v-8H4zM4 16c3 2 5-1 8 0s5 2 8 0M12 12V7M12 4v.01"/>',
  bread: '<path d="M5 20V11a4 4 0 012-7h10a4 4 0 012 7v9zM10 9v5M14 9v5"/>',
  juice: '<path d="M6 8h12l-1.5 13h-9zM12 8l2-5h3M7 13h10"/>',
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
// Delivery or pickup is chosen inside the restaurant page only.
const modes = (on) => `<div class="modes">${['توصيل', 'استلام من الفرع'].map((t) => `<span class="${t === on ? 'on' : ''}">${t}</span>`).join('')}</div>`;
const stars = (n) => `<span class="stars">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
const REVIEWS = [ // name, stars, when, text, restaurant reply
  ['نورة', 5, 'أمس', 'وصل ساخنًا وقبل الموعد.', ''],
  ['سعد', 2, 'قبل 3 أيام', 'البطاطس وصلت باردة.', 'نعتذر منك، وأعدنا لك ثمنها.'],
  ['ليان', 4, 'قبل 5 أيام', 'الطعم ممتاز، والتغليف يحتاج تحسينًا.', ''],
];
const near = [
  ['wrap', 'شاورما الأصيل', '1.2 كم · توصيل واستلام', '4.6'],
  ['burger', 'ركن البرجر', '1.8 كم · توصيل واستلام', '4.4'],
  ['chicken', 'بيت البروستد', '2.3 كم · توصيل واستلام', '4.5'],
  ['coffee', 'مقهى الحي', '2.6 كم · استلام فقط', '4.7'],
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
const homeTop = `<div class="where"><div><small>موقعك</small><h1>العليا، الرياض</h1></div>${svg(I.bell, 26)}</div>
<div class="search">${svg(I.find, 20)}ابحث عن مطعم أو صنف</div>
<div class="live"><div class="sum"><b>طلبك A47 يُجهّز الآن</b><span>يصل 8:45</span></div><div class="prog"><i class="on"></i><i class="on"></i><i></i><i></i></div></div>
<div class="kinds">${[['fork', 'مطاعم'], ['cup', 'كافيهات'], ['cake', 'حلويات'], ['bread', 'مخابز'], ['juice', 'عصائر']].map(([i, t]) => `<div><i>${svg(I[i], 28)}</i><span>${t}</span></div>`).join('')}</div>
<div class="ad"><img src="photos/burger.webp" alt=""><div><small>إعلان</small><b>خصم 20% على برجر لحم</b><span>ركن البرجر</span></div></div>
${h2('مطاعم مميزة', 'إعلان')}${tiles([['chicken', 'بيت البروستد', '4.5 · 2.3 كم'], ['coffee', 'مقهى الحي', '4.7 · 2.6 كم']])}`;
const rows = (list) => list.map(([p, t, d, r]) => `<div class="row">${pic(p)}<div><b>${t}</b><small>${d}</small></div><b>${r}</b></div>`).join('');
// Points: rewards ready to use come first, then the nearest to a reward. The account shows three, the rest have their own page.
const POINTS = [ // restaurant, points, needed, reward
  ['ركن البرجر', 320, 300, 'بطاطس مجانية'],
  ['حلويات الديرة', 200, 200, 'كنافة مجانية'],
  ['شاورما الأصيل', 245, 300, 'حمص مجاني'],
  ['بيت البروستد', 180, 250, 'مشروب مجاني'],
  ['مطبخ أم خالد', 130, 200, 'سلطة مجانية'],
  ['مقهى الحي', 60, 150, 'قهوة مجانية'],
];
const point = ([t, p, need, gift]) => (p >= need
  ? `<div class="pt"><div><b>${t}</b><small class="good">${gift}، جاهزة لك</small></div><span class="btn go">استخدمها</span></div>`
  : `<div class="pt"><div><b>${t}</b><small>باقي ${need - p} نقطة على ${gift}</small><div class="meter"><i style="width:${(p / need) * 100}%"></i></div></div><b>${p}</b></div>`);
export const PHONE = {
  'customer-home': phone(homeTop, nav('الرئيسية')),
  'customer-home-full': phone(`${homeTop}
${h2('أصناف عليها خصم', 'عرض الكل')}${tiles(DEALS.slice(0, 2).map(([p, t, , v, d]) => [p, t, `${was(v, d)}`]))}
${h2('اطلب مرة ثانية')}<div class="row">${pic('plate')}<div><b>شاورما الأصيل</b><small>وجبة شاورما عربي، حمص</small></div><b>40.00</b></div>
${h2('قريب منك')}${rows(near)}`, nav('الرئيسية')).replace('"phone"', '"phone full"'),

  'customer-category': phone(`<h1>مطاعم</h1>
<div class="cats">${[['plate', 'الكل'], ['wrap', 'شاورما'], ['burger', 'برجر'], ['chicken', 'بروستد'], ['fattoush', 'سلطات']].map(([p, t], i) => `<div class="${i ? '' : 'on'}">${pic(p)}<span>${t}</span></div>`).join('')}</div>
<div class="first"><small>إعلان</small>${rows([near[2]])}</div>
${rows([near[0], near[1], ['fattoush', 'سلطات البستان', '3.1 كم · توصيل فقط', '4.3'], ['plate', 'مطبخ أم خالد', '3.4 كم · توصيل واستلام', 'جديد']])}`, nav('الرئيسية')),

  'customer-reviews': phone(`<span class="crumb">${svg(I.back, 20)}شاورما الأصيل</span><h1>التقييمات</h1>
<div class="score"><b>4.6</b><div>${[[5, 156], [4, 34], [3, 12], [2, 6], [1, 4]].map(([n, v]) => `<span>${n}</span><i><em style="width:${(v / 212) * 100}%"></em></i>`).join('')}</div></div><small>212 تقييمًا، كلها من طلبات مكتملة</small>
<div class="tabs"><span class="on">الأحدث</span><span>الأعلى</span><span>الأقل</span></div>
${REVIEWS.map(([a, n, w, t, r]) => `<div class="rev"><div class="sum"><b>${a}</b><small>${w}</small></div>${stars(n)}<p>${t}</p>${r ? `<p class="reply"><b>رد المطعم</b><br>${r}</p>` : ''}</div>`).join('')}`, nav('الرئيسية')),

  'customer-offers': phone(`<h1>العروض</h1><p class="dim">قريب من العليا، والأكثر توفيرًا أولًا</p>
<div class="promos"><div><b>خصم 10%</b><small>عند 12 مطعمًا</small></div><div><b>توصيل مجاني</b><small>فوق 50 ريالًا، عند 9 مطاعم</small></div></div>
<div class="flash">${pic('wrap')}<div class="sum"><b>عرض الساعة</b><b><bdi dir="ltr">42:17</bdi></b></div><h3>شاورما دجاج</h3><p>شاورما الأصيل</p><div class="sum"><span>${was(12, 30)} ريال</span><span>بقي 14 من 40</span></div><div class="meter"><i style="width:35%"></i></div></div>
${DEALS.map(([p, t, r, v, d]) => `<div class="row">${pic(p)}<div><b>${t}</b><small>${r}</small><span>${was(v, d)}</span></div><b class="bad">${d}%</b></div>`).join('')}`, nav('العروض')),

  'customer-store': phone(`<img class="cover" src="photos/wrap.webp" alt="" style="height:140px"><span class="back">${svg(I.back)}</span>
<h1>شاورما الأصيل</h1><p>4.6 من <u>212 تقييمًا</u> · مفتوح حتى 1:00</p>
${modes('توصيل')}
<div class="sum"><span>يصلك خلال 40 دقيقة</span><b>8.00 ريال</b></div><p class="promo">توصيل مجاني للطلب فوق 50 ريالًا</p>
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
<h2>توصيل إلى</h2><div class="sum"><span>البيت، شارع العليا العام</span><b class="bad">غيّره</b></div>
<div class="sum brk"><span>وجبة شاورما عربي، كبير وجبن</span><b>36.00</b></div><div class="sum"><span>حمص</span><b>12.00</b></div><div class="sum"><span>توصيل المطعم</span><b>8.00</b></div>
<div class="coupon"><span>عندك كوبون؟</span><b class="bad">أضفه</b></div>
<h2>الدفع</h2><div class="opt on"><i></i><span>Apple Pay</span></div><div class="opt"><i></i><span>مدى أو بطاقة</span></div><div class="opt"><i></i><span>تابي، قسّمها على 4</span><span>14.00</span></div><div class="opt"><i></i><span>تمارا</span></div>
<div class="sum t" style="margin-top:12px"><span>الإجمالي مع الضريبة</span><span>56.00 ريال</span></div>
<small>تشتري من شاورما الأصيل، وهو المسؤول عن الطلب والتوصيل والتعويض. يصله اسمك وجوالك وعنوانك.</small>`,
  '<div class="bar"><span class="btn go">ادفع 56.00 ريال</span></div>'),

  'customer-track': phone(`<p class="dim">توصيل من شاورما الأصيل</p><div class="num">A47</div><p style="margin:4px 0 26px">يصل حوالي <b>8:45</b> إلى البيت</p>
<ul class="steps"><li class="on">قبله المطعم<small>8:03</small></li><li class="on">جُهّز<small>8:22</small></li><li class="on now">خرج مع السائق فهد<small>8:25</small></li><li>وصلك</li></ul>
<div class="code"><span>أعطِ السائق هذا الرمز عند الاستلام</span><b>4817</b></div>
<div style="display:flex;gap:12px;margin-top:16px"><span class="btn" style="flex:1">اتصل بالسائق</span><span class="btn" style="flex:1">اتصل بالمطعم</span></div>
<p class="dim" style="margin-top:22px">وجبة شاورما عربي، حمص<br>دفعت 56.00 ريال عبر Apple Pay</p>`, nav('طلباتي')),

  'customer-track-pickup': phone(`<p class="dim">اعرض هذا الرقم للكاشير</p><div class="num">A45</div><p style="margin:4px 0 26px">شاورما الأصيل، فرع العليا</p>
<ul class="steps"><li class="on">قبله المطعم<small>7:41</small></li><li class="on">جُهّز<small>8:00</small></li><li class="on now">جاهز، تعال استلمه<small>8:01</small></li><li>استلمته</li></ul>
<div style="display:flex;gap:12px;margin-top:6px"><span class="btn go" style="flex:1">الطريق إلى الفرع</span><span class="btn" style="flex:1">اتصل بالمطعم</span></div>
<p class="dim" style="margin-top:24px">وجبة شاورما عربي، حمص<br>دفعت 40.00 ريال عبر مدى</p>`, nav('طلباتي')),

  driver: phone(`<p class="dim">شاورما الأصيل، توصيل</p><div class="num">A44</div>
<h2>ريما</h2><p>شارع الأمير سلطان، مبنى 27، شقة 4</p><small>1.6 كم من الفرع. ملاحظتها: الباب الجانبي.</small>
<div style="display:flex;gap:12px;margin-top:16px"><span class="btn go" style="flex:1">افتح الطريق</span><span class="btn" style="flex:1">اتصل بالعميل</span></div>
<h2>الطلب</h2><div class="sum"><span>شاورما دجاج</span><b>1</b></div><div class="sum"><span>بطاطس</span><b>1</b></div><p class="good">مدفوع، لا تأخذ مالًا من العميل.</p>
<h2>رمز العميل</h2><div class="pin"><b>7</b><b>2</b><b></b><b></b></div>`,
  '<div class="bar"><span class="btn">لم أجد العميل</span><span class="btn go">سلّمت الطلب</span></div>'),

  'customer-account': phone(`<h1>نورة</h1><p class="dim"><bdi dir="ltr">050 000 0001</bdi></p>
<div class="wallet"><p>عندك مكافأتان جاهزتان</p><span>من نقاطك عند 20 مطعمًا</span></div>
${POINTS.slice(0, 3).map(point).join('')}
<div class="more">كل نقاطي (20 مطعمًا)</div>
<h2>الإعدادات</h2><ul>${['عناويني', 'الإشعارات', 'الخصوصية', 'اللغة', 'المساعدة والشكاوى'].map((t) => `<li class="li"><span>${t}</span></li>`).join('')}</ul>`, nav('حسابي')),

  'customer-points': phone(`<span class="crumb">${svg(I.back, 20)}حسابي</span><h1>نقاطي</h1>
<div class="search">${svg(I.find, 20)}ابحث بين 20 مطعمًا</div>
<div class="tabs"><span class="on">الكل</span><span>جاهزة (2)</span><span>تنتهي قريبًا (1)</span></div>
${h2('جاهزة لك')}${POINTS.slice(0, 2).map(point).join('')}
${h2('الأقرب إلى المكافأة')}${POINTS.slice(2).map(point).join('')}`, nav('حسابي')),
};

// ---------- cashier app ----------
const tbar = (on) => `<div class="tbar"><b>العليا</b>${['الطلبات', 'نفد من المنيو', 'إغلاق الوردية'].map((t) => `<span class="${t === on ? 'on' : ''}">${t}</span>`).join('')}<span class="sp good">متصل</span><span class="btn white">أوقف الاستقبال</span></div>`;
const ord = (id, who, what, note, btn, cls = 'dim') => `<div class="ord"><b>${id}</b> ${who}<p>${what}<small class="${cls}">${note}</small></p><span class="btn go">${btn}</span></div>`;
const cashier = {
  'cashier-new': `<div class="tab"><div class="new"><div><h1>طلب جديد A47</h1><p class="dim big">نورة · <bdi dir="ltr">050 000 0001</bdi> · مدفوع</p><p class="big way"><b>توصيل</b> إلى شارع العليا العام، 2.1 كم</p>
<ul><li class="li"><b>1</b><span class="g">وجبة شاورما عربي<small>كبير، جبن، <b class="bad">بدون بصل</b></small></span></li><li class="li"><b>1</b><span class="g">حمص</span></li></ul><p class="big">الإجمالي مع التوصيل <b>56.00 ريال</b></p></div>
<div><p class="dim big">الوقت المتبقي للقبول</p><div class="clock">2:14</div><p class="dim big">جاهز خلال كم دقيقة؟</p><div class="mins"><span>10</span><span>15</span><span class="on">20</span><span>30</span></div><span class="btn go">اقبل الطلب</span><span class="btn">ارفض مع السبب</span></div></div></div>`,
  'cashier-orders': `<div class="tab">${tbar('الطلبات')}<div class="cols"><section><h2>جديدة (1)</h2>${ord('A48', 'خالد · استلام', '3 وجبات شاورما عربي', 'باقي 2:40 للقبول', 'افتح الطلب', 'bad')}</section><section><h2>تُجهّز (2)</h2>${ord('A46', 'سعد · استلام', '2 شاورما دجاج، بطاطس', 'متأخر 4 دقائق', 'جاهز', 'bad')}${ord('A47', 'نورة · توصيل', 'وجبة شاورما عربي، حمص', 'جاهز حوالي 8:23', 'جاهز')}</section><section><h2>جاهزة (2)</h2>${ord('A44', 'ريما · توصيل', 'شاورما دجاج، بطاطس', 'السائق فهد، 1.6 كم', 'خرج مع السائق')}${ord('A45', 'ليان · استلام', 'وجبة شاورما عربي، حمص', 'جاهز منذ 6 دقائق', 'استلمه العميل')}</section></div></div>`,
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
// Where each kind of ad shows, drawn as a small phone: grey boxes, then the ad in red.
const AD = [ // name, price a day, place, grey boxes, red box (x y w h)
  ['بنر أعلى الرئيسية', 40, 'أول ما يراه العميل', [[6, 54, 27, 22], [37, 54, 27, 22]], [6, 24, 58, 24]],
  ['مطعم مميز', 25, 'صف «مطاعم مميزة»', [[6, 24, 58, 24], [37, 54, 27, 22]], [6, 54, 27, 22]],
  ['أول التصنيف', 20, 'أول قائمة المطاعم أو الكافيهات', [[6, 20, 58, 12], [6, 57, 58, 9], [6, 71, 58, 9]], [6, 38, 58, 14]],
  ['بنر صفحة العروض', 15, 'أعلى صفحة العروض', [[6, 48, 27, 30], [37, 48, 27, 30]], [6, 20, 58, 22]],
];
const box = ([x, y, w, h], c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>`;
const place = ([t, v, d, grey, red], i) => `<div class="${i ? '' : 'on'}"><svg width="70" height="116" viewBox="0 0 70 116"><rect x="1" y="1" width="68" height="114" rx="9" fill="#fff" stroke="#b8afac"/>${[[34, 9, 30, 6], [6, 84, 58, 9], [6, 97, 58, 9], ...grey].map((b) => box(b, '#e8e3e1')).join('')}${box(red, '#a3201a')}</svg><span><b>${t}</b><small>${d}</small><small>${v} ريالًا في اليوم</small></span></div>`;
const offerTabs = (on) => `<div class="tabs">${['عروضي', 'عروض Brodone (3)'].map((t) => `<span class="${t === on ? 'on' : ''}">${t.replace('Brodone', '<bdi>Brodone</bdi>')}</span>`).join('')}</div>`;
const setup = (on, title, act, body) => dash('الإعدادات', title, act, `<div class="tabs">${['المتجر', 'الأوقات', 'التوصيل والاستلام', 'الدفع', 'الموظفون'].map((t) => `<span class="${t === on ? 'on' : 'x'}">${t}</span>`).join('')}</div>${body}`);
const field = (t, v) => `<div class="field"><span>${t}</span><div>${v}</div></div>`;
const pair = (...f) => `<div class="pair">${f.join('')}</div>`;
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

  'dash-offers': dash('العروض والكوبونات', 'العروض والكوبونات', btn('كوبون جديد') + btn('عرض جديد', 1), `${offerTabs('عروضي')}${table([['العرض'], ['الخصم'], ['المدة', 'x'], ['استُخدم', 'n x'], ['الحالة']], [
    ['<b>عرض الساعة</b><small>شاورما دجاج</small>', '30%', 'كل يوم من 4 إلى 5 مساءً', '26 من 40', '<span class="good">يعمل الآن</span>'],
    ['<b>خصم على صنف</b><small>بطاطس</small>', '25%', 'حتى 5 يناير', '38', '<span class="good">يعمل</span>'],
    ['<b>كوبون AHLAN10</b><small>أول طلب من المتجر</small>', '10 ريالات', 'حتى 31 يناير', '22 من 100', '<span class="good">يعمل</span>'],
    ['<b>كوبون FAMILY</b><small>للطلب فوق 120 ريالًا</small>', '15%', 'من 1 إلى 15 يناير', '0 من 200', '<span class="warn">ينتظر موافقة Brodone</span>'],
  ])}
<div class="two even gap"><div><h2>عرض ساعة جديد</h2><div class="pair"><div class="field"><span>الصنف</span><div>حمص، 12.00 ريال</div></div><div class="field"><span>الخصم، من 30% فأكثر</span><div>40%</div></div></div><div class="pair"><div class="field"><span>الوقت</span><div>من 3:00 إلى 4:00 مساءً</div></div><div class="field"><span>كم قطعة؟</span><div>30</div></div></div><div class="field"><span>الأيام</span><div>الأحد، الثلاثاء</div></div><p class="acts">${btn('انشر العرض', 1)}</p></div>
<div><h2>هكذا يراه العميل</h2><div class="li">${pic('hummus')}<span class="g"><b>حمص</b><small>${was(12, 40)} ريال، بقي 30 من 30</small></span></div><p class="dim" style="margin-top:14px">أنت تدفع قيمة الخصم: ${sar(12 * 0.4)} ريال لكل قطعة، و${sar(12 * 0.4 * 30)} ريالًا كحد أقصى في المرة الواحدة.</p></div></div>`),

  'dash-campaigns': dash('العروض والكوبونات', 'العروض والكوبونات', '', `${offerTabs('عروض Brodone (3)')}<p>عروض جاهزة من Brodone. اشترك فيما يناسبك، وحدد مدتك.</p>
${table([['العرض'], ['متاح حتى', 'x'], ['اشترك فيه', 'n x'], ['حالتك']], [
    ['<b>خصم 10%</b><small>على كل المنيو أو أقسام تختارها</small>', '31 يناير', '12 مطعمًا', btn('اشترك', 1)],
    ['<b>توصيل مجاني</b><small>للطلب فوق 50 ريالًا</small>', '28 فبراير', '9 مطاعم', '<span class="good">مشترك حتى 15 يناير</span>'],
    ['<b>خصم 15 ريالًا</b><small>لأول طلب من متجرك، فوق 60 ريالًا</small>', '31 يناير', '6 مطاعم', btn('اشترك')],
  ])}
<div class="two even gap"><div><h2>اشترك في خصم 10%</h2>${pair(field('من', '1 يناير'), field('إلى', '10 يناير'))}${field('على ماذا؟', 'كل المنيو')}${field('رقم ترخيص التخفيضات', '<span class="dim">من وزارة التجارة</span>')}<p class="acts">${btn('أكد الاشتراك', 1)}</p></div>
<div><h2>كم تتحمل؟</h2><ul>${money('متوسط طلبك', 48)}${money('الخصم 10%', -4.8)}${money('<b>يدفع العميل</b>', 43.2)}</ul><p class="dim" style="margin-top:12px">أنت تدفع قيمة الخصم. تستطيع الخروج من العرض في أي وقت.</p></div></div>`),

  'dash-ads': dash('الإعلانات', 'الإعلانات', '', `<h2>إعلان جديد: أين يظهر؟</h2><div class="places">${AD.map(place).join('')}</div>
<div class="two gap"><div><div class="pair"><div class="field"><span>من</span><div>4 يناير</div></div><div class="field"><span>إلى</span><div>10 يناير</div></div></div><div class="field"><span>العنوان</span><div>وجبة شاورما عربي بـ 28 ريالًا</div></div><div class="banner"><img src="photos/plate.webp" alt=""><div><small>إعلان</small><b>وجبة شاورما عربي بـ 28 ريالًا</b><span>شاورما الأصيل</span></div></div></div>
<div><h2>التكلفة قبل الإرسال</h2><ul>${money('7 أيام × 40 ريالًا', 280)}${money('ضريبة 15%', 42)}${money('<b>الإجمالي</b>', 322)}</ul><p style="margin-top:12px">لا تدفع شيئًا قبل موافقة Brodone. عند الموافقة تصلك فاتورة الإعلان.</p><p class="acts">${btn('أرسل للموافقة', 1)}</p></div></div>
<h2 class="gap">إعلاناتك</h2>${table([['الإعلان'], ['الحالة'], ['شاهدوه', 'n x'], ['فتحوه', 'n x'], ['طلبوا', 'n'], ['المبيعات بالريال', 'n x']], [
    ['<b>بنر أعلى الرئيسية</b><small>من 4 إلى 10 يناير</small>', '<span class="warn">ينتظر الموافقة</span>', '—', '—', '—', '—'],
    ['<b>مطعم مميز</b><small>من 24 إلى 31 ديسمبر</small>', '<span class="good">يعمل</span>', n0(3840), 212, 31, sar(1488)],
    ['<b>بنر أعلى الرئيسية</b><small>من 1 إلى 7 ديسمبر</small>', 'انتهى', n0(6120), 348, 47, sar(2256)],
  ])}`),

  'dash-messages': dash('الرسائل والنقاط', 'الرسائل والنقاط', btn('رسالة جديدة', 1), `<div class="two even"><div><h2>رسالة إلى من انقطعوا</h2><div class="field"><span>لمن؟</span><div>من لم يطلب منذ 30 يومًا (437)</div></div><div class="field"><span>نص الرسالة</span><div>اشتقنا لك! حمص مجاني مع أي وجبة حتى الخميس.</div></div><div class="field"><span>متى؟</span><div>اليوم، 6:00 مساءً</div></div><p>تصل إلى <b>248</b> عميلًا وافقوا على رسائلك. إشعار التطبيق بلا تكلفة.</p><p class="acts">${btn('أرسل', 1)}</p></div>
<div><h2>تعمل وحدها</h2><ul>${line('<b>النقاط</b><small>نقطة لكل ريال، و300 نقطة بحمص مجاني</small>', sw(true))}${line('<b>رسالة ترحيب</b><small>بعد يومين من أول طلب</small>', sw(true))}${line('<b>اشتقنا لك</b><small>بعد 30 يومًا دون طلب</small>', sw(true))}${line('<b>دعوة صديق</b><small>خصم 10 ريالات لكل منهما</small>', sw(false))}</ul><h2 class="gap">نتيجة آخر رسالة</h2><p>وصلت إلى 190 عميلًا، وجاء منها 17 طلبًا بـ 816 ريالًا.</p></div></div>`),

  'dash-links': dash('الباركود والروابط', 'الباركود والروابط', btn('رابط جديد', 1), `<div class="two"><div><h2>باركود متجرك</h2><div class="qr">${qr(180)}<div><p>ضعه على الأكياس والطاولات والفواتير. يفتح منيو متجرك مباشرة.</p><p class="acts">${btn('اطبع للكيس')}${btn('اطبع للطاولة')}</p></div></div></div><div><h2>صورة جاهزة للنشر</h2><img class="post" src="photos/wrap.webp" alt=""><p>شاورما دجاج، 12.00 ريال، مع باركود متجرك</p></div></div>
<h2 class="gap">من جاء من كل رابط، آخر 7 أيام</h2>${table([['الرابط'], ['فتحوه', 'n'], ['طلبوا', 'n'], ['المبيعات بالريال', 'n x']], [['باركود الكيس', 1184, 148, 7104], ['إعلان سناب', 960, 64, 3010], ['خرائط جوجل', 410, 52, 2496], ['إنستغرام', 522, 31, 1426]].map(([t, a, o, s]) => [`<b>${t}</b>`, n0(a), o, sar(s)]))}`),

  'dash-money': dash('المال', 'المال', btn('كشف للمحاسب'), `<div class="figs">${fig('يصل إلى حسابك الأحد، بالريال', sar(paid + fees + back), 'من ميسر إلى حسابك البنكي مباشرة، ولا يمر بنا', 'big')}${fig('رسم الطلبات حتى الآن', sar(done + vat), `${done} طلبًا، مع الضريبة`)}</div>
<div class="two"><div><h2>فواتير Brodone لك</h2>${table([['الفاتورة'], ['مع الضريبة', 'n'], ['الحالة'], ['', 'x']], [
    [`<b>طلبات ديسمبر</b><small>${done} طلبًا × ريال واحد</small>`, sar(done + vat), '<span class="warn">تصدر الليلة</span>', ''],
    ['<b>إعلان مطعم مميز</b><small>8 أيام × 25 ريالًا</small>', sar(200 * 1.15), '<span class="good">مدفوعة</span>', btn('نزّلها')],
    ['<b>إعلان بنر الرئيسية</b><small>7 أيام × 40 ريالًا</small>', sar(280 * 1.15), '<span class="good">مدفوعة</span>', btn('نزّلها')],
    ['<b>طلبات نوفمبر</b><small>441 طلبًا × ريال واحد</small>', sar(441 * 1.15), '<span class="good">مدفوعة</span>', btn('نزّلها')],
    ['<b>الاشتراك الشهري</b><small>يبدأ بعد 96 يومًا</small>', sar(99 * 1.15), 'لم يبدأ', ''],
  ])}</div>
<div><h2>كيف حُسب المبلغ القادم</h2><ul>${money('طلبات مدفوعة بمدى', paid)}${money('رسوم ميسر وضريبتها', fees)}${money('مبالغ أعدتها لعملاء', back)}${money('<b>يصل إلى حسابك</b>', paid + fees + back)}</ul></div></div>`),

  'dash-reviews': dash('التقييمات', 'التقييمات', '', `<div class="figs">${fig('التقييم', '4.6', 'من 212 تقييمًا', 'big')}${fig('بلا رد', '3', 'رد عليها')}${fig('طلبات حذف', '1', 'عند Brodone')}</div>
<ul class="revs">${[['ريما', 1, 'طلب A12، اليوم', 'الطلب ناقص، ولم يرد أحد على اتصالي.', btn('رد عليه', 1) + btn('اطلب حذفه')], ['خالد', 1, 'طلب C07، قبل 4 أيام', 'لا تطلبوا منه، أعرف صاحبه شخصيًا.', '<span class="warn">طلبت حذفه، والقرار خلال يومي عمل</span>'], ['سعد', 2, 'طلب B31، قبل 3 أيام', 'البطاطس وصلت باردة.', '<span class="good">رددت عليه</span>'], ['نورة', 5, 'طلب C22، أمس', 'وصل ساخنًا وقبل الموعد.', btn('رد عليه')]].map(([a, n, w, t, act]) => `<li class="li"><div class="g"><b>${a}</b> ${stars(n)}<small>${w}</small>${t}</div><div class="acts">${act}</div></li>`).join('')}</ul>
<div class="gap note"><b>طلب حذف تقييم</b><p>لا تستطيع حذف التقييم بنفسك. اختر السبب وأرفق ما يثبته: كاذب، أو مسيء، أو فيه معلومات شخصية. يبقى ظاهرًا حتى يصدر القرار.</p></div>`),

  'dash-delivery': setup('التوصيل والاستلام', 'التوصيل والاستلام', btn('احفظ', 1), `<div class="two even gap"><div><ul>${line('<b>التوصيل</b><small>يوصل سائق من عندك</small>', sw(true))}</ul>${pair(field('أبعد مسافة', '6 كم'), field('رسم التوصيل', '8 ريالات'))}${pair(field('أقل مبلغ للطلب', '30 ريالًا'), field('مجاني للطلب فوق', '120 ريالًا'))}${field('أوقات التوصيل', 'كل يوم من 1:00 ظهرًا إلى 12:00 ليلًا')}<ul>${line('<b>الاستلام من الفرع</b><small>جاهز عادة خلال 20 دقيقة</small>', sw(true))}</ul></div>
<div><h2>سائقوك</h2><ul>${line('<b>فهد</b><small>شهادته الصحية حتى 12 يونيو</small>', '<span class="good">يعمل الآن</span>')}${line('<b>ماجد</b><small>شهادته الصحية حتى 3 مارس</small>', 'خارج الدوام')}</ul><p class="acts">${btn('أضف سائقًا')}</p><h2 class="gap">تصريح التوصيل المنزلي</h2><p>من البلدية، ساري حتى 1 سبتمبر 2027.</p><p class="dim">رسم التوصيل كله لك، ولا يأخذ Brodone منه شيئًا.</p></div></div>`),

  'dash-pay': setup('الدفع', 'وسائل الدفع', '', `<p>اربط حسابك أنت. مبلغ كل طلب ينزل في حسابك مباشرة، ولا يمر بـ Brodone.</p><div class="two gap"><div>${table([['الشركة'], ['ماذا يرى العميل', 'x'], ['حسابك'], ['تظهر للعميل']], [
    ['<b>ميسر</b><small>بوابة الدفع</small>', 'Apple Pay ومدى وبطاقة', '<span class="good">مربوط</span>', sw(true)],
    ['<b>تابي</b><small>تقسيط، اختياري</small>', 'قسّمها على 4', '<span class="good">مربوط</span>', sw(true)],
    ['<b>تمارا</b><small>تقسيط، اختياري</small>', 'قسّم أو ادفع لاحقًا', btn('اربطه', 1), sw(false)],
    ['<b>نقدًا</b><small>في الفرع</small>', 'بعد أول طلب، حتى 300 ريال', '—', sw(true)],
  ])}</div><div><h2>كيف تربط تمارا؟</h2><ol class="ol"><li>افتح حساب تاجر عند تمارا ووقّع عقدك معها.</li><li>انسخ مفتاحي الربط من حسابك هناك.</li><li>الصقهما هنا، ونجربهما لك.</li></ol>${field('المفتاح العام', '<span class="dim">الصقه هنا</span>')}${field('المفتاح السري', '<span class="dim">الصقه هنا</span>')}<p class="acts">${btn('جرّب الربط', 1)}</p></div></div>`),
};

const adm = (...a) => shell('Brodone', 'لوحة الإدارة', [['ينتظر قرارك', 8], ['المطاعم'], ['الطلبات'], ['العروض'], ['الإعلانات'], ['الإشعارات'], ['المال والأسعار'], ['الأدوات المربوطة'], ['الإعدادات']], ['ينتظر قرارك', 'المطاعم', 'الطلبات', 'المزيد'], ...a);
const fee = 4512, subs = 6, adsIn = 2360;
const admin = {
  'admin-tasks': adm('ينتظر قرارك', '8 أمور تنتظر قرارك', '', table([['النوع'], ['التفاصيل'], ['المطعم', 'x'], ['الوقت الباقي'], ['', 'x']], [
    ['مطعم لا يرد', 'شكوى طلب ناقص، بلا رد', 'بيت البروستد', '<span class="bad">40 دقيقة</span>', btn('ذكّره', 1)],
    ['صنف جديد', 'برجر لحم، 26 ريالًا', 'شاورما الأصيل', '3 ساعات', btn('راجعه')],
    ['صنف جديد', 'كنافة بالجبن، 18 ريالًا', 'حلويات الديرة', '5 ساعات', btn('راجعه')],
    ['إعلان', 'بنر أعلى الرئيسية، 7 أيام', 'شاورما الأصيل', '6 ساعات', btn('راجعه')],
    ['مطعم جديد', 'كل المستندات مكتملة', 'مطبخ أم خالد', 'يوم', btn('راجعه')],
    ['حذف تقييم', 'المطعم يقول إنه كاذب', 'شاورما الأصيل', 'يوم', btn('راجعه')],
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

  'admin-merchant': adm('المطاعم', 'أضف مطعمًا', btn('احفظ', 1), `<div class="two even"><div><h2>بيانات المنشأة</h2>${pair(field('الاسم في التطبيق', 'مطبخ أم خالد'), field('التصنيف', 'مطاعم'))}${field('الاسم في السجل التجاري', 'مؤسسة أم خالد لتقديم الوجبات')}${pair(field('رقم السجل التجاري', '1010000000'), field('المفوض وجواله', 'خالد، <bdi dir="ltr">050 000 0009</bdi>'))}${field('العنوان الوطني', 'مبنى 1234، شارع العليا العام، الرياض 12211')}${field('بريد الفواتير', 'invoices@example.com')}</div>
<div><h2>الضريبة</h2><div class="field"><span>هل هو مسجل في ضريبة القيمة المضافة؟</span><div class="pick"><b class="on">نعم</b><b>لا</b></div></div>${field('الرقم الضريبي، 15 رقمًا', '300000000000003')}<p class="good">الرقم صحيح، ويُكتب على كل فاتورة تصدر له.</p><h2 class="gap">المستندات</h2><ul>${line('السجل التجاري', '<span class="good">مرفق</span>')}${line('الرخصة البلدية', '<span class="good">مرفقة</span>')}${line('الشهادة الضريبية', '<span class="good">مرفقة</span>')}${line('تصريح التوصيل المنزلي', btn('أرفقه'))}</ul></div></div>
<div class="gap note"><b>بعد الحفظ</b><p>يُضاف المطعم إلى قيود وحده، وتصدر له الفواتير آليًا: الطلبات، والاشتراك، والإعلانات.</p></div>`),

  'admin-money': adm('المال والأسعار', 'المال والأسعار', btn('افتح قيود') + btn('نزّل Excel'), `<div class="figs">${fig('إيراد Brodone في ديسمبر، بالريال', sar(fee + subs * 99 + adsIn), 'قبل الضريبة', 'big')}${fig('الطلبات', sar(fee), `${n0(fee)} طلبًا`)}${fig('الاشتراكات', sar(subs * 99), `${subs} مطاعم`)}${fig('الإعلانات', sar(adsIn), '11 إعلانًا')}</div>
<h2>الفواتير، تصدر من قيود وحدها</h2>${table([['المطعم'], ['النوع'], ['في الضريبة', 'x'], ['مع الضريبة', 'n'], ['الحالة']], [
    ['بيت البروستد', 'طلبات نوفمبر، 118 طلبًا', 'مسجل', sar(118 * 1.15), '<span class="bad">متأخرة 3 أيام</span>'],
    ['مقهى الحي', 'طلبات نوفمبر، 80 طلبًا', 'غير مسجل', sar(80 * 1.15), '<span class="bad">متأخرة 3 أيام</span>'],
    ['شاورما الأصيل', 'إعلان مطعم مميز، 8 أيام', 'مسجل', sar(230), '<span class="good">مدفوعة</span>'],
    ['حلويات الديرة', 'اشتراك ديسمبر', 'مسجل', sar(99 * 1.15), '<span class="good">مدفوعة</span>'],
  ].map(([k, ...r]) => [`<b>${k}</b>`, ...r]))}
<div class="two even gap"><div><h2>الأسعار، تغيّرها أنت وحدك</h2><ul>${money('رسم كل طلب مكتمل', 1)}${money('الاشتراك الشهري بعد 6 أشهر', 99)}${money('كل فرع إضافي شهريًا', 49)}</ul></div><div><h2>متى تصدر كل فاتورة</h2><ul>${line('الطلبات', 'آخر يوم في الشهر')}${line('الاشتراك', 'بداية كل شهر اشتراك')}${line('الإعلان', 'عند موافقتك عليه')}</ul></div></div>`),

  'admin-campaigns': adm('العروض', 'العروض', btn('عرض جديد', 1), `${table([['العرض'], ['متاح للتجار', 'x'], ['اشترك فيه', 'n'], ['طلبات به', 'n x'], ['يعمل']], [
    ['<b>خصم 10%</b><small>على كل المنيو أو أقسام</small>', 'من 20 ديسمبر إلى 31 يناير', '12 من 28', 418, sw(true)],
    ['<b>توصيل مجاني</b><small>للطلب فوق 50 ريالًا</small>', 'من 15 ديسمبر إلى 28 فبراير', '9 من 28', 267, sw(true)],
    ['<b>خصم 15 ريالًا</b><small>لأول طلب من المتجر، فوق 60 ريالًا</small>', 'من 25 ديسمبر إلى 31 يناير', '6 من 28', 54, sw(true)],
  ])}
<div class="two even gap"><div><h2>عرض جديد</h2><div class="field"><span>النوع</span><div class="pick three"><b>خصم بنسبة</b><b>خصم بمبلغ</b><b class="on">توصيل مجاني</b></div></div>${pair(field('أقل مبلغ للطلب', '50 ريالًا'), field('لمن؟', 'كل المطاعم'))}${pair(field('متاح من', '15 ديسمبر'), field('إلى', '28 فبراير'))}<p class="acts">${btn('انشره للتجار', 1)}</p></div>
<div><h2>ماذا يحدث بعد النشر؟</h2><ol class="ol"><li>يصل إشعار لكل تاجر يناسبه العرض.</li><li>من أراد يشترك ويحدد مدته، ضمن المدة المتاحة.</li><li>يظهر العرض عند مطعمه وفي صفحة العروض.</li><li>يتوقف وحده عند نهاية مدته.</li></ol><p class="dim">التاجر يدفع قيمة العرض، ويرى التكلفة قبل الاشتراك.</p></div></div>`),

  'admin-ads': adm('الإعلانات', 'الإعلانات', btn('غيّر الأسعار'), `<h2>ينتظر موافقتك</h2><div class="review"><div class="banner"><img src="photos/plate.webp" alt=""><div><small>إعلان</small><b>وجبة شاورما عربي بـ 28 ريالًا</b><span>شاورما الأصيل</span></div></div><div><p><b>شاورما الأصيل</b></p><p>بنر أعلى الرئيسية، من 4 إلى 10 يناير</p><p>${sar(280)} ريالًا قبل الضريبة</p><p class="acts">${btn('وافق', 1)}${btn('ارفض مع السبب')}</p></div></div>
<div class="two even gap"><div><h2>أماكن الإعلان وأسعارها</h2>${table([['المكان'], ['سعر اليوم', 'n'], ['المحجوز اليوم', 'n']], AD.map(([t, v], i) => [`<b>${t}</b>`, sar(v), ['1 من 3', '2 من 4', '1 من 5', '0 من 2'][i]]))}</div>
<div><h2>تعمل الآن</h2><ul>${line('<b>ركن البرجر</b><small>بنر أعلى الرئيسية، حتى 2 يناير</small>', btn('أوقفه'))}${line('<b>بيت البروستد</b><small>أول تصنيف «مطاعم»، حتى 5 يناير</small>', btn('أوقفه'))}${line('<b>مقهى الحي</b><small>مطعم مميز، حتى 3 يناير</small>', btn('أوقفه'))}${line('<b>شاورما الأصيل</b><small>مطعم مميز، حتى 31 ديسمبر</small>', btn('أوقفه'))}</ul></div></div>`),

  'admin-alerts': adm('الإشعارات', 'الإشعارات', btn('إشعار جديد', 1), `<h2>تعمل وحدها</h2>${table([['الإشعار'], ['متى يُرسل؟'], ['أُرسل في 30 يومًا', 'n x'], ['جاء منه طلب', 'n x'], ['يعمل']], [
    ['<b>مراحل الطلب</b>', 'عند القبول والجاهزية والإلغاء', n0(9340), '—', sw(true)],
    ['<b>نسيت سلتك</b>', 'بعد ساعة من سلة لم تكتمل', 640, 118, sw(true)],
    ['<b>لم يطلب بعد</b>', 'بعد 24 ساعة من التسجيل', 310, 41, sw(true)],
    ['<b>اشتقنا لك</b>', 'بعد 30 يومًا دون طلب', 205, 22, sw(true)],
    ['<b>تقييم منخفض</b>', 'فورًا، إلى فريق الدعم', 17, '—', sw(true)],
  ])}
<div class="two even gap"><div><h2>إشعار جديد</h2><div class="pair"><div class="field"><span>لمن؟</span><div>من لم يطلب منذ 30 يومًا</div></div><div class="field"><span>متى؟</span><div>الخميس، 7:00 مساءً</div></div></div><div class="field"><span>النص</span><div>عروض نهاية الأسبوع بدأت في العليا.</div></div><p class="acts">${btn('جدوله', 1)}</p></div><div><h2>سيصل إلى 1,240 عميلًا</h2><ul>${line('انقطعوا أكثر من 30 يومًا', '<b class="n">1,890</b>')}${line('لم يوافقوا على رسائل العروض', '<b class="n" dir="ltr">-560</b>')}${line('وصلوا حد الرسائل هذا الأسبوع', '<b class="n" dir="ltr">-90</b>')}</ul></div></div>`),

  'admin-tools': adm('الأدوات المربوطة', 'الأدوات المربوطة', '', `${table([['الأداة'], ['ماذا تفعل'], ['الحالة']], [['ميسر', 'بوابة الدفع. ربط حسابه 28 مطعمًا', 1], ['تابي وتمارا', 'التقسيط. ربط حسابه 9 مطاعم', 1], ['فورجوالي', 'رمز الدخول برسالة أو واتساب', 1], ['OneSignal', 'إشعارات الطلب والعروض', 1], ['Adjust', 'من أي إعلان أو رابط جاء العميل', 1], ['PostHog', 'أين يتوقف العميل داخل التطبيق', 1], ['قيود', 'فواتير المطاعم والحسابات', 1], ['خرائط جوجل', 'المسافة والطريق إلى الفرع', 1], ['OpenLoyalty', 'النقاط والمكافآت', 0], ['MCP', 'تقارير لمساعدك الذكي', 0]].map(([t, d, on]) => [`<b>${t}</b>`, d, on ? '<span class="good">تعمل</span>' : '<span class="warn">في الإصدار 1.2</span>']))}
<div class="two even gap"><div><h2>كم عميلًا وصل إلى كل خطوة اليوم</h2>${bars([['فتح مطعمًا', 9120], ['فتح صنفًا', 5470], ['أضاف للسلة', 2310], ['بدأ الدفع', 1560], ['قُبل طلبه', 1230]])}</div><div><h2>من أين جاءت الطلبات اليوم</h2>${bars([['باركود الكيس', 402], ['إعادة طلب', 331], ['بحث داخل Brodone', 246], ['إعلانات', 158], ['خرائط جوجل', 93]])}</div></div>`),
};
export const WIDE = { ...cashier, ...merchant, ...admin };
