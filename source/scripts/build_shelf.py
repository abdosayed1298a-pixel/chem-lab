import re
h=open('app.html').read()

N=[0]
def svg(inner, shadow=16, sh_opa='.26'):
    N[0]+=1; p='s%d'%N[0]
    defs=('<defs><linearGradient id="%sg" x1="0" y1="0" x2="0" y2="1">'
          '<stop offset="0" stop-color="#000000" stop-opacity=".16"/>'
          '<stop offset=".45" stop-color="#9fd0ff" stop-opacity=".07"/>'
          '<stop offset="1" stop-color="#dff2ff" stop-opacity=".17"/></linearGradient>'
          '<linearGradient id="%ss" x1="0" y1="0" x2="1" y2="0">'
          '<stop offset="0" stop-color="#ffffff" stop-opacity=".14"/>'
          '<stop offset=".4" stop-color="#ffffff" stop-opacity=".02"/>'
          '<stop offset="1" stop-color="#ffffff" stop-opacity=".05"/></linearGradient></defs>')%(p,p)
    return ('<svg viewBox="0 0 64 84" fill="none">'+defs
            +'<ellipse cx="32" cy="77.5" rx="%d" ry="3.2" fill="#000" opacity="%s"/>'%(shadow,sh_opa)
            +inner.replace('{G}',p)+'</svg>')

GFILL='url(#{G}g)'
GEDGE='rgba(230,246,255,.68)'
GEDGE2='rgba(226,243,255,.45)'
HL='rgba(255,255,255,.42)'
MFILL='rgba(206,224,242,.10)'
MEDGE='rgba(216,236,255,.48)'

def glass(d, hl='', rims='', sw='1.2', extra=''):
    s='<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>'%(d,GFILL,GEDGE,sw)
    s+='<path d="%s" fill="url(#{G}s)"/>'%d
    s+=rims+extra
    if hl: s+='<path d="%s" stroke="%s" stroke-width="1.5" stroke-linecap="round"/>'%(hl,HL)
    return s

def rim(cx,cy,rx,ry,opa='.45'):
    return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="none" stroke="rgba(230,246,255,%s)" stroke-width="1.1"/>'%(cx,cy,rx,ry,opa)

def metal(d, sw='1.2', extra='', fill=None):
    return '<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>%s'%(d, fill or MFILL, MEDGE, sw, extra)

glassware=[
 svg(glass('M16 24h32v38a7 7 0 0 1-7 7H23a7 7 0 0 1-7-7z','M22 33v24',rim(32,24,16,4.4))),
 svg(glass('M27 17h10v13l11 31.5a6 6 0 0 1-5.6 8.4H21.6a6 6 0 0 1-5.6-8.4L27 30z','M28 47l-5.5 15',rim(32,17,5.2,2))),
 svg(glass('M27 16h10v46a5 5 0 0 1-10 0z','M30.5 24v30',
      rim(32,16,5.2,1.9)
      +'<path d="M20 71h24" stroke="%s" stroke-width="2" stroke-linecap="round"/>'%MEDGE
      +'<path d="M38 31h3.5M38 39h3.5M38 47h3.5" stroke="rgba(226,243,255,.45)" stroke-width=".9"/>')),
 svg(glass('M24 15h16v50a8 8 0 0 1-16 0z','M28.5 24v31',rim(32,15,8,2.4))),
 svg(glass('M32 35a17 17 0 1 0 .1 0z','M24 51c1.5-5.5 4.5-8.5 9-9.5',
      '<path d="M27.5 14h9v20" fill="none" stroke="%s" stroke-width="1.2"/>'%GEDGE+rim(32,14,4.6,1.7))),
 svg(glass('M12 18h40L37.5 45v23h-11V45z','M19 27l6 10',rim(32,18,20,4.2))),
]
tools=[
 svg(glass('M25 11h14v41H25z','M28.5 18v30',rim(32,11,7,2.3)
      +'<rect x="20" y="51" width="24" height="8" rx="3" fill="rgba(206,224,242,.10)" stroke="%s" stroke-width="1.1"/>'%MEDGE
      +'<circle cx="46" cy="55" r="4.4" fill="rgba(206,224,242,.10)" stroke="%s" stroke-width="1.1"/>'%MEDGE
      +'<path d="M29 59h6l-1.6 13h-2.8z" fill="%s" stroke="%s" stroke-width="1"/>'%(GFILL,GEDGE2))),
 svg('<ellipse cx="32" cy="20" rx="11" ry="10" fill="rgba(206,224,242,.13)" stroke="%s" stroke-width="1.2"/>'%MEDGE
     +glass('M28 29h8v31l-1.8 12h-4.4L28 60z','M30.5 34v24')),
 svg(glass('M25 10h14v50a7 7 0 0 1-14 0z','M28.5 16v11',
      rim(32,10,7,2.1)
      +'<rect x="30.6" y="20" width="2.8" height="36" rx="1.4" fill="rgba(226,96,84,.55)"/>'
      +'<circle cx="32" cy="65" r="6" fill="rgba(226,96,84,.55)"/>'
      +'<path d="M35 24h4M35 32h4M35 40h4M35 48h4" stroke="rgba(226,243,255,.42)" stroke-width=".9"/>')),
 svg('<path d="M32 12c-8 13-15 28-17 53" stroke="%s" stroke-width="3" stroke-linecap="round"/>'
     '<path d="M32 12c8 13 15 28 17 53" stroke="%s" stroke-width="3" stroke-linecap="round"/>'
     '<circle cx="32" cy="12" r="4" fill="rgba(206,224,242,.10)" stroke="%s" stroke-width="1.1"/>'%(MEDGE,MEDGE,MEDGE),14),
 svg(metal('M14 70h36v5H14z')+metal('M42 20h5v50h-5z')+metal('M20 34h24v5H20z')
     +'<path d="M20 24c-7 1-9 5-9 10s2 9 9 10" stroke="%s" stroke-width="3.4" fill="none" stroke-linecap="round"/>'%MEDGE
     +'<circle cx="44.5" cy="26" r="4" fill="rgba(206,224,242,.10)" stroke="%s" stroke-width="1.1"/>'%MEDGE,18),
 svg(glass('M16 42h32v23a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z','M21 48v17',
      '<rect x="26" y="33" width="12" height="10" rx="3" fill="rgba(206,224,242,.10)" stroke="%s" stroke-width="1.1"/>'%MEDGE
      +'<path d="M32 33c0-9 9-14 17-16" stroke="%s" stroke-width="2.6" fill="none" stroke-linecap="round"/>'%GEDGE)),
]
apparatus=[
 svg(metal('M14 71h36l-5-6H19z')+metal('M34 65c0-13-3-20-3-30','1.2')
     +metal('M26 12h8v12h-8z')+metal('M30 24h4v11h-4z')+metal('M20 49h22v4H20z')
     +'<circle cx="30" cy="48" r="3.6" fill="rgba(150,225,255,.18)" stroke="rgba(200,240,255,.45)" stroke-width="1"/>',18),
 svg(metal('M13 36h38v31a6 6 0 0 1-6 6H19a6 6 0 0 1-6-6z')
     +'<rect x="19" y="44" width="26" height="12" rx="3" fill="rgba(10,18,26,.65)" stroke="rgba(110,215,215,.28)" stroke-width="1"/>'
     +'<path d="M24 50h4M31 50h4M38 50h3" stroke="rgba(96,231,212,.65)" stroke-width="1.8" stroke-linecap="round"/>'
     +'<ellipse cx="32" cy="35" rx="14" ry="4" fill="rgba(206,224,242,.08)" stroke="%s" stroke-width="1.1"/>'%MEDGE,20),
 svg(metal('M11 48h42v16a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5z')
     +'<circle cx="20" cy="56" r="4.4" fill="rgba(206,224,242,.10)" stroke="%s" stroke-width="1.1"/>'%MEDGE
     +glass('M25 24h14v17a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z','M28 30v12',rim(32,24,7,2.1)
        +'<path d="M27 34h10v7a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4z" fill="rgba(111,208,255,.22)"/>'),18),
 svg(glass('M32 41a12 12 0 1 0 .1 0z','M23 55c1.5-4 4-6 7-7',
      '<rect x="29.5" y="30" width="5" height="12" fill="%s" stroke="%s" stroke-width="1"/>'%(GFILL,GEDGE)
      +'<path d="M34 40l16-7" stroke="%s" stroke-width="2.6" stroke-linecap="round"/>'%GEDGE
      +'<path d="M50 33l-4 12" stroke="%s" stroke-width="2" stroke-linecap="round"/>'%GEDGE
      +'<circle cx="48" cy="62" r="7" fill="%s" stroke="%s" stroke-width="1.1"/>'%(GFILL,GEDGE)
      +'<path d="M20 60a9 9 0 0 0 14 0z" fill="rgba(127,212,255,.20)"/>')),
 svg(metal('M10 70h44v5H10z')
     +glass('M16 14h9v54h-9z','M18.5 20v44',rim(20.5,14,4.5,1.6))
     +glass('M39 14h9v54h-9z','M41.5 20v44',rim(43.5,14,4.5,1.6))
     +glass('M28 8h8v9l-2 5v46h-4V22l-2-5z','')
     +'<rect x="18" y="42" width="5" height="26" fill="rgba(63,169,255,.28)"/>'
     +'<rect x="41" y="36" width="5" height="32" fill="rgba(168,224,255,.22)"/>',20),
 svg(metal('M18 71h28l-4-8H22z')+metal('M27 40h10v23H27z')+metal('M24 34h16v7H24z')
     +'<path d="M32 9c6 9 9.5 14 9.5 19a9.5 9.5 0 0 1-19 0C22.5 23 26 18 32 9z" fill="rgba(255,178,96,.30)" stroke="rgba(255,205,150,.55)" stroke-width="1.1"/>'
     +'<path d="M32 21c3 4.5 4.5 7 4.5 9.5a4.5 4.5 0 0 1-9 0c0-2.5 1.5-5 4.5-9.5z" fill="rgba(255,240,200,.45)"/>',17),
]
MAT=[('#3a7cf0','crystal'),('#eef4fb','powder'),('#dff0ff','liquid'),('#2a0f52','crystal'),
     ('#8e97a4','powder'),('#f4f8ff','powder'),('#f0f4fa','powder'),('#dff0ff','liquid')]
NAMES=[('كبريتات النحاس','CuSO<sub>4</sub> + 2NaOH &#8594; Cu(OH)<sub>2</sub>&#8595; + Na<sub>2</sub>SO<sub>4</sub>|هيدروكسيد الصوديوم'),
       ('هيدروكسيد الصوديوم','HCl + NaOH &#8594; NaCl + H<sub>2</sub>O|حمض الهيدروكلوريك'),
       ('ماء مقطر',''),('برمنجنات البوتاسيوم',''),('برادة حديد',''),
       ('بيكربونات الصوديوم','CH<sub>3</sub>COOH + NaHCO<sub>3</sub> &#8594; CH<sub>3</sub>COONa + H<sub>2</sub>O + CO<sub>2</sub>&#8593;|حمض الهيدروكلوريك'),
       ('يوديد البوتاسيوم',''),('حمض الهيدروكلوريك','')]

def contents(col, kind):
    """Filled part inside the jar: powder = opaque granular solid, liquid = near-invisible with meniscus."""
    body = ('M19.7 44 q4-3.4 8.1 0 t8.1 0 t8.1 0 L44 70 a6.2 6.2 0 0 1-6.2 6.2H25.9A6.2 6.2 0 0 1 19.7 70 Z')
    if kind == 'liquid':
        return ('<path d="%s" fill="%s" fill-opacity=".19"/>' % (body, col)
                + '<path d="M19.7 44 q4-3.4 8.1 0 t8.1 0 t8.1 0" fill="none" stroke="rgba(233,247,255,.72)" stroke-width="1.1"/>'
                + '<path d="M21.4 46.4v23" stroke="rgba(233,247,255,.22)" stroke-width="1.6"/>'
                + '<path d="M24.4 49.5v9" stroke="rgba(255,255,255,.30)" stroke-width="1.2" stroke-linecap="round"/>')
    op = '.94' if kind == 'powder' else '.90'
    dark = 'rgba(90,110,140,.55)' if kind == 'powder' else 'rgba(0,0,0,.35)'
    specks = ''.join('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (x, y, r, dark)
                     for x, y, r in [(24.5,52,1.0),(29.5,57,0.9),(35,50.5,1.0),(38.5,60,0.9),
                                     (26,64,0.9),(33,66,1.0),(40,55,0.8),(31,49,0.8)])
    return ('<path d="%s" fill="%s" fill-opacity="%s"/>' % (body, col, op)
            + specks
            + '<path d="M19.7 44 q4-3.4 8.1 0 t8.1 0 t8.1 0" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.1"/>'
            + '<path d="M21.2 45.6v24" stroke="rgba(0,0,0,.22)" stroke-width="2"/>')

def jar(col, kind):
    return svg(glass('M18 26h28v44a7 7 0 0 1-7 7H25a7 7 0 0 1-7-7z','M22.5 33v33',
        rim(32,26,14,4.2)
        + contents(col, kind)
        +'<rect x="20" y="14" width="24" height="12" rx="4" fill="rgba(206,224,242,.10)" stroke="%s" stroke-width="1.1"/>'%MEDGE
        +'<path d="M23 18h18" stroke="rgba(255,255,255,.18)" stroke-width="1.6" stroke-linecap="round"/>'),16,'.22')
mats=''.join('<div class="gi" data-n="%s" data-eq="%s">%s</div>'%(NAMES[i][0],NAMES[i][1],jar(*MAT[i])) for i in range(8))

def row(items, extra=''):
    return '<div class="shelfrow%s">%s</div>'%(extra,''.join('<div class="gi">%s</div>'%s for s in items))

inner=('\n    '+row(glassware,' on')+'\n    '+row(tools)+'\n    '+row(apparatus)
       +'\n    <div class="shelfrow">'+mats+'</div>\n  ')
m=re.search(r'<div class="shelfglass">.*?(?=<div class="benchmatte">)', h, re.S)
h=h[:m.start()]+'<div class="shelfglass">'+inner+'</div>\n\n  '+h[m.end():]
h=h.replace('.gi svg{width:52px;height:68px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.55))}',
            '.gi svg{width:52px;height:68px}')
h=h.replace('''.shelfglass{padding:8px 6px 6px;border-radius:20px;margin:0 12px 10px;
  background:linear-gradient(180deg,rgba(214,234,252,.16),rgba(214,234,252,.06) 50%,rgba(255,255,255,.03));
  border:1px solid rgba(222,240,252,.24);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -18px 28px rgba(130,170,210,.07),0 12px 26px rgba(0,0,0,.55)}''',
'''.shelfglass{padding:10px 6px 8px;border-radius:20px;margin:0 12px 10px;
  background:linear-gradient(180deg,rgba(206,228,250,.10),rgba(206,228,250,.04) 55%,rgba(255,255,255,.02));
  border:1px solid rgba(214,236,252,.18);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 10px 22px rgba(0,0,0,.45)}''')
open('app.html','w').write(h)
i=h.index('<div class="shelfglass">'); j=h.index('<div class="benchmatte">')
reg=h[i:j]; print('opens',reg.count('<div'),'closes',reg.count('</div>'),'rows',reg.count('class="shelfrow'))
