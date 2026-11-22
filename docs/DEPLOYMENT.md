# 🚀 دليل النشر والاستضافة (Deployment & Embedding Guide)

دليل شامل لكيفية نشر اللعبة على منصة **Vercel** أو أي منصة استضافة ثابتة، مع شرح إعدادات أمان التضمين عبر `<iframe>`.

---

## 1. النشر السريع على منصة Vercel (Recommended)

منصة [Vercel](https://vercel.com/) هي الخيار الأنسب لنشر التطبيقات الثابتة نظراً لسرعتها وتوفيرها شهادة SSL تلقائية.

### الطريقة الأولى: عبر سطر الأوامر (Vercel CLI)
1. افتح نافذة الأوامر في مجلد المشروع.
2. نفّذ الأمر التالي:
   ```bash
   cmd /c npx vercel
   ```
3. اتبع التعليمات على الشاشة:
   - وافق على تنزيل Vercel بالضغط على `y`.
   - سجّل دخولك عبر المتصفح.
   - اضغط `Enter` لقبول الإعدادات الافتراضية.
4. ستحصل فوراً على رابط الإنتاج المباشر، مثل:
   ```text
   Production: https://magnifier-explorer-game.vercel.app
   ```

### الطريقة الثانية: عبر مستودع GitHub
1. ادفع المشروع إلى حسابك على GitHub.
2. ادخل إلى لوحة تحكم [Vercel](https://vercel.com/new).
3. اختر المستودع واضغط **Import**.
4. اضغط **Deploy** مباشرة بدون تغيير أي إعدادات.

---

## 2. إعدادات الأمان والتضمين (`vercel.json`)

تم تكوين ملف `vercel.json` داخل المشروع ليحتوي على ترويسات الاستجابة (Headers) الضرورية للسماح بالتضمين الآمن من أي نطاق دون قيود `X-Frame-Options` أو `CSP`:

```json
{
  "version": 2,
  "cleanUrls": true,
  "rewrites": [
    { "source": "/embed", "destination": "/dist/embed.html" }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Access-Control-Allow-Origin",
          "value": "*"
        },
        {
          "key": "Content-Security-Policy",
          "value": "frame-ancestors *;"
        },
        {
          "key": "X-Frame-Options",
          "value": "ALLOWALL"
        }
      ]
    }
  ]
}
```

---

## 3. كود التضمين داخل أي منصة أو عرض تقديمي (Embed Code)

لإدراج اللعبة داخل أي شريحة عرض أو منصة تعليمية:

```html
<iframe 
  src="https://YOUR-PROJECT.vercel.app/embed" 
  width="100%" 
  height="100%" 
  frameborder="0" 
  allowfullscreen 
  allow="autoplay"
  style="border: none; width: 100%; height: 100%; min-height: 500px;">
</iframe>
```

---

## 4. وضع التضمين المستقل (Zero-Dependency Embed)

إذا كانت المنصة تدعم لصق كود HTML مباشرة بدون الحاجة لاستضافة خارجية:
1. افتح الملف المُجمّع: `dist/embed.html`.
2. انسخ كامل المحتوى الداخلي والصقه مباشرة في خانة تضمين الـ HTML.
3. يعمل الملف بكفاءة كاملة أوفلاين لاحتوائه على كافة الأكواد، التنسيقات، والمؤثرات مدمجة ذاتياً.
