# دليل تجهيز ونشر مصروفي مجانًا على Google Play

التطبيق الآن **محلي 100%** (Offline-First):
- لا يحتاج استضافة مدفوعة ولا سيرفر خلفي ولا قاعدة بيانات ولا تسجيل دخول.
- كل البيانات (المصروفات، الخطة، الدروس، سجل السداد والتحويش، الإعدادات) محفوظة على جهاز المستخدم فقط.
- يدعم النسخ الاحتياطي JSON والاستعادة، وتصدير CSV/PDF، وسياسة الخصوصية تعمل داخل التطبيق بدون إنترنت.

---

## 1) تجهيز حزمة أندرويد (Capacitor) مجانًا

على جهازك (بعد سحب الكود وتثبيت Node.js و Android Studio المجانيين):

```bash
# 1) تثبيت الحزم الأساسية وحزم Capacitor
npm install
npm i @capacitor/core @capacitor/android @capacitor/local-notifications
npm i -D @capacitor/cli

# 2) تأكيد appId في capacitor.config.json (حاليًا app.masrofy.mobile — غيّره لمعرّفك الفريد قبل أول رفع فقط)
# 3) إنشاء مشروع أندرويد (مرة واحدة)
npx cap add android

# 4) إضافة إشعار التسجيل السريع الأصلي (اختياري لكنه ميزة قوية)
npm run android:quickadd

# 5) بناء الواجهة المحلية ومزامنتها داخل أندرويد
npm run build:android
```

> لا تحتاج `VITE_API_BASE_URL` لأن التطبيق يعمل محليًا بالكامل من داخل حزمة `dist/`.

---

## 2) بناء ملف النشر (Signed AAB) المطلوب لـ Google Play

Google Play يقبل ملفات **`.aab`** (Android App Bundle) الموقّعة بمفتاحك الخاص:

1. أنشئ مفتاح التوقيع مرة واحدة واحفظه في مكان آمن (لو ضاع لن تتمكن من تحديث التطبيق):
   ```bash
   keytool -genkey -v -keystore masrofy-release.keystore -alias masrofy -keyalg RSA -keysize 2048 -validity 10000
   ```
2. افتح المشروع في Android Studio:
   ```bash
   npm run android:open
   ```
3. من قائمة Android Studio اختر:
   **Build ← Generate Signed Bundle / APK ← Android App Bundle**، واختر ملف `masrofy-release.keystore` وأنتج `app-release.aab`.
4. (تأكد أن `compileSdk` و `targetSdk` في `android/variables.gradle` على أحدث إصدار يطلبه المتجر حاليًا — API 34 أو 35).

---

## 3) استضافة رابط سياسة الخصوصية مجانًا (مطلوب في Google Play)

Google Play يشترط رابط ويب لسياسة الخصوصية. ملف `public/privacy.html` جاهز ومكتوب بدون أي نواقص، ويمكنك استضافته مجانًا تمامًا عبر **GitHub Pages** أو **Cloudflare Pages** أو **Netlify**:

أسهل طريقة مجانية عبر GitHub Pages:
1. فعّل **GitHub Pages** في إعدادات المستودع (أو ارفع محتوى `public/privacy.html` كـ `index.html` في مستودع عام).
2. سيكون لديك رابط مجاني دائم مثل:
   `https://<username>.github.io/<repo>/privacy.html`
3. راجع البريد الإلكتروني الموجود في `public/privacy.html` (`abrahemelgohary@gmail.com`) وعدّله لو رغبت، ثم ضع الرابط في خانة **Privacy policy** في Google Play Console.

---

## 4) إجابات استمارة Google Play Console (جاهزة للنسخ)

لأن التطبيق محلي 100% ولا يجمع بيانات:

| القسم في Google Play Console | الإجابة الصحيحة |
|---|---|
| **Data safety — Collect or share user data?** | **No** (لا يجمع ولا يشارك أي بيانات مستخدم) |
| **App access (الوصول للتطبيق)** | **All functionality is available without special access** (لا يوجد تسجيل دخول) |
| **Ads (الإعلانات)** | **No, my app does not contain ads** |
| **Target audience (الفئة العمرية)** | **13+ / 18+** (لا يستهدف الأطفال) |
| **Financial features (الميزات المالية)** | تطبيق تعليمي وإدارة مصروفات شخصية يدوية فقط (لا يقدم قروضًا ولا معاملات مالية حقيقية ولا استشارات استثمارية مرخّصة) |
| **Delete account URL** | غير مطلوب لأن التطبيق لا يحتوي على إنشاء حسابات (`Account creation: No`) |

---

## 5) اختبارات الجودة قبل الرفع

```bash
npm test      # 102 اختبار آلي للمنطق المالي والرقيب والنسخ الاحتياطي
npm run lint  # فحص TypeScript
npm run build # بناء نسخة الإنتاج النهائية
```
