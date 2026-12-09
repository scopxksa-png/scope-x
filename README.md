# سكوب إكس | Scope X — مصنع تشكيل الأكريليك والحلول الدعائية في جدة

موقع الشركة والمصنع متكامل مع:
1. **Cloudflare Pages** (استضافة سريعة وآمنة بـ SSL مجاني)
2. **Google Sheets** (تسجيل طلبات عروض الأسعار تلقائياً في شيت جوجل)
3. **Firebase Cloud Firestore** (قاعدة بيانات سحابية مؤمنة بـ Security Rules لحفظ الطلبات)
4. **GitHub** (إدارة الكود والنشر التلقائي المستمر CI/CD)

## هيكل المشروع
- `public/index.html` — الصفحة الرئيسية للموقع (RTL، متجاوبة بالكامل، مربوطة بالواتساب والشيت وفايربيز).
- `public/config.js` — ملف الإعدادات الموحد لوضع رابط Google Apps Script وبيانات مشروع Firebase.
- `google-apps-script.js` — كود الربط مع شيت جوجل (`14KHVcprtEO5g7SYw8CJ10083kKu-1TpC01GEs17-NsI`).
- `firestore.rules` — قواعد أمان قاعدة بيانات Firestore (تسمح للعملاء بإرسال الطلبات فقط مع التحقق من الحقول، وتقصر القراءة والتعديل على `scopx.ksa@gmail.com`).
- `firebase.json` & `firestore.indexes.json` — إعدادات مشروع Firebase.
