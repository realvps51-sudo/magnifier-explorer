# 🔍 لعبة العدسات المكبرة (Magnifying Glass Explorer)

تطبيق ويب تفاعلي تعليمي بأسلوب التلعيب (Gamified Web Application) مخصص للأطفال والطلاب لتعليم وظيفة العدسة المكبرة وتنمية مهارات الملاحظة البصرية الدقيقة. يخوض الطفل تجربة مستكشف صغير يبحث عن كائنات دقيقة مخفية عبر 3 بيئات طبيعية مختلفة ويكتشف تفاصيلها المجهرية مع ترسيخ قواعد الأمان والسلامة وصولاً إلى الحصول على وسام المستكشف العبقري.

---

## 🌟 أبرز المميزات

* **محاكاة بصرية حقيقية للتكبير (Dual-Layer Optical Zoom):** تكبير بصري متزامن بدقة هندسية `2.4x` يكشف تفاصيل الكائنات المخفية في اللحظة ذاتها تحت بؤرة العدسة.
* **3 بيئات استكشافية متدرجة (3 Illustrated Environments):** حديقة الروضة المشمسة، الغابة السحرية المضيئة، وأعماق الشعب المرجانية.
* **عدسات استكشاف تفاعلية مخصصة (Contextual Magnifiers):** عدسة خشبية كلاسيكية، عدسة غصن الشجرة الحي بأوراق خضراء، ومنظار الأعماق النحاسي.
* **تفريغ بصري وظلال حقيقية (True Silhouette System):** بطاقات كائنات تعتمد على الهيكل الحقيقي للكائن (أجنحة، قرون استشعار، قواقع) وتتحول لصورة ملونة فور الاكتشاف بدون دوائر مشوهة.
* **تفاعل السلامة البصرية (Sun Safety Easter Egg):** رسالة توعوية ومؤثرات تحذيرية ذكية عند توجيه العدسة نحو قرص الشمس لترسيخ قواعد الأمان.
* **مؤثرات صوتية اصطناعية (Web Audio API):** توليد ترددي مباشر لمؤثرات النقر، الرنين، والاحتفال بدون الاعتماد على أي ملفات صوتية خارجية.
* **نظام جزيئات واحتفال حيوي (Canvas Particle Engine):** جزيئات البريق المتلألئ (Sparkles) حول الهدف وقصاصات الاحتفال (Confetti) عند الإنجاز.
* **حزمة مدمجة مستقلة للتضمين (Zero-Dependency Single-File Bundle):** ملف `dist/embed.html` مدمج بنسبة 100% يحتوي على كل الأكواد والصور كـ Base64 للتشغيل الفوري داخل أي منصة.
* **حفظ التقدم محلياً (Auto-save):** حفظ المرحلة المفتوحة والنجوم المكتسبة داخل المتصفح عبر `localStorage` مع معالجة آمنة لبيئات الـ Sandbox.

---

## 🛠️ المكدس التقني (Tech Stack)

| المجال | التقنية المستخدمة |
| :--- | :--- |
| **بيئة العمل الأساسية** | [HTML5 Canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) + [Vanilla JavaScript (ES6+)](https://developer.mozilla.org/en-US/docs/Web/JavaScript) |
| **أداة البناء (Bundler)** | [Node.js](https://nodejs.org/) (`build-embed.js`) |
| **التنسيق والتصميم** | [Modern CSS3](https://developer.mozilla.org/en-US/docs/Web/CSS) (RTL Support) |
| **الحركات والمؤثرات** | [CSS Keyframes](https://developer.mozilla.org/en-US/docs/Web/CSS/@keyframes) + HTML5 Canvas |
| **الأيقونات والرسومات** | Scalable Vector Graphics ([SVG](https://developer.mozilla.org/en-US/docs/Web/SVG)) + Storybook Art |
| **المؤثرات الصوتية** | [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) |
| **تصدير الحزمة المستقلة** | Single-File HTML Inliner (Base64 URIs) |
| **الاستضافة والنشر** | [Vercel](https://vercel.com/) |

---

## 📁 هيكلية المشروع (Project Structure)

```text
├── assets/                   # الرسوم التوضيحية والأصول
│   ├── bg_level1.jpg         # خلفية حديقة الروضة المشمسة
│   ├── bg_level2.jpg         # خلفية الغابة السحرية المضيئة
│   ├── bg_level3.jpg         # خلفية أعماق الشعب المرجانية
│   └── targets_cutout/       # الكائنات الـ 12 المفرغة بدقة وشفافة
├── css/
│   └── styles.css            # التنسيق العام، المسرح 16:9، والأنيميشن
├── dist/
│   └── embed.html            # النسخة المجمعة المستقلة 100% الجاهزة للتضمين
├── docs/                     # أدلة التوثيق الإضافية
│   ├── ARCHITECTURE.md       # المواصفات المعمارية والتقنية
│   ├── CONTENT_SPEC.md       # مواصفات المحتوى والسيناريو الكامل
│   └── DEPLOYMENT.md         # دليل النشر والاستضافة
├── js/
│   ├── app.js                # المكون الجذري وإدارة الشاشات والواجهة
│   ├── artwork.js            # محرك المشاهد والرسومات والعدسات
│   ├── assets_data.js        # أصول اللعبة المضمنة Base64
│   ├── audio.js              # منطق تشغيل الصوت والتحكم به (Web Audio API)
│   ├── levels.js             # بيانات المراحل، الكائنات، والنصوص
│   ├── magnifier.js          # منطق وفيزياء حركة العدسة والتكبير
│   └── particles.js          # نظام مؤثرات الجزيئات والاحتفال
├── scripts/
│   ├── build-embed.js        # أداة تجميع ملف التوزيع المستقل
│   ├── validate-bundle.js    # أداة فحص واختبار الحزمة
│   └── verify-all.js         # حزمة الاختبارات الشاملة (145 فحص)
├── index.html                # نقطة الدخول للتطوير المحلي
├── package.json
├── vercel.json               # إعدادات النشر وصلاحيات الـ iframe الآمنة
└── README.md
```

---

## 🚀 البدء والتشغيل المحلي (Quick Start)

### المتطلبات الأساسية
* تثبيت **Node.js** (الإصدار 18 أو أحدث).
* مدير الحزم **npm** أو **pnpm** أو **yarn**.

### خطوات التثبيت

1. **استنساخ المستودع (Clone the Repository):**
   ```bash
   git clone https://github.com/your-username/magnifier-explorer-game.git
   cd magnifier-explorer-game
   ```

2. **تثبيت الاعتماديات (Install Dependencies):**
   ```bash
   npm install
   ```

3. **تشغيل الخادم المحلي للتطوير (Start Dev Server):**
   ```bash
   npm run dev
   ```
   افتح المتصفح على الرابط: `http://localhost:3000` (أو افتح `index.html` مباشرة).

4. **بناء النسخة الإنتاجية (Production Build):**
   ```bash
   npm run build
   ```

5. **تشغيل حزمة الاختبارات الشاملة (Run Tests):**
   ```bash
   npm test
   ```

---

## 📄 التوثيق الإضافي

* [المواصفات المعمارية والتقنية (Architecture)](./docs/ARCHITECTURE.md)
* [مواصفات المحتوى والسيناريو الكامل (Content Specs)](./docs/CONTENT_SPEC.md)
* [دليل النشر على منصة Vercel (Deployment Guide)](./docs/DEPLOYMENT.md)

---

## 📜 الترخيص (License)
هذا المشروع مرخص تحت رخصة **MIT**. يمكنك استخدامه وتطويره للأغراض التعليمية بحرية.
