/* ===== bench: drag tools from the shelf, drop materials in, see the reaction ===== */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var D = window.__DATA__ || { el: [], cp: [], rx: [] };
  var matte = $('#benchMatte');
  if (!matte) return;

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };

  /* ---------- colours ---------- */
  var COLMAP = [
    ['بني محمر', '#8b3a1f'], ['بني مائل للأحمر', '#8b3a1f'], ['بني', '#8a5a2b'],
    ['أزرق جيلاتين', '#2f6fd0'], ['أزرق فاتح', '#7cc4ff'], ['أزرق', '#2f6fd0'],
    ['أخضر فاتح', '#86efac'], ['أخضر', '#2fa36b'],
    ['أصفر فاتح', '#f7e07a'], ['أصفر', '#e8c72b'],
    ['أحمر', '#d9382f'], ['برتقالي', '#e8731f'], ['وردي', '#e2679b'],
    ['بنفسجي', '#7a4bc4'], ['أسود', '#15181f'], ['أبيض', '#eef2f6'],
    ['فضي', '#c9d2dc'], ['رمادي', '#8a929c'], ['نحاسي', '#b76b3c'], ['ذهبي', '#d8ac2a'],
    ['عديم اللون', '#cfe6ff'], ['شفاف', '#cfe6ff']
  ];
  function colorOf(text, fallback) {
    if (!text) return fallback;
    for (var i = 0; i < COLMAP.length; i++) if (String(text).indexOf(COLMAP[i][0]) >= 0) return COLMAP[i][1];
    return fallback;
  }
  var CATCOLOR = {
    'فلز قلوي': '#ff9d6b', 'فلز قلوي أرضي': '#ffc76b', 'فلز انتقالي': '#7fb2ff',
    'فلز بعد انتقالي': '#6fd8c8', 'شبه فلز': '#9ee06f', 'لا فلز': '#5fe0a8',
    'غاز نبيل': '#b48cff', 'لانثانيد': '#ff8fb8', 'أكتينيد': '#ff6f8f', 'غير معروف': '#8a97a8'
  };
  var TYPECOLOR = {
    'حمض قوي': '#ff8f6b', 'حمض متوسط': '#ffa87a', 'حمض ضعيف': '#ffbe8f', 'حمض عضوي': '#ffbe8f',
    'حمض عضوي ضعيف': '#ffbe8f', 'قاعدة قوية': '#7fb2ff', 'قاعدة': '#9cc4ff', 'قاعدة ضعيفة': '#b6d3ff',
    'قاعدة مذبذبة': '#a9c9ff', 'ملح': '#7de0c8', 'أكسيد قاعدي': '#9cc4ff', 'أكسيد حمضي': '#ff9d6b',
    'أكسيد': '#9aa9c0', 'أكسيد مذبذب': '#b0bcd0', 'فلز': '#c9d6e6', 'لافلز': '#8fe0a8',
    'عضوي': '#ffce7a', 'مركب': '#a8bcd6'
  };
  var ELC = {
    Cu: '#b76b3c', Fe: '#8a8f98', Zn: '#b8bfc9', S: '#e8c72b', Cl: '#cfe98a', I: '#5b3a8f',
    Br: '#8b2b1d', C: '#1b1e25', Na: '#dfe6ef', K: '#dfe6ef', Ca: '#e6e9ee', Mg: '#cfd6de',
    Al: '#c9d2dc', Pb: '#6b7280', Ag: '#d1d5db', Au: '#d8ac2a', P: '#d9622a', Si: '#8b8f96',
    Mn: '#6b5b4a', Cr: '#4a7f5a', Ni: '#9aa5a0', Co: '#3f5fa8', Ba: '#dfe6ef', Hg: '#b9c2cc'
  };

  /* ---------- materials ---------- */
  var MATS = [], BYF = {};
  D.el.forEach(function (e) {
    var m = { k: 'el', f: e.s, ar: e.ar, st: e.ph, c: ELC[e.s] || CATCOLOR[e.cat] || '#9aa9c0' };
    MATS.push(m); BYF[e.s] = m;
  });
  D.cp.forEach(function (c) {
    var m = { k: 'cp', f: c.f, ar: c.ar, st: c.st, c: colorOf(c.c, TYPECOLOR[c.t] || '#9aa9c0') };
    MATS.push(m); if (!BYF[c.f]) BYF[c.f] = m;
  });

  var QUICK = ['HCl', 'H2SO4', 'HNO3', 'CH3COOH', 'NaOH', 'KOH', 'NH3', 'CuSO4', 'FeCl3',
    'AgNO3', 'Na2CO3', 'CaCO3', 'NaCl', 'KI', 'Pb(NO3)2', 'BaCl2', 'Zn', 'Mg', 'Fe', 'Cu',
    'H2O', 'H2O2', 'KMnO4', 'CaO', 'CO2', 'SO2'];

  /* ---------- fill geometry per tool ---------- */
  var GEO = {
    beaker: [24, 44, 52, 44], conical: [21, 33, 58, 59], tube: [34, 24, 32, 64],
    cyl: [31, 25, 38, 63], round: [26, 42, 48, 44], dish: [20, 48, 60, 34],
    flask_distill: [24, 40, 52, 46], sepfun: [28, 40, 44, 44], washbottle: [26, 42, 48, 44]
  };

  /* ---------- state ---------- */
  var items = [], seq = 0;

  /* ---------- shelf ---------- */
  function renderShelf(q) {
    var row = $('#matRow'); if (!row) return;
    q = (q || '').trim().toLowerCase();
    var list;
    if (!q) {
      list = QUICK.map(function (f) { return BYF[f]; }).filter(Boolean);
    } else {
      list = MATS.filter(function (m) {
        return m.f.toLowerCase().indexOf(q) >= 0 || m.ar.indexOf(q) >= 0;
      }).slice(0, 40);
    }
    row.innerHTML = list.map(function (m) {
      return '<button class="mchip" data-f="' + esc(m.f) + '">' +
        '<i style="background:' + m.c + '"></i><b>' + esc(m.ar) + '</b><span dir="ltr">' + esc(m.f) + '</span></button>';
    }).join('') || '<div class="matempty">مفيش مادة بالاسم ده</div>';
    var cnt = $('#matCount');
    if (cnt) cnt.textContent = q ? (list.length + ' نتيجة') : (MATS.length + ' مادة');
  }

  /* ---------- vessel rendering ---------- */
  function vesselHTML(it) {
    var g = GEO[it.tool] || GEO.beaker;
    var c = it.mats.length ? blend(it.mats) : '';
    return '<div class="bvf" style="--fx:' + g[0] + ';--fy:' + g[1] + ';--fw:' + g[2] + ';--fh:' + g[3] + ';--c:' + (c || 'transparent') + '">' +
      '<div class="bvl"></div><div class="bvs"></div><div class="bvb"></div><div class="bvp"></div></div>' +
      '<img class="bvimg" src="' + esc(it.src) + '" alt="">' +
      '<div class="bvx" title="شيل">×</div>' +
      '<div class="bvn">' + esc(it.name) + '</div>';
  }
  function blend(mats) {
    if (mats.length === 1) return mats[0].c;
    // average two colours so a mixture still reads as something
    var sum = [0, 0, 0];
    mats.forEach(function (m) {
      var h = m.c.replace('#', '');
      sum[0] += parseInt(h.substr(0, 2), 16); sum[1] += parseInt(h.substr(2, 2), 16); sum[2] += parseInt(h.substr(4, 2), 16);
    });
    return 'rgb(' + sum.map(function (v) { return Math.round(v / mats.length); }).join(',') + ')';
  }
  function paint(it) {
    var el = it.el;
    var g = GEO[it.tool] || GEO.beaker;
    var c = it.mats.length ? (it.resultColor || blend(it.mats)) : 'transparent';
    var f = el.querySelector('.bvf');
    var st = it.mats.length ? (it.mats[0].st || '') : '';
    var powder = it.mats.length && !it.rx && it.mats.every(function (m) { return /صلب/.test(m.st || ''); });
    var gas = it.mats.length && it.mats.every(function (m) { return /غاز/.test(m.st || ''); });
    var fy = g[1], fh = g[3];
    if (powder) { fh = g[3] * 0.42; fy = g[1] + g[3] * 0.58; }
    if (gas) { fh = g[3] * 0.9; fy = g[1] + g[3] * 0.05; }
    f.style.setProperty('--c', c);
    f.style.setProperty('--fx', g[0]); f.style.setProperty('--fy', fy);
    f.style.setProperty('--fw', g[2]); f.style.setProperty('--fh', fh);
    f.classList.toggle('powder', !!powder);
    f.classList.toggle('gas', !!gas);
    f.classList.toggle('on', it.mats.length > 0);
  }

  function addVessel(tool, name, src, x, y) {
    var it = { id: 'v' + (++seq), tool: tool, name: name, src: src, mats: [], resultColor: null, x: x, y: y };
    var el = document.createElement('div');
    el.className = 'bv';
    el.setAttribute('data-id', it.id);
    el.innerHTML = vesselHTML(it);
    el.style.left = Math.max(40, Math.min(matte.clientWidth - 40, x)) + 'px';
    el.style.top = Math.max(60, Math.min(matte.clientHeight - 20, y)) + 'px';
    matte.appendChild(el);
    it.el = el;
    items.push(it);
    matte.classList.add('has');
    el.addEventListener('pointerdown', function (e) {
      if (e.target.classList.contains('bvx')) {
        e.stopPropagation(); it.el.remove();
        items = items.filter(function (x) { return x !== it; });
        if (!items.length) matte.classList.remove('has');
        update(); return;
      }
      // drag the vessel around the matte
      e.preventDefault();
      var r = matte.getBoundingClientRect();
      var sx = e.clientX, sy = e.clientY, ox = it.el.offsetLeft, oy = it.el.offsetTop;
      it.el.classList.add('drag');
      function mv(ev) {
        it.el.style.left = Math.max(40, Math.min(matte.clientWidth - 40, ox + ev.clientX - sx)) + 'px';
        it.el.style.top = Math.max(60, Math.min(matte.clientHeight - 20, oy + ev.clientY - sy)) + 'px';
      }
      function up() {
        document.removeEventListener('pointermove', mv);
        document.removeEventListener('pointerup', up);
        it.el.classList.remove('drag');
      }
      document.addEventListener('pointermove', mv);
      document.addEventListener('pointerup', up);
    });
    update();
    return it;
  }

  /* ---------- reactions ---------- */
  function findRx(fs) {
    var want = fs.slice().sort().join('|');
    var exact = null, partial = null;
    (D.rx || []).forEach(function (r) {
      var rs = r.r.slice().sort();
      if (rs.join('|') === want) { if (!exact) exact = r; return; }
      var allIn = fs.every(function (f) { return rs.indexOf(f) >= 0; });
      if (allIn && rs.length > fs.length) { if (!partial || rs.length < partial.r.length) partial = r; }
    });
    return exact || partial;
  }
  function effectOf(r) {
    var t = (r.t || '') + ' ' + (r.obs || '');
    var fx = [];
    if (/راسب|ترسيب/.test(t)) fx.push('pcp');
    if (/فقاعات|فوران|غاز/.test(t)) fx.push('bub');
    if (/لهب|اشتعال|احتراق/.test(t)) fx.push('flm');
    if (/حرارة|سخونة|طارد للحرارة/.test(t)) fx.push('heat');
    return fx;
  }

  function update() {
    var hud = $('#eqhud');
    var live = items.filter(function (it) { return it.mats.length > 0; });
    if (!items.length) {
      if (hud) hud.innerHTML = '<div class="eqh-l">المعادلة الحالية</div><div class="eqh-e eq-empty">اسحب أداة من الرف على البنش، وبعدين اسحب مادة عليها</div>';
      return;
    }
    if (!live.length) {
      if (hud) hud.innerHTML = '<div class="eqh-l">المعادلة الحالية</div><div class="eqh-e eq-empty">حط مادة جوه ' + esc(items[0].name) + ' من رف المواد</div>';
      return;
    }
    // pick the vessel with most materials as "current"
    var it = live.slice().sort(function (a, b) { return b.mats.length - a.mats.length; })[0];
    it.el.querySelectorAll('.bvf').forEach(function (f) { f.classList.remove('pcp', 'bub', 'flm', 'heat', 'react'); });
    var f = it.el.querySelector('.bvf');
    if (it.mats.length === 1) {
      it.resultColor = null; it.rx = null; paint(it);
      if (hud) hud.innerHTML = '<div class="eqh-l">جوه ' + esc(it.name) + '</div>' +
        '<div class="eqh-e eq-one">' + esc(it.mats[0].ar) + ' <span class="eqf" dir="ltr">' + esc(it.mats[0].f) + '</span>' +
        '<span class="eqsub">ضيف مادة تانية عشان تشوف التفاعل</span></div>';
      return;
    }
    var fs = it.mats.map(function (m) { return m.f; });
    var rx = findRx(fs);
    it.rx = rx || null;
    if (!rx) {
      it.resultColor = blend(it.mats); paint(it);
      if (hud) hud.innerHTML = '<div class="eqh-l">جوه ' + esc(it.name) + '</div>' +
        '<div class="eqh-e eq-none">مفيش تفاعل معروف بين ' +
        it.mats.map(function (m) { return esc(m.ar); }).join(' و') +
        '<span class="eqsub">المواد فضلت زي ما هي — مفيش تغير كيميائي مسجّل</span></div>';
      return;
    }
    var eff = effectOf(rx);
    it.resultColor = colorOf(rx.obs, blend(it.mats));
    paint(it);
    eff.forEach(function (c) { f.classList.add(c); });
    f.classList.add('react');
    if (hud) {
      hud.innerHTML = '<div class="eqh-l">التفاعل: ' + esc(rx.t || '') + '</div>' +
        '<div class="eqh-e eq-react"><div class="rxeq">' + rx.eq + '</div>' +
        '<div class="rxobs">' + esc(rx.obs || '') + '</div>' +
        (rx.cond ? '<div class="rxcond">الظروف: ' + esc(rx.cond) + '</div>' : '') +
        (rx.note ? '<div class="rxnote">' + esc(rx.note) + '</div>' : '') +
        '</div>';
    }
    f.classList.add('burst');
    setTimeout(function () { f.classList.remove('burst'); }, 900);
  }

  /* ---------- drag & drop ---------- */
  var ghost = null;
  function makeGhost(html) {
    var g = document.createElement('div');
    g.className = 'bghost'; g.innerHTML = html;
    document.body.appendChild(g); return g;
  }
  function moveGhost(g, x, y) { g.style.left = x + 'px'; g.style.top = y + 'px'; }
  function dropGhost(g) { if (g && g.parentNode) g.parentNode.removeChild(g); }

  function overMatte(x, y) {
    var r = matte.getBoundingClientRect();
    return { inside: x >= r.left && x <= r.right && y >= r.top && y <= r.bottom, x: x - r.left, y: y - r.top };
  }
  function vesselAt(x, y) {
    var el = document.elementFromPoint(x, y);
    var v = el && el.closest ? el.closest('.bv') : null;
    if (!v) return null;
    var id = v.getAttribute('data-id');
    return items.filter(function (i) { return i.id === id; })[0] || null;
  }

  function dragTool(e, gi) {
    var img = gi.querySelector('img');
    var name = (gi.querySelector('span') || {}).textContent || 'أداة';
    var tool = gi.getAttribute('data-tool') || 'beaker';
    var src = img ? img.getAttribute('src') : (tool + '.webp');
    var g = makeGhost('<img src="' + src + '">');
    e.preventDefault();
    moveGhost(g, e.clientX, e.clientY);
    function mv(ev) { moveGhost(g, ev.clientX, ev.clientY); }
    function up(ev) {
      document.removeEventListener('pointermove', mv);
      document.removeEventListener('pointerup', up);
      dropGhost(g);
      var p = overMatte(ev.clientX, ev.clientY);
      if (p.inside) addVessel(tool, name, src, p.x, p.y);
      else toast('اسحب الأداة جوه منطقة البنش');
    }
    document.addEventListener('pointermove', mv);
    document.addEventListener('pointerup', up);
  }

  function dragMaterial(e, chip) {
    var f = chip.getAttribute('data-f');
    var m = BYF[f]; if (!m) return;
    e.preventDefault();
    var g = makeGhost('<i style="background:' + m.c + '"></i>');
    moveGhost(g, e.clientX, e.clientY);
    function mv(ev) { moveGhost(g, ev.clientX, ev.clientY); }
    function up(ev) {
      document.removeEventListener('pointermove', mv);
      document.removeEventListener('pointerup', up);
      dropGhost(g);
      var it = vesselAt(ev.clientX, ev.clientY);
      if (!it) {
        var p = overMatte(ev.clientX, ev.clientY);
        toast(p.inside ? 'حط الكأس الأول، وبعدين اسحب المادة جواه' : 'اسحب المادة على كأس على البنش');
        return;
      }
      if (it.mats.length >= 3) { toast('الكأس فيه ٣ مواد — فرّغه الأول'); return; }
      if (it.mats.some(function (x) { return x.f === m.f; })) { toast('المادة دي موجودة بالفعل'); return; }
      it.mats.push(m);
      update();
    }
    document.addEventListener('pointermove', mv);
    document.addEventListener('pointerup', up);
  }

  var toastT = null;
  function toast(msg) {
    var t = $('#benchToast');
    if (!t) {
      t = document.createElement('div'); t.id = 'benchToast';
      document.body.appendChild(t);
    }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  /* ---------- wiring ---------- */
  document.addEventListener('pointerdown', function (e) {
    var gi = e.target.closest ? e.target.closest('#s-bench .gi[data-tool]') : null;
    if (gi) { dragTool(e, gi); return; }
    var chip = e.target.closest ? e.target.closest('#matRow .mchip') : null;
    if (chip) { dragMaterial(e, chip); return; }
  });

  var q = $('#matQ');
  if (q) q.addEventListener('input', function () { renderShelf(q.value); });

  var rst = $('#benchReset');
  if (rst) rst.addEventListener('click', function () {
    items.forEach(function (it) { it.el.remove(); });
    items = []; matte.classList.remove('has'); update();
  });

  matte.classList.remove('has');
  renderShelf('');
  update();
  window.__bench = { items: items, add: addVessel, update: update, findRx: findRx };
})();
