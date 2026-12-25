<div dir="rtl">

# Brodone: وثيقة متطلبات المنتج (PRD)

تطبيق سعودي موحد يجمع المطاعم: يبدأ بالاستلام من الفرع، ثم التوصيل بمناديب المطعم. لا تأخذ المنصة نسبة من الطلب: ريال واحد لكل طلب مكتمل أول 6 أشهر، ثم اشتراك شهري ثابت.

ابدأ بـ [المقدمة](docs/prd/00-intro.md)، ففيها القرارات الخمسة المطلوبة قبل البرمجة وجدول القيم الافتراضية.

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

</div>

<div dir="rtl">

## موقع الوثائق

يتولّد الموقع من ملفات `docs/prd/` تلقائيًا عند كل نشر على Cloudflare، فيكفي تعديل ملفات Markdown. للمعاينة محليًا: `npm install` ثم `npm run dev`.

</div>
