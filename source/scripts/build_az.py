import json, re, collections
els=json.load(open('data/elements.json'))
cps=json.load(open('data/compounds.json'))+json.load(open('data/compounds_extra.json'))
import prep_visuals as PV  # gives vfor + VAR

SPECIAL={'S':'yellow','C':'black','Cu':'rust','Au':'yellow','Fe':'grey','Hg':'clear','Br':'brownliq',
 'P':'orange','I':'violet','Cl':'greenpale','F':'yellowpale','O':'gas','N':'gas','H':'gas',
 'Ag':'silver','Al':'silver','Pb':'grey','Zn':'grey','Sn':'silver','Ni':'grey','Cr':'silver','Mn':'grey','Ti':'silver','Si':'grey','B':'brown','Na':'silver','K':'silver','Ca':'silver','Mg':'silver','Li':'silver','Ba':'silver'}

def el_jar(e):
    s=e['s']
    if s in SPECIAL: return 'jar_'+SPECIAL[s]+'.png'
    ph=e.get('ph')
    cat=e.get('cat','')
    if ph=='غاز': return 'jar_gas.png'
    if cat in ('فلز انتقالي','فلز قلوي','فلز قلوي أرضي','فلز بعد انتقالي','لانثانيد','أكتينيد'): return 'jar_silver.png'
    if cat=='شبه فلز': return 'jar_grey.png'
    if cat=='لا فلز': return 'jar_off.png'
    return 'jar_grey.png'

SYMS=[e['s'] for e in els]
def parent(f):
    # element symbols in order of appearance
    toks=re.findall(r'[A-Z][a-z]?', f)
    if not toks: return None
    if toks[0]=='H' and len(toks)>1:
        # acids H2SO4 -> S ; HNO3 -> N ; H2CO3 -> C ; HCl -> Cl ; H2S -> S
        for t in toks[1:]:
            if t not in ('H','O'): return t
        return toks[0]
    return toks[0]

def st_norm(st):
    if st in ('سائل','محلول'): return 'liquid'
    if st=='غاز': return 'gas'
    return 'solid'

by_el=collections.defaultdict(list)
orphan=[]
for c in cps:
    p=parent(c['f'])
    if p in SYMS: by_el[p].append(c)
    else: orphan.append(c['f'])

items=[]
for e in els:
    kids=[]
    for c in by_el.get(e['s'],[]):
        st=c.get('st','صلب')
        kids.append({'f':c['f'],'ar':c['ar'],'st':st,'tab':st_norm(st),
                     'jar':'jar_%s.png'%PV.vfor(c.get('c'), st),'kind':'compound'})
    # solutions: liquids already included; keep order solid, liquid, gas
    kids.sort(key=lambda k:({'solid':0,'liquid':1,'gas':2}[k['tab']]))
    items.append({'s':e['s'],'ar':e['ar'],'en':e['en'],'z':e['n'],'cat':e['cat'],
                  'ph':e['ph'],'tab':st_norm(e['ph']),'jar':el_jar(e),'kind':'element','kids':kids})

byletter=collections.defaultdict(list)
for it in items: byletter[it['s'][0]].append(it)
for k in byletter: byletter[k].sort(key=lambda x:x['s'])

out={'count':len(items),'compounds':len(cps),'orphans':orphan,
     'letters':[{'letter':k,'items':byletter[k]} for k in sorted(byletter)]}
json.dump(out,open('data/az.json','w'),ensure_ascii=False)
print('elements',len(items),'with kids',sum(1 for i in items if i['kids']),'orphan compounds',len(orphan))
print('letters',len(out['letters']))
print('tabs',collections.Counter(i['tab'] for i in items), collections.Counter(k['tab'] for i in items for k in i['kids']))
