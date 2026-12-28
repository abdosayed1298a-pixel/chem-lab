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
  /* ---------- state ---------- */
  var items = [], seq = 0;

  /* ---------- glass geometry (viewBox 200x240 per vessel) ---------- */
  var GLASS = {
    beaker: {
      body: 'M46,44 L46,206 Q46,220 60,220 L140,220 Q154,220 154,206 L154,44',
      inner: 'M54,50 L54,204 Q54,212 62,212 L138,212 Q146,212 146,204 L146,50',
      rim: [100, 44, 54, 9], top: 62, bottom: 210, halfW: 46, lip: [46, 44]
    },
    conical: {
      body: 'M84,40 L84,118 L44,196 Q38,214 56,216 L144,216 Q162,214 156,196 L116,118 L116,40',
      inner: 'M92,46 L92,120 L52,196 Q50,208 62,208 L138,208 Q150,208 148,196 L108,120 L108,46',
      rim: [100, 40, 16, 5], top: 150, bottom: 206, halfW: 44, lip: [84, 40]
    },
    tube: {
      body: 'M78,30 L78,196 Q78,214 100,214 Q122,214 122,196 L122,30',
      inner: 'M84,36 L84,196 Q84,208 100,208 Q116,208 116,196 L116,36',
      rim: [100, 30, 22, 6], top: 70, bottom: 206, halfW: 16, lip: [78, 30]
    },
    cyl: {
      body: 'M76,34 L76,206 Q76,214 84,214 L116,214 Q124,214 124,206 L124,34',
      inner: 'M82,40 L82,204 Q82,208 88,208 L112,208 Q118,208 118,204 L118,40',
      rim: [100, 34, 24, 6], top: 60, bottom: 206, halfW: 18, lip: [76, 34]
    },
    round: {
      body: 'M88,34 L88,104 A52,52 0 1,0 112,104 L112,34',
      inner: 'M94,40 L94,108 A46,46 0 1,0 106,108 L106,40',
      rim: [100, 34, 12, 4], top: 120, bottom: 208, halfW: 44, lip: [88, 34]
    },
    dish: {
      body: 'M36,150 Q36,214 100,214 Q164,214 164,150',
      inner: 'M44,154 Q44,208 100,208 Q156,208 156,154',
      rim: [100, 150, 64, 10], top: 168, bottom: 206, halfW: 54, lip: [36, 150]
    }
  };
  var GLASS_OF = {
    beaker: 'beaker', conical: 'conical', tube: 'tube', cyl: 'cyl', round: 'round',
    dish: 'dish', flask_distill: 'round', burette: 'cyl', washbottle: 'conical',
    sepfun: 'conical', oven: null, balance: null
  };

  function glassOf(tool) {
    var g = GLASS_OF[tool];
    return g === null ? null : (GLASS[g] || GLASS.beaker);
  }

  /* ---------- materials shelf ---------- */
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

  /* ---------- vessel markup ---------- */
  function vesselHTML(it) {
    var G = it.glass;
    if (!G) {
      return '<img class="bvimg" src="' + esc(it.src) + '" alt="">' +
        '<div class="bvx" title="شيل">×</div><div class="bvn">' + esc(it.name) + '</div>';
    }
    return '' +
      '<div class="liqwrap" style="clip-path:path(\'' + G.inner + ' Z\');-webkit-clip-path:path(\'' + G.inner + ' Z\')">' +
        '<div class="liqinner">' +
          '<svg class="liqsvg" viewBox="0 0 200 240" preserveAspectRatio="none">' +
            '<defs><linearGradient id="lg' + it.id + '" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0" stop-color="#ffffff" stop-opacity=".22"/>' +
              '<stop offset=".18" stop-color="#ffffff" stop-opacity="0"/>' +
              '<stop offset="1" stop-color="#000000" stop-opacity=".28"/>' +
            '</linearGradient></defs>' +
            '<rect class="liqrect" x="0" y="' + G.bottom + '" width="200" height="0" fill="transparent"/>' +
            '<rect class="liqshade" x="0" y="' + G.bottom + '" width="200" height="0" fill="url(#lg' + it.id + ')"/>' +
            '<ellipse class="liqsurf" cx="100" cy="' + G.bottom + '" rx="0" ry="0" fill="transparent"/>' +
            '<path class="liqmen" d="" fill="none" stroke="#eaf7ff" stroke-opacity=".55" stroke-width="1.3"/>' +
            '<g class="pwdr"></g>' +
            '<g class="fx"></g>' +
          '</svg>' +
        '</div>' +
      '</div>' +
      '<div class="refract" style="clip-path:path(\'' + G.body + ' Z\');-webkit-clip-path:path(\'' + G.body + ' Z\')"></div>' +
      '<div class="glasslayer">' +
        '<svg viewBox="0 0 200 240">' +
          '<defs>' +
            '<linearGradient id="gs' + it.id + '" x1="0" y1="0" x2="1" y2="0">' +
              '<stop offset="0" stop-color="#cfe6ff" stop-opacity=".22"/>' +
              '<stop offset=".14" stop-color="#ffffff" stop-opacity=".05"/>' +
              '<stop offset=".5" stop-color="#9fc4e8" stop-opacity=".035"/>' +
              '<stop offset=".88" stop-color="#ffffff" stop-opacity=".08"/>' +
              '<stop offset="1" stop-color="#cfe6ff" stop-opacity=".2"/>' +
            '</linearGradient>' +
            '<linearGradient id="gv' + it.id + '" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0" stop-color="#dff0ff" stop-opacity=".10"/>' +
              '<stop offset=".55" stop-color="#ffffff" stop-opacity=".02"/>' +
              '<stop offset="1" stop-color="#9fc4e8" stop-opacity=".07"/>' +
            '</linearGradient>' +
            '<linearGradient id="hl' + it.id + '" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0" stop-color="#ffffff" stop-opacity=".5"/>' +
              '<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="' + G.body + '" fill="url(#gs' + it.id + ')" stroke="rgba(214,236,255,.45)" stroke-width="1.4"/>' +
          '<path d="' + G.body + '" fill="url(#gv' + it.id + ')"/>' +
          '<path d="' + G.inner + '" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1"/>' +
          '<ellipse cx="' + G.rim[0] + '" cy="' + G.rim[1] + '" rx="' + G.rim[2] + '" ry="' + G.rim[3] + '" fill="none" stroke="rgba(235,250,255,.6)" stroke-width="1.6"/>' +
          '<path d="M' + (G.rim[0] - G.rim[2] * .72) + ',' + (G.rim[1] - 4) + ' a' + (G.rim[2] * .8) + ',' + (G.rim[3] * .8) + ' 0 0 1 ' + (G.rim[2] * 1.1) + ',-2" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.5" stroke-linecap="round"/>' +
          '<path d="M' + (G.rim[0] - G.rim[2] + 12) + ',' + (G.rim[1] + 14) + ' L' + (G.rim[0] - G.rim[2] + 12) + ',' + (G.bottom - 18) + '" stroke="url(#hl' + it.id + ')" stroke-width="2.6" opacity=".45" stroke-linecap="round"/>' +
          '<circle class="bvlip" cx="' + G.lip[0] + '" cy="' + G.lip[1] + '" r="1.5" fill="none"/>' +
        '</svg>' +
      '</div>' +
      '<div class="bvx" title="شيل">×</div>' +
      '<div class="bvn">' + esc(it.name) + '</div>' +
      '<div class="bvpour" title="سكب">سكب</div>';
  }

  function blend(mats) {
    if (mats.length === 1) return mats[0].c;
    var sum = [0, 0, 0];
    mats.forEach(function (m) {
      var h = m.c.replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      sum[0] += parseInt(h.substr(0, 2), 16); sum[1] += parseInt(h.substr(2, 2), 16); sum[2] += parseInt(h.substr(4, 2), 16);
    });
    return 'rgb(' + sum.map(function (v) { return Math.round(v / mats.length); }).join(',') + ')';
  }

  function granules(color, G, wet) {
    var light = '#ffffff', dark = 'rgba(0,0,0,.35)';
    var out = '';
    var seed = 13;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var top = G.bottom - 34;
    out += '<path d="M' + (G.rim[0] - G.halfW + 6) + ',' + G.bottom + ' Q' + (G.rim[0] - G.halfW + 10) + ',' + (top + 8) + ' ' + G.rim[0] + ',' + top +
      ' Q' + (G.rim[0] + G.halfW - 10) + ',' + (top + 8) + ' ' + (G.rim[0] + G.halfW - 6) + ',' + G.bottom + ' Z" fill="' + color + '" opacity="' + (wet ? 0.9 : 0.82) + '"/>';
    for (var i = 0; i < 220; i++) {
      var x = (G.rim[0] - G.halfW + 8) + rnd() * (G.halfW * 2 - 16);
      var span = 1 - Math.abs(x - G.rim[0]) / G.halfW;
      var yTop = top + (1 - span) * 20;
      var y = yTop + Math.pow(rnd(), .75) * (G.bottom - 4 - yTop);
      var r = 0.7 + rnd() * (wet ? 2.4 : 1.9);
      var sh = rnd();
      out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' +
        (sh < .12 ? light : (sh < .7 ? color : dark)) + '" opacity="' + (wet ? .82 : .9) + '"/>';
    }
    if (wet) out += '<ellipse cx="' + G.rim[0] + '" cy="' + (top + 8) + '" rx="' + (G.halfW * .7) + '" ry="6" fill="#8ec5ff" opacity=".24"/>';
    return out;
  }

  /* ---------- paint: liquid level / powder / effects ---------- */
  function paint(it) {
    var el = it.el, G = it.glass;
    if (el) el.classList.toggle('has', !!(it.mats && it.mats.length));
    if (!G) return;
    var svg = el.querySelector('.liqsvg');
    if (!svg) return;
    var rect = svg.querySelector('.liqrect'), shade = svg.querySelector('.liqshade');
    var surf = svg.querySelector('.liqsurf'), men = svg.querySelector('.liqmen');
    var pwdr = svg.querySelector('.pwdr');
    var c = it.mats.length ? (it.resultColor || blend(it.mats)) : 'transparent';
    var solid = it.mats.length && !it.rx && it.mats.every(function (m) { return /صلب/.test(m.st || ''); });
    var gas = it.mats.length && it.mats.every(function (m) { return /غاز/.test(m.st || ''); });

    if (!it.mats.length) {
      rect.setAttribute('fill', 'transparent'); rect.setAttribute('height', '0');
      shade.setAttribute('height', '0');
      surf.setAttribute('fill', 'transparent'); surf.setAttribute('rx', '0'); surf.setAttribute('ry', '0');
      men.setAttribute('d', '');
      pwdr.innerHTML = '';
      return;
    }
    if (solid) {
      rect.setAttribute('fill', 'transparent'); rect.setAttribute('height', '0');
      shade.setAttribute('height', '0');
      surf.setAttribute('fill', 'transparent'); surf.setAttribute('rx', '0'); surf.setAttribute('ry', '0');
      men.setAttribute('d', '');
      pwdr.innerHTML = granules(c, G, it.wet);
      return;
    }
    pwdr.innerHTML = '';
    var level = it.level != null ? it.level : (G.top + (G.bottom - G.top) * 0.45);
    var h = Math.max(0, G.bottom - level);
    rect.setAttribute('y', level); rect.setAttribute('height', h); rect.setAttribute('fill', c);
    rect.setAttribute('opacity', gas ? '.42' : '.92');
    shade.setAttribute('y', level); shade.setAttribute('height', h);
    surf.setAttribute('cy', level); surf.setAttribute('rx', G.halfW - 2); surf.setAttribute('ry', 5);
    surf.setAttribute('fill', gas ? 'transparent' : 'rgba(235,248,255,.55)');
    men.setAttribute('d', gas ? '' : 'M' + (G.rim[0] - G.halfW + 2) + ',' + level + ' q' + (G.halfW - 2) + ',7 ' + ((G.halfW - 2) * 2) + ',0');
    var fx = svg.querySelector('.fx');
    fx.innerHTML = '';
    if (it.effects && it.effects.indexOf('bub') >= 0) {
      var b = '';
      for (var i = 0; i < 12; i++) {
        var bx = (G.rim[0] - G.halfW + 8) + ((i * 37) % (G.halfW * 2 - 16));
        b += '<circle cx="' + bx + '" cy="' + (level + 8 + (i % 5) * 6) + '" r="' + (1.4 + (i % 3) * .7) + '" fill="#ffffff" opacity=".55">' +
          '<animate attributeName="cy" values="' + (G.bottom - 6) + ';' + (level + 2) + '" dur="' + (1.1 + (i % 4) * .25) + 's" repeatCount="indefinite"/>' +
          '<animate attributeName="opacity" values="0;.7;0" dur="' + (1.1 + (i % 4) * .25) + 's" repeatCount="indefinite"/></circle>';
      }
      fx.innerHTML = b;
    }
  }


  /* ---------- tilt / pour ---------- */
  function setTilt(it, deg) {
    it.tilt = deg;
    it.el.style.transform = 'translate(-50%,-92%) scale(var(--s)) rotate(' + deg + 'deg)';
    var inner = it.el.querySelector('.liqinner');
    if (inner) inner.style.transform = 'rotate(' + (-deg) + 'deg)';
    var pb = it.el.querySelector('.bvpour');
    if (pb) pb.style.transform = 'translateX(-50%) scale(calc(1/var(--s))) rotate(' + (-deg) + 'deg)';
    var nm = it.el.querySelector('.bvn');
    if (nm) nm.style.transform = 'translateX(-50%) scale(calc(1/var(--s))) rotate(' + (-deg) + 'deg)';
  }
  function easeInOut(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function tween(dur, fn) {
    return new Promise(function (res) {
      var t0 = performance.now();
      (function step(t) {
        var k = Math.min(1, (t - t0) / dur);
        fn(k);
        k < 1 ? requestAnimationFrame(step) : res();
      })(t0);
    });
  }
  async function pourVessel(it) {
    if (!it.glass || !it.mats.length || it.pouring) return;
    var liquid = it.mats.some(function (m) { return /سائل|محلول/.test(m.st || ''); }) || !!it.rx;
    if (!liquid) { toast('مفيش سائل في ' + it.name + ' يتسكب'); return; }
    it.pouring = true;
    it.el.classList.add('pouring');
    var start = it.level != null ? it.level : (it.glass.top + (it.glass.bottom - it.glass.top) * 0.45);
    await tween(620, function (k) { setTilt(it, -40 * easeInOut(k)); });
    var stream = document.createElement('div');
    stream.className = 'benchstream';
    var mr = matte.getBoundingClientRect();
    var lipEl = it.el.querySelector('.bvlip');
    var lip = lipEl ? lipEl.getBoundingClientRect() : it.el.getBoundingClientRect();
    stream.style.left = (lip.left + lip.width / 2 - mr.left) + 'px';
    stream.style.top = (lip.top + lip.height / 2 - mr.top) + 'px';
    stream.style.height = '0px';
    matte.appendChild(stream);
    var pud = document.createElement('div');
    pud.className = 'benchpuddle';
    pud.style.left = stream.style.left;
    matte.appendChild(pud);
    var floor = mr.height - 26;
    await tween(880, function (k) {
      var lv = start + (it.glass.bottom - start) * 0.55 * k;
      it.level = lv;
      paint(it);
      stream.style.height = Math.max(0, (floor - parseFloat(stream.style.top)) * Math.min(1, k * 1.3)) + 'px';
      pud.style.transform = 'translateX(-50%) scaleX(' + (0.1 + k * 0.9) + ')';
    });
    stream.remove();
    await tween(420, function (k) { pud.style.opacity = String(1 - k); });
    pud.remove();
    await tween(520, function (k) { setTilt(it, -40 * (1 - easeInOut(k))); });
    setTilt(it, 0);
    it.el.classList.remove('pouring');
    it.pouring = false;
  }

  function addVessel(tool, name, src, x, y) {
    var it = { id: 'v' + (++seq), tool: tool, name: name, src: src, mats: [], resultColor: null,
               x: x, y: y, glass: glassOf(tool), level: null, effects: [], wet: false, tilt: 0 };
    var el = document.createElement('div');
    el.className = 'bv';
    el.setAttribute('data-id', it.id);
    el.innerHTML = vesselHTML(it);
    el.style.left = Math.max(40, Math.min(matte.clientWidth - 40, x)) + 'px';
    el.style.top = Math.max(60, Math.min(matte.clientHeight - 20, y)) + 'px';
    matte.appendChild(el);
    it.el = el;
    var pb = el.querySelector('.bvpour');
    if (pb) pb.addEventListener('click', function (e) { e.stopPropagation(); pourVessel(it); });
    items.push(it);
    matte.classList.add('has');
    el.addEventListener('pointerdown', function (e) {
      if (e.target.classList.contains('bvpour')) { e.stopPropagation(); pourVessel(it); return; }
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
        var dx = ev.clientX - sx;
        it.el.style.left = Math.max(40, Math.min(matte.clientWidth - 40, ox + dx)) + 'px';
        it.el.style.top = Math.max(60, Math.min(matte.clientHeight - 20, oy + ev.clientY - sy)) + 'px';
        setTilt(it, Math.max(-13, Math.min(13, dx * 0.22)));
      }
      function up() {
        document.removeEventListener('pointermove', mv);
        document.removeEventListener('pointerup', up);
        it.el.classList.remove('drag');
        setTilt(it, 0);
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
    it.effects = [];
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
    it.effects = eff;
    it.level = null;                 // a reaction turns the contents into a solution
    paint(it);
    if (hud) {
      hud.innerHTML = '<div class="eqh-l">التفاعل: ' + esc(rx.t || '') + '</div>' +
        '<div class="eqh-e eq-react"><div class="rxeq">' + rx.eq + '</div>' +
        '<div class="rxobs">' + esc(rx.obs || '') + '</div>' +
        (rx.cond ? '<div class="rxcond">الظروف: ' + esc(rx.cond) + '</div>' : '') +
        (rx.note ? '<div class="rxnote">' + esc(rx.note) + '</div>' : '') +
        '</div>';
    }
    var lw = it.el.querySelector('.liqwrap');
    if (lw) {
      lw.classList.add('burst');
      setTimeout(function () { lw.classList.remove('burst'); }, 900);
    }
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
      var liquidPresent = it.mats.some(function (x) { return /سائل|محلول/.test(x.st || ''); });
      if (liquidPresent) it.wet = true;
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
