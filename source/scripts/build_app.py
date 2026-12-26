# -*- coding: utf-8 -*-
"""Assemble index.html from the approved bench app + phase-1 additions."""
import json, re, io, os

BASE = 'app.html'
OUT = 'index.html'

NAV = '''<nav class="tabbar">
    <div class="tab" data-go="home"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span>الرئيسية</span></div>
    <div class="tab active" data-go="bench"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6.5L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 9.5V3"/></svg><span>المعمل</span></div>
    <div class="tab" data-go="lib"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z"/><path d="M8 3v18"/></svg><span>المكتبة</span></div>
    <div class="tab" data-go="cur"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h9M4 12h9M4 18h6"/><path d="M17 4v16l3-2"/></svg><span>المنهج</span></div>
    <div class="tab" data-go="exp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg><span>التجارب</span></div>
  </nav>'''

html = io.open(BASE, encoding='utf-8').read()
css = io.open('src/new.css', encoding='utf-8').read()
css = css.replace('color:#5d7characters', 'color:#5d7ba0')
js = io.open('src/new.js', encoding='utf-8').read()
js = js + '\n' + io.open('src/cur.js', encoding='utf-8').read()
screens = io.open('src/screens.html', encoding='utf-8').read()

# 0. drop the legacy prototype screens (the bench screen is the approved base)
html, drop = re.subn(r'<section class="screen[^"]*" id="s-(?:pick|tools|mat|mol|react|lib)">.*?</section>\s*', '', html, flags=re.S)
print('legacy screens dropped:', drop)

# 1. swap every legacy tabbar for the new four-tab bar
html, n = re.subn(r'<nav class="tabbar">.*?</nav>', lambda m: NAV, html, flags=re.S)
print('tabbars replaced:', n)

# 2. append styles
css = css + '\n' + io.open('src/cur.css', encoding='utf-8').read()
html = html.replace('</head>', '<style>\n' + css + '\n</style>\n</head>', 1)

# 2b. empty the static shelf row; cur.js fills it from data/tools.json
html, nshelf = re.subn(r'<div class="shelfrow on">.*?</div>\s*</div>\s*(?=<div class="shelfglass" id="elemShelf">)',
                       '<div class="shelfrow on" id="shelfTools"></div>\n  </div>\n\n  ', html, flags=re.S)
print('shelf rows emptied:', nshelf)

# 3. data payload
def load(p):
    return json.load(io.open('data/' + p, encoding='utf-8'))
payload = {'el': load('elements.json'), 'cp': load('compounds.json')+load('compounds_extra.json'),
           'rx': load('reactions.json'), 'ex': load('experiments.json'),
           'tools': load('tools.json'),
           'cur': [load('curriculum_g%d_t1.json' % i) for i in (4,5,6,7,8,9)]}
data_json = json.dumps(payload, ensure_ascii=False, separators=(',', ':'))

block = (screens + '\n<script id="data" type="application/json">' + data_json + '</script>\n'
         '<script>window.__DATA__=JSON.parse(document.getElementById("data").textContent);</script>\n'
         '<script>\n' + js + '\n</script>\n')

i = html.rindex('</body>')
html = html[:i] + block + html[i:]
# 4. every screen (base + appended) gets the same tab bar
html, ALLTABBARS = re.subn(r'<nav class="tabbar">.*?</nav>', lambda m: NAV, html, flags=re.S)
print('tabbars normalised:', ALLTABBARS)
io.open(OUT, 'w', encoding='utf-8').write(html)
print('wrote', OUT, round(len(html) / 1024), 'KB; data', round(len(data_json) / 1024), 'KB')
print('counts:', {k: len(v) for k, v in payload.items()})
