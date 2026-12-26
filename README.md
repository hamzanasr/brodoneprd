<div dir="rtl">

# Brodone: وثيقة متطلبات المنتج (PRD)

تطبيق سعودي موحد يجمع المطاعم: يبدأ بالاستلام من الفرع، ثم التوصيل بمناديب المطعم. لا تأخذ المنصة نسبة من الطلب: ريال واحد لكل طلب مكتمل دائمًا، ومعه اشتراك 99 ريالًا شهريًا بعد أول 6 أشهر.

ابدأ بـ [المقدمة](docs/prd/00-intro.md)، ففيها القيود الستة المطلوب حسمها قبل البرمجة وجدول القيم الافتراضية.

| القسم | الملف |
|---|---|
| 1. ملخص المنتج والرؤية | [01-vision.md](docs/prd/01-vision.md) |
| 2. الشخصيات والرحلات | [02-personas.md](docs/prd/02-personas.md) |
| 3. تطبيق العميل | [03-customer.md](docs/prd/03-customer.md) |
| 4. لوحة المطعم والتابلت | [04-merchant.md](docs/prd/04-merchant.md) |
| 5. وحدة المندوب | [05-rider.md](docs/prd/05-rider.md) |
| 6. لوحة الإدارة العليا | [06-admin.md](docs/prd/06-admin.md) |
| 7. المدفوعات والتسويات | [07-payments.md](docs/prd/07-payments.md) |
| 8. دورة حياة الطلب | [08-orders.md](docs/prd/08-orders.md) |
| 9. قاعدة البيانات والربط | [09-architecture.md](docs/prd/09-architecture.md) |
| 10. غير الوظيفية وخطة الإطلاق | [10-nfr-roadmap.md](docs/prd/10-nfr-roadmap.md) |
| 11. الأفكار المضافة وجاهزية التسويق | [11-ideas-marketing.md](docs/prd/11-ideas-marketing.md) |
| 12. دراسة Foodhub و ChowNow و Revio وقرارات الإضافة | [12-benchmark.md](docs/prd/12-benchmark.md) |
| 13. نمو التاجر: العملاء والولاء والحملات | [13-growth.md](docs/prd/13-growth.md) |
| 14. التطبيقات والربط والتتبع | [14-integrations.md](docs/prd/14-integrations.md) |
| 15. الذكاء الاصطناعي للتاجر | [15-ai.md](docs/prd/15-ai.md) |
| 16. لوحة التاجر وتطبيقه صفحة بصفحة | [16-merchant-screens.md](docs/prd/16-merchant-screens.md) |
| 17. تطبيق العميل والموقع والمندوب شاشة بشاشة | [17-customer-screens.md](docs/prd/17-customer-screens.md) |
| 18. لوحة الإدارة صفحة بصفحة | [18-admin-screens.md](docs/prd/18-admin-screens.md) |
| 19. أدوات التاجر | [19-tools.md](docs/prd/19-tools.md) |
| 20. المشاكل المتوقعة وحلولها | [20-problems.md](docs/prd/20-problems.md) |

</div>

<div dir="rtl">

## موقع الوثائق

يتولّد الموقع من ملفات `docs/prd/` تلقائيًا عند كل نشر على Cloudflare، فيكفي تعديل ملفات Markdown. للمعاينة محليًا: `npm install` ثم `npm run dev`.

الشاشات في الموقع صور ثابتة فقط. النموذج الذي تُلتقط منه (`site/prototype.js` و`site/prototype.css`) لا يُنشر.

صور الشاشات في `docs/prd/images` مأخوذة من هذا النموذج. بعد تعديله محليًا تُحدَّث بالأمر `node site/shots.mjs` (الخطوات في أول الملف).

</div>
