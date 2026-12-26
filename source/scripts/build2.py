import re

# ---------- 1. 3D tuning ----------
exec(open('patch2.py').read())

h = open('app.html').read()

# ---------- 2. CSS additions ----------
CSS = """
/* ---------- bench bottom sheet ---------- */
.sheet{margin:0 14px;border-radius:22px 22px 0 0;padding:10px 12px 12px;flex:0 0 auto;
  background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.025));
  border:1px solid rgba(255,255,255,.10);border-bottom:0;
  box-shadow:0 -14px 34px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12)}
.sheet-tabs{display:flex;gap:6px;margin-bottom:8px}
.st{flex:1;text-align:center;padding:7px 0;border-radius:11px;font-family:'Noto Kufi Arabic',sans-serif;
  font-size:9.5px;color:#8fa4c4;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07)}
.st.on{background:linear-gradient(160deg,rgba(60,231,212,.9),rgba(42,167,255,.9));color:#04121a;font-weight:800;border-color:transparent;
  box-shadow:0 6px 16px rgba(42,180,220,.3)}
.sheet-hint{font-size:8.5px;color:#7f93b4;margin-bottom:8px;display:flex;align-items:center;gap:5px}
.sheet-hint svg{width:10px;height:10px;color:#3ce7d4}
.grow{display:grid;grid-template-columns:repeat(6,1fr);gap:7px}
.gw{display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px 2px 6px;border-radius:14px;
  background:linear-gradient(165deg,rgba(255,255,255,.06),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.08)}
.gw svg{width:26px;height:30px;opacity:.95}
.gw span{font-size:7px;color:#9fb4d2;text-align:center;line-height:1.25}

/* ---------- substance jars ---------- */
.srch{margin:2px 18px 10px;display:flex;align-items:center;gap:9px;padding:11px 13px;border-radius:14px;flex:0 0 auto;
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.10);color:#6d82a3;font-size:11px}
.srch svg{width:15px;height:15px;flex:0 0 auto}
.jgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:0 18px;flex:0 0 auto}
.jar{display:flex;flex-direction:column;align-items:center;gap:4px;padding:7px 3px 6px;border-radius:14px;
  background:linear-gradient(165deg,rgba(255,255,255,.06),rgba(255,255,255,.018));
  border:1px solid rgba(255,255,255,.08);box-shadow:0 8px 16px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.08)}
.jar .body{position:relative;width:44px;height:40px;border-radius:5px 5px 8px 8px;overflow:hidden;
  background:linear-gradient(160deg,rgba(255,255,255,.18),rgba(255,255,255,.05) 55%,rgba(255,255,255,.10));
  border:1px solid rgba(200,232,255,.30);box-shadow:inset 0 -6px 10px rgba(0,0,0,.35)}
.jar .body:before{content:'';position:absolute;left:-2px;right:-2px;top:-5px;height:8px;border-radius:3px;
  background:linear-gradient(180deg,#66779a,#2b3650);border:1px solid rgba(255,255,255,.18)}
.jar .fill{position:absolute;left:2px;right:2px;bottom:2px;height:var(--f,62%);border-radius:2px 2px 6px 6px;
  background:radial-gradient(circle at 40% 20%,rgba(255,255,255,.55),transparent 60%),var(--c);
  box-shadow:inset 0 -4px 8px rgba(0,0,0,.45),0 0 12px -2px var(--c)}
.jar .fml{font-family:'DejaVu Sans Mono',monospace;font-size:8.5px;color:#cfe4ff;direction:ltr;margin-top:1px}
.jar .nm{font-family:'Noto Kufi Arabic',sans-serif;font-size:6.8px;color:#8fa4c4;text-align:center;line-height:1.2}
.jar.sel{border-color:rgba(60,231,212,.55);box-shadow:0 0 0 1px rgba(60,231,212,.35),0 8px 18px rgba(30,180,180,.25)}
.fade-b{position:relative;flex:1;overflow:hidden}
.fade-b:after{content:'';position:absolute;left:0;right:0;bottom:0;height:56px;background:linear-gradient(180deg,transparent,rgba(5,8,16,.96))}
.req{margin:8px 18px 12px;padding:12px 14px;display:flex;align-items:center;gap:11px;flex:0 0 auto;
  border-radius:18px;background:linear-gradient(165deg,rgba(139,92,246,.14),rgba(255,255,255,.02));
  border:1px dashed rgba(167,139,250,.35)}
.req-i{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex:0 0 auto;
  background:rgba(139,92,246,.18);border:1px solid rgba(167,139,250,.35);color:#c4b5fd}
.req-i svg{width:16px;height:16px}
.req b{display:block;font-family:'Noto Kufi Arabic',sans-serif;font-size:10px;font-weight:700;color:#e7dcff}
.req span{display:block;font-size:8.5px;color:#a99cc4;margin-top:2px;line-height:1.5}
.req button{margin-right:auto;flex:0 0 auto}
.props{display:flex;gap:4px;flex-wrap:wrap;margin-top:5px}
.pp{font-size:6.5px;padding:2px 4px;border-radius:5px;background:rgba(255,255,255,.06);color:#8fa4c4}
"""
h = h.replace('</style>', CSS + '\n</style>', 1)

# ---------- 3. bench sheet replaces shelf + suggestion ----------
a = h.index('<div class="sec-title" style="margin-top:12px"><h2>رف المواد</h2><a>عرض الكل</a></div>')
b = h.index('  <nav class="tabbar">', a)
SHEET = '''  <div class="sheet">
    <div class="sheet-tabs"><span class="st on">الزجاجيات</span><span class="st">المواد</span><span class="st">الأدوات</span></div>
    <div class="sheet-hint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 11l4 4 4-4"/><path d="M4 21h16"/></svg> اسحب أي زجاجية على الطاولة</div>
    <div class="grow">
      <div class="gw"><svg viewBox="0 0 40 46" fill="none"><path d="M8 8h24v26a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" stroke="#9fd8ff" stroke-opacity=".75" stroke-width="1.6" fill="rgba(120,200,255,.12)"/><path d="M8 8c0 2 5.4 3.4 12 3.4S32 10 32 8" stroke="#cfe8ff" stroke-opacity=".85" stroke-width="1.6"/><path d="M11 22h18v12a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6z" fill="#22b8ff" fill-opacity=".55"/></svg><span>كأس</span></div>
      <div class="gw"><svg viewBox="0 0 40 46" fill="none"><path d="M17 4h6v10l8 22a5 5 0 0 1-4.6 6.8H13.6A5 5 0 0 1 9 36L17 14z" stroke="#9fd8ff" stroke-opacity=".75" stroke-width="1.6" fill="rgba(120,200,255,.12)"/><path d="M13 28h14l4 8a5 5 0 0 1-4.6 6.8H13.6A5 5 0 0 1 9 36z" fill="#a855f7" fill-opacity=".5"/></svg><span>دورق مخروطي</span></div>
      <div class="gw"><svg viewBox="0 0 40 46" fill="none"><rect x="16" y="4" width="8" height="34" rx="4" stroke="#9fd8ff" stroke-opacity=".75" stroke-width="1.6" fill="rgba(120,200,255,.12)"/><rect x="17.6" y="20" width="4.8" height="17" rx="2.4" fill="#ff2d6f" fill-opacity=".65"/></svg><span>أنبوب اختبار</span></div>
      <div class="gw"><svg viewBox="0 0 40 46" fill="none"><path d="M20 4v26" stroke="#cfe8ff" stroke-opacity=".8" stroke-width="1.8"/><path d="M20 30l-4 6 4 6 4-6z" fill="#ff5f7e" fill-opacity=".7" stroke="#ff9db0" stroke-width="1"/><rect x="16" y="2" width="8" height="6" rx="2" fill="#8aa4c8"/></svg><span>ماصة نقط</span></div>
      <div class="gw"><svg viewBox="0 0 40 46" fill="none"><path d="M8 8h24L22 26v14h-4V26z" stroke="#9fd8ff" stroke-opacity=".75" stroke-width="1.6" fill="rgba(120,200,255,.12)"/></svg><span>قمع</span></div>
      <div class="gw"><svg viewBox="0 0 40 46" fill="none"><path d="M20 4c3 6 6 8 6 13a6 6 0 0 1-12 0c0-2 .7-3.5 1.6-5" fill="#ff9a1f" fill-opacity=".85"/><rect x="15" y="24" width="10" height="4" fill="#5b6b88"/><rect x="10" y="28" width="20" height="14" rx="3" fill="#33415c"/></svg><span>موقد</span></div>
    </div>
  </div>
  <div style="height:10px"></div>

'''
h = h[:a] + SHEET + h[b:]

# ---------- 4. substances screen replaces s-pick ----------
a = h.index('<!-- ============================ SCREEN 2 : PICK')
b = h.index('<!-- ============================ SCREEN 3 : REACTION')
SUBS = '''<!-- ============================ SCREEN 2 : SUBSTANCES ============================ -->
<section class="screen" id="s-pick">
  <header class="topbar">
    <div class="logo" style="background:linear-gradient(160deg,rgba(75,141,255,.24),rgba(60,231,212,.14));border-color:rgba(120,190,255,.3)">
      <svg viewBox="0 0 24 24" fill="none" stroke="#9fd8ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10v4l-2 2v12H9V9L7 7z"/><path d="M7 3h10" stroke-width="2.4"/></svg>
    </div>
    <div class="brand"><h1>المواد</h1><p>كل مادة بخواصها وتفاعلاتها جاهزة</p></div>
    <div class="spacer"></div>
    <div class="iconbtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg></div>
  </header>

  <div class="srch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><span>ابحث بالاسم أو الصيغة… مثل CuSO4</span></div>

  <div class="filters" style="padding:0 18px 10px">
    <span class="f on">الكل</span><span class="f">صلب</span><span class="f">سائل</span><span class="f">غاز</span><span class="f">عضوي</span>
  </div>

  <div class="fade-b">
    <div class="jgrid">
      <div class="jar sel"><div class="body"><div class="fill" style="--c:#1aa8ff;--f:64%"></div></div><div class="fml">CuSO4</div><div class="nm">كبريتات النحاس</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#f2f6ff;--f:58%"></div></div><div class="fml">NaOH</div><div class="nm">هيدروكسيد الصوديوم</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#ff3b6b;--f:66%"></div></div><div class="fml">HCl</div><div class="nm">حمض الهيدروكلوريك</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#8b5cf6;--f:60%"></div></div><div class="fml">KMnO4</div><div class="nm">برمنجنات البوتاسيوم</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#c9d4e6;--f:62%"></div></div><div class="fml">Zn</div><div class="nm">زنك</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#e8eefc;--f:58%"></div></div><div class="fml">NaCl</div><div class="nm">كلوريد الصوديوم</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#ffb020;--f:64%"></div></div><div class="fml">S</div><div class="nm">كبريت</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#2b1d5e;--f:56%"></div></div><div class="fml">I2</div><div class="nm">يود</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#b87333;--f:62%"></div></div><div class="fml">Cu</div><div class="nm">نحاس</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#dfe8f7;--f:58%"></div></div><div class="fml">AgNO3</div><div class="nm">نترات الفضة</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#a7f3d0;--f:34%"></div></div><div class="fml">NH3</div><div class="nm">أمونيا</div></div>
      <div class="jar"><div class="body"><div class="fill" style="--c:#7dd3fc;--f:70%"></div></div><div class="fml">H2O</div><div class="nm">ماء مقطّر</div></div>
    </div>
  </div>

  <div class="req">
    <div class="req-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg></div>
    <div><b>مش لاقي مادة؟</b><span>ابعت طلبك وأنا أضيفها للمكتبة بخواصها وتفاعلاتها</span></div>
    <button class="btn primary sm">اطلبها</button>
  </div>

  <nav class="tabbar">
    <div class="tab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6.5L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 9.5V3"/></svg><span>المختبر</span></div>
    <div class="tab active"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10v4l-2 2v12H9V9L7 7z"/></svg><span>المواد</span></div>
    <div class="tab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l4 4-9 9H5v-4z"/><path d="M13 7l4 4"/></svg><span>الأدوات</span></div>
    <div class="tab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg><span>التجارب</span></div>
  </nav>
</section>

<!-- ============================ SCREEN 3 : TOOLS ============================ -->
<section class="screen" id="s-tools">
  <header class="topbar">
    <div class="logo" style="background:linear-gradient(160deg,rgba(255,182,77,.22),rgba(255,95,126,.12));border-color:rgba(255,190,110,.3)">
      <svg viewBox="0 0 24 24" fill="none" stroke="#ffce7a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l4 4-9 9H5v-4z"/><path d="M13 7l4 4"/></svg>
    </div>
    <div class="brand"><h1>الأدوات</h1><p>اسحب الأداة على الطاولة واستخدمها</p></div>
    <div class="spacer"></div>
    <div class="iconbtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></div>
  </header>

  <div class="filters" style="padding:0 18px 12px">
    <span class="f on">الكل</span><span class="f">قياس</span><span class="f">تحريك</span><span class="f">تسخين</span>
  </div>

  <div class="jgrid" style="grid-template-columns:repeat(3,1fr);gap:9px">
    <div class="gw" style="height:96px;justify-content:center"><svg viewBox="0 0 40 46" fill="none"><path d="M20 4v24" stroke="#cfe8ff" stroke-opacity=".85" stroke-width="2"/><path d="M20 28l-3.5 6 3.5 8 3.5-8z" fill="#ff3b6b" fill-opacity=".8"/><rect x="16" y="2" width="8" height="6" rx="2" fill="#8aa4c8"/></svg><span style="font-size:8px">ماصة نقط</span></div>
    <div class="gw" style="height:96px;justify-content:center"><svg viewBox="0 0 40 46" fill="none"><rect x="17" y="6" width="6" height="30" rx="3" stroke="#cfe8ff" stroke-opacity=".8" stroke-width="1.8"/><circle cx="20" cy="38" r="4" fill="#ff3b6b" fill-opacity=".8"/><path d="M18 12h4M18 17h4M18 22h4" stroke="#9fd8ff" stroke-width="1"/></svg><span style="font-size:8px">ثرمومتر</span></div>
    <div class="gw" style="height:96px;justify-content:center"><svg viewBox="0 0 40 46" fill="none"><path d="M20 4v36" stroke="#cfe8ff" stroke-opacity=".85" stroke-width="2.2"/><path d="M20 6a3 3 0 1 0 0-2" fill="#8aa4c8"/></svg><span style="font-size:8px">قضيب تحريك</span></div>
    <div class="gw" style="height:96px;justify-content:center"><svg viewBox="0 0 40 46" fill="none"><rect x="15" y="4" width="10" height="26" rx="2" fill="#e8eefc" fill-opacity=".35" stroke="#cfe8ff" stroke-opacity=".8" stroke-width="1.4"/><path d="M15 14h10M15 20h10M15 26h10" stroke="#9fd8ff" stroke-width="1"/><rect x="17" y="30" width="6" height="12" rx="3" fill="#8b5cf6" fill-opacity=".6"/></svg><span style="font-size:8px">مقياس pH</span></div>
    <div class="gw" style="height:96px;justify-content:center"><svg viewBox="0 0 40 46" fill="none"><path d="M20 6l10 12-10 12L10 18z" fill="#7dd3fc" fill-opacity=".45" stroke="#cfe8ff" stroke-opacity=".8" stroke-width="1.4"/><path d="M20 6v24M10 18h20" stroke="#cfe8ff" stroke-opacity=".5" stroke-width="1"/></svg><span style="font-size:8px">بلّورة</span></div>
    <div class="gw" style="height:96px;justify-content:center"><svg viewBox="0 0 40 46" fill="none"><path d="M8 6h24L22 24v14h-4V24z" stroke="#9fd8ff" stroke-opacity=".8" stroke-width="1.6" fill="rgba(120,200,255,.10)"/><circle cx="20" cy="34" r="2" fill="#3ce7d4"/></svg><span style="font-size:8px">قمع ترشيح</span></div>
  </div>

  <div class="req" style="margin-top:14px">
    <div class="req-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 11l4 4 4-4"/><path d="M4 21h16"/></svg></div>
    <div><b>كل أداة تتسحب على الطاولة</b><span>ولها وظيفتها: الماصة تنقّل السوائل، الثرمومتر يقيس، الموقد يسخّن</span></div>
  </div>

  <div class="spacer"></div>
  <nav class="tabbar">
    <div class="tab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6.5L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 9.5V3"/></svg><span>المختبر</span></div>
    <div class="tab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10v4l-2 2v12H9V9L7 7z"/></svg><span>المواد</span></div>
    <div class="tab active"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l4 4-9 9H5v-4z"/><path d="M13 7l4 4"/></svg><span>الأدوات</span></div>
    <div class="tab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg><span>التجارب</span></div>
  </nav>
</section>

'''
h = h[:a] + SUBS + h[b:]

# ---------- 5. unify tabbars ----------
ICONS = {
 'lab': '<path d="M9 3h6M10 3v6.5L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 9.5V3"/>',
 'mat': '<path d="M7 3h10v4l-2 2v12H9V9L7 7z"/>',
 'tool': '<path d="M14 6l4 4-9 9H5v-4z"/><path d="M13 7l4 4"/>',
 'lib': '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
}
LABELS = [('lab', 'المختبر'), ('mat', 'المواد'), ('tool', 'الأدوات'), ('lib', 'التجارب')]
def tabbar(active):
    out = '<nav class="tabbar">'
    for k, lab in LABELS:
        out += ('<div class="tab%s"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">%s</svg><span>%s</span></div>'
                % (' active' if k == active else '', ICONS[k], lab))
    return out + '</nav>'

MAP = {'s-bench': 'lab', 's-pick': 'mat', 's-tools': 'tool', 's-lib': 'lib'}
parts = h.split('<nav class="tabbar">')
out = parts[0]
for p in parts[1:]:
    end = p.index('</nav>') + len('</nav>')
    # find the enclosing section id by looking back in `out`
    idx = max(out.rfind('id="s-bench"'), out.rfind('id="s-pick"'), out.rfind('id="s-tools"'), out.rfind('id="s-lib"'))
    sid = 's-bench'
    for k in MAP:
        if out.rfind('id="%s"' % k) == idx:
            sid = k
    out += tabbar(MAP.get(sid, 'lab')) + p[end:]
h = out

# ---------- 6. scene mount points for new screens ----------
h = h.replace("var map = {bench:'s-bench', pick:'s-pick', react:'s-react', cond:'s-cond', lib:'s-lib'};",
              "var map = {bench:'s-bench', pick:'s-pick', tools:'s-tools', react:'s-react', cond:'s-cond', lib:'s-lib'};")
open('app.html', 'w').write(h)
print('built', len(h))
