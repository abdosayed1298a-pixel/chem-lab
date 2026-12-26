# source — أرشيف كامل لمشروع معمل الكيمياء

> الملفات نفسها محفوظة كمان في `source.zip` في جذر الريبو، وفكّه يعطيك نفس الشجرة بالظبط.

كل اللي بنى التطبيق: السكربتات، البيانات، وسجل التغييرات والمصادر.
الهدف: نعيد توليد أي حاجة من غير ما نبدأ من الصفر.

## اللي جوه

| المسار | إيه ده |
| --- | --- |
| `scripts/build_az.py` | يبني `data/az.json` (جدول العناصر + المركبات) من `data/elements.json` + `data/compounds.json` |
| `scripts/build_app.py`, `scripts/build2.py` | يبنيان `index.html` الأساسي |
| `scripts/build_shelf.py` | يبني رفّ الأدوات (`data/tools.json`) |
| `scripts/jar2d.py`, `scripts/prep_visuals.py` | رسم البرطمانات + تحضير صور المساحيق الحقيقية |
| `scripts/_plates.py` | يولّد لوحات الفلك الثمانية (HTML ← سكرين من Chrome) |
| `scripts/_mkjt.py` | يبني هارنس اختبار `_jt.html` بباراميترات `?jL=<حرف>&jT=<تاب>` |
| `scripts/_astro*.py` | جلب صور الفلك من Wikimedia Commons و NASA وتوثيق الترخيص |
| `scripts/patch_*.py` | تعديلات تاريخية متتابعة على `index.html` (مرتبة زمنيًا) |
| `data/` | بيانات المنهج (٦ صفوف)، العناصر، المركبات، التفاعلات، التجارب، الأدوات، الصور |
| `astro/meta.json` | مصدر كل صورة فلكية + المؤلف + الترخيص + الرابط |
| `CHANGES.md` | تصحيحات العلوم (قبل ← بعد) |
| `SOURCES.md` | ٥٨ صورة مواد مع الترخيص والرابط |

الصور الخام مش مرفوعة (٦١ ميجا)؛ روابطها وتراخيصها في `astro/meta.json` وتنزّلها السكربتات تاني.

## إعادة التوليد

```bash
python3 scripts/build_az.py          # البيانات
python3 scripts/build_app.py         # index.html
python3 scripts/_plates.py           # لوحات الفلك (محتاج google-chrome + Pillow)
```

## المتطلبات

- Python 3 (مكتبة قياسية + Pillow)
- Google Chrome للـ headless screenshots
- إنترنت لسكربتات `_astro*.py` (Wikimedia Commons + NASA Images API)
