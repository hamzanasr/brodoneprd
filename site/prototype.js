// Clickable prototype of the screens described in sections 13 to 19. All data is sample data.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const sar = (halalas) => (halalas / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = (n) => n.toLocaleString('en-US');
const pct = (a, b) => `${Math.round((a / b - 1) * 1000) / 10}`;
const sum = (list, f = (x) => x) => list.reduce((a, x) => a + f(x), 0);

const SURFACES = { customer: 'تطبيق العميل', tablet: 'تطبيق التاجر', merchant: 'لوحة التاجر', admin: 'لوحة الإدارة' };
const WHO = { customer: 'يطلب ويدفع ويستلم', tablet: 'يقبل الطلب ويجهّزه', merchant: 'صاحب المطعم يدير كل شيء', admin: 'أنت وفريق Brodone' };
const NAV = {
  merchant: [['', 'كل يوم'], ['home', 'الرئيسية'], ['orders', 'الطلبات'], ['menu', 'المنيو'], ['reviews', 'التقييمات والشكاوى'], ['', 'زيادة المبيعات'], ['customers', 'العملاء'], ['marketing', 'التسويق'], ['tools', 'الأدوات'], ['', 'فهم الأرقام'], ['reports', 'التقارير'], ['ai', 'المساعد الذكي'], ['', 'المتجر'], ['finance', 'المالية'], ['settings', 'الإعدادات']],
  admin: [['', 'كل يوم'], ['queue', 'قائمة العمل'], ['approvals', 'الموافقات'], ['pulse', 'نبض المنصة'], ['', 'التجار والمال'], ['merchants', 'التجار'], ['money', 'المالية والأسعار'], ['', 'النظام'], ['integrations', 'إدارة الربط'], ['aiops', 'إدارة الذكاء'], ['flags', 'الميزات']],
  tablet: [['board', 'الطلبات'], ['scan', 'ختم زيارة'], ['stock', 'نافد ومتاح'], ['pause', 'إيقاف مؤقت'], ['shift', 'إغلاق الوردية']],
  customer: [['home', 'الرئيسية'], ['orders', 'طلباتي'], ['cards', 'بطاقاتي'], ['privacy', 'حسابي']],
};
const MORE = ['customers', 'reviews', 'reports', 'ai', 'tools', 'finance', 'settings'];
// view -> [section, release]
const DOC = {
  'merchant/home': ['16.3', '1.0'], 'merchant/orders': ['16.4', '1.0'], 'merchant/menu': ['16.5', '1.0'], 'merchant/customers': ['16.6', '1.2'], 'merchant/marketing': ['16.7', '1.0 إلى 1.2'], 'merchant/reviews': ['16.10', '1.0'], 'merchant/reports': ['16.8', '1.0 و1.2'], 'merchant/ai': ['16.9', '1.2'], 'merchant/tools': ['19.2', '1.2'], 'merchant/apps': ['14.1', '1.2'], 'merchant/finance': ['16.10', '1.0'], 'merchant/settings': ['16.11', '1.0'], 'merchant/more': ['16.1', '1.0'],
  'admin/queue': ['18.2', '1.0'], 'admin/pulse': ['18.3', '1.0'], 'admin/merchants': ['18.4', '1.2'], 'admin/approvals': ['18.5', '1.0 و1.2'], 'admin/money': ['18.7', '1.0'], 'admin/integrations': ['18.9', '1.2'], 'admin/aiops': ['18.10', '1.2'], 'admin/flags': ['18.11', '1.0'],
  'tablet/board': ['16.12', '1.0'], 'tablet/scan': ['19.3', '1.2'], 'tablet/stock': ['16.12', '1.0'], 'tablet/pause': ['16.12', '1.0'], 'tablet/shift': ['16.12', '1.0'],
  'customer/home': ['17.3', '1.0'], 'customer/store': ['17.4', '1.0'], 'customer/item': ['17.4', '1.0'], 'customer/cart': ['17.5', '1.0'], 'customer/pay': ['17.5', '1.0'], 'customer/track': ['17.6', '1.0'], 'customer/orders': ['17.6', '1.0'], 'customer/cards': ['17.7', '1.2'], 'customer/privacy': ['17.7', '1.0'],
};
const WHY = {
  'merchant/home': 'هل كل شيء بخير؟ أرقام اليوم وما ينتظر قرارك.', 'merchant/orders': 'متابعة وسجل فقط. القبول والتجهيز من تطبيق التاجر.', 'merchant/menu': 'غيّر السعر أو أوقف صنفًا، ويرى العملاء التغيير فورًا.', 'merchant/customers': 'من يطلب دائمًا، ومن انقطع، وكم منهم يمكنك مراسلته.', 'merchant/marketing': 'أعد عملاءك بحملة أو بطاقة أختام، واعرف التكلفة قبل الإرسال.', 'merchant/reviews': 'رد على التقييمات وحل الشكاوى قبل انتهاء مهلتها.', 'merchant/reports': 'ماذا بعت، ومتى، ومن أين جاء العميل.', 'merchant/ai': 'اسأل عن مطعمك بكلامك، والجواب من أرقامك.', 'merchant/apps': 'اربط حساباتك الإعلانية لتعرف أي إعلان جلب طلبًا.', 'merchant/finance': 'كم سيصل إلى حسابك، ومتى، وما الذي خُصم.', 'merchant/settings': 'بيانات المتجر والفروع والموظفين والأجهزة.', 'merchant/more': 'بقية صفحات اللوحة.',
  'admin/queue': 'ما ينتظر قرار فريقك، والأقرب مهلة أولًا.', 'admin/pulse': 'هل المنصة تعمل الآن؟', 'admin/merchants': 'أي مطعم يتراجع ويحتاج اتصالًا، ولماذا.', 'admin/approvals': 'لا يظهر منتج ولا حملة للعملاء قبل قرارك هنا.', 'admin/money': 'إيراد المنصة، والأسعار التي تحددها أنت.', 'admin/integrations': 'حالة ربط جوجل وميتا وسناب لكل التجار.', 'admin/aiops': 'كم تكلف أدوات الذكاء، وهل أجوبتها صحيحة.', 'admin/flags': 'شغّل ميزة لتجار محددين قبل تعميمها.',
  'merchant/tools': 'كل ما تستطيع تشغيله لمتجرك، وتكلفته، ونتيجته.',
  'tablet/scan': 'زبون الفرع يأخذ ختمًا دون أن يطلب من التطبيق.', 'tablet/board': 'الكاشير يقبل الطلب ويجهّزه ويسلّمه.', 'tablet/stock': 'أوقف صنفًا انتهى، فيختفي من الطلب فورًا.', 'tablet/pause': 'أوقف استقبال الطلبات وقت الضغط.', 'tablet/shift': 'طابق النقد قبل إغلاق الوردية.',
  'customer/home': 'يجد العميل طلبه السابق وبطاقته والمطاعم القريبة.', 'customer/store': 'منيو المطعم بأسعاره ووقت الجاهزية.', 'customer/item': 'يختار الحجم والإضافات، والسعر يتغير أمامه.', 'customer/cart': 'كل مبلغ واضح قبل الدفع.', 'customer/pay': 'الاستلام والوقت والدفع في شاشة واحدة.', 'customer/track': 'أين وصل طلبي؟', 'customer/orders': 'الطلب الجاري والطلبات السابقة.', 'customer/cards': 'كم بقي على المكافأة لدى كل مطعم.', 'customer/privacy': 'العميل يقرر من يراسله وما يُشارك.',
};
const DOC_PAGE = { 13: '13-growth', 14: '14-integrations', 16: '16-merchant-screens', 17: '17-customer-screens', 18: '18-admin-screens', 19: '19-tools' };

// ---------- sample data ----------
const HOURS = ['12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '00'];
const TODAY = [178, 421, 332, 141, 96, 187, 389, 541, 702];
const TODAY_ORDERS = 62;
const LAST = [160, 380, 310, 150, 110, 205, 350, 470, 610, 655, 540, 300, 120];
const LAST_ORDERS = 58;
const SOURCES = [['باركود الكيس', 148], ['إعادة طلب', 121], ['اكتشاف Brodone', 96], ['إعلان سناب', 64], ['خرائط جوجل', 52], ['نبذة إنستغرام', 31]];
const SEGMENTS = [
  { id: 'new', name: 'جديد', n: 84, ok: 51, d: 12, tip: 'رسالة ترحيب بعد يومين' },
  { id: 'loyal', name: 'وفيّ', n: 62, ok: 49, d: 5, tip: 'لا ترسل خصمًا، أعطه صنفًا جديدًا' },
  { id: 'active', name: 'نشط', n: 128, ok: 83, d: 9, tip: 'بطاقة الأختام' },
  { id: 'risk', name: 'معرّض للانقطاع', n: 97, ok: 58, d: 14, tip: 'تذكير بصنفه المفضل' },
  { id: 'lost', name: 'منقطع', n: 340, ok: 190, d: 21, tip: 'عرض عودة لمرة واحدة' },
  { id: 'branch', name: 'زبون الفرع', n: 31, ok: 19, d: 6, tip: 'يزورك ولم يطلب من التطبيق بعد. جرّب عرض أول طلب' },
];
const CUSTOMERS = [
  { name: 'نورة', seg: 'loyal', orders: 11, spent: 52400, last: 'قبل يومين', stamps: 7, ok: true, fav: 'شاورما عربي', habit: 'يطلب عادة الخميس مساءً', note: 'تفضل الخبز محمصًا' },
  { name: 'سعد', seg: 'active', orders: 3, spent: 13900, last: 'قبل 9 أيام', stamps: 3, ok: true, fav: 'برجر لحم', habit: 'يطلب وقت الغداء', note: '' },
  { name: 'ليان', seg: 'new', orders: 1, spent: 4000, last: 'أمس', stamps: 1, ok: false, fav: 'حمص', habit: 'طلب واحد حتى الآن', note: '' },
  { name: 'خالد', seg: 'risk', orders: 6, spent: 28100, last: 'قبل 41 يومًا', stamps: 6, ok: true, fav: 'شاورما عربي', habit: 'كان يطلب كل أسبوع', note: '' },
  { name: 'ريما', seg: 'lost', orders: 2, spent: 8800, last: 'قبل 95 يومًا', stamps: 0, ok: true, fav: 'سلطة فتوش', habit: 'طلبان في الظهيرة', note: '' },
];
const AUTOS = [
  ['ترحيب', 'بعد يومين من أول طلب', 'كيف كانت تجربتك؟', 38, 6], ['نسيت سلتك', 'بعد ساعة من سلة لم تكتمل', 'تذكير دون خصم', 71, 19], ['اشتقنا لك', 'بعد 31 يومًا دون طلب', 'تذكير بصنفه المفضل', 0, 0],
  ['عرض عودة', 'بعد 61 يومًا دون طلب', 'كوبون تحدده أنت', 0, 0], ['باقي ختم', 'بقي ختم واحد منذ 7 أيام', 'باقي ختم على مكافأتك', 24, 11], ['شكر الأوفياء', 'أول مرة يصبح وفيًّا', 'رسالة شكر مع ختم إضافي', 0, 0],
];
const APPS = [
  { id: 'ga4', name: 'Google Analytics 4', cat: 'ads', line: 'الزيارات والمبيعات ومصادرها في حسابك', field: 'معرف القياس', hint: 'G-ABC1234567', re: /^G-[A-Z0-9]{8,12}$/, bad: 'المعرف الصحيح يبدأ بـ G- وبعده أحرف إنجليزية كبيرة وأرقام' },
  { id: 'meta', name: 'Meta: فيسبوك وإنستغرام', cat: 'ads', line: 'حسّن إعلانك على الطلب الفعلي', field: 'معرف Pixel', hint: '123456789012345', re: /^\d{15,16}$/, bad: 'المعرف 15 أو 16 رقمًا' },
  { id: 'tiktok', name: 'TikTok', cat: 'ads', line: 'اعرف أي فيديو جلب طلبات', field: 'معرف Pixel', hint: 'C4ABCDEF12GH34IJ56KL', re: /^[A-Z0-9]{20}$/, bad: 'المعرف 20 خانة من أحرف كبيرة وأرقام' },
  { id: 'snap', name: 'Snapchat', cat: 'ads', line: 'تابع طلبات إعلانات سناب', field: 'معرف Pixel', hint: '8 خانات ثم شرطة', re: /^[0-9a-f]{8}-[0-9a-f-]{27}$/, bad: 'انسخ المعرف كاملًا من مدير إعلانات سناب', st: 'ACTIVE' },
  { id: 'gads', name: 'Google Ads', cat: 'ads', line: 'اعرف أي إعلان جلب الطلب', st: 'TOKEN_EXPIRED' },
  { id: 'gmaps', name: 'خرائط جوجل', cat: 'seen', line: 'زر «اطلب» في ملف مطعمك', st: 'ACTIVE' },
  { id: 'wa', name: 'واتساب للأعمال', cat: 'msg', line: 'حملات عبر رقم Brodone' },
  { id: 'mail', name: 'تقارير البريد', cat: 'msg', line: 'ملخص يومي أو أسبوعي أو شهري', st: 'ACTIVE' },
  { id: 'xls', name: 'ملف المحاسب', cat: 'acc', line: 'قيد يومي للمبيعات والضريبة' },
  { id: 'foodics', name: 'Foodics', cat: 'pos', line: 'الطلب يدخل الكاشير آليًا', soon: '2.0' },
  { id: 'hook', name: 'Webhooks و API', cat: 'dev', line: 'للمطورين', soon: '2.0' },
];
const APP_CATS = [['all', 'الكل'], ['on', 'المربوطة'], ['ads', 'الإعلانات والتتبع'], ['seen', 'الظهور'], ['msg', 'الرسائل'], ['pos', 'نقاط البيع'], ['acc', 'المحاسبة'], ['dev', 'للمطورين']];
const APP_ST = { ACTIVE: ['good', 'يعمل'], PENDING_TEST: ['warn', 'اختبر الربط'], TOKEN_EXPIRED: ['bad', 'سجّل الدخول مجددًا'], PAUSED: ['mute', 'متوقف مؤقتًا'] };
const CHANNELS = [['باركود الكيس', 0, 180, 756000], ['إعلانات سناب', 300000, 120, 540000], ['اكتشاف وإعادة طلب', 0, 158, 711000], ['خرائط جوجل', 0, 30, 132000], ['إعلانات تيك توك', 90000, 12, 50400]];
const ASK = [
  { q: 'كم بعت اليوم؟', k: ['اليوم', 'بعت', 'مبيعات'] },
  { q: 'ليش نزلت المبيعات الجمعة الماضية؟', k: ['ليش', 'نزل', 'سبب'] },
  { q: 'وش أكثر صنف يربحني؟', k: ['يربح', 'ربح', 'هامش'] },
  { q: 'أي إعلان أوفر لي؟', k: ['إعلان', 'اعلان', 'سناب', 'تيك'] },
  { q: 'مين انقطع عني؟', k: ['انقطع', 'منقطع', 'عملاء'] },
];
const PLACES = ['نبذة إنستغرام', 'قصة إنستغرام', 'نبذة تيك توك', 'سناب', 'واتساب', 'خرائط جوجل', 'مؤثر', 'مطبوعات'];

const S = {
  surf: 'customer', view: { merchant: 'home', customer: 'home', tablet: 'board', admin: 'queue' }, narrow: false,
  menu: [
    { id: 1, name: 'وجبة شاورما عربي', desc: 'شاورما دجاج مع بطاطس وثوم ومخلل', price: 2800, cost: 950, qty: 400, cat: 'الوجبات', on: true, kcal: 780, sizes: [['عادي', 0], ['كبير', 500]], extras: [['جبن', 300], ['بطاطس إضافية', 400]] },
    { id: 2, name: 'برجر لحم', desc: 'لحم وجبن وصوص خاص', price: 3200, cost: 1400, qty: 100, cat: 'الوجبات', on: true, kcal: 640, extras: [['جبن إضافي', 300], ['مشروم', 400]] },
    { id: 3, name: 'حمص', desc: 'حمص بالطحينة وزيت الزيتون', price: 1200, cost: 300, qty: 250, cat: 'المقبلات', on: true, kcal: 310 },
    { id: 4, name: 'سلطة فتوش', desc: 'خضار وخبز محمص ودبس رمان', price: 1800, cost: 850, qty: 50, cat: 'المقبلات', on: false, kcal: 220 },
  ],
  orders: [
    { id: 'A44', name: 'سعد', seg: 'نشط', items: [{ n: 'برجر لحم', q: 2, o: 'بدون بصل', x: true }, { n: 'حمص', q: 1 }], total: 7600, src: 'إعلان سناب', pay: 'مدى', st: 'prep', late: true, wait: 'متأخر 4 دقائق' },
    { id: 'A45', name: 'ليان', seg: 'جديد', items: [{ n: 'وجبة شاورما عربي', q: 1 }, { n: 'حمص', q: 1 }], total: 4000, src: 'خرائط جوجل', pay: 'Apple Pay', st: 'ready', car: 'كامري بيضاء · 4821', wait: 'وصل قبل دقيقتين' },
    { id: 'A46', name: 'خالد', seg: 'وفيّ', items: [{ n: 'وجبة شاورما عربي', q: 3, o: 'كبير، جبن' }], total: 10800, src: 'باركود الكيس', pay: 'مدى', st: 'new', note: 'الثوم على جنب', wait: 'بقي 2:14 للقبول' },
  ],
  nextId: 47, open: null, refund: {},
  item: null, mtab: 'campaigns', seg: 'lost', cust: null,
  camp: { seg: 'lost', ch: 'SMS', offer: 'خصم 15%', time: '18:00', text: 'اشتقنا لك في شاورما الأصيل. خصم 15% على طلبك القادم حتى الخميس.', sent: null },
  autos: [true, true, false, false, true, false],
  loy: { on: true, n: 8, min: 30, max: 25, avg: 45 },
  link: { place: 0, name: '', made: null },
  ai: 'ask', chat: [], sim: { item: 3, add: 1 },
  cat: 'all', app: null, appSt: Object.fromEntries(APPS.map((a) => [a.id, a.st])), appVal: '', appErr: '', appLog: {},
  rep: 'sales', set: 0, reply: null,
  c: { cart: [], pick: null, benefit: true, mine: null, car: false, stamps: 7, ask: true, consent: null, view: null, pass: false, priv: { ads: false, brodone: false, merchant: true } },
  tool: null, tools: { visit: true, wallet: true, boost: false, screen: false, design: true }, hideTip: [],
  boost: { day: 2, from: 15, hours: 3, where: 'الطلبات والزيارات' }, wallet: { color: 0, near: true },
  tv: { mode: 'both' }, design: { item: 1, size: 'post', look: 0, text: 'اطلب مني مباشرة بسعر الفرع', made: null },
  scan: { who: null, amt: 42, done: null }, visits: [],
  paused: null, cash: 620,
  adm: { tab: 'products', prods: [['شاورما لحم', 'شاورما الأصيل', 'واضح'], ['بروستد حار', 'بيت البروستد', 'واضح'], ['كنافة بالجبن', 'حلويات الديرة', 'واضح'], ['برجر دجاج', 'برجر الحي', 'الصورة لا تطابق الاسم']].map((p, i) => ({ id: i, name: p[0], m: p[1], flag: p[2], pick: i < 3 })), done: 0, camp: null, taken: {}, m: null, provider: true, flags: { loyalty: 'شاورما الأصيل و4 تجار', delivery: 'متوقف' }, price: 12 },
  toast: null, tour: null,
};

// ---------- small pieces ----------
const b = (act, label, cls = '', arg = '') => `<button type="button" class="b ${cls}" data-act="${act}" data-arg="${esc(arg)}">${label}</button>`;
const go = (view, label, cls = '') => `<button type="button" class="b ${cls}" data-go="${view}">${label}</button>`;
const tag = (kind, text) => `<span class="tag ${kind}">${text}</span>`;
const sw = (act, on, label, arg = '') => `<button type="button" class="sw" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" data-act="${act}" data-arg="${esc(arg)}"><i></i></button>`;
const tabs = (act, list, cur) => `<div class="tabs" role="group">${list.map(([id, t]) => `<button type="button" data-act="${act}" data-arg="${id}" aria-pressed="${id === cur}">${t}</button>`).join('')}</div>`;
const card = (title, body, extra = '') => `<section class="card"><header><h3>${title}</h3>${extra}</header>${body}</section>`;
const kpi = (label, value, note, kind = '') => `<div class="kpi"><span>${label}</span><strong>${value}</strong><small class="${kind}">${note}</small></div>`;
const table = (head, rows, cls = '') => `<div class="tw" tabindex="0"><table class="${cls}"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const live = (key) => `<span data-live="${key}">${LIVE[key]()}</span>`;
const head = (title, actions = '') => `<div class="ph"><h2>${title}</h2><div class="row">${actions}</div></div>`;
// Simple drawings stand in for the restaurant's own photos.
const FOOD = {
  wrap: '<g transform="rotate(32 32 32)"><rect x="21" y="9" width="22" height="46" rx="11" fill="#e9c78f"/><circle cx="27" cy="13" r="5" fill="#6d9c45"/><circle cx="37" cy="13" r="5" fill="#6d9c45"/><circle cx="32" cy="11" r="5.5" fill="#8f4f2c"/><circle cx="26" cy="17" r="3.5" fill="#d2492f"/><circle cx="38" cy="17" r="3.5" fill="#8f4f2c"/><path d="M21 21q11 7 22 0v8H21z" fill="#e9c78f"/><path d="M20 30l24-4v20a11 11 0 0 1-24 0z" fill="#fffaf2"/><path d="M20 37l24-4v5l-24 4z" fill="#8c1c17"/></g>',
  burger: '<path d="M9 30c0-19 46-19 46 0z" fill="#d88f3f"/><g fill="#f9e3b8"><circle cx="22" cy="22" r="1.5"/><circle cx="31" cy="19" r="1.5"/><circle cx="41" cy="22" r="1.5"/><circle cx="35" cy="25" r="1.5"/></g><path d="M8 32h48q-4 6-8 2-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0-5 4-8-2z" fill="#6d9c45"/><rect x="9" y="38" width="46" height="8" rx="4" fill="#6e3d25"/><path d="M12 38h40l-9 6-7-6z" fill="#f4bb3e"/><path d="M10 48h44v2a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7z" fill="#d88f3f"/>',
  bowl: '<ellipse cx="32" cy="36" rx="27" ry="18" fill="#fffaf2" stroke="#d9cabb"/><ellipse cx="32" cy="35" rx="20" ry="12.5" fill="#e8cd98"/><path d="M18 35c2-9 26-9 27-1 0 7-19 8-19 1 0-5 12-5 12 0" fill="none" stroke="#c9a663" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="32" cy="35" rx="5" ry="3" fill="#c99c1e"/><g fill="#b4412a"><circle cx="22" cy="30" r="1.3"/><circle cx="42" cy="30" r="1.3"/><circle cx="40" cy="42" r="1.3"/></g><path d="M44 36l5-2-2 5zM22 42l-3-3 5-1z" fill="#5b8b39"/>',
  salad: '<g fill="#6d9c45"><circle cx="17" cy="27" r="8"/><circle cx="31" cy="21" r="10"/><circle cx="46" cy="27" r="8"/></g><circle cx="24" cy="26" r="5" fill="#d2492f"/><circle cx="41" cy="23" r="5" fill="#d2492f"/><path d="M30 25l7-3 2 6-7 2z" fill="#e0b069"/><path d="M12 29l6-2 1 5-6 1z" fill="#e0b069"/><path d="M6 32h52c0 15-10 24-26 24S6 47 6 32z" fill="#b9653a"/><path d="M6 32h52l-1 6H7z" fill="#cf7a4b"/>',
  chicken: '<g transform="rotate(38 32 32)"><rect x="29" y="38" width="6" height="16" fill="#f5ead9"/><circle cx="28.5" cy="55" r="4.5" fill="#f5ead9"/><circle cx="35.5" cy="55" r="4.5" fill="#f5ead9"/><path d="M32 6c12 0 17 10 15 20-2 9-8 15-15 15s-13-6-15-15C15 16 20 6 32 6z" fill="#c9772c"/><path d="M24 14c-4 4-4 10-2 15" fill="none" stroke="#e7a45c" stroke-width="3" stroke-linecap="round"/><g fill="#a65c1d"><circle cx="35" cy="18" r="1.6"/><circle cx="39" cy="26" r="1.6"/><circle cx="31" cy="31" r="1.6"/></g></g>',
  fries: '<g fill="#f3c247"><rect x="17" y="13" width="6" height="26" rx="1"/><rect x="24" y="8" width="6" height="30" rx="1"/><rect x="31" y="11" width="6" height="28" rx="1"/><rect x="38" y="7" width="6" height="30" rx="1"/></g><g fill="#dda52c"><rect x="21" y="17" width="5" height="22" rx="1"/><rect x="35" y="16" width="5" height="22" rx="1"/></g><path d="M13 30q19 9 38 0l-5 27H18z" fill="#8c1c17"/>',
  drink: '<path d="M37 4l5 2-6 12h-4z" fill="#8c1c17"/><path d="M17 19h30l-4 38H21z" fill="#e79a35"/><path d="M18 27h28l-1 9H19z" fill="#fffaf2"/><rect x="14" y="14" width="36" height="6" rx="3" fill="#fffaf2" stroke="#d9cabb"/>',
  sweet: '<ellipse cx="32" cy="42" rx="27" ry="14" fill="#fffaf2" stroke="#d9cabb"/><path d="M12 32l20-10 20 10-20 11z" fill="#e58b2b"/><path d="M12 32v7l20 11v-7z" fill="#f6dfb4"/><path d="M52 32v7L32 50v-7z" fill="#ecca90"/><g fill="#6d9c45"><circle cx="32" cy="31" r="2"/><circle cx="26" cy="33" r="1.5"/><circle cx="38" cy="33" r="1.5"/><circle cx="32" cy="36" r="1.5"/></g>',
};
const KIND = [['شاورما', 'wrap'], ['برجر', 'burger'], ['حمص', 'bowl'], ['سلطة', 'salad'], ['بروستد', 'chicken'], ['كنافة', 'sweet'], ['بطاطس', 'fries'], ['عصير', 'drink']];
const draw = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true">${FOOD[k]}</svg>`;
const kind = (name) => KIND.find(([w]) => name.includes(w))?.[1];
const pic = (name) => `<span class="pic${kind(name) ? ' drawn' : ''}" aria-hidden="true">${kind(name) ? draw(kind(name)) : esc(name.replace('وجبة ', '')[0])}</span>`;
const find = (id) => S.menu.find((m) => m.id === +id);
const segOf = (id) => SEGMENTS.find((s) => s.id === id);
const toast = (t) => { S.toast = t; };

const bars = (rows, unit) => {
  const max = Math.max(...rows.map((r) => r[1]));
  const all = sum(rows, (r) => r[1]);
  return `<div class="bars">${rows.map(([n, v]) => `<div class="barrow" tabindex="0" data-tip="${esc(`${n}: ${num(v)} ${unit} (${Math.round((v / all) * 100)}%)`)}"><span>${n}</span><i><b style="width:${(v / max) * 100}%"></b></i><em>${num(v)}</em></div>`).join('')}</div>`;
};
const small = matchMedia('(max-width: 760px)');
const lineChart = () => {
  const tight = small.matches || S.narrow;
  const W = tight ? 320 : 640, every = tight ? 4 : 2, H = 210, L = 44, R = 12, T = 14, B = 28, max = 800;
  const x = (i) => L + (i * (W - L - R)) / (HOURS.length - 1);
  const y = (v) => T + (1 - v / max) * (H - T - B);
  const path = (a) => a.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  const end = TODAY.length - 1;
  const step = (W - L - R) / (HOURS.length - 1);
  return `<div class="legend"><span><i class="k1"></i>اليوم</span><span><i class="k2"></i>الجمعة الماضية</span></div>
<div class="tw"><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="المبيعات بالساعة اليوم مقارنة بالجمعة الماضية">
${[0, 200, 400, 600, 800].map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
${HOURS.map((h, i) => (i % every ? '' : `<text x="${x(i)}" y="${H - 8}" text-anchor="${i === HOURS.length - 1 ? 'end' : 'middle'}">${h}:00</text>`)).join('')}
<path class="l2" d="${path(LAST)}"/><path class="l1" d="${path(TODAY)}"/><circle class="dot" cx="${x(end)}" cy="${y(TODAY[end])}" r="5"/>
${HOURS.map((h, i) => `<rect class="hit" x="${x(i) - step / 2}" y="${T}" width="${step}" height="${H - T - B}" data-tip="${h}:00 · اليوم ${TODAY[i] ?? 'لم يأتِ بعد'} · الماضية ${LAST[i]}"/>`).join('')}
</svg></div><details><summary>عرض كجدول</summary>${table(['الساعة', 'اليوم (ريال)', 'الجمعة الماضية'], HOURS.map((h, i) => [`${h}:00`, TODAY[i] ?? '—', LAST[i]]))}</details>`;
};
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const DAY_LOAD = [0.6, 0.55, 0.45, 0.7, 1, 1.1, 0.8];
const HOUR_LOAD = [4, 8, 7, 3, 2, 4, 8, 11, 14, 13, 10, 6, 3];
const heat = () => {
  const day = DAY_LOAD, hr = HOUR_LOAD;
  const max = 14 * 1.1;
  return `<div class="tw" tabindex="0"><table class="heat"><thead><tr><th></th>${HOURS.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${DAYS.map((d, i) => `<tr><th scope="row">${d}</th>${hr.map((v) => {
    const n = Math.round(v * day[i]);
    const step = [0.2, 0.4, 0.6, 0.75, 2].findIndex((x) => n / max < x); // five steps keep the number readable on every cell
    return `<td style="--v:${[8, 22, 38, 55, 90][step]}%" class="${step === 4 ? 'hi' : ''}">${n}</td>`;
  }).join('')}</tr>`).join('')}</tbody></table></div>`;
};

// ---------- values that update while typing ----------
const campCount = () => segOf(S.camp.seg).ok;
const smsParts = () => (S.camp.text.length <= 70 ? 1 : Math.ceil(S.camp.text.length / 67));
const campCost = () => (S.camp.ch === 'SMS' ? campCount() * smsParts() * 20 : S.camp.ch === 'WHATSAPP' ? campCount() * 35 : 0);
const simCalc = () => {
  const m = find(S.sim.item);
  const old = m.price / 1.15 - m.cost;
  const now = (m.price + S.sim.add * 100) / 1.15 - m.cost;
  return { m, old, now, gain: m.qty * (now - old), even: Math.ceil((m.qty * old) / now - 1e-9) };
};
const loyCost = (n) => ((S.loy.max / (n * Math.max(S.loy.avg, S.loy.min))) * 100).toFixed(1);
const LIVE = {
  campPreview: () => esc(S.camp.text) || 'اكتب رسالتك',
  campLen: () => `${S.camp.text.length} حرفًا${S.camp.ch === 'SMS' ? `، ${smsParts() === 1 ? 'رسالة واحدة' : `${smsParts()} رسائل لكل عميل`}` : ''}`,
  campCost: () => {
    const c = campCost();
    return c ? `${sar(c)} + ضريبة ${sar(c * 0.15)} = <b>${sar(c * 1.15)} ريالًا</b> تُضاف إلى فاتورتك القادمة` : '<b>مجانية</b>';
  },
  campTime: () => (S.camp.ch === 'SMS' && (S.camp.time > '20:00' || S.camp.time < '09:00') ? `<span class="alert">رسائل SMS الإعلانية تُرسل من 09:00 إلى 20:00. سترسل 09:00 صباحًا، أو اختر Push الآن.</span>` : ''),
  loyCard: () => `<span class="stamps">${Array.from({ length: S.loy.n }, (_, i) => `<i class="${i < Math.min(3, S.loy.n) ? 'on' : ''}"></i>`).join('')}</span><span>باقي ${Math.max(S.loy.n - 3, 0)} طلبات على صنف مجاني حتى ${S.loy.max} ريالًا</span>`,
  loyCost: () => `التكلفة القصوى <b>${loyCost(S.loy.n)}%</b> من مبيعات المشاركين: ${S.loy.max} ÷ (${S.loy.n} × ${Math.max(S.loy.avg, S.loy.min)})`,
  loyN: () => S.loy.n, loyMin: () => S.loy.min, loyMax: () => S.loy.max,
  sim: () => {
    const c = simCalc();
    return `<div class="kpis">${kpi('السعر الجديد', sar(c.m.price + S.sim.add * 100), `كان ${sar(c.m.price)}`)}${kpi('ربح إضافي', sar(c.gain), 'إذا ثبتت الكمية')}${kpi('نقطة التعادل', `${c.even} قطعة`, `من ${c.m.qty} شهريًا`)}</div>`;
  },
  simAdd: () => S.sim.add.toFixed(1),
  msgPrice: () => `فرق كل 1,000 رسالة: <b>${sar((S.adm.price - 10) * 1000)} ريالًا</b> قبل الضريبة، عند تكلفة 0.10`,
  boostCost: () => `داخل الفترة تكتمل البطاقة بعد ${Math.ceil(S.loy.n / 2)} طلبات، فالتكلفة القصوى <b>${loyCost(Math.ceil(S.loy.n / 2))}%</b> بدل ${loyCost(S.loy.n)}%`,
  scanAct: () => {
    const less = S.loy.min - S.scan.amt;
    return less > 0 ? `<p class="alert">أقل من الحد الأدنى بـ ${num(Math.round(less * 100) / 100)} ريال</p><button class="b main huge" disabled>أضف ختمًا</button> ${b('scan', 'إلغاء', 'huge', '')}` : `${b('stamp', 'أضف ختمًا', 'main huge')} ${b('scan', 'إلغاء', 'huge', '')}`;
  },
  poster: () => poster(),
  shift: () => { const d = S.cash - 640; return d ? `<span class="alert">فرق ${Math.abs(d)} ريالًا ${d < 0 ? 'ناقصة' : 'زائدة'}. اكتب السبب قبل الإغلاق.</span>` : tag('good', 'مطابق'); },
};

// ---------- merchant ----------
const ST = { new: 'جديدة', prep: 'قيد التجهيز', ready: 'جاهزة', done: 'مكتملة', rejected: 'مرفوضة' };
const NEXT = { new: ['prep', 'قبول'], prep: ['ready', 'جاهز'], ready: ['done', 'سُلّم'] };
const orderCard = (o) => `<article class="order ${o.late ? 'late' : ''} ${o.st === 'new' ? 'fresh' : ''}">
<button type="button" class="plain" data-act="open" data-arg="${o.id}"><span><b class="code">${o.id}</b> ${esc(o.name)} ${tag('mute', o.seg)}</span><small>${sum(o.items, (i) => i.q)} أصناف · ${sar(o.total)} · ${o.pay}</small><small>${o.src} · ${o.wait}</small></button>
<div class="row">${o.car ? tag('info', 'بالسيارة') : ''}${o.note ? tag('warn', 'ملاحظة') : ''}${o.late ? tag('bad', 'متأخر') : ''}</div>
${NEXT[o.st] ? b('step', NEXT[o.st][1], 'main', o.id) : ''}</article>`;
const board = () => `<div class="board">${['new', 'prep', 'ready', 'done'].map((st) => {
  const list = S.orders.filter((o) => o.st === st);
  return `<section><h3>${ST[st]} <span>${list.length}</span></h3>${list.map(orderCard).join('') || '<p class="empty">لا يوجد</p>'}</section>`;
}).join('')}</div>`;
const orderPanel = () => {
  const o = S.orders.find((x) => x.id === S.open);
  if (!o) return '';
  const back = S.refund[o.id];
  return `<div class="veil" data-act="close"></div><section class="panel" role="dialog" aria-label="تفاصيل الطلب ${o.id}"><header><h3><b class="code">${o.id}</b> ${ST[o.st]}</h3>${b('close', 'إغلاق', 'ghost')}</header>
${o.car ? `<p class="box">عميل بالسيارة: ${o.car}</p>` : ''}
<ul class="lines">${o.items.map((i) => `<li><b>${i.q}×</b><span>${esc(i.n)}${i.o ? `<small class="${i.x ? 'alert' : ''}">${esc(i.o)}</small>` : ''}</span></li>`).join('')}</ul>
${o.note ? `<p class="box warnbox">ملاحظة: ${esc(o.note)}</p>` : ''}
<dl><dt>الإجمالي</dt><dd>${sar(o.total)} ريال</dd><dt>الدفع</dt><dd>${o.pay}</dd><dt>المصدر</dt><dd>${o.src}</dd>${back ? `<dt>مسترد</dt><dd>${sar(back)}</dd>` : ''}</dl>
<div class="row">${S.surf === 'tablet' && NEXT[o.st] ? b('step', NEXT[o.st][1], 'main', o.id) : ''}${S.surf === 'tablet' && o.st === 'new' ? b('reject', 'رفض مع سبب', 'ghost', o.id) : ''}${o.st !== 'rejected' && !back && o.items.some((i) => i.n === 'حمص') ? b('refund', 'استرد حمصًا واحدًا', 'ghost', o.id) : ''}</div>
${back ? '<p class="note">يعود المبلغ إلى بطاقة العميل. لا يمكن استرداد الصنف نفسه مرتين.</p>' : ''}</section>`;
};

const M = {
  home: () => {
    const t = sum(TODAY), l = sum(LAST.slice(0, TODAY.length));
    const live3 = ['new', 'prep', 'ready'].map((s) => S.orders.filter((o) => o.st === s).length);
    return `${head('اليوم حتى 21:00', '<span class="note">الجمعة · فرع العليا</span>')}
<div class="kpis">${kpi('المبيعات', sar(t * 100), `أعلى ${pct(t, l)}% من الجمعة الماضية`, 'up')}${kpi('الطلبات', TODAY_ORDERS, `كانت ${LAST_ORDERS}`, 'up')}${kpi('متوسط الطلب', sar((t * 100) / TODAY_ORDERS), `كان ${sar((l * 100) / LAST_ORDERS)}`)}${kpi('التقييم', '4.6', 'من 212 تقييمًا')}</div>
<div class="two">${card('يحتاج انتباهك', `<ul class="todo"><li><span>شكوى تنتهي مهلتها خلال ساعتين</span>${go('reviews', 'افتحها')}</li><li><span>«سلطة فتوش» نافدة منذ الظهر</span>${go('menu', 'راجعها')}</li><li><span>توقف ربط Google Ads</span>${go('apps', 'أصلحه')}</li></ul>`)}
${card('الطلبات الآن', `<ul class="todo">${[['جديدة، بانتظار القبول', live3[0]], ['في المطبخ', live3[1]], ['جاهزة للاستلام', live3[2]]].map(([n, v]) => `<li><span>${n}</span><b>${v}</b></li>`).join('')}</ul><p class="note">القبول والتجهيز من تطبيق التاجر.</p>`, go('orders', 'تابع الطلبات'))}</div>
<div class="two">${card('المبيعات بالساعة', lineChart())}${card('من أين جاءت الطلبات', `<p class="note">آخر 7 أيام، ${num(sum(SOURCES, (s) => s[1]))} طلبًا</p>${bars(SOURCES, 'طلبًا')}`)}</div>
${card('المساعد الذكي', `<form class="askbar" data-form="ask"><input id="askq" aria-label="اسأل مطعمك" placeholder="اسأل: كم بعت اليوم؟" autocomplete="off"><button class="b main">اسأل</button></form>
<p><b>اقتراح هذا الأسبوع:</b> الثلاثاء أقل من بقية الأيام بـ 35%، ولديك 83 عميلًا نشطًا وافقوا على رسائلك.</p><div class="row">${b('suggest', 'راجع الحملة المقترحة')}<span class="note">لا يُرسل شيء قبل موافقتك.</span></div>`)}`;
  },
  // Orders are received in the merchant app only; the web dashboard just follows them.
  orders: () => `${head('الطلبات')}<p class="box">القبول والتجهيز والتسليم من تطبيق التاجر. هذه الصفحة للمتابعة والسجل.</p>
${card('الجارية الآن', table(['الرقم', 'الحالة', 'العميل', 'الإجمالي', 'الأصناف', 'الدفع', 'المصدر', ''], S.orders.filter((o) => NEXT[o.st]).map((o) => [`<b class="code">${o.id}</b>`, tag(o.late ? 'bad' : { new: 'info', prep: 'warn', ready: 'good' }[o.st], o.late ? 'متأخر' : ST[o.st]), esc(o.name), sar(o.total), sum(o.items, (i) => i.q), o.pay, o.src, b('open', 'التفاصيل', 'ghost', o.id)])))}
${card('سجل اليوم', table(['الرقم', 'الوقت', 'العميل', 'الإجمالي', 'الدفع', 'المصدر', 'الحالة'], [...S.orders.filter((o) => !NEXT[o.st]).map((o) => [`<b class="code">${o.id}</b>`, 'الآن', esc(o.name), sar(o.total), o.pay, o.src, tag(o.st === 'done' ? 'good' : 'bad', ST[o.st])]), ...[['A43', '20:41', 'ريما', 4400, 'مدى', 'إعادة طلب'], ['A42', '20:33', 'نورة', 5200, 'Apple Pay', 'باركود الكيس'], ['A41', '20:18', 'فهد', 2800, 'نقدًا', 'خرائط جوجل']].map(([id, at, name, total, pay, src]) => [`<b class="code">${id}</b>`, at, name, sar(total), pay, src, tag('good', 'مكتملة')])]))}${orderPanel()}`,
  menu: () => {
    const m = S.item && find(S.item);
    return `${head('المنيو', `${b('import', 'استيراد من صورة', 'ghost')}${b('newitem', 'أضف صنفًا', 'main')}`)}
${card('كل الأصناف', `<div class="list">${S.menu.map((i) => `<div class="item">${pic(i.name)}<button type="button" class="plain" data-act="edit" data-arg="${i.id}"><b>${esc(i.name)}</b><small>${i.cat}${i.pending ? ' · بانتظار موافقة Brodone' : ''}</small></button><span class="price">${sar(i.price)}</span>${tag(i.on ? 'good' : 'bad', i.on ? 'متاح' : 'نافد')}${sw('avail', i.on, `توفر ${i.name}`, i.id)}</div>`).join('')}</div>`)}
${m ? card(`تعديل: ${esc(m.name)}`, `<div class="form"><label>الاسم<input id="iname" data-item="name" value="${esc(m.name)}"></label><label>السعر شامل الضريبة<input id="iprice" type="number" min="1" step="0.5" data-item="price" value="${m.price / 100}"></label><label>التكلفة قبل الضريبة، لك وحدك<input id="icost" type="number" min="0" step="0.5" data-item="cost" value="${m.cost / 100}"></label><label class="wide">الوصف<input id="idesc" data-item="desc" value="${esc(m.desc)}"></label></div>
<p class="note">السعر والتوفر يسريان فورًا. تغيير الاسم أو الوصف أو الصورة يحتاج موافقة Brodone.</p><p class="note">البيانات الغذائية والحساسية تكتبها أنت، ولا يكتبها المساعد. السعرات الحالية: ${m.kcal || 'ناقصة'}</p><div class="row">${b('saveitem', 'حفظ', 'main')}${b('edit', 'إلغاء', 'ghost')}</div>`) : ''}`;
  },
  customers: () => {
    const c = S.cust !== null && CUSTOMERS[S.cust];
    const seg = segOf(S.seg);
    return `${head('العملاء', b('tocamp', `أرسل حملة إلى «${seg.name}»`, 'main'))}
<div class="segs">${SEGMENTS.map((s) => `<button type="button" data-act="seg" data-arg="${s.id}" aria-pressed="${s.id === S.seg}"><span>${s.name}</span><strong>${s.n}</strong><small>يمكن مراسلة ${s.ok}</small></button>`).join('')}</div>
<p class="note">نصيحة لشريحة «${seg.name}»: ${seg.tip}.</p>
${card('العملاء', table(['الاسم', 'الشريحة', 'الطلبات', 'المشتريات', 'آخر طلب', 'الأختام', 'وافق على الرسائل', ''], CUSTOMERS.map((x, i) => [x.name, segOf(x.seg).name, x.orders, sar(x.spent), x.last, `${stampsOf(i)} من ${S.loy.n}`, x.ok ? 'نعم' : 'لا', b('cust', 'افتح', 'ghost', i)])))}
${c ? card(`${c.name}، ${segOf(c.seg).name}`, `<p>${c.habit}، وصنفه المفضل ${c.fav}. متوسط طلبه ${sar(c.spent / c.orders)} ريالًا.</p><p class="note">${c.note ? `ملاحظتك: ${c.note}` : 'لا توجد ملاحظة.'} رقم الجوال لا يظهر هنا، والتواصل يتم عبر Brodone.</p>${c.ok ? b('tocamp', 'أرسل له عرضًا', 'main') : '<button class="b" disabled>أرسل له عرضًا</button><p class="note">لم يوافق على الرسائل.</p>'}`) : ''}`;
  },
  marketing: () => `${head('التسويق')}${tabs('mtab', [['campaigns', 'الحملات'], ['autos', 'التلقائية'], ['loyalty', 'الولاء'], ['links', 'الروابط والباركود']], S.mtab)}${MK[S.mtab]()}`,
  reviews: () => `${head('التقييمات والشكاوى')}<div class="kpis">${kpi('المتوسط', '4.6', 'من 212 تقييمًا')}${kpi('بلا رد', S.reply === 'sent' ? 2 : 3, 'خلال 7 أيام')}${kpi('متوسط زمن الرد', '5 ساعات', 'كان 9 ساعات', 'up')}</div>
${card('شكوى مفتوحة، بقي ساعتان', `<p><b>A31</b>: «الحمص ناقص من الطلب» مع صورة.</p><div class="row">${b('say', 'استرد 12.00', 'main', 'أُعيد 12.00 ريال إلى بطاقة العميل')}${b('say', 'ارفض مع سبب', 'ghost', 'اكتب السبب، وسيصل للعميل')}</div>`)}
${card('مواضيع التقييمات', `<ul class="todo"><li><span>«الحمص حامض»: 3 تعليقات خلال 5 أيام</span>${tag('bad', 'تنبيه')}</li><li><span>«الشاورما ساخنة ولذيذة»: 28 تعليقًا</span>${tag('good', 'نقطة قوة')}</li><li><span>«الانتظار وقت الذروة»: 6 تعليقات</span>${tag('warn', 'راقبه')}</li></ul>`)}
${card('سعد، نجمتان', `<p>«الأكل وصل بارد»</p>${S.reply === 'sent' ? '<p class="box">ردك: نعتذر منك يا سعد. راجعنا الطلب مع المطبخ وسنتابع حرارة التغليف. نتمنى أن تمنحنا فرصة أخرى.</p>' : S.reply === 'draft' ? `<label>مسودة، عدّلها قبل النشر<textarea id="reply" rows="3">نعتذر منك يا سعد. راجعنا الطلب مع المطبخ وسنتابع حرارة التغليف. نتمنى أن تمنحنا فرصة أخرى.</textarea></label><div class="row">${b('reply', 'انشر الرد', 'main', 'sent')}</div>` : b('reply', 'اكتب لي ردًا', 'main', 'draft')}`)}`,
  reports: () => `${head('التقارير', b('say', 'تصدير Excel', 'ghost', 'في التطبيق الفعلي ينزل الملف بالفلاتر نفسها'))}${tabs('rep', [['sales', 'المبيعات'], ['peak', 'ساعات الذروة'], ['items', 'الأصناف'], ['mkt', 'التسويق'], ['cust', 'عودة العملاء']], S.rep)}${R[S.rep]()}`,
  ai: () => `${head('المساعد الذكي')}${tabs('ai', [['ask', 'اسأل مطعمك'], ['menu', 'محلل المنيو'], ['alerts', 'الملخص والتنبيهات'], ['forecast', 'التوقع']], S.ai)}${A[S.ai]()}`,
  apps: () => {
    if (S.app) return appPage(APPS.find((a) => a.id === S.app));
    const list = APPS.filter((a) => S.cat === 'all' || (S.cat === 'on' ? S.appSt[a.id] : a.cat === S.cat));
    const on = Object.values(S.appSt).filter(Boolean).length;
    const bad = Object.values(S.appSt).filter((x) => x === 'TOKEN_EXPIRED').length;
    return `${head('الأدوات', `<span class="note">${on} مربوطة${bad ? `، وواحد يحتاج انتباهك` : ''}</span>`)}
${toolTabs('apps')}${bad ? `<div class="box warnbox row"><span>توقف ربط Google Ads. سجّل الدخول مجددًا.</span>${b('app', 'أصلح الآن', 'main', 'gads')}</div>` : ''}
${tabs('cat', APP_CATS, S.cat)}<div class="grid">${list.map((a) => `<article class="card app"><header>${pic(a.name)}<div><h3>${a.name}</h3>${S.appSt[a.id] ? tag(...APP_ST[S.appSt[a.id]]) : a.soon ? tag('mute', `الإصدار ${a.soon}`) : tag('mute', 'غير مربوط')}</div></header><p>${a.line}</p>${a.soon ? '<button class="b" disabled>قريبًا</button>' : b('app', S.appSt[a.id] ? 'إدارة' : 'ربط', S.appSt[a.id] ? 'ghost' : 'main', a.id)}</article>`).join('') || '<p class="empty">لا توجد تطبيقات هنا</p>'}</div><p class="note">لم تجد تطبيقك؟ ${b('say', 'اقترحه علينا', 'ghost', 'وصل اقتراحك إلى Brodone')}</p>`;
  },
  tools: () => (S.tool ? toolPage(S.tool) : toolList()),
  finance: () => `${head('المالية')}<div class="kpis">${kpi('القادم إلى حسابك', '8,412.30', 'الأحد 27 ديسمبر')}${kpi('رسم Brodone هذا الشهر', '487.00', '487 طلبًا × 1.00 قبل الضريبة')}${kpi('رسائل الحملات', S.camp.sent ? sar(S.camp.sent.cost) : '0.00', 'السقف الشهري 100.00')}</div>
${card('التحويل القادم', table(['البند', 'المبلغ'], [['مبيعات إلكترونية', '8,640.00'], ['رسوم الدفع', '-191.70'], ['استردادات', '-36.00'], ['<b>يصل إلى حسابك</b>', '<b>8,412.30</b>']], 'narrowt'))}<p class="note">تصل قيمة الطلبات من مزود الدفع مباشرة، ولا تمر بحساب Brodone. النقد يُحصّل في الفرع.</p>
${card('فاتورة Brodone القادمة، 31 ديسمبر', table(['البند', 'المبلغ'], [['رسم الطلبات حتى الآن: 487 × 1.00', '487.00'], ['الاشتراك (يبدأ بعد 96 يومًا، 99.00 شهريًا)', '0.00'], ['ضريبة 15%', '73.05'], ['<b>الإجمالي حتى الآن</b>', '<b>560.05</b>']], 'narrowt'))}<p class="note">فاتورة واحدة تصدر نهاية كل شهر وتُسدد في اليوم نفسه.</p>`,
  settings: () => {
    const list = [['صفحة المتجر', 'الشعار والغلاف واللون والرابط'], ['الفروع', 'فرعان، كلاهما جاهز'], ['الأوقات', 'أسبوعي ورمضان والأعياد'], ['الاستلام والسيارة', 'التحضير 20 دقيقة، بلا سقف'], ['التوصيل', 'الإصدار 1.1'], ['الدفع', 'مدى والبطاقات وApple Pay والنقد'], ['استقبال الطلبات', 'مهلة 3 دقائق، صوت مرتفع'], ['الأجهزة والطابعات', 'تابلت وجوالان وطابعة'], ['الموظفون', '6 موظفين'], ['المناديب', 'الإصدار 1.1'], ['الإشعارات', 'من يصله ماذا'], ['المستندات والسجل', 'كلها سارية']];
    return `${head('الإعدادات')}<div class="grid">${list.map(([t, d]) => `<article class="card"><h3>${t}</h3><p class="note">${d}</p></article>`).join('')}</div>
${card('الموظفون: خالد، كاشير', `<ul class="todo">${['قبول الطلبات', 'إيقاف صنف', 'تعديل الأسعار', 'رؤية التقارير', 'إرسال الحملات'].map((p, i) => `<li><span>${p}</span>${sw('perm', (S.set >> i) & 1 ? i >= 2 : i < 2, p, i)}</li>`).join('')}</ul><p class="note">الآيبان والمستندات والاشتراك للمالك وحده، ولا يمكن منحها.</p>`)}`;
  },
  more: () => `${head('المزيد')}<div class="grid">${MORE.map((v) => go(v, NAV.merchant.find((n) => n[0] === v)[1], 'big')).join('')}</div>`,
};

const MK = {
  campaigns: () => {
    const c = S.camp;
    if (c.sent) {
      const orders = Math.round(c.sent.n * 0.9 * 0.08);
      return `${card('أُرسلت الحملة', `<div class="kpis">${kpi('المستلمون', c.sent.n - c.sent.hold, c.sent.hold ? `واستُثني ${c.sent.hold} للمقارنة` : 'دون مجموعة مقارنة')}${kpi('الطلبات خلال 7 أيام', orders, 'رقم محاكاة للعرض')}${kpi('تكلفة الرسائل', sar(c.sent.cost), 'قبل الضريبة')}</div><p class="note">هذه نتيجة محاكاة لتوضيح شكل الصفحة.</p>${b('campnew', 'حملة جديدة', 'main')}`)}`;
    }
    return `<div class="two">${card('حملة جديدة', `<div class="form"><label>1. الجمهور<select id="cseg" data-camp="seg">${SEGMENTS.map((s) => `<option value="${s.id}" ${s.id === c.seg ? 'selected' : ''}>${s.name}: سنرسل إلى ${s.ok} من ${s.n}</option>`).join('')}</select></label>
<label>2. العرض<select id="coffer" data-camp="offer">${['بلا عرض', 'خصم 15%', 'ختم إضافي', 'حمص مجاني'].map((o) => `<option ${o === c.offer ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
<label>3. القناة<select id="cch" data-camp="ch">${[['PUSH', 'إشعار Push، مجاني'], ['SMS', 'SMS، سعر مثال 0.20 للجزء'], ['WHATSAPP', 'واتساب، سعر مثال 0.35']].map(([v, t]) => `<option value="${v}" ${v === c.ch ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
<label class="wide">4. الرسالة<textarea id="ctext" rows="3" data-camp="text">${esc(c.text)}</textarea><small>${live('campLen')}</small></label>
<label>5. الوقت اليوم<input id="ctime" type="time" data-camp="time" value="${c.time}"></label></div>
<div class="row">${b('write', 'اكتبها لي', 'ghost')}</div>${live('campTime')}<p>${live('campCost')}</p><div class="row">${b('send', 'راجع وأرسل', 'main')}</div>`)}
<div>${card('كما يراها العميل', `<div class="bubble"><b>${c.ch === 'SMS' ? 'BRODONE-AD' : 'شاورما الأصيل'}</b><p>${live('campPreview')}</p><small>لإيقاف الرسائل: brdn.example/x</small></div><p class="note">الأسعار أمثلة، ويحددها مالك Brodone. أول حملة لكل تاجر تراجعها الإدارة.</p>`)}</div></div>`;
  },
  autos: () => `<div class="grid">${AUTOS.map((a, i) => `<article class="card"><header><h3>${a[0]}</h3>${sw('auto', S.autos[i], a[0], i)}</header><p>${a[1]}</p><p class="note">${a[2]}</p><small>${S.autos[i] ? (a[3] ? `آخر 30 يومًا: أُرسلت إلى ${a[3]}، وجاء ${a[4]} طلبًا` : 'تعمل من الآن') : 'متوقفة'}</small></article>`).join('')}</div><p class="note">الحد رسالتان أسبوعيًا للعميل من مطعمك. لا تُرسل لمن له شكوى مفتوحة.</p>`,
  loyalty: () => `<div class="two">${card('بطاقة الأختام', `<div class="form one"><label>عدد الأختام: ${live('loyN')}<input id="ln" type="range" min="3" max="20" value="${S.loy.n}" data-loy="n"></label><label>الحد الأدنى للطلب: ${live('loyMin')} ريالًا<input id="lm" type="range" min="0" max="100" step="5" value="${S.loy.min}" data-loy="min"></label><label>أقصى قيمة للصنف المجاني: ${live('loyMax')} ريالًا<input id="lx" type="range" min="5" max="60" step="5" value="${S.loy.max}" data-loy="max"></label></div><p>${live('loyCost')}</p>${b('say', 'احفظ البرنامج', 'main', 'تسري الشروط الجديدة على البطاقات الجديدة فقط')}`, sw('loyon', S.loy.on, 'تشغيل البرنامج'))}
${card('كما تظهر للعميل', `<div class="stampcard"><b>شاورما الأصيل</b>${live('loyCard')}</div><p class="note">المكافأة صنف من مطعمك. لا رصيد نقدي، ولا تُحوّل، ولا تُباع.</p><div class="kpis">${kpi('المشتركون', 214, 'منذ شهرين')}${kpi('عودة المشتركين', '46%', 'وغيرهم 29%', 'up')}</div><p>أدوات تكمل البطاقة:</p><div class="row">${['visit', 'wallet', 'boost'].map((id) => b('tool', TOOL[id].name, 'ghost', id)).join('')}</div>`)}</div>`,
  links: () => `<div class="two">${card('رابط جديد', `<div class="form one"><label>أين ستضعه؟<select id="lp" data-link="place">${PLACES.map((p, i) => `<option value="${i}" ${i === +S.link.place ? 'selected' : ''}>${p}</option>`).join('')}</select></label><label>اسم الحملة، اختياري<input id="lname" data-link="name" value="${esc(S.link.name)}" maxlength="40"></label></div>${b('mklink', 'أنشئ الرابط', 'main')}${S.link.made ? `<p class="box"><b dir="ltr">app.example.sa/shawarma-alaseel/${S.link.made.code}</b><br><small>${esc(S.link.made.place)}${S.link.made.name ? ` · ${esc(S.link.made.name)}` : ''}، ومعه باركود جاهز للطباعة</small></p>` : ''}`)}
${card('نتائج الروابط', table(['الرابط', 'الفتح', 'الطلبات', 'المبيعات', 'التكلفة', 'تكلفة الطلب'], [['مؤثر: حملة نوفمبر', 1840, 60, '4,200.00', '1,500.00', '25.00'], ['نبذة إنستغرام', 612, 31, '1,426.00', '—', '—'], ['خرائط جوجل', 498, 52, '2,340.00', '—', '—']]))}</div>`,
};

const R = {
  sales: () => `<div class="two">${card('المبيعات بالساعة', lineChart())}${card('ماذا يعني هذا؟', `<p>ساعة 20:00 هي الأعلى اليوم (${TODAY[8]} ريالًا)، وأعلى من الجمعة الماضية بـ ${TODAY[8] - LAST[8]} ريالًا.</p><p class="note">كتبه المساعد من أرقام التقرير نفسه.</p>`)}</div>`,
  peak: () => card('متوسط الطلبات لكل ساعة، آخر 4 أسابيع', `${heat()}<p class="note">اللون الأغمق طلبات أكثر. الخميس والجمعة من 19:00 إلى 21:00 يحتاجان موظفًا إضافيًا.</p>`),
  items: () => card('الأصناف، آخر 30 يومًا', table(['الصنف', 'الكمية', 'المبيعات', 'الهامش للقطعة', 'التصنيف'], classify().rows.map((r) => [esc(r.m.name), r.m.qty, sar(r.m.qty * r.m.price), sar(r.margin), r.label])), `<button type="button" class="b ghost" data-act="gomatrix">المحلل</button>`),
  mkt: () => card('القنوات هذا الشهر', `${table(['القناة', 'الإنفاق', 'الطلبات', 'المبيعات', 'تكلفة الطلب', 'المبيعات لكل ريال', 'الحكم'], CHANNELS.map(([n, s, o, v]) => [n, s ? sar(s) : '—', o, sar(v), s ? sar(s / o) : '—', s ? (v / s).toFixed(2) : '—', o < 20 ? tag('warn', 'بيانات قليلة') : s ? tag('good', 'أبقِ') : '—']))}<p class="note">المجموع ${num(sum(CHANNELS, (c) => c[2]))} طلب. كل طلب يُحسب في قناة واحدة، لذلك قد تختلف الأرقام عما تعرضه منصات الإعلانات.</p>`),
  cust: () => card('من طلب لأول مرة، كم منهم عاد؟', table(['شهر أول طلب', 'العملاء الجدد', 'عاد بعد شهر', 'بعد شهرين', 'بعد 3 أشهر'], [['سبتمبر', 96, '34%', '27%', '22%'], ['أكتوبر', 118, '38%', '30%', '—'], ['نوفمبر', 131, '41%', '—', '—']])),
};

// ---------- tools (section 19) ----------
const HM = (h) => `${String(h % 24).padStart(2, '0')}:00`;
// A real QR code stored as one hex number per row.
const qr = ([n, rows]) => `<svg class="qr" viewBox="-4 -4 ${n + 8} ${n + 8}" role="img" aria-label="باركود"><path d="${rows.split(' ').map((hex, y) => [...parseInt(hex, 16).toString(2).padStart(n, '0')].map((c, x) => (c === '1' ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('')}"/></svg>`;
const LINK = [33, '1fd0ae27f 1042c5b41 17596625d 17523f65d 174467a5d 1050b2941 1fd55557f 1cacc00 affa5bed 800999e3 571a75f5 1803e4f5b a44a7a48 131c7dd5b 1f5c4e6f6 80bc5e52 13e8cdd5a 112192aa a7898187 d0259ea3 1c5645780 29aca1c3 1bdca25d9 f019bd68 11fd6dbf3 1c8791b 1fd0f855e 105a2f911 1748711f8 1753a6852 1741b359d 105b47f00 1fc0fa992'];
const CODE = [21, '1fc87f 105341 174f5d 174c5d 175b5d 104241 1fd57f 800 154512 c9ae3 2dad4 169b76 57e61 1813 1fc914 104493 17517f 174aaa 175a49 104b97 1fd255'];
const ICON = {
  stamp: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 10"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', msg: '<path d="M4 5h16v11H9l-5 4z"/>',
  scan: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M7 12h10"/>', wallet: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M15 15h3"/>', image: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 16l5-5 4 4 2-2 5 4"/><circle cx="15" cy="9" r="1.3"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', send: '<path d="M4 11l16-7-6 16-3-6z"/>', chart: '<path d="M4 20h16M7 16v-4M12 16V7M17 16v-6"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>', limit: '<path d="M5 18a8 8 0 1 1 14 0M12 14l3-4"/>', pot: '<path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 10h18M9 6V4M12 6V3M15 6V4"/>',
};
const icon = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
// `to` tools already have a page of their own. `spec` tools open here. `loy` tools need the stamp card.
const TOOL = {
  stamps: { name: 'بطاقة الأختام', ic: 'stamp', line: 'صنف مجاني بعد عدد من الطلبات.', to: ['marketing', 'loyalty'], on: () => S.loy.on, res: () => '214 مشتركًا، وعاد 46% منهم' },
  boost: { name: 'ساعات الأختام المضاعفة', ic: 'clock', line: 'ختمان بدل ختم في وقتك الهادئ، دون تخفيض السعر.', spec: '19.5', loy: true, res: () => boostText(), off: 'توقفت. من طلب داخل الفترة يأخذ ختمين' },
  autos: { name: 'الرسائل التلقائية', ic: 'msg', line: 'ترحيب وتذكير يصلان وحدهما لمن وافق.', to: ['marketing', 'autos'], on: () => S.autos.some(Boolean), res: () => `${sum(AUTOS.filter((_, i) => S.autos[i]), (a) => a[4])} طلبًا خلال 30 يومًا` },
  visit: { name: 'ختم الزيارة', ic: 'scan', line: 'زبون الفرع يأخذ ختمًا ولو لم يطلب من التطبيق.', spec: '19.3', loy: true, res: () => `${86 + S.visits.length} زيارة، ومنها 31 عميلًا جديدًا`, off: 'توقفت. الأختام السابقة باقية في البطاقات' },
  wallet: { name: 'بطاقة المحفظة', ic: 'wallet', line: 'بطاقتك في محفظة جوال العميل، دون تحميل تطبيق.', spec: '19.4', loy: true, res: () => `${97 + S.c.pass} بطاقة محفوظة في الجوالات`, off: 'لا تُضاف بطاقات جديدة. البطاقات المحفوظة تستمر' },
  design: { name: 'مصمم المنشورات', ic: 'image', line: 'صورة جاهزة لصنفك بسعره وباركوده.', spec: '19.7', res: () => '6 تصاميم جاء منها 23 طلبًا', off: 'أُخفي المصمم. روابط منشوراتك السابقة تعمل' },
  links: { name: 'الروابط والباركود', ic: 'link', line: 'اعرف أي إعلان أو ملصق جاء بالطلب.', to: ['marketing', 'links'], on: () => true, res: () => '3 روابط تعمل' },
  campaigns: { name: 'الحملات', ic: 'send', line: 'رسالة إلى شريحة تختارها، وتكلفتها قبل الإرسال.', to: ['marketing', 'campaigns'], on: () => true, res: () => (S.camp.sent ? 'أُرسلت حملة اليوم' : 'لا توجد حملة مجدولة') },
  menu: { name: 'محلل المنيو', ic: 'chart', line: 'أي صنف يربحك، وأي سعر يستحق المراجعة.', to: ['ai', 'menu'], on: () => true, res: () => 'حلّل آخر 30 يومًا' },
  screen: { name: 'شاشة الفرع', ic: 'tv', line: 'تلفاز يعرض المنيو وأرقام الطلبات الجاهزة.', spec: '19.6', res: () => 'شاشة واحدة متصلة', off: 'أُلغي ربط الشاشة' },
  limit: { name: 'سقف الطلبات', ic: 'limit', line: 'حد لعدد الطلبات كل ربع ساعة وقت الضغط.', soon: '1.1' },
  kitchen: { name: 'شاشة المطبخ', ic: 'pot', line: 'الطلبات أمام الطباخ دون ورق.', soon: '2.0' },
};
const GOALS = [['أرجع عملائي', ['stamps', 'boost', 'autos']], ['أجيب عملاء جدد', ['visit', 'wallet', 'design', 'links']], ['أزيد المبيعات', ['campaigns', 'menu']], ['أنظّم الفرع', ['screen', 'limit', 'kitchen']]];
const isOn = (id) => (TOOL[id].on ? TOOL[id].on() : !!S.tools[id] && (!TOOL[id].loy || S.loy.on));
const quiet = () => HOURS.map((_, i) => [i, sum(HOUR_LOAD.slice(i, i + 3))]).slice(0, -2).sort((a, z) => a[1] - z[1])[0][0] + 12;
const periodLoad = () => sum(HOUR_LOAD.slice(S.boost.from - 12, S.boost.from - 12 + S.boost.hours), (v) => Math.round(v * DAY_LOAD[S.boost.day]));
const boostText = () => `${DAYS[S.boost.day]} ${HM(S.boost.from)} إلى ${HM(S.boost.from + S.boost.hours)}`;
const stampsOf = (i) => (i === 0 ? S.c.stamps : CUSTOMERS[i].stamps);
const dots = (n) => `<span class="stamps ink" aria-label="${n} من 8 أختام">${Array.from({ length: 8 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const toolTabs = (cur) => `<div class="tabs" role="group">${[['tools', 'أدوات Brodone'], ['apps', 'الربط الخارجي']].map(([id, t]) => `<button type="button" data-go="${id}" aria-pressed="${id === cur}">${t}</button>`).join('')}</div>`;
const toolCard = (id) => {
  const t = TOOL[id], on = !t.soon && isOn(id);
  const open = t.to ? b('toolto', 'إدارة', 'ghost', id) : b('tool', on ? 'إدارة' : 'شغّلها', on ? 'ghost' : 'main', id);
  return `<article class="card app"><header>${icon(t.ic)}<div><h3>${t.name}</h3>${t.soon ? tag('mute', `الإصدار ${t.soon}`) : on ? tag('good', 'تعمل') : tag('mute', 'متوقفة')}</div></header><p>${t.line}</p>${on ? `<p class="note">${t.res()}</p>` : ''}${t.soon ? '<button class="b" disabled>قريبًا</button>' : open}</article>`;
};
const TIPS = [['boost', () => `${DAYS[2]} أهدأ أيامك، وخاصة من ${HM(quiet())} إلى ${HM(quiet() + 3)}.`], ['screen', () => 'تغيّر أسعارك كثيرًا، والشاشة تتحدث وحدها.']];
const toolList = () => {
  const tip = TIPS.find(([id]) => !isOn(id) && !S.hideTip.includes(id));
  const on = Object.keys(TOOL).filter((id) => !TOOL[id].soon && isOn(id)).length;
  return `${head('الأدوات', `<span class="note">${on} تعمل الآن</span>`)}${toolTabs('tools')}
${tip ? `<div class="box row"><span><b>الأنسب لك الآن: ${TOOL[tip[0]].name}.</b> ${tip[1]()}</span><span class="row">${b('tool', 'راجعها', 'main', tip[0])}${b('hidetip', 'إخفاء', 'ghost', tip[0])}</span></div>` : ''}
${GOALS.map(([goal, ids]) => `<h3 class="goal">${goal}</h3><div class="grid">${ids.map(toolCard).join('')}</div>`).join('')}`;
};
const toolPage = (id) => {
  const t = TOOL[id], on = isOn(id), p = TP[id]();
  const start = p.start ?? `${t.loy && !S.loy.on ? '<p class="box warnbox">تحتاج بطاقة الأختام، وهي متوقفة. سنشغّلهما معًا.</p>' : ''}${b('toolsw', 'شغّلها', 'main', id)}`;
  return `${head(t.name, `${on ? tag('good', 'تعمل') : tag('mute', 'متوقفة')}${b('tool', 'كل الأدوات', 'ghost')}`)}
<div class="two">${card('ماذا تفيدك؟', `<p>${p.why}</p><p><b>التكلفة:</b> ${p.cost}</p>${on ? '' : start}`)}${card(p.seen, p.view)}</div>
<div class="two">${card('الإعدادات', p.set)}${on ? card('آخر 30 يومًا', `<div class="kpis">${p.kpis.map((k) => kpi(...k)).join('')}</div>`) : card('بعد التشغيل', `<p>${p.after}</p>`)}</div>${p.more ?? ''}
${on ? `<div class="row">${p.extra ?? ''}${b('toolsw', 'أوقفها', 'ghost', id)}</div>` : ''}`;
};
const pick = (path, list, cur) => `<select id="${path.replace('.', '-')}" data-set="${path}">${list.map(([v, l]) => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
const COLORS = [['#8c1c17', 'أحمر'], ['#1f4e5f', 'أزرق'], ['#3b5d2a', 'أخضر'], ['#5b2a6e', 'بنفسجي'], ['#7a4a12', 'بني'], ['#262626', 'أسود']];
const pass = () => `<div class="pass" style="background:${COLORS[S.wallet.color][0]}"><header><b>شاورما الأصيل</b><span><small>الأختام</small>${S.c.stamps} من 8</span></header>${stamps().replace(/<span>.*$/, '')}<dl><dt>الاسم</dt><dd>نورة</dd><dt>المكافأة</dt><dd>صنف مجاني</dd></dl>${qr(CODE)}</div>`;
const tv = () => {
  const list = S.menu.filter((m) => m.on && !m.pending && m.kcal);
  const num2 = (st) => S.orders.filter((o) => o.st === st).map((o) => `<b class="code">${o.id}</b>`).join('') || '<small>لا يوجد</small>';
  const { mode } = S.tv;
  return `<div class="tv ${mode}">${mode === 'orders' ? '' : `<section><h4>شاورما الأصيل</h4><ul>${list.map((m) => `<li>${pic(m.name)}<span><b>${esc(m.name)}</b><small>${m.kcal} سعرة</small></span><em>${sar(m.price)}</em></li>`).join('')}</ul></section>`}${mode === 'menu' ? '' : `<section class="nums"><div><h4>جاهز</h4>${num2('ready')}</div><div><h4>يُجهّز</h4>${num2('prep')}</div></section>`}</div>`;
};
const SIZES = [['post', 'منشور'], ['story', 'قصة'], ['a5', 'ملصق A5']];
const poster = () => {
  const d = S.design, m = find(d.item);
  return `<div class="poster ${d.size} look${d.look}"><b>${esc(d.text) || '&nbsp;'}</b><span class="art">${draw(kind(m.name) ?? 'wrap')}</span><div><strong>${esc(m.name)}</strong><em>${sar(m.price)} ريال</em></div>${qr(LINK)}<small>شاورما الأصيل · العليا</small></div>`;
};
// One entry per tool: benefit, cost, results, settings and how the customer sees it.
const TP = {
  visit: () => ({
    why: 'أغلب زبائن الفرع لا يعرفهم Brodone. يمسح الكاشير بطاقة العميل فيأخذ ختمًا، ثم تستطيع دعوته إلى الطلب من التطبيق إن وافق.',
    cost: 'لا رسم على ختم الزيارة، لأنه ليس طلبًا. تكلفتك هي المكافأة نفسها فقط.',
    after: 'يظهر زر «ختم زيارة» في تابلت الكاشير، وباركود انضمام تطبعه وتضعه عند الدفع.',
    kpis: [['الزيارات', 86 + S.visits.length, 'بختم'], ['عملاء جدد', 31, 'انضموا من الفرع'], ['طلبوا من التطبيق', 9, 'من الـ 31', 'up']],
    set: `<ul class="todo"><li><span>الحد الأدنى للفاتورة</span><b>${S.loy.min}.00</b></li><li><span>بين زيارة وأخرى</span><b>ساعتان</b></li><li><span>الحد اليومي، مع الطلبات</span><b>ختمان</b></li><li><span>من يختم</span><b>كل الكاشيرين</b></li></ul><p class="note">الحد الأدنى من إعداد بطاقة الأختام. ينبهك النظام إذا ختم موظف بطاقة واحدة 5 مرات في أسبوع.</p>`,
    seen: 'باركود الانضمام عند الكاشير', view: `<div class="qrcard">${qr(LINK)}<b>امسح، وخذ أول ختم</b><span>الاسم والجوال فقط، دون تطبيق</span></div>`,
    extra: b('jump', 'جرّبها على التابلت', 'main', 'tablet/scan'),
  }),
  wallet: () => ({
    why: 'العميل لا ينسى بطاقة في جواله. تتحدث وحدها بعد كل ختم، وتظهر على شاشة القفل قرب الفرع.',
    cost: 'مشمولة. لا تحتاج حساب مطور لدى Apple أو Google.', after: 'يظهر زر «أضفها إلى محفظة الجوال» لكل من لديه بطاقة أختام.',
    kpis: [['في المحافظ', 97 + S.c.pass, 'من 214 مشتركًا'], ['عاد خلال 30 يومًا', '51%', 'وغيرهم 42%', 'up'], ['حذفوها', 4, '']],
    set: `<p>لون البطاقة</p><div class="row" role="group">${COLORS.map(([c, n], i) => `<button type="button" class="swatch" style="background:${c}" data-act="color" data-arg="${i}" aria-pressed="${S.wallet.color === i}" aria-label="${n}"></button>`).join('')}</div><ul class="todo"><li><span>تظهر قرب الفرع<small>يحسب الجوال القرب بنفسه، ولا يصلنا موقع العميل</small></span>${sw('near', S.wallet.near, 'تظهر قرب الفرع')}</li></ul><p class="note">تحديث الختم خدمة. أما العروض على البطاقة فلمن وافق على رسائلك فقط.</p>`,
    seen: 'كما تظهر في جوال العميل', view: pass(), extra: b('jump', 'شاهدها في تطبيق العميل', 'main', 'customer/cards/pass'),
  }),
  boost: () => ({
    why: 'تحرّك وقتك الهادئ دون أن تخفض السعر أمام بقية العملاء.', cost: live('boostCost'), after: `يرى العميل في بطاقته: «ختمان بدل ختم، ${boostText()}».`,
    kpis: [['الطلبات في الفترة', '—', `تبدأ من ${DAYS[S.boost.day]} القادم`], ['قبل التشغيل', periodLoad(), 'متوسط طلبات الفترة']],
    set: `<div class="form"><label>اليوم${pick('boost.day', DAYS.map((d, i) => [i, d]), S.boost.day)}</label><label>من الساعة${pick('boost.from', HOURS.slice(0, 11).map((h) => [+h, `${h}:00`]), S.boost.from)}</label><label>المدة${pick('boost.hours', [[1, 'ساعة'], [2, 'ساعتان'], [3, '3 ساعات'], [4, '4 ساعات']], S.boost.hours)}</label><label>تسري على${pick('boost.where', ['الطلبات والزيارات', 'الطلبات فقط', 'الزيارات فقط'].map((x) => [x, x]), S.boost.where)}</label></div><p class="note">اقترحنا ${DAYS[2]} ${HM(quiet())} لأنه أهدأ وقت في آخر 4 أسابيع. الختمان يُحسبان من حد الختمين في اليوم.</p>`,
    seen: 'كما تظهر للعميل', view: `<div class="stampcard"><b>شاورما الأصيل</b>${stamps()}<b>ختمان بدل ختم: ${boostText()}</b></div>`,
    more: card('متى يكون فرعك هادئًا؟', `<p class="note">متوسط الطلبات لكل ساعة، آخر 4 أسابيع.</p>${heat()}`),
  }),
  screen: () => ({
    why: 'غيّر السعر مرة واحدة، فيتغير في التطبيق والشاشة معًا. ويعرف العميل أن طلبه جاهز دون أن يسأل.',
    cost: 'مشمولة. تحتاج تلفازًا فيه متصفح.', after: 'تعرض الشاشة الأصناف المتاحة فقط، وأرقام الطلبات دون أسماء.',
    start: `<p>1. افتح <b dir="ltr">tv.example.sa</b> على التلفاز.</p><div class="form one"><label>2. اكتب الرمز الظاهر عليه<input id="tvcode" inputmode="numeric" dir="ltr" maxlength="6" value="482913"></label></div>${b('toolsw', 'اربط الشاشة', 'main', 'screen')}`,
    kpis: [['الشاشة', 'متصلة', 'فرع العليا', 'up'], ['آخر تحديث', 'الآن', 'خلال 60 ثانية من أي تغيير']],
    set: `<p>ماذا تعرض؟</p>${tabs('tvmode', [['both', 'الاثنان'], ['menu', 'المنيو'], ['orders', 'أرقام الطلبات']], S.tv.mode)}<p class="note">الصنف النافد يختفي وحده. إذا انقطع الإنترنت تختفي أرقام الطلبات حتى لا تضلل العميل.</p>`,
    seen: 'على التلفاز الآن', view: tv(), extra: go('menu', 'غيّر سعرًا وشاهد الشاشة', 'main'),
  }),
  design: () => ({
    why: 'منشور أو ملصق في دقيقة، وتعرف كم طلبًا جاء من كل واحد لأن لكل تصميم رابطه.', cost: 'مشمول. الصورة صورة صنفك الموافق عليها، ولا يُولَّد شكل الطبق آليًا.', after: 'تختار الصنف والمقاس، وتنزّل الصورة.',
    kpis: [['التصاميم', 6, 'هذا الشهر'], ['الطلبات منها', 23, 'خلال 30 يومًا', 'up'], ['بسعر قديم', 0, 'تحتاج إعادة تنزيل']],
    set: `<div class="form one"><label>الصنف${pick('design.item', S.menu.filter((m) => !m.pending).map((m) => [m.id, esc(m.name)]), S.design.item)}</label><label>العنوان<input id="dtext" type="text" data-set="design.text" maxlength="40" value="${esc(S.design.text)}"></label></div>${tabs('dsize', SIZES, S.design.size)}<div class="row">${['فاتح', 'أحمر', 'داكن'].map((n, i) => `<button type="button" class="b" data-act="look" data-arg="${i}" aria-pressed="${S.design.look === i}">${n}</button>`).join('')}</div><div class="row gap">${b('mkposter', 'نزّل الصورة', 'main')}</div>${S.design.made ? `<p class="box">رابطه الخاص: <b dir="ltr">app.example.sa/shawarma-alaseel/${S.design.made}</b></p>` : ''}`,
    seen: 'المعاينة', view: live('poster'),
  }),
};


const classify = () => {
  const items = S.menu.filter((m) => m.qty);
  const total = sum(items, (m) => m.qty);
  const rows = items.map((m) => ({ m, margin: m.price / 1.15 - m.cost }));
  const avg = sum(rows, (r) => r.margin * r.m.qty) / total;
  const cut = (total / items.length) * 0.7;
  for (const r of rows) r.label = r.m.qty >= cut ? (r.margin >= avg ? 'نجم' : 'حصان عمل') : r.margin >= avg ? 'فرصة' : 'راجعه';
  return { rows, avg, cut };
};
const BOX = [['نجم', 'مبيعات عالية وهامش عالٍ', 'حافظ عليه في الأعلى'], ['حصان عمل', 'مبيعات عالية وهامش أقل', 'جرّب رفعًا بسيطًا'], ['فرصة', 'مبيعات قليلة وهامش عالٍ', 'صورة أفضل ومكان أعلى'], ['راجعه', 'مبيعات قليلة وهامش أقل', 'فكر في إيقافه']];
const A = {
  ask: () => `<div class="chat">${S.chat.map((m) => `<div class="msg ${m.me ? 'me' : ''}">${m.html}</div>`).join('') || '<p class="empty">اسأل عن مبيعاتك أو أصنافك أو عملائك. كل رقم يأتي من تقاريرك.</p>'}</div>
<div class="row">${ASK.map((a) => b('ask', a.q, 'ghost', a.q)).join('')}</div>
<form class="askbar" data-form="ask"><input id="askq" aria-label="اكتب سؤالك" placeholder="اكتب سؤالك" autocomplete="off"><button class="b main">اسأل</button></form><p class="note">هذا نموذج بأجوبة جاهزة، وليس نموذجًا لغويًا متصلًا.</p>`,
  menu: () => {
    const { rows, avg, cut } = classify();
    return `<p class="note">الهامش المتوسط ${sar(avg)} ريالًا، وحد المبيعات العالية ${Math.round(cut)} قطعة شهريًا.</p><div class="matrix">${BOX.map(([t, d, tip]) => `<section class="card"><h3>${t}</h3><p class="note">${d}</p>${rows.filter((r) => r.label === t).map((r) => `<p><b>${esc(r.m.name)}</b>: ${r.m.qty} قطعة، هامش ${sar(r.margin)}</p>`).join('') || '<p class="empty">لا يوجد</p>'}<small>${tip}</small></section>`).join('')}</div>
${card('محاكي السعر', `<div class="form"><label>الصنف<select id="simi" data-sim="item">${S.menu.filter((m) => m.qty).map((m) => `<option value="${m.id}" ${m.id === +S.sim.item ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label><label>الزيادة: ${live('simAdd')} ريال<input id="sima" type="range" min="0" max="5" step="0.5" value="${S.sim.add}" data-sim="add"></label></div><div data-live="sim">${LIVE.sim()}</div><p class="note">نقطة التعادل: أقل كمية تعطيك الربح الحالي نفسه بعد رفع السعر. لا نتوقع سلوك عملائك دون تجربة سعر سابقة.</p>`)}`;
  },
  alerts: () => `${card('ملخص أمس', '<p>مبيعات أمس 3,420 ريالًا من 71 طلبًا، أعلى من الخميس الماضي 12%.</p><p>الأكثر طلبًا: وجبة شاورما عربي (34).</p><p>رُفض طلبان بسبب نفاد الحمص 21:10.</p><p>وصلتك 3 تقييمات تنتظر ردك.</p><p><b>اقتراح اليوم:</b> جهّز كمية حمص أكبر.</p>')}
${card('تنبيهات هذا الأسبوع', `<ul class="todo"><li><span>هدوء غير معتاد الثلاثاء 20:00: وصل 4 طلبات والمعتاد 11</span>${tag('warn', 'قرأته')}</li><li><span>سلطة فتوش نفدت 3 أيام من آخر 7</span>${tag('bad', 'جديد')}</li><li><span>تتبع Google Ads متوقف منذ يومين</span>${tag('bad', 'جديد')}</li></ul>`)}`,
  forecast: () => `${card('توقع السبت', `${bars([['من 12 إلى 15', 19], ['من 15 إلى 18', 9], ['من 18 إلى 21', 27], ['من 21 إلى 24', 24]], 'طلبًا متوقعًا')}<p>المتوقع <b>من 71 إلى 87 طلبًا</b>. أصاب النطاق في 6 من آخر 7 أيام.</p>`)}${card('قائمة تحضير السبت', table(['الصنف', 'من', 'إلى'], [['وجبة شاورما عربي', 34, 42], ['حمص', 21, 27], ['برجر لحم', 9, 12]]))}`,
};
const answer = (q) => {
  const hit = ASK.find((a) => a.q === q) ?? ASK.find((a) => a.k.some((k) => q.includes(k)));
  const t = sum(TODAY), l = sum(LAST.slice(0, TODAY.length));
  const { rows } = classify();
  const best = [...rows].sort((a, z) => z.margin * z.m.qty - a.margin * a.m.qty)[0];
  const foot = (x) => `<small>${tag('info', 'مساعد ذكي')} ${x}</small>`;
  switch (hit && ASK.indexOf(hit)) {
    case 0: return `<p>بعت <b>${sar(t * 100)} ريالًا</b> من ${TODAY_ORDERS} طلبًا حتى 21:00، أعلى بـ ${pct(t, l)}% من الجمعة الماضية.</p>${go('reports', 'شاهد الأرقام', 'ghost')}${foot('اليوم حتى 21:00، فرع العليا')}`;
    case 1: return `<p>انخفضت 20%. السبب الأكبر أن الفرع كان <b>متوقفًا ساعتين</b> من 19:00 إلى 21:00، ومتوسط هاتين الساعتين في الجمع الأربع قبلها 1,080 ريالًا.</p><p>احتمال آخر أصغر: نفد الحمص 21:10.</p>${foot('الجمعة الماضية مقابل 4 جمع سابقة')}`;
    case 2: return `<p><b>${esc(best.m.name)}</b> يعطيك أعلى ربح: ${sar(best.margin * best.m.qty)} ريالًا من ${best.m.qty} قطعة، بهامش ${sar(best.margin)} للقطعة.</p>${b('gomatrix', 'افتح محلل المنيو', 'ghost')}${foot('آخر 30 يومًا، الأصناف التي أدخلت تكلفتها')}`;
    case 3: return `<p>سناب: تكلفة الطلب <b>25.00 ريالًا</b>. تيك توك: 75.00 ريالًا، لكن بـ 12 طلبًا فقط، والبيانات قليلة للحكم.</p>${b('gomkt', 'شاهد الأرقام', 'ghost')}${foot('هذا الشهر')}`;
    case 4: return `<p><b>${segOf('lost').n} عميلًا</b> لم يطلبوا منذ أكثر من 60 يومًا، ويمكن مراسلة ${segOf('lost').ok} منهم.</p>${b('suggest', 'جهّز حملة عودة', 'main')}${foot('حتى اليوم')}`;
    default: return `<p>لا أملك جوابًا لهذا السؤال في النموذج التجريبي. جرّب أحد الأسئلة الجاهزة أسفل المحادثة.</p>`;
  }
};

const appPage = (a) => {
  const st = S.appSt[a.id];
  const log = S.appLog[a.id] ?? (st === 'ACTIVE' ? [['20:52', 'شراء', 'A46', 'وصل'], ['20:41', 'إضافة للسلة', '—', 'وصل'], ['20:39', 'عرض صنف', '—', 'لم يُرسل: العميل لم يوافق']] : []);
  const form = a.field && !st ? `<form data-form="app" class="form one"><label>${a.field}<input id="appval" dir="ltr" value="${esc(S.appVal)}" placeholder="${a.hint}" autocomplete="off"></label>${S.appErr ? `<p class="alert" role="alert">${S.appErr}</p>` : ''}<div class="row"><button class="b main">حفظ</button><button type="button" class="b ghost" data-act="appdemo">املأ مثالًا صحيحًا</button></div></form>`
    : !st ? b('appon', 'ربط', 'main', a.id)
    : st === 'TOKEN_EXPIRED' ? b('appon', 'سجّل الدخول مجددًا', 'main', a.id)
    : st === 'PENDING_TEST' ? `<p>بقيت خطوة واحدة.</p>${b('apptest', 'اختبر الربط', 'main', a.id)}`
    : `<div class="row">${b('apppause', st === 'PAUSED' ? 'استئناف' : 'إيقاف مؤقت', 'ghost', a.id)}${b('appoff', 'إلغاء الربط', 'ghost', a.id)}</div>`;
  return `${head(a.name, b('app', 'كل التطبيقات', 'ghost'))}<div class="two">${card('الربط', `${st ? tag(...APP_ST[st]) : tag('mute', 'غير مربوط')}<p>${a.line}.</p>${form}`)}
${card('ما البيانات التي نرسلها', a.cat === 'ads' ? '<p>رقم الطلب وقيمته وأصنافه وعملته، لمن وافق فقط.</p><p><b>لا نرسل</b> الاسم أو الجوال أو العنوان، حتى مُعمّاة.</p><p class="note">لا يمكن لصق كود حر، حمايةً لعملاء كل التجار على النطاق نفسه.</p>' : '<p>تفاصيل المتجر العامة فقط: الاسم والرابط والأوقات.</p>')}</div>
${log.length ? card('سجل الأحداث', table(['الوقت', 'الحدث', 'الطلب', 'النتيجة'], log)) : ''}`;
};

// ---------- customer ----------
const cartTotal = () => {
  const gross = sum(S.c.cart, (l) => l.price * l.q);
  const free = S.c.stamps >= 8 && S.c.benefit ? Math.min(2500, Math.max(0, ...S.c.cart.map((l) => l.price))) : 0;
  const reward = S.c.cart.length && sum(S.c.cart, (l) => l.q) > 1 ? free : 0;
  return { gross, reward, total: gross - reward };
};
const mine = () => S.orders.find((o) => o.id === S.c.mine);
const phoneHead = (title, back) => `<header class="phh">${back ? `<button type="button" class="b ghost" data-go="${back}" aria-label="رجوع">رجوع</button>` : ''}<h2>${title}</h2></header>`;
const C = {
  home: () => {
    const o = mine();
    return `<header class="phh"><small>الاستلام قريبًا من</small><h2>العليا، الرياض</h2></header>
${o && !['done', 'rejected'].includes(o.st) ? `<button type="button" class="current" data-go="track"><b>${o.st === 'new' ? 'بانتظار قبول المطعم' : o.st === 'prep' ? 'يُجهّز الآن' : 'طلبك جاهز'}</b><span>${o.id} · شاورما الأصيل</span></button>` : ''}
<div class="search">ابحث عن مطعم أو صنف</div>
<h3>اطلب مجددًا</h3><button type="button" class="again" data-act="again">${pic('شاورما')}<span><b>شاورما الأصيل</b><small>وجبة شاورما عربي، حمص</small></span><em>${sar(4000)}</em></button>
<h3>بطاقاتك</h3><button type="button" class="stampcard" data-go="cards"><b>شاورما الأصيل</b>${stamps()}</button>
<h3>قريب منك</h3>${[['شاورما الأصيل', '4.6 (212) · 1.2 كم · جاهز خلال 20 دقيقة', true], ['برجر الحي', '4.4 (98) · 2.1 كم · جاهز خلال 25 دقيقة'], ['بيت البروستد', 'جديد · 3.4 كم · مغلق حتى 13:00']].map(([n, d, ok]) => `<button type="button" class="rest" ${ok ? 'data-go="store"' : 'data-act="say" data-arg="النموذج يعمل على شاورما الأصيل فقط"'}><span class="cover" aria-hidden="true">${[kind(n), kind(n) === 'wrap' ? 'bowl' : 'fries', 'drink'].map(draw).join('')}</span><b>${n}</b><small>${d}</small>${ok ? tag('good', 'سعر الفرع') : ''}</button>`).join('')}`;
  },
  store: () => `${phoneHead('شاورما الأصيل', 'home')}<p class="note">4.6 من 212 تقييمًا · العليا · جاهز خلال 20 دقيقة</p><div class="stampcard"><b>بطاقتك</b>${stamps()}</div>
${['الوجبات', 'المقبلات'].map((c) => `<h3>${c}</h3>${S.menu.filter((m) => m.cat === c && !m.pending).map((m) => `<button type="button" class="food" data-act="pick" data-arg="${m.id}" ${m.on ? '' : 'disabled'}><span><b>${esc(m.name)}</b><small>${esc(m.desc)}</small><em>${m.on ? sar(m.price) : 'نفد اليوم'}</em></span>${pic(m.name)}</button>`).join('')}`).join('')}`,
  item: () => {
    const p = S.c.pick;
    if (!p) return C.store();
    const m = find(p.id);
    const price = m.price + (m.sizes?.[p.size]?.[1] ?? 0) + sum(p.ex, (i) => m.extras[i][1]);
    return `${phoneHead(esc(m.name), 'store')}<div class="hero">${pic(m.name)}</div><p>${esc(m.desc)}</p><p class="note">${m.kcal} سعرة · الحساسية: ${m.id === 3 ? 'سمسم' : 'قمح، حليب'}</p>
${m.sizes ? `<h3>الحجم ${tag('mute', 'مطلوب')}</h3><div class="opts">${m.sizes.map((s, i) => `<button type="button" data-act="size" data-arg="${i}" aria-pressed="${p.size === i}"><span>${s[0]}</span><span>${s[1] ? `+${sar(s[1])}` : ''}</span></button>`).join('')}</div>` : ''}
${m.extras ? `<h3>إضافات</h3><div class="opts">${m.extras.map((s, i) => `<button type="button" data-act="extra" data-arg="${i}" aria-pressed="${p.ex.includes(i)}"><span>${s[0]}</span><span>+${sar(s[1])}</span></button>`).join('')}</div>` : ''}
<div class="dock">${m.sizes && p.size === null ? '<button class="b main" disabled>اختر الحجم أولًا</button>' : b('add', `أضف ${sar(price)} ريال`, 'main', price)}</div>`;
  },
  cart: () => {
    const t = cartTotal();
    if (!S.c.cart.length) return `${phoneHead('السلة', 'store')}<p class="empty">سلتك فارغة</p>${go('store', 'افتح المنيو', 'main')}`;
    return `${phoneHead('السلة', 'store')}<p class="note">شاورما الأصيل، العليا · جاهز خلال 20 دقيقة</p>${S.c.cart.map((l, i) => `<div class="cline"><span><b>${esc(l.n)}</b><small>${esc(l.o)}</small></span><span class="qty">${b('dec', '−', 'ghost', i)}<b>${l.q}</b>${b('inc', '+', 'ghost', i)}</span><em>${sar(l.price * l.q)}</em></div>`).join('')}
${S.c.cart.some((l) => l.n === 'حمص') || !find(3).on ? '' : `<button type="button" class="again" data-act="quick" data-arg="3">${pic('حمص')}<span><b>أضف معه حمص</b><small>يطلبه كثيرون مع الشاورما</small></span><em>${sar(find(3).price)}</em></button>`}
<div class="box"><b>كوبون أو مكافأة</b><br>${S.c.stamps >= 8 ? `<span class="row"><span>صنف مجاني حتى 25 ريالًا ${tag('good', 'الأوفر')}</span>${sw('benefit', S.c.benefit, 'استخدم المكافأة')}</span>${t.gross && !t.reward && S.c.benefit ? '<small>تحتاج صنفًا مدفوعًا واحدًا على الأقل مع المكافأة.</small>' : ''}` : `<small>لديك ${S.c.stamps} أختام من 8. ${t.gross >= 3000 ? 'هذا الطلب يضيف ختمًا.' : `أضف ${sar(3000 - t.gross)} ريال لتحصل على ختم.`}</small>`}</div>
<dl><dt>الأصناف</dt><dd>${sar(t.gross)}</dd>${t.reward ? `<dt>المكافأة</dt><dd>-${sar(t.reward)}</dd>` : ''}<dt>رسوم إضافية</dt><dd>0.00</dd><dt><b>الإجمالي شامل الضريبة</b></dt><dd><b>${sar(t.total)}</b></dd></dl>
<div class="dock">${go('pay', `أكمل الدفع ${sar(t.total)} ريال`, 'main')}</div>`;
  },
  pay: () => {
    if (!S.c.cart.length) return C.cart();
    const t = cartTotal();
    return `${phoneHead('الدفع', 'cart')}<h3>الاستلام</h3><div class="opts"><button type="button" data-act="car" data-arg="0" aria-pressed="${!S.c.car}"><span>من داخل الفرع</span></button><button type="button" data-act="car" data-arg="1" aria-pressed="${S.c.car}"><span>من السيارة</span><span>كامري بيضاء · 4821</span></button></div>
<h3>الوقت</h3><div class="opts"><button type="button" aria-pressed="true"><span>في أقرب وقت</span><span>20 دقيقة</span></button></div><h3>الدفع</h3><div class="opts"><button type="button" aria-pressed="true"><span>Apple Pay</span></button></div>
<p class="note sim">نموذج تجريبي: لا يحدث أي دفع حقيقي.</p><div class="dock">${b('payit', `ادفع ${sar(t.total)} ريال`, 'main')}</div>`;
  },
  track: () => {
    const o = mine();
    if (!o) return `${phoneHead('طلباتي', 'home')}<p class="empty">لا يوجد طلب جارٍ</p>${go('store', 'اطلب الآن', 'main')}`;
    if (o.st === 'rejected') return `${phoneHead('اعتذر المطعم', 'home')}<p>لم يُقبل طلبك ${o.id}. أعدنا ${sar(o.total)} ريالًا إلى بطاقتك.</p>${go('home', 'العودة', 'main')}`;
    const steps = ['new', 'prep', 'ready', 'done'];
    const at = steps.indexOf(o.st);
    return `${phoneHead(o.st === 'done' ? 'بالعافية' : `طلبك ${o.id}`, 'home')}<div class="code big">${o.id}</div><ol class="steps">${['بانتظار قبول المطعم', 'يُجهّز', 'جاهز للاستلام', 'استلمته'].map((s, i) => `<li class="${i <= at ? 'on' : ''}">${s}</li>`).join('')}</ol>
${o.st === 'done' ? `<div class="stampcard"><b>${o.used ? 'استخدمت مكافأتك' : o.earned ? 'ختم جديد' : 'طلب مكتمل'}</b>${stamps()}</div>${S.c.ask ? `<div class="box"><p>هل ترغب بعروض شاورما الأصيل؟</p><div class="two">${b('consent', 'نعم', '', 'yes')}${b('consent', 'لا شكرًا', '', 'no')}</div></div>` : `<p class="note">${S.c.consent ? 'ستصلك عروض هذا المطعم. يمكنك إيقافها من حسابي.' : 'لن تصلك عروض هذا المطعم.'}</p>`}` : `<p class="box sim">انتقل إلى «تابلت الكاشير» في الأعلى لتقبل الطلب وتغيّر حالته، ثم عد هنا.</p>${b('step', `محاكاة: ${NEXT[o.st][1]}`, 'ghost sim', o.id)}`}`;
  },
  orders: () => (mine() ? C.track() : `${phoneHead('طلباتي')}<button type="button" class="again" data-act="again">${pic('شاورما')}<span><b>A12 · شاورما الأصيل</b><small>وجبة شاورما عربي، حمص</small></span><em>اطلب مجددًا</em></button>`),
  cards: () => {
    if (S.c.view === 'code') return `${phoneHead('رمزي للكاشير', 'cards')}<div class="qrcard">${qr(CODE)}<b>نورة</b><span>${S.c.stamps} من 8 أختام</span></div><p class="note">يتغير الرمز كل 60 ثانية، ويعمل مرة واحدة. لقطة الشاشة لا تعمل.</p><p class="box sim">انتقل إلى «تابلت الكاشير» ثم «ختم زيارة» لتمسحه.</p>`;
    if (S.c.view === 'pass') return `${phoneHead('بطاقة المحفظة', 'cards')}${pass()}<div class="wbtns">${S.c.pass ? `<p>${tag('good', 'في محفظتك')} يتحدث الرصيد وحده بعد كل ختم.</p>` : `${b('addpass', 'أضف إلى Apple Wallet', 'dark')}<small>على أجهزة Android يظهر زر Google Wallet.</small>`}</div><p class="note">لا تحتاج التطبيق مفتوحًا. تظهر على شاشة القفل عندما تقترب من الفرع، ويحسب جوالك القرب بنفسه.</p>`;
    return `${phoneHead('بطاقاتي')}<div class="stampcard"><b>شاورما الأصيل</b>${stamps()}</div>
${S.visits.some((v) => v.who === 0) ? `<p class="box">ختم جديد من زيارتك للفرع اليوم.</p>` : ''}<div class="wbtns">${isOn('visit') ? b('cview', 'رمزي للكاشير', 'main', 'code') : ''}${isOn('wallet') ? b('cview', 'أضفها إلى محفظة الجوال', '', 'pass') : ''}</div>
${isOn('boost') ? `<p class="box"><b>ختمان بدل ختم:</b> ${boostText()}.</p>` : ''}<p class="note">ختم لكل طلب${isOn('visit') ? ' أو زيارة' : ''} بـ 30 ريالًا فأكثر. المكافأة صنف مجاني حتى 25 ريالًا. تنتهي الأختام بعد 180 يومًا من آخر ختم.</p><div class="stampcard"><b>برجر الحي</b><span class="stamps">${'<i class="on"></i>'.repeat(2)}${'<i></i>'.repeat(4)}</span><span>باقي 4 طلبات على برجر مجاني</span></div>`;
  },
  privacy: () => `${phoneHead('الخصوصية')}<ul class="todo">${[['ads', 'قياس الإعلانات', 'مشاركة قيمة الطلب مع منصات الإعلان دون اسمك أو جوالك'], ['brodone', 'عروض Brodone', 'رسائل من التطبيق'], ['merchant', 'عروض المطاعم', 'المطاعم التي وافقت عليها فقط']].map(([k, t, d]) => `<li><span><b>${t}</b><small>${d}</small></span>${sw('priv', S.c.priv[k], t, k)}</li>`).join('')}</ul><p class="note">إشعارات طلبك تستمر مهما اخترت.</p>${b('say', 'تنزيل بياناتي', 'ghost', 'سيصلك ملف بياناتك')}${b('say', 'حذف الحساب', 'ghost', 'يُطلب رمز تحقق قبل الحذف')}`,
};
const stamps = () => `<span class="stamps">${Array.from({ length: 8 }, (_, i) => `<i class="${i < S.c.stamps ? 'on' : ''}"></i>`).join('')}</span><span>${S.c.stamps >= 8 ? 'مكافأتك جاهزة: صنف مجاني' : `باقي ${8 - S.c.stamps === 1 ? 'طلب واحد' : 8 - S.c.stamps === 2 ? 'طلبان' : `${8 - S.c.stamps} طلبات`} على صنف مجاني`}</span>`;

// ---------- tablet ----------
const T = {
  board: () => {
    const fresh = S.orders.find((o) => o.st === 'new');
    const car = S.orders.find((o) => o.car && o.st === 'ready');
    return `${S.paused ? `<div class="box warnbox row"><b>الاستقبال متوقف ${S.paused} دقيقة</b>${b('resume', 'استأنف الآن', 'main')}</div>` : ''}${car ? `<div class="box row"><span><b class="code">${car.id}</b> ${esc(car.name)} وصل: ${car.car}</span>${b('step', 'سُلّم', 'main', car.id)}</div>` : ''}${head('الطلبات', `${tag('good', 'متصل')}${b('demo', 'أضف طلبًا تجريبيًا', 'ghost')}`)}${board()}
${fresh && !S.open ? `<div class="veil"></div><section class="newo" role="dialog" aria-label="طلب جديد ${fresh.id}"><h2>طلب جديد <b class="code">${fresh.id}</b></h2><p>${esc(fresh.name)} · ${fresh.src} · ${fresh.wait}</p><ul class="lines">${fresh.items.map((i) => `<li><b>${i.q}×</b><span>${esc(i.n)}${i.o ? `<small class="${i.x ? 'alert' : ''}">${esc(i.o)}</small>` : ''}</span></li>`).join('')}</ul>${fresh.note ? `<p class="box warnbox">ملاحظة: ${esc(fresh.note)}</p>` : ''}<div class="row">${b('step', 'قبول، جاهز خلال 20 دقيقة', 'main huge', fresh.id)}${b('reject', 'رفض', 'ghost', fresh.id)}</div></section>` : orderPanel()}`;
  },
  scan: () => {
    const { who, done } = S.scan, name = who !== null && CUSTOMERS[who].name;
    const log = S.visits.length ? card('أختام اليوم', `<ul class="todo">${S.visits.map((v) => `<li><span>${CUSTOMERS[v.who].name} · فاتورة ${sar(v.amt * 100)}</span><b>21:05</b></li>`).join('')}</ul>`) : '';
    if (!isOn('visit')) return `${head('ختم زيارة')}<p class="empty">الأداة متوقفة. يشغّلها المالك من «الأدوات».</p>${b('jump', 'افتح صفحة الأدوات', '', 'merchant/tools')}`;
    if (who === null) return `${head('ختم زيارة')}<div class="cam"><i></i><b>وجّه الكاميرا إلى رمز العميل</b><span>من تطبيق Brodone أو محفظة الجوال</span></div><div class="row"><span class="note">محاكاة المسح:</span>${b('scan', 'بطاقة نورة', 'main', 0)}${b('scan', 'بطاقة سعد', '', 1)}</div>${log}`;
    if (done) return `${head('ختم زيارة')}<div class="seen"><h3>أُضيف الختم إلى بطاقة ${name}</h3>${dots(stampsOf(who))}<p>${stampsOf(who) >= 8 ? 'اكتملت البطاقة، والمكافأة جاهزة للزيارة القادمة.' : `أصبح لديه ${stampsOf(who)} من 8، ووصله إشعار.`}</p><p class="note">لا رسم على ختم الزيارة، ولا يُحسب طلبًا.</p><div class="row">${b('scan', 'بطاقة أخرى', 'main', '')}${b('unstamp', 'تراجع، بقي 5:00', 'ghost')}</div></div>${log}`;
    const o = who === 0 && mine();
    const no = S.visits.some((v) => v.who === who) ? `أخذ ${name} ختم زيارة الساعة 21:05. الختم التالي بعد 23:05.`
      : o && o.st === 'done' ? `استلم ${name} الطلب ${o.id} من التطبيق قبل قليل، وختمه وصل معه.`
      : stampsOf(who) >= 8 ? `بطاقة ${name} مكتملة. المكافأة: صنف مجاني حتى 25 ريالًا.` : '';
    return `${head('ختم زيارة')}<div class="seen"><h3>${name}</h3>${dots(stampsOf(who))}${no ? `<p class="box warnbox">${no}</p><div class="row">${stampsOf(who) >= 8 && !S.visits.some((v) => v.who === who) ? b('redeem', 'اصرف المكافأة', 'main huge') : ''}${b('scan', 'بطاقة أخرى', '', '')}</div>` : `<div class="form one"><label>مبلغ الفاتورة بالريال<input id="amt" type="number" min="1" step="0.5" inputmode="decimal" data-scan value="${S.scan.amt}"></label></div>${live('scanAct')}`}</div>${log}`;
  },
  stock: () => `${head('نافد ومتاح')}<div class="list">${S.menu.map((i) => `<div class="item">${pic(i.name)}<b class="grow">${esc(i.name)}</b>${tag(i.on ? 'good' : 'bad', i.on ? 'متاح' : 'نافد')}${sw('avail', i.on, `توفر ${i.name}`, i.id)}</div>`).join('')}</div><p class="note">يتغير فورًا في تطبيق العميل ولوحة التاجر.</p>`,
  pause: () => `${head('إيقاف مؤقت')}${S.paused ? `<div class="box warnbox"><h3>متوقف ${S.paused} دقيقة</h3><p>لا يستطيع العملاء إرسال طلبات جديدة. الطلبات الحالية مستمرة.</p>${b('resume', 'استأنف الآن', 'main huge')}</div>` : `<p>الطلبات الحالية تستمر. اختر المدة:</p><div class="row">${['15', '30', '60'].map((m) => b('pause', `${m} دقيقة`, 'huge', m)).join('')}</div>`}`,
  shift: () => `${head('إغلاق الوردية')}<div class="kpis">${kpi('الطلبات', TODAY_ORDERS, 'منذ 12:00')}${kpi('النقد المتوقع', '640.00', 'من 14 طلبًا نقديًا')}</div><div class="form one"><label>النقد الموجود في الدرج<input id="cash" type="number" data-cash value="${S.cash}"></label></div><p>${live('shift')}</p>${b('say', 'أغلق الوردية واطبع', 'main', 'وصل الملخص لمدير الفرع')}`,
};

// ---------- admin ----------
const HEALTH = [
  { name: 'بيت البروستد', left: 40, o: [90, 200], parts: [['اتجاه الطلبات', 9, 35], ['القبول', 12, 20], ['الالتزام بالوقت', 9, 15], ['التقييم', 8, 15], ['استخدام اللوحة', 2, 10], ['السداد', 5, 5]], why: 'الطلبات انخفضت 55%' },
  { name: 'برجر الحي', left: 118, o: [164, 171], parts: [['اتجاه الطلبات', 31, 35], ['القبول', 18, 20], ['الالتزام بالوقت', 11, 15], ['التقييم', 13, 15], ['استخدام اللوحة', 6, 10], ['السداد', 5, 5]], why: 'تأخير 14%' },
  { name: 'شاورما الأصيل', left: 96, o: [512, 468], parts: [['اتجاه الطلبات', 35, 35], ['القبول', 20, 20], ['الالتزام بالوقت', 13, 15], ['التقييم', 15, 15], ['استخدام اللوحة', 10, 10], ['السداد', 5, 5]], why: 'لا يوجد' },
];
const score = (m) => sum(m.parts, (p) => p[1]);
const TASKS = [['c1', 'شكوى: صنف ناقص', 'بقي 35 دقيقة', 'bad'], ['p1', '4 منتجات بانتظار الموافقة', 'بقي 6 ساعات', 'warn'], ['m1', 'مستندات تاجر جديد: مشويات الخليج', 'بقي 9 ساعات', 'warn'], ['b1', 'تابلت منقطع: فرع الملقا', 'منذ 3 دقائق', 'bad']];
const D = {
  queue: () => `${head('قائمة العمل', '<span class="note">أنجز الفريق 23 مهمة اليوم</span>')}<div class="list">${TASKS.map(([id, t, d, k]) => `<div class="item"><b class="grow">${t}</b>${tag(k, d)}${S.adm.taken[id] ? tag('info', 'معك الآن') : b('take', 'خذها', 'main', id)}</div>`).join('')}</div><p class="note">المهمة المأخوذة تُقفل على بقية الفريق، وتعود بعد 30 دقيقة دون إجراء.</p>`,
  pulse: () => `${head('نبض المنصة')}<div class="kpis">${kpi('طلبات اليوم', '1,284', 'أعلى 9% من الجمعة الماضية', 'up')}${kpi('القبول', '95.8%', 'الهدف 95%', 'up')}${kpi('الإكمال', '92.4%', 'الهدف 92%', 'up')}${kpi('مفتوح الآن', '27 من 30', 'فرع منقطع واحد')}</div><div class="two">${card('طلبات اليوم حسب الحي', bars([['العليا', 342], ['الملقا', 281], ['النخيل', 224], ['الياسمين', 203], ['حطين', 234]], 'طلبًا'))}${card('الصحة التقنية', `<ul class="todo"><li><span>مدى</span>${tag('good', 'يعمل، 98.2%')}</li><li><span>Apple Pay</span>${tag('good', 'يعمل، 99.1%')}</li><li><span>رسائل SMS</span>${tag('warn', 'بطيئة')}</li><li><span>أحداث Meta</span>${tag('good', 'تعمل')}</li></ul>`)}</div>`,
  merchants: () => {
    const m = S.adm.m !== null && HEALTH[S.adm.m];
    return `${head('التجار')}${card('مرتبون بمن يحتاج اتصالًا أولًا', table(['التاجر', 'الصحة', 'طلبات 30 يومًا', 'قبلها', 'بقي على الاشتراك', 'السبب الأول', ''], HEALTH.map((x, i) => [x.name, `${tag(score(x) < 50 ? 'bad' : score(x) < 85 ? 'warn' : 'good', `${score(x)} من 100`)}`, x.o[0], x.o[1], `${x.left} يومًا`, x.why, b('adminm', 'افتح', 'ghost', i)])))}
${m ? card(`${m.name}: من أين جاءت الدرجة`, `${table(['المكون', 'حصل على', 'من'], m.parts)}<div class="row">${b('say', 'سجّل اتصالًا', 'main', 'أُضيفت ملاحظة داخلية')}${b('say', 'عرض كالتاجر', 'ghost', 'يفتح لوحته للقراءة فقط، ويُسجل في سجل التدقيق')}</div>`) : ''}`;
  },
  approvals: () => {
    const a = S.adm;
    const pick = a.prods.filter((p) => p.pick).length;
    return `${head('الموافقات')}${tabs('admtab', [['products', `المنتجات (${a.prods.length})`], ['campaigns', `الحملات (${a.camp ? 0 : 1})`]], a.tab)}${a.tab === 'products' ? `<div class="grid">${a.prods.map((p) => `<article class="card app"><header>${pic(p.name)}<div><h3>${p.name}</h3><small>${p.m}</small></div></header>${tag(p.flag === 'واضح' ? 'good' : 'warn', p.flag)}<div class="row"><span>حدد</span>${sw('pickp', p.pick, `تحديد ${p.name}`, p.id)}</div></article>`).join('') || '<p class="empty">لا يوجد منتج بانتظار الموافقة</p>'}</div>${pick ? b('approve', `وافق على ${pick} منتجات`, 'main') : ''}<p class="note">المساعد يرتب فقط. لا يظهر أي منتج للعملاء دون قرار موظف. وافقت على ${a.done} في هذه الجلسة.</p>`
      : a.camp ? `<p class="box">${a.camp}</p>` : card('حملة من «برجر الحي»', `<div class="bubble"><b>برجر الحي</b><p>برجر يخفض الوزن! خصم 20% اليوم فقط.</p></div><p>${tag('bad', 'وعد صحي')} أُحيلت لأن النص يعد بأثر صحي.</p><div class="row">${b('camprev', 'ارفض مع السبب', 'main', 'رُفضت الحملة، ووصل السبب إلى التاجر.')}${b('camprev', 'اطلب تعديلًا', 'ghost', 'طُلب التعديل، ولم تُرسل الحملة لأي عميل.')}</div>`)}`;
  },
  money: () => `${head('المالية والأسعار')}<div class="kpis">${kpi('رسم الطلبات هذا الشهر', '4,512.00', '4,512 طلبًا مكتملًا')}${kpi('محصل', '4,120.00', '91%')}${kpi('متأخر', '392.00', '3 تجار', 'down')}</div>${card('أسعار يحددها المالك', table(['البند', 'الحالي', 'من يغيره'], [['رسم كل طلب مكتمل، دائم', '1.00 قبل الضريبة', 'المالك'], ['الاشتراك الشهري بعد 6 أشهر', '99.00 قبل الضريبة', 'المالك'], ['سعر خاص لتاجر', 'لا يوجد', 'المالك']]))}${card('سعر رسالة SMS للتاجر', `<div class="form one"><label>السعر بالهللة<input id="msgp" type="range" min="10" max="30" value="${S.adm.price}" data-msgp></label></div><p>${live('msgPrice')}</p><p class="note">الأرقام أمثلة، والتكلفة الفعلية من عقد المزود.</p>`)}`,
  integrations: () => `${head('إدارة الربط')}${card('المزودون', `<ul class="todo"><li><span><b>Meta</b><small>11 تاجرًا · نجاح 99.3% خلال 24 ساعة</small></span>${tag('good', 'يعمل')}</li><li><span><b>Snapchat</b><small>8 تجار · نجاح ${S.adm.provider ? '98.7%' : '—'}</small></span>${tag(S.adm.provider ? 'good' : 'mute', S.adm.provider ? 'يعمل' : 'أوقفته الإدارة')}${sw('provider', S.adm.provider, 'تشغيل Snapchat لكل التجار')}</li><li><span><b>Google Ads</b><small>5 تجار · يحتاج اثنان تسجيل الدخول</small></span>${tag('warn', 'انتبه')}</li></ul><p class="note">المفاتيح السرية للتجار لا تظهر لأي موظف.</p>`)}${card('اقتراحات التجار', table(['التطبيق', 'عدد التجار'], [['Foodics', 17], ['برنامج محاسبة', 9], ['خدمة طباعة', 3]]))}`,
  aiops: () => `${head('إدارة الذكاء')}<div class="kpis">${kpi('أسئلة هذا الشهر', '1,906', 'من 22 تاجرًا')}${kpi('«غير صحيح»', '2.1%', 'الحد 5%', 'up')}${kpi('التكلفة', '1,180 من 5,000', 'ريال، أرقام تجريبية')}${kpi('آخر اختبار قبول', '98.5%', '197 من 200', 'up')}</div>${card('الأدوات', `<ul class="todo">${['اسأل مطعمك', 'محلل المنيو', 'مساعد التسويق', 'محلل التقييمات', 'التوقع'].map((t) => `<li><span>${t}</span>${tag('good', 'تعمل')}</li>`).join('')}</ul>`)}`,
  flags: () => `${head('الميزات')}${card('من يرى ماذا', `<ul class="todo"><li><span><b>الولاء</b><small>${S.adm.flags.loyalty}</small></span>${b('say', 'وسّع', 'ghost', 'اختر: الكل، أو مدينة، أو قائمة تجار')}</li><li><span><b>التوصيل</b><small>متوقف حتى الترخيص، ويحتاج موافقة شخصين</small></span>${tag('mute', 'متوقف')}</li><li><span><b>مشاركة رقم العميل</b><small>متوقفة حتى قرار المؤسس والمستشار</small></span>${tag('mute', 'متوقف')}</li></ul>`)}${card('أدوات التجار', table(['الأداة', 'شغّلها', 'أوقفها خلال 30 يومًا', 'الحالة'], [['ختم الزيارة', 14, 1, tag('good', 'متاحة')], ['بطاقة المحفظة', 12, 0, tag('good', 'متاحة')], ['ساعات الأختام المضاعفة', 6, 2, tag('good', 'متاحة')], ['شاشة الفرع', 5, 0, tag('info', '10 تجار تجريبيين')], ['مصمم المنشورات', 17, 0, tag('good', 'متاحة')]]) + '<p class="note">شهادة Apple Wallet سارية حتى 14 سبتمبر 2027. انتهاؤها يوقف تحديث كل البطاقات، ويصلك تنبيه قبل 60 يومًا.</p>')}`,
};

// ---------- actions ----------
const order = (id) => S.orders.find((o) => o.id === id);
const openView = (view) => { location.hash = `${S.surf}/${view}`; };
const ACT = {
  open: (id) => { S.open = id; }, close: () => { S.open = null; },
  step: (id) => {
    const o = order(id);
    o.st = NEXT[o.st][0]; o.late = false; o.wait = { prep: 'جاهز خلال 20 دقيقة', ready: o.car ? 'بانتظار العميل' : 'بانتظار الاستلام', done: 'اكتمل الآن' }[o.st];
    if (o.st === 'done' && o.id === S.c.mine) {
      if (o.used) S.c.stamps = 0;
      if (o.total >= 3000 && S.c.stamps < 8) { S.c.stamps += 1; o.earned = true; }
    }
    toast(`${o.id}: ${ST[o.st]}`);
  },
  reject: (id) => { order(id).st = 'rejected'; S.open = null; toast(`رُفض ${id}، وأُعيد المبلغ كاملًا للعميل`); },
  refund: (id) => { S.refund[id] = find(3).price; toast('سيعود المبلغ إلى بطاقة العميل'); },
  demo: () => { S.orders.push({ id: `A${S.nextId++}`, name: 'ريما', seg: 'منقطع', items: [{ n: 'برجر لحم', q: 1, o: 'بدون جبن', x: true }], total: 3200, src: 'نبذة إنستغرام', pay: 'STC Pay', st: 'new', wait: 'بقي 3:00 للقبول' }); },
  avail: (id) => { const m = find(id); m.on = !m.on; toast(`${m.name}: ${m.on ? 'متاح' : 'نافد'} في كل الواجهات`); },
  edit: (id) => { S.item = id ? +id : null; },
  saveitem: () => {
    const m = find(S.item);
    const v = (k) => document.querySelector(`[data-item="${k}"]`).value.trim();
    const price = Math.round(+v('price') * 100), cost = Math.round(+v('cost') * 100);
    if (!(price > 0) || cost < 0 || !v('name')) return toast('اكتب اسمًا وسعرًا صحيحًا');
    const identity = v('name') !== m.name || v('desc') !== m.desc;
    Object.assign(m, { price, cost });
    S.item = null;
    toast(identity ? 'حُفظ السعر. الاسم والوصف الجديدان بانتظار موافقة Brodone' : 'حُفظ، ويظهر للعملاء الآن');
  },
  newitem: () => { const id = Math.max(...S.menu.map((m) => m.id)) + 1; S.menu.push({ id, name: 'صنف جديد', desc: '', price: 1000, cost: 0, qty: 0, cat: 'الوجبات', on: true, kcal: 0, pending: true }); S.item = id; toast('الصنف مسودة، ولا يراه العملاء قبل الموافقة'); },
  import: () => toast('في التطبيق الفعلي: صوّر المنيو، ثم راجع الجدول قبل إنشاء أي صنف'),
  seg: (id) => { S.seg = id; }, cust: (i) => { S.cust = +i; },
  tocamp: () => { S.camp.seg = S.cust !== null && S.view.merchant === 'customers' ? CUSTOMERS[S.cust].seg : S.seg; S.camp.sent = null; S.mtab = 'campaigns'; openView('marketing'); },
  suggest: () => { Object.assign(S.camp, { seg: S.view.merchant === 'ai' ? 'lost' : 'active', ch: 'PUSH', sent: null, text: S.view.merchant === 'ai' ? 'اشتقنا لك في شاورما الأصيل. خصم 15% على طلبك القادم.' : 'الثلاثاء عندنا أحلى: خصم 15% على كل الوجبات اليوم.' }); S.mtab = 'campaigns'; openView('marketing'); },
  mtab: (t) => { S.mtab = t; }, rep: (t) => { S.rep = t; }, ai: (t) => { S.ai = t; }, cat: (t) => { S.cat = t; },
  auto: (i) => { S.autos[i] = !S.autos[i]; }, loyon: () => { S.loy.on = !S.loy.on; toast(S.loy.on ? 'البرنامج يعمل' : 'لدى أصحاب البطاقات 30 يومًا لاستخدامها'); },
  write: () => { S.camp.text = { SMS: 'اشتقنا لك! خصم 15% على طلبك القادم من شاورما الأصيل حتى الخميس.', PUSH: 'شاورماك المفضلة بخصم 15% حتى الخميس.', WHATSAPP: 'أهلًا بك من جديد. جهزنا لك خصم 15% على طلبك القادم من شاورما الأصيل، حتى الخميس.' }[S.camp.ch]; toast('مسودة. عدّلها كما تشاء، ولن تُرسل قبل موافقتك'); },
  send: () => {
    const cost = campCost();
    if (!S.camp.text.trim()) return toast('اكتب الرسالة أولًا');
    if (cost * 1.15 > 10000) return toast(`تجاوزت سقفك الشهري بـ ${sar(cost * 1.15 - 10000)} ريالًا. قلّل الجمهور أو ارفع السقف`);
    const n = campCount();
    S.camp.sent = { n, cost, hold: n > 200 ? Math.round(n * 0.1) : 0 };
  },
  campnew: () => { S.camp.sent = null; },
  mklink: () => { S.link.made = { code: Math.random().toString(36).slice(2, 8).padEnd(6, '0'), place: PLACES[S.link.place], name: S.link.name.trim() }; },
  ask: (q) => { S.chat.push({ me: true, html: esc(q) }, { html: answer(q) }); },
  gomatrix: () => { S.ai = 'menu'; openView('ai'); }, gomkt: () => { S.rep = 'mkt'; openView('reports'); },
  reply: (s) => { S.reply = s; }, say: (t) => toast(t), perm: (i) => { S.set ^= 1 << i; },
  app: (id) => { S.app = id || null; S.appVal = ''; S.appErr = ''; },
  appdemo: () => { const a = APPS.find((x) => x.id === S.app); S.appVal = a.re.test(a.hint) ? a.hint : 'a1b2c3d4-1111-2222-3333-444455556666'; S.appErr = ''; },
  appon: (id) => { S.appSt[id] = 'PENDING_TEST'; }, appoff: (id) => { delete S.appSt[id]; delete S.appLog[id]; toast('حُذفت المفاتيح، وبقيت تقاريرك السابقة'); },
  apptest: (id) => { S.appSt[id] = 'ACTIVE'; S.appLog[id] = [['21:00', 'حدث تجريبي', '—', 'وصل']]; toast('نجح الاختبار'); },
  apppause: (id) => { S.appSt[id] = S.appSt[id] === 'PAUSED' ? 'ACTIVE' : 'PAUSED'; },
  // customer
  pick: (id) => { S.c.pick = { id: +id, size: null, ex: [] }; openView('item'); },
  size: (i) => { S.c.pick.size = +i; }, extra: (i) => { const e = S.c.pick.ex; const at = e.indexOf(+i); if (at < 0) e.push(+i); else e.splice(at, 1); },
  add: (price) => { const p = S.c.pick, m = find(p.id); addLine(m.name, [m.sizes?.[p.size]?.[0], ...p.ex.map((i) => m.extras[i][0])].filter(Boolean).join('، '), +price); S.c.pick = null; openView('cart'); },
  quick: (id) => { const m = find(id); addLine(m.name, '', m.price); },
  again: () => { S.c.cart = []; for (const id of [1, 3]) { const m = find(id); if (m.on) addLine(m.name, m.sizes ? 'عادي' : '', m.price); else toast(`${m.name} غير متاح الآن`); } openView('cart'); },
  inc: (i) => { S.c.cart[i].q += 1; }, dec: (i) => { if (--S.c.cart[i].q < 1) S.c.cart.splice(i, 1); },
  benefit: () => { S.c.benefit = !S.c.benefit; }, car: (v) => { S.c.car = v === '1'; }, priv: (k) => { S.c.priv[k] = !S.c.priv[k]; },
  payit: () => {
    if (S.paused) return toast('المطعم أوقف الاستقبال مؤقتًا، ولم يُخصم أي مبلغ');
    const t = cartTotal();
    const id = `A${S.nextId++}`;
    S.orders.push({ id, name: 'نورة', seg: 'وفيّ', items: S.c.cart.map((l) => ({ n: l.n, q: l.q, o: l.o })), total: t.total, src: 'باركود الكيس', pay: 'Apple Pay', st: 'new', wait: 'بقي 3:00 للقبول', car: S.c.car ? 'كامري بيضاء · 4821' : '', used: !!t.reward });
    S.c.cart = []; S.c.mine = id; S.c.ask = S.c.consent === null; S.open = null;
    openView('track');
  },
  consent: (v) => { S.c.consent = v === 'yes'; S.c.ask = false; },
  // tools
  toolto: (id) => { const [view, tab] = TOOL[id].to; if (view === 'ai') S.ai = tab; else S.mtab = tab; openView(view); },
  tool: (id) => { S.tool = id || null; S.design.made = null; if (S.view.merchant !== 'tools') openView('tools'); },
  toolsw: (id) => {
    const t = TOOL[id], on = !isOn(id), both = on && t.loy && !S.loy.on;
    S.tools[id] = on;
    if (both) S.loy.on = true;
    toast(on ? (both ? 'شغّلناها مع بطاقة الأختام' : 'الأداة تعمل الآن') : t.off);
  },
  hidetip: (id) => { S.hideTip.push(id); toast('لن نقترحها قبل 30 يومًا'); },
  jump: (hash) => { location.hash = hash; },
  color: (i) => { S.wallet.color = +i; }, near: () => { S.wallet.near = !S.wallet.near; }, tvmode: (m) => { S.tv.mode = m; },
  dsize: (v) => { S.design.size = v; }, look: (i) => { S.design.look = +i; },
  mkposter: () => { S.design.made = Math.random().toString(36).slice(2, 8).padEnd(6, '0'); toast('في التطبيق الفعلي تنزل الصورة إلى جهازك'); },
  cview: (v) => { S.c.view = v; }, addpass: () => { S.c.pass = true; toast('أُضيفت البطاقة إلى محفظتك'); },
  scan: (i) => { S.scan = { who: i === '' ? null : +i, amt: 42, done: null }; },
  stamp: () => { const w = S.scan.who; if (w === 0) S.c.stamps += 1; else CUSTOMERS[w].stamps += 1; S.visits.unshift({ who: w, amt: S.scan.amt }); S.scan.done = true; },
  unstamp: () => { const w = S.scan.who; if (w === 0) S.c.stamps -= 1; else CUSTOMERS[w].stamps -= 1; S.visits.shift(); S.scan.who = null; toast('أُلغي الختم، ووصل إشعار للعميل'); },
  redeem: () => { const w = S.scan.who; if (w === 0) S.c.stamps = 0; else CUSTOMERS[w].stamps = 0; S.scan.who = null; toast('صُرفت المكافأة، وبدأت بطاقة جديدة'); },
  // tablet and admin
  pause: (m) => { S.paused = m; }, resume: () => { S.paused = null; },
  take: (id) => { S.adm.taken[id] = true; }, adminm: (i) => { S.adm.m = +i; }, admtab: (t) => { S.adm.tab = t; },
  pickp: (id) => { const p = S.adm.prods.find((x) => x.id === +id); p.pick = !p.pick; },
  approve: () => { const n = S.adm.prods.filter((p) => p.pick).length; S.adm.done += n; S.adm.prods = S.adm.prods.filter((p) => !p.pick); toast(`ظهرت ${n} منتجات للعملاء`); },
  camprev: (t) => { S.adm.camp = t; }, provider: () => { S.adm.provider = !S.adm.provider; toast('وصل إشعار لكل تاجر مربوط'); },
  narrow: () => { S.narrow = !S.narrow; },
};
const addLine = (n, o, price) => { const same = S.c.cart.find((l) => l.n === n && l.o === o); if (same) same.q += 1; else S.c.cart.push({ n, o, price, q: 1 }); };

// ---------- guided tour: "next" also performs the step, so nobody gets stuck ----------
const TOUR = [
  ['customer/home', 'هذه شاشة العميل: طلبه السابق، وبطاقة الأختام، والمطاعم القريبة. في الخطوة التالية نطلب له شاورما وحمص.', () => { Object.assign(S.c, { cart: [], mine: null, pick: null }); S.paused = null; S.menu.forEach((m) => { if (m.id !== 4) m.on = true; }); }],
  ['customer/cart', 'السلة تعرض كل مبلغ قبل الدفع. التالي يدفع الطلب، ولا يحدث دفع حقيقي.', () => ACT.again()],
  ['customer/track', 'الطلب بانتظار قبول المطعم. لننتقل إلى الكاشير.', () => { S.orders.forEach((o) => { if (o.st === 'new') { o.st = 'prep'; o.wait = 'جاهز خلال 20 دقيقة'; } }); ACT.payit(); }],
  ['tablet/board', 'الطلب نفسه وصل الآن إلى التابلت بصوت واضح. التالي يقبله ويسلّمه.', () => {}],
  ['customer/track', 'استلم العميل طلبه، وحصل على ختم في بطاقته.', () => { const o = mine(); while (o && NEXT[o.st]) ACT.step(o.id); S.toast = null; }],
  ['merchant/home', 'صاحب المطعم يفتح لوحته فيعرف مبيعات اليوم وما يحتاج قراره.', () => {}],
  ['merchant/marketing', 'ويعيد العملاء المنقطعين بحملة، وتظهر تكلفتها قبل الإرسال.', () => { S.mtab = 'campaigns'; S.camp.sent = null; }],
  ['merchant/ai', 'ويسأل عن مطعمه بكلامه. جرّب سؤالًا من الأسئلة الجاهزة.', () => { S.ai = 'ask'; }],
  ['merchant/tools', 'ومن صفحة الأدوات يشغّل ما يناسب مطعمه، ويرى تكلفته ونتيجته، ويوقفه متى شاء.', () => { S.tool = null; }],
  ['admin/queue', 'وأخيرًا أنت: ما ينتظر قرارك كمالك للمنصة، والأقرب مهلة أولًا.', () => {}],
];
const tourTo = (i) => {
  const step = TOUR[i];
  S.tour = step ? i : null;
  if (!step) return;
  const [surf, view] = step[0].split('/');
  S.surf = surf; S.open = null;
  step[2]();
  S.view[surf] = view;
  const hash = `#${step[0]}`;
  if (location.hash !== hash) location.hash = hash;
};
Object.assign(ACT, { tour: (i) => tourTo(+i), endtour: () => { S.tour = null; } });

// ---------- render ----------
const app = document.querySelector('#app');
const VIEWS = { merchant: M, customer: C, tablet: T, admin: D };
const navButton = (surf, [id, t]) => (id ? `<button type="button" data-go="${id}" ${(S.view[surf] === 'apps' ? 'tools' : S.view[surf]) === id ? 'aria-current="page"' : ''}>${t}</button>` : `<span class="ng">${t}</span>`);
const render = (moved) => {
  const surf = S.surf, view = S.view[surf];
  const release = DOC[`${surf}/${view}`][1];
  const section = (surf === 'merchant' && view === 'tools' && TOOL[S.tool]?.spec) || DOC[`${surf}/${view}`][0];
  const body = VIEWS[surf][view]();
  const cartN = sum(S.c.cart, (l) => l.q);
  const bottom = [['home', 'الرئيسية'], ['orders', 'الطلبات'], ['menu', 'المنيو'], ['marketing', 'التسويق'], ['more', 'المزيد']];
  const chrome = surf === 'customer'
    ? `<div class="phone"><div class="screen" id="screen">${body}</div>${cartN && ['home', 'store'].includes(view) ? `<button type="button" class="cartbar" data-go="cart"><b>${cartN}</b><span>عرض السلة</span><em>${sar(cartTotal().gross)}</em></button>` : ''}${['home', 'orders', 'cards', 'privacy', 'track'].includes(view) ? `<nav class="bottom" aria-label="تطبيق العميل">${NAV.customer.map((n) => navButton(surf, n)).join('')}</nav>` : ''}</div>`
    : `<div class="frame ${surf} ${S.narrow && surf === 'merchant' ? 'narrow' : ''}"><div class="inner"><nav class="side" aria-label="${SURFACES[surf]}"><b class="store">${{ merchant: 'شاورما الأصيل', admin: 'إدارة Brodone', tablet: 'العليا · خالد' }[surf]}</b>${NAV[surf].map((n) => navButton(surf, n)).join('')}</nav><div class="body" id="screen">${body}</div>${surf === 'merchant' ? `<nav class="bottom" aria-label="تنقل الجوال">${bottom.map((n) => navButton(surf, n)).join('')}</nav>` : ''}</div></div>`;
  const keep = document.activeElement?.id;
  const top = document.querySelector('#screen')?.scrollTop ?? 0;
  const step = S.tour === null ? null : TOUR[S.tour];
  const guide = step
    ? `<section class="guide on" aria-label="الجولة"><p><b>${S.tour + 1} من ${TOUR.length}</b> ${step[1]}</p><div class="row">${S.tour < TOUR.length - 1 ? b('tour', 'التالي', 'main', S.tour + 1) : b('endtour', 'أنهِ الجولة', 'main')}${S.tour < TOUR.length - 1 ? b('endtour', 'خروج', 'ghost') : b('tour', 'أعدها', 'ghost', 0)}</div></section>`
    : `<section class="guide"><p>${WHY[`${surf}/${view}`]}</p><div class="row">${b('tour', 'ابدأ جولة موجّهة', 'main', 0)}</div></section>`;
  app.innerHTML = `<div class="surfs" role="group" aria-label="الواجهة">${Object.entries(SURFACES).map(([k, t]) => `<button type="button" data-surf="${k}" aria-pressed="${k === surf}"><b>${t}</b><small>${WHO[k]}</small></button>`).join('')}</div>
${guide}${chrome}<p class="meta"><a href="/${DOC_PAGE[section.split('.')[0]]}#s-${section.replace('.', '-')}">مواصفات هذه الشاشة</a><span>الإصدار ${release}</span>${surf === 'merchant' && !small.matches ? `<button type="button" class="link" data-act="narrow">${S.narrow ? 'عرض الكمبيوتر' : 'شاهدها على الجوال'}</button>` : ''}</p><div class="toast" role="status">${S.toast ? esc(S.toast) : ''}</div><div class="tip" hidden></div>`;
  const screen = document.querySelector('#screen');
  if (moved) { screen.scrollTop = 0; screen.querySelector('h2')?.setAttribute('tabindex', '-1'); screen.querySelector('h2')?.focus({ preventScroll: true }); if (small.matches && render.ran) document.querySelector('.guide').scrollIntoView(); } else { screen.scrollTop = top; if (keep) document.getElementById(keep)?.focus(); }
  if (small.matches && S.open) document.querySelector('.panel')?.scrollIntoView();
  render.ran = true;
  clearTimeout(render.t);
  if (S.toast) { S.toast = null; render.t = setTimeout(() => { const t = document.querySelector('.toast'); if (t) t.textContent = ''; }, 5000); }
};
const refresh = () => document.querySelectorAll('[data-live]').forEach((n) => { n.innerHTML = LIVE[n.dataset.live](); });
const route = (moved) => {
  const [surf, view, part] = location.hash.slice(1).split('/'); // part: one tool, or one side of the card
  const known = SURFACES[surf] && DOC[`${surf}/${view}`];
  if (known) { S.surf = surf; S.view[surf] = view; S.open = null; }
  if (view === 'tools' && TP[part]) S.tool = part;
  if (view === 'cards' && ['code', 'pass'].includes(part)) S.c.view = part;
  render(moved === true || known);
};
addEventListener('hashchange', () => route(true));
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-surf],[data-go],[data-act]');
  if (!el) return;
  if (el.dataset.surf) { S.tour = null; location.hash = `${el.dataset.surf}/${S.view[el.dataset.surf]}`; return; }
  if (el.dataset.go) {
    S.app = S.tool = S.c.view = null;
    if (el.dataset.go === S.view[S.surf]) render(true); else openView(el.dataset.go);
    return;
  }
  const before = location.hash;
  ACT[el.dataset.act](el.dataset.arg);
  if (location.hash === before) {
    const again = `[data-act="${el.dataset.act}"][data-arg="${CSS.escape(el.dataset.arg ?? '')}"]`;
    const page = ['tool', 'app', 'cview'].includes(el.dataset.act); // these open another page inside the same screen
    render(page);
    if (!page) document.querySelector(again)?.focus({ preventScroll: true });
  }
});
document.addEventListener('input', (e) => {
  const d = e.target.dataset, v = e.target.value;
  if (d.camp) S.camp[d.camp] = v;
  else if (d.loy) S.loy[d.loy] = +v;
  else if (d.sim) S.sim[d.sim] = +v;
  else if (d.link) S.link[d.link] = v;
  else if ('cash' in d) S.cash = +v;
  else if ('scan' in d) S.scan.amt = +v;
  else if (d.set) { const [a, k] = d.set.split('.'); S[a][k] = e.target.type === 'text' ? v : isNaN(v) ? v : +v; }
  else if ('msgp' in d) S.adm.price = +v;
  else return;
  refresh();
});
document.addEventListener('change', (e) => { if (e.target.dataset.camp === 'ch' || (e.target.dataset.set && e.target.tagName === 'SELECT')) render(); });
document.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.dataset.form === 'ask') {
    const q = e.target.querySelector('input').value.trim();
    if (!q) return;
    ACT.ask(q); S.ai = 'ask';
    if (S.view.merchant === 'ai') render(); else openView('ai');
    return;
  }
  const a = APPS.find((x) => x.id === S.app);
  S.appVal = document.querySelector('#appval').value.trim();
  S.appErr = a.re.test(S.appVal) ? '' : /^UA-/i.test(S.appVal) ? 'هذا معرف قديم. ابحث عن معرف يبدأ بـ G-' : a.bad;
  if (!S.appErr) S.appSt[a.id] = 'PENDING_TEST';
  render();
});
const tipAt = (e) => {
  const el = e.target.closest?.('[data-tip]');
  const tip = document.querySelector('.tip');
  if (!tip) return;
  tip.hidden = !el;
  if (!el) return;
  tip.textContent = el.dataset.tip;
  const r = el.getBoundingClientRect();
  const w = tip.offsetWidth;
  tip.style.left = `${Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8)}px`;
  tip.style.top = `${Math.max(8, r.top - tip.offsetHeight - 6)}px`;
};
document.addEventListener('pointerover', tipAt);
document.addEventListener('focusin', tipAt);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.open) { S.open = null; render(); } });
small.addEventListener('change', () => render());
route();
