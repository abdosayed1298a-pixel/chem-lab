# -*- coding: utf-8 -*-
import json, os, subprocess, sys
ROOT='/workspace/chem-lab'
META=json.load(open(os.path.join(ROOT,'astro/meta.json')))

PLATES=[
 ('astro-stars','النجوم','نجوم بأحجام وألوان مختلفة — كلها كرات غاز متوهجة',
  ['sun','betelgeuse','pleiades'],
  'الصور: NASA · ESA/ALMA · JPL-Caltech · ملكية عامة'),
 ('astro-planets','الكواكب','كواكب صخرية قريبة وكواكب غازية عملاقة',
  ['jupiter','saturn','earth','mars'],
  'الصور: NASA · JPL · Caltech · ملكية عامة'),
 ('astro-moons','الأقمار','أقمار تدور حول الكواكب، ولكل قمر سطح مختلف',
  ['moon','europa','titan','phobos'],
  'الصور: NASA · JPL · Cassini · ملكية عامة'),
 ('astro-asteroids','الكويكبات','صخور صغيرة تدور بين المريخ والمشتري',
  ['vesta','ceres','bennu','eros'],
  'الصور: NASA · JPL · Dawn · OSIRIS-REx · ملكية عامة'),
 ('astro-comets','المذنبات','كتل جليد وغبار، وذيل طويل يظهر قرب الشمس',
  ['comet67p','halley','neowise'],
  'الصور: ESA/Rosetta · NASA · Wikimedia Commons (CC BY-SA)'),
 ('astro-galaxies','المجرات','تجمعات هائلة من النجوم والغاز والغبار',
  ['andromeda','milkyway','sombrero','whirlpool'],
  'الصور: NASA · ESA · ESO · Wikimedia Commons (CC BY 4.0)'),
 ('astro-eclipse-lunar','الخسوف','الأرض تقف بين الشمس والقمر فيدخل القمر ظلها',
  ['eclipse_lunar','lunar_penumbral'],
  'الصور: NASA · Wikimedia Commons (CC BY-SA)'),
 ('astro-eclipse-solar','الكسوف','القمر يمر بين الشمس والأرض فيحجب قرصها',
  ['eclipse_solar','solar_annular','solar_partial'],
  'الصور: NASA · Wikimedia Commons (CC BY-SA)'),
]

EXTRA={
 'comet67p':{'ar':'المذنب ٦٧پ / تشوريوموف','desc':'نواة جليدية زارها مسبار روزيتا','file':'astro/comet.jpg'},
 'andromeda':{'ar':'مجرة أندروميدا','desc':'أقرب مجرة حلزونية كبيرة إلينا','file':'astro/galaxy.jpg'},
 'eclipse_lunar':{'ar':'خسوف كلي','desc':'القمر كله داخل ظل الأرض فيبدو أحمر','file':'astro/eclipse_lunar.jpg'},
 'eclipse_solar':{'ar':'كسوف كلي','desc':'القمر يغطي قرص الشمس تمامًا','file':'astro/eclipse_solar.jpg'},
 'jupiter':{'ar':'المشتري','desc':'أكبر الكواكب، غازي عملاق','file':'astro/planet.jpg'},
 'moon':{'ar':'القمر','desc':'قمر الأرض: صخري بلا غلاف جوي','file':'astro/moon.jpg'},
 'vesta':{'ar':'فيستا','desc':'كويكب كبير في حزام الكويكبات','file':'astro/asteroid.jpg'},
}

def row(key):
    d=dict(META.get(key,{})); d.update(EXTRA.get(key,{}))
    return d

def build(slug,title,sub,keys,footer):
    rows=[]
    for k in keys:
        d=row(k)
        img=os.path.join(ROOT,d.get('file',''))
        if not os.path.exists(img):
            print('MISSING IMAGE',k,img); continue
        rows.append('<div class="r"><div class="c"><img src="%s"></div><div class="t"><b>%s</b><span>%s</span></div></div>'%(d['file'],d.get('ar',''),d.get('desc','')))
    H=150+len(rows)*172+64
    html='''<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:780px;height:%dpx;background:radial-gradient(120%% 80%% at 50%% 0%%,#0d1622 0%%,#080d16 55%%,#05080e 100%%);
 font-family:'Noto Kufi Arabic',sans-serif;color:#eef4ff;overflow:hidden}
.hd{padding:38px 40px 6px;text-align:right}
.hd h1{font-size:40px;font-weight:800;letter-spacing:0}
.hd p{font-size:20px;color:#93a3b8;margin-top:10px;font-weight:500}
.list{padding:14px 34px 0}
.r{display:flex;align-items:center;gap:26px;padding:20px 6px;border-bottom:1px solid rgba(255,255,255,.075)}
.r:last-child{border-bottom:0}
.c{width:118px;height:118px;flex:0 0 118px;border-radius:50%%;overflow:hidden;
 border:2px solid rgba(150,180,220,.22);background:#0a1018;box-shadow:0 0 0 6px rgba(10,18,30,.55)}
.c img{width:100%%;height:100%%;object-fit:cover;display:block}
.t{flex:1;text-align:right}
.t b{display:block;font-size:29px;font-weight:800;color:#f4f8ff;line-height:1.25}
.t span{display:block;font-size:18.5px;color:#93a3b8;margin-top:8px;line-height:1.5;font-weight:500}
.ft{padding:16px 40px 22px;text-align:center;font-size:14px;color:#61708a;letter-spacing:.2px}
</style>
<div class="hd"><h1>%s</h1><p>%s</p></div>
<div class="list">%s</div>
<div class="ft">%s</div>
</html>'''%(H,title,sub,''.join(rows),footer)
    p=os.path.join(ROOT,'_%s.html'%slug)
    open(p,'w',encoding='utf-8').write(html)
    out=os.path.join(ROOT,'plate-%s.png'%slug)
    subprocess.run(['google-chrome','--headless=new','--disable-gpu','--hide-scrollbars',
        '--force-device-scale-factor=2','--window-size=780,%d'%H,'--virtual-time-budget=5000',
        '--user-data-dir=/tmp/pd_%s'%slug,'--screenshot='+out,'file://'+p],capture_output=True)
    print(slug, H, os.path.getsize(out) if os.path.exists(out) else 'FAIL')

if __name__=='__main__':
    for args in PLATES:
        build(*args)
