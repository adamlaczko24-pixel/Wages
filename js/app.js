/* Používateľské rozhranie mzdovej kalkulačky. */
(function () {
  'use strict';
  var E = window.WageEngine;
  var YEARS = E.YEARS;
  // Krajiny (bez ohľadu na rok) zoradené podľa názvu
  var CC = [];
  Object.keys(E.COUNTRIES).forEach(function (k) { var c = E.COUNTRIES[k].country; if (CC.indexOf(c) < 0) CC.push(c); });
  function cname(cc) { return (E.COUNTRIES[cc] || E.COUNTRIES[codeFor(cc, 2025)] || {}).cname || cc; }
  CC.sort(function (a, b) { return cname(a).localeCompare(cname(b), 'sk'); });
  function codeFor(cc, y) { var c = cc + (y === 2025 ? '' : '-' + y); return E.COUNTRIES[c] ? c : null; }
  function presetFor(list, y) { return list.map(function (cc) { return codeFor(cc, y); }).filter(Boolean); }
  var PRESETS = {
    v4: function (y) { return presetFor(['SK', 'CZ', 'HU', 'PL', 'AT'], y); },
    nordic: function (y) { return presetFor(['DK', 'SE', 'NO', 'FI', 'IS'], y); },
    sk: function () { return presetFor(['SK'], 2014).concat(presetFor(['SK'], 2024), presetFor(['SK'], 2025), presetFor(['SK'], 2026)); },
    all: function (y) { return presetFor(CC, y); },
    none: function () { return []; }
  };
  var SERIES = 8;
  var $ = function (id) { return document.getElementById(id); };

  var selected = ['SK', 'SK-2024', 'CZ', 'AT', 'HU', 'PL'];

  // ---------- prepočty mien ----------
  function pppFactor(m) { return m.aw / m.awPPP; }           // národná mena za 1 USD PPP
  function fxEUR(m) { return m.perUSD / m.eurUSD; }          // národná mena za 1 EUR (kurz daného roka)
  function state() {
    return {
      mode: document.querySelector('input[name=mode]:checked').value,
      mult: parseFloat($('awMult').value) || 0,
      nominal: parseFloat($('nominal').value) || 0,
      conv: $('conv').value,
      period: $('period').value,
      display: $('display').value,
      sortBy: $('sortBy').value,
      curve: $('curveMetric').value,
      range: parseFloat($('curveRange').value) || 3,
      diff: $('diffMode').value,
      year: presetYear()
    };
  }
  function earnFor(m, s) {
    if (s.mode === 'aw') return m.aw * s.mult;
    var eurYear = s.nominal * (s.period === 'month' ? 12 : 1);
    if (s.conv === 'fx') return eurYear * fxEUR(m);
    var sk = E.COUNTRIES[codeFor('SK', m.year)] || E.COUNTRIES.SK;   // kúpna sila eura na Slovensku v tom istom roku
    return eurYear / pppFactor(sk) * pppFactor(m);
  }
  function disp(v, m, s) {
    var x = v;
    if (s.display === 'eur') x = v / fxEUR(m);
    else if (s.display === 'ppp') x = v / pppFactor(m);
    return s.period === 'month' ? x / 12 : x;
  }
  function unit(m, s) { return s.display === 'eur' ? '€' : s.display === 'ppp' ? 'USD PPP' : m.currency; }
  var nf0 = new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 0 });
  var nf1 = new Intl.NumberFormat('sk-SK', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function money(v, m, s) { var x = disp(v, m, s); return nf0.format(Math.round(x) === 0 ? 0 : x) + ' ' + unit(m, s); }
  // Suma so znamienkom z pohľadu zamestnanca: sign = '−' (zrážka) alebo '+' (príjem); záporná hodnota otočí znamienko.
  function signed(v, m, s, sign) {
    var x = disp(v, m, s);
    if (Math.abs(x) < 0.5) return money(0, m, s);
    var neg = x < 0;
    var sg = sign === '−' ? (neg ? '+' : '−') : (neg ? '−' : '+');
    return sg + money(Math.abs(v), m, s);
  }
  function pct(v) { return nf1.format(v * 100) + ' %'; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // Farba patrí krajine: pridelený slot sa nemení, kým krajina zostáva v grafe.
  var slotOf = {};
  function assignSlots(codes) {
    Object.keys(slotOf).forEach(function (c) { if (codes.indexOf(c) < 0) delete slotOf[c]; });
    codes.forEach(function (c) {
      if (slotOf[c] != null) return;
      var used = Object.keys(slotOf).map(function (k) { return slotOf[k]; });
      for (var i = 0; i < SERIES; i++) if (used.indexOf(i) < 0) { slotOf[c] = i; break; }
    });
  }
  function colorOf(code) { return 'var(--series-' + ((slotOf[code] || 0) + 1) + ')'; }

  // ---------- výber krajín ----------
  // Mriežka krajina × rok: každý rok je samostatné zaškrtávacie políčko
  function buildCountryList() {
    var html = CC.map(function (cc) {
        return '<div class="cl-row"><span class="cl-name">' + esc(cname(cc)) + '</span>' + YEARS.map(function (y) {
          var c = codeFor(cc, y);
          if (!c) return '<span class="cl-na" title="Model pre tento rok nie je k dispozícii"></span>';
          return '<label class="cl-y" title="' + esc(cname(cc) + ' ' + y) + '"><input type="checkbox" value="' + c + '"' + (selected.indexOf(c) >= 0 ? ' checked' : '') + ' aria-label="' + esc(cname(cc) + ' ' + y) + '">' + y + '</label>';
        }).join('') + '</div>';
      }).join('');
    $('countryList').innerHTML = html;
  }
  $('countryList').addEventListener('change', function (e) {
    var c = e.target.value;
    if (e.target.checked) { if (selected.indexOf(c) < 0) selected.push(c); }
    else selected = selected.filter(function (x) { return x !== c; });
    render();
  });
  function presetYear() { return parseInt($('yearSel').value, 10) || 2025; }
  document.querySelectorAll('[data-preset]').forEach(function (b) {
    b.addEventListener('click', function () { selected = PRESETS[b.dataset.preset](presetYear()); buildCountryList(); render(); });
  });
  // Prepnutie roka: vybrané krajiny sa presunú na zvolený rok (ak pre ne model existuje)
  $('yearSel').addEventListener('change', function () {
    var y = presetYear(), out = [];
    selected.forEach(function (c) {
      var n = codeFor(E.COUNTRIES[c].country, y) || c;
      if (out.indexOf(n) < 0) out.push(n);
    });
    selected = out; buildCountryList(); render();
  });

  // ---------- výpočet ----------
  function results(s) {
    var rows = selected.map(function (c) {
      var m = E.COUNTRIES[c];
      var r = E.compute(m, earnFor(m, s));
      r.code = c; r.model = m;
      return r;
    });
    if (s.sortBy) rows.sort(function (a, b) { return s.sortBy === 'net' || s.sortBy === 'labourCost' ? disp(b[s.sortBy], b.model, s) - disp(a[s.sortBy], a.model, s) : b[s.sortBy] - a[s.sortBy]; });
    return rows;
  }

  // ---------- rozdiel oproti referencii ----------
  // 'year': rovnaká krajina, najbližší skorší vybraný rok; 'first': prvá vybraná krajina
  function refOf(code, s) {
    if (s.diff === 'first') return selected.length && selected[0] !== code ? selected[0] : null;
    if (s.diff !== 'year') return null;
    var m = E.COUNTRIES[code], best = null;
    selected.forEach(function (c) {
      var o = E.COUNTRIES[c];
      if (o.country === m.country && o.year < m.year && (!best || o.year > E.COUNTRIES[best].year)) best = c;
    });
    return best;
  }

  // ---------- definícia riadkov tabuľky (tabuľka aj export) ----------
  function tableSpec(s) {
    var per = s.period === 'month' ? 'mesačne' : 'ročne';
    var M = function (k) { return function (r) { return r[k]; }; };
    return [
      { g: 'Mzda (' + per + ')' },
      { cls: 'key', label: 'Hrubá mzda', t: 'money', f: M('gross') },
      { cls: 'sub', label: 'násobok priemernej mzdy', t: 'aw', f: M('pctAW') },
      { cls: 'sub', label: 'priemerná mzda krajiny', t: 'money', f: M('aw') },
      { g: 'Zamestnanec' },
      { label: 'Odvody zamestnanca', t: 'money', sign: '−', f: M('eeSSC') },
      { label: 'Daň z príjmu', t: 'money', sign: '−', f: M('incomeTax') },
      { cls: 'sub', label: 'z toho štátna (vrátane kreditov)', t: 'money', f: M('cgTax') },
      { cls: 'sub', label: 'z toho miestna / regionálna', t: 'money', f: M('localTax') },
      { label: 'Dávky (cash transfers)', t: 'money', sign: '+', f: M('cash') },
      { cls: 'key', label: 'Čistá mzda', t: 'money', f: M('net'), sort: 'net' },
      { g: 'Zamestnávateľ' },
      { label: 'Odvody zamestnávateľa a mzdové dane', t: 'money', sign: '+', f: M('erSSC') },
      { cls: 'key', label: 'Celková cena práce', t: 'money', f: M('labourCost'), sort: 'labourCost' },
      { cls: 'sub', label: 'čistá mzda / cena práce', t: 'pct', f: function (r) { return r.net / r.labourCost; } },
      { g: 'Sadzby' },
      { label: 'Priemerná sadzba dane z príjmu', t: 'pct', f: M('avgIncomeTax') },
      { label: 'Odvody zamestnanca / hrubá mzda', t: 'pct', f: M('avgEeSSC') },
      { cls: 'rate', label: 'Efektívne zdanenie zamestnanca', t: 'pct', f: M('effectiveRate'), sort: 'effectiveRate' },
      { cls: 'rate', label: 'Daňový klin', t: 'pct', f: M('taxWedge'), sort: 'taxWedge' },
      { cls: 'rate', label: 'ERM – efektívna hraničná sadzba', t: 'pct', f: M('marginalTaxWedge'), sort: 'marginalTaxWedge' },
      { label: 'Hraničná sadzba zamestnanca', t: 'pct', f: M('marginalNetRate') }
    ];
  }
  var nfd = new Intl.NumberFormat('sk-SK', { signDisplay: 'exceptZero', maximumFractionDigits: 0 });
  var nfd1 = new Intl.NumberFormat('sk-SK', { signDisplay: 'exceptZero', minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function deltaHtml(row, r, ref, s) {
    if (!ref || row.t === 'aw') return '';
    var a = row.f(r), b = row.f(ref), txt, d;
    if (row.t === 'pct') { d = (a - b) * 100; if (Math.abs(d) < 0.05) d = 0; txt = nfd1.format(d) + ' p. b.'; }
    else {
      if (unit(r.model, s) !== unit(ref.model, s)) return '';
      d = (disp(a, r.model, s) - disp(b, ref.model, s)) * (row.sign === '−' ? -1 : 1); if (Math.abs(d) < 0.5) d = 0;
      txt = nfd.format(d) + ' ' + unit(r.model, s);
    }
    return '<span class="delta">' + (d === 0 ? '±0' : txt.replace('-', '−')) + '</span>';
  }

  // ---------- tabuľka porovnania ----------
  function renderTable(rows, s) {
    if (!rows.length) { $('compare').innerHTML = '<tbody><tr><td>Vyberte aspoň jednu krajinu.</td></tr></tbody>'; return; }
    var byCode = {}; rows.forEach(function (r) { byCode[r.code] = r; });
    var refs = rows.map(function (r) { var c = refOf(r.code, s); return c ? byCode[c] : null; });
    var head = '<thead><tr><th></th>' + rows.map(function (r, i) {
      return '<th>' + (s.sortBy ? '<span class="rank">' + (i + 1) + '.</span> ' : '') + '<a href="#det-' + r.code + '" data-open="' + r.code + '">' + esc(r.model.name) + '</a>' +
        (refs[i] ? '<span class="vs">rozdiel oproti ' + esc(refs[i].model.name) + '</span>' : '') + '</th>';
    }).join('') + '</tr></thead>';
    var body = '<tbody>' + tableSpec(s).map(function (row) {
      if (row.g) return '<tr class="group"><td colspan="' + (rows.length + 1) + '">' + row.g + '</td></tr>';
      var label = row.sort ? '<button type="button" class="sortlink' + (s.sortBy === row.sort ? ' on' : '') + '" data-sort="' + row.sort + '" title="Zoradiť krajiny podľa tohto riadku">' + row.label + '</button>' : row.label;
      return '<tr class="' + (row.cls || '') + '"><td>' + label + '</td>' + rows.map(function (r, i) {
        var v = row.f(r);
        var txt = row.t === 'pct' ? pct(v) : row.t === 'aw' ? nf0.format(v * 100) + ' %' : row.sign ? signed(v, r.model, s, row.sign) : money(v, r.model, s);
        return '<td>' + txt + deltaHtml(row, r, refs[i], s) + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody>';
    $('compare').innerHTML = head + body;
  }
  $('compare').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sort]');
    if (b) { $('sortBy').value = $('sortBy').value === b.dataset.sort ? '' : b.dataset.sort; render(); }
  });
  $('compare').addEventListener('click', function (e) {
    var a = e.target.closest('[data-open]');
    if (!a) return;
    var d = $('det-' + a.dataset.open);
    if (d) d.open = true;
  });

  // ---------- tooltip ----------
  var tip = $('tooltip');
  function showTip(html, ev) {
    tip.innerHTML = html; tip.hidden = false;
    var x = ev.clientX + 14, y = ev.clientY + 14;
    var w = tip.offsetWidth, h = tip.offsetHeight;
    if (x + w > window.innerWidth - 8) x = ev.clientX - w - 14;
    if (y + h > window.innerHeight - 8) y = ev.clientY - h - 14;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function hideTip() { tip.hidden = true; }

  // ---------- graf: štruktúra ceny práce ----------
  var STACK = [
    { key: 'net', label: 'Čistá mzda', color: 'var(--series-1)' },
    { key: 'tax', label: 'Daň z príjmu (po dávkach)', color: 'var(--series-2)' },
    { key: 'ee', label: 'Odvody zamestnanca', color: 'var(--series-3)' },
    { key: 'er', label: 'Odvody zamestnávateľa a mzdové dane', color: 'var(--series-4)' }
  ];
  $('legendStack').innerHTML = STACK.map(function (k) { return '<span><span class="sw" style="background:' + k.color + '"></span>' + k.label + '</span>'; }).join('');
  function renderStack(rows, s) {
    var el = $('stackChart');
    if (!rows.length) { el.innerHTML = ''; return; }
    var W = 900, labelW = 120, valW = 70, rowH = 26, gap = 10, top = 6;
    var H = top + rows.length * (rowH + gap) + 24;
    var plotW = W - labelW - valW;
    var maxTot = Math.max(1, Math.max.apply(null, rows.map(function (r) {
      return (Math.max(0, r.net) + Math.max(0, r.incomeTax - r.cash) + r.eeSSC + r.erSSC) / r.labourCost;
    })));
    var sx = function (v) { return v / maxTot * plotW; };
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Štruktúra ceny práce podľa krajín">';
    [0, 0.25, 0.5, 0.75, 1].forEach(function (t) {
      var x = labelW + sx(t);
      svg += '<line class="gridline" x1="' + x + '" x2="' + x + '" y1="' + top + '" y2="' + (H - 20) + '"/>' +
        '<text x="' + x + '" y="' + (H - 6) + '" text-anchor="middle">' + (t * 100) + ' %</text>';
    });
    rows.forEach(function (r, i) {
      var y = top + i * (rowH + gap);
      var lc = r.labourCost || 1;
      var parts = { net: Math.max(0, r.net) / lc, tax: Math.max(0, r.incomeTax - r.cash) / lc, ee: r.eeSSC / lc, er: r.erSSC / lc };
      svg += '<text class="lbl" x="' + (labelW - 8) + '" y="' + (y + rowH / 2 + 4) + '" text-anchor="end">' + esc(r.model.name) + '</text>';
      var x = labelW;
      var visible = STACK.filter(function (k) { return parts[k.key] > 0.0005; });
      visible.forEach(function (k, j) {
        var w = sx(parts[k.key]);
        var gw = j < visible.length - 1 ? Math.max(0, w - 2) : w;   // 2px medzera medzi segmentmi
        var rx = j === visible.length - 1 ? 4 : 0;
        svg += '<rect data-i="' + i + '" x="' + x + '" y="' + y + '" width="' + gw + '" height="' + rowH + '" fill="' + k.color + '"' + (rx ? ' rx="4"' : '') + '/>';
        if (rx && gw > 8) svg += '<rect data-i="' + i + '" x="' + x + '" y="' + y + '" width="' + Math.min(gw, 4) + '" height="' + rowH + '" fill="' + k.color + '"/>';
        x += w;
      });
      svg += '<text class="lbl" x="' + (W - valW + 6) + '" y="' + (y + rowH / 2 + 4) + '">' + pct(r.taxWedge) + '</text>';
      svg += '<rect data-i="' + i + '" x="0" y="' + (y - gap / 2) + '" width="' + W + '" height="' + (rowH + gap) + '" fill="transparent"/>';
    });
    svg += '</svg>';
    el.innerHTML = svg;
    el.onmousemove = function (ev) {
      var t = ev.target.closest('[data-i]');
      if (!t) return hideTip();
      var r = rows[+t.dataset.i];
      showTip('<div class="tt-head">' + esc(r.model.name) + '</div>' +
        '<div class="tt-row"><span>Čistá mzda</span><span>' + pct(r.net / r.labourCost) + '</span></div>' +
        '<div class="tt-row"><span>Daň z príjmu − dávky</span><span>' + pct((r.incomeTax - r.cash) / r.labourCost) + '</span></div>' +
        '<div class="tt-row"><span>Odvody zamestnanca</span><span>' + pct(r.eeSSC / r.labourCost) + '</span></div>' +
        '<div class="tt-row"><span>Odvody zamestnávateľa</span><span>' + pct(r.erSSC / r.labourCost) + '</span></div>' +
        '<div class="tt-row"><span><b>Daňový klin</b></span><span><b>' + pct(r.taxWedge) + '</b></span></div>', ev);
    };
    el.onmouseleave = hideTip;
  }

  // ---------- graf: priebeh podľa výšky mzdy ----------
  // Body na osi X: od 0,05 do max, ~240 bodov (jemnejší krok pri menšom rozsahu).
  var XS = [], xsMax = 0;
  function setRange(max) {
    if (max === xsMax) return;
    xsMax = max; XS = [];
    var lo = max <= 3 ? 0.25 : 0.1, n = 240;
    for (var i = 0; i <= n; i++) XS.push(+(lo + (max - lo) * i / n).toFixed(4));
  }
  var curveCache = {};
  function curveData(code, metric) {
    var k = code + '|' + metric + '|' + xsMax;
    if (!curveCache[k]) {
      var m = E.COUNTRIES[code];
      curveCache[k] = XS.map(function (x) { return E.compute(m, m.aw * x)[metric]; });
    }
    return curveCache[k];
  }
  function renderCurve(s, cur) {
    var el = $('curveChart');
    var codes = selected.slice(0, SERIES);
    assignSlots(codes);
    var want = s.range;
    if (cur != null && cur > want) want = [3, 5, 10, 20, 50].filter(function (r) { return r >= cur; })[0] || Math.ceil(cur);
    setRange(want);
    $('legendCurve').innerHTML = codes.map(function (c) { return '<span><span class="sw" style="background:' + colorOf(c) + '"></span>' + esc(E.COUNTRIES[c].name) + '</span>'; }).join('');
    if (!codes.length) { el.innerHTML = ''; return; }
    var W = 900, H = 360, L = 48, R = 16, T = 10, B = 34;
    var diff = s.diff && s.diff !== '';
    var refs = codes.map(function (c) { return refOf(c, s); });
    if (diff) L = 70;
    if (diff) {
      codes = codes.filter(function (c, i) { return refs[i]; });
      refs = refs.filter(Boolean);
      $('legendCurve').innerHTML = codes.length ? codes.map(function (c, i) { return '<span><span class="sw" style="background:' + colorOf(c) + '"></span>' + esc(E.COUNTRIES[c].name) + ' − ' + esc(E.COUNTRIES[refs[i]].name) + '</span>'; }).join('') :
        '<span>Na zobrazenie rozdielu vyberte tú istú krajinu vo viacerých rokoch' + (s.diff === 'first' ? ' alebo aspoň dve krajiny' : '') + '.</span>';
      if (!codes.length) { el.innerHTML = ''; return; }
    }
    var data = codes.map(function (c, i) {
      var d = curveData(c, s.curve);
      if (!diff) return d;
      var r = curveData(refs[i], s.curve);
      return d.map(function (y, j) { return y - r[j]; });
    });
    var lo = diff ? 0 : 0, hi = diff ? 0 : 0.6;
    data.forEach(function (d) { d.forEach(function (y) { if (y > hi) hi = y; if (y < lo) lo = y; }); });
    var span = hi - lo, step = !diff || span > 0.4 ? 0.1 : span > 0.2 ? 0.05 : span > 0.08 ? 0.02 : 0.01;
    if (diff && span < 0.02) { hi = Math.max(hi, 0.01); lo = Math.min(lo, -0.01); }
    hi = Math.min(1, Math.ceil(hi / step - 1e-9) * step); lo = Math.max(-0.5, Math.floor(lo / step + 1e-9) * step);
    var sx = function (x) { return L + (x - XS[0]) / (XS[XS.length - 1] - XS[0]) * (W - L - R); };
    var sy = function (y) { return T + (hi - Math.max(lo, Math.min(hi, y))) / (hi - lo) * (H - T - B); };
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Priebeh ukazovateľa podľa násobku priemernej mzdy">';
    for (var g = lo; g <= hi + 1e-9; g += step) {
      svg += '<line class="' + (diff && Math.abs(g) < 1e-9 ? 'axis' : 'gridline') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + sy(g) + '" y2="' + sy(g) + '"/>' +
        '<text x="' + (L - 6) + '" y="' + (sy(g) + 4) + '" text-anchor="end">' + (diff ? nfd.format(Math.round(g * 100)).replace('-', '−') + ' p. b.' : Math.round(g * 100) + ' %') + '</text>';
    }
    var tickStep = xsMax <= 3 ? 0.5 : xsMax <= 5 ? 1 : xsMax <= 10 ? 1 : xsMax <= 20 ? 2 : 5;
    var ticks = []; for (var tx = tickStep; tx <= xsMax + 1e-9; tx += tickStep) ticks.push(+tx.toFixed(2));
    ticks.forEach(function (x) {
      svg += '<text x="' + sx(x) + '" y="' + (H - 12) + '" text-anchor="middle">' + nf1.format(x).replace(',0', '') + '×</text>';
    });
    svg += '<line class="axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B) + '" y2="' + (H - B) + '"/>';
    if (cur != null && cur >= XS[0] && cur <= XS[XS.length - 1]) {
      svg += '<line class="now" x1="' + sx(cur) + '" x2="' + sx(cur) + '" y1="' + T + '" y2="' + (H - B) + '"/>';
    }
    data.forEach(function (d, i) {
      var path = d.map(function (y, j) { return (j ? 'L' : 'M') + sx(XS[j]).toFixed(1) + ' ' + sy(y).toFixed(1); }).join('');
      svg += '<path d="' + path + '" fill="none" stroke="' + colorOf(codes[i]) + '" stroke-width="2" stroke-linejoin="round"/>';
    });
    svg += '<g id="crossG"></g><rect id="hit" x="' + L + '" y="' + T + '" width="' + (W - L - R) + '" height="' + (H - T - B) + '" fill="transparent"/></svg>';
    el.innerHTML = svg;
    var svgEl = el.querySelector('svg');
    el.onmousemove = function (ev) {
      var pt = svgEl.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      var p = pt.matrixTransform(svgEl.getScreenCTM().inverse());
      if (p.x < L || p.x > W - R) { hideTip(); el.querySelector('#crossG').innerHTML = ''; return; }
      var j = Math.round((p.x - L) / (W - L - R) * (XS.length - 1));
      j = Math.max(0, Math.min(XS.length - 1, j));
      var cg = '<line class="cross" x1="' + sx(XS[j]) + '" x2="' + sx(XS[j]) + '" y1="' + T + '" y2="' + (H - B) + '"/>';
      var order = codes.map(function (c, i) { return { c: c, y: data[i][j] }; }).sort(function (a, b) { return b.y - a.y; });
      codes.forEach(function (c, i) {
        cg += '<circle cx="' + sx(XS[j]) + '" cy="' + sy(data[i][j]) + '" r="4.5" fill="' + colorOf(c) + '" stroke="var(--surface-1)" stroke-width="2"/>';
      });
      el.querySelector('#crossG').innerHTML = cg;
      showTip('<div class="tt-head">' + nf1.format(XS[j]) + '× priemernej mzdy</div>' + order.map(function (o) {
        return '<div class="tt-row"><span><span class="sw" style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;background:' + colorOf(o.c) + '"></span>' + esc(E.COUNTRIES[o.c].name) + '</span><span>' + (diff ? nfd1.format(o.y * 100) + ' p. b.' : pct(o.y)) + '</span></div>';
      }).join(''), ev);
    };
    el.onmouseleave = function () { hideTip(); var g2 = el.querySelector('#crossG'); if (g2) g2.innerHTML = ''; };
  }

  // ---------- podrobný rozpis ----------
  function renderDetails(rows, s) {
    var open = {};
    document.querySelectorAll('details.country, details.bands').forEach(function (d) { if (d.open) open[d.id] = true; });
    $('details').innerHTML = rows.map(function (r) {
      var m = r.model, d = r.detail;
      var M = function (v) { return money(v, m, s); };
      var tr = function (cls, label, val) { return '<tr class="' + cls + '"><td>' + esc(label) + '</td><td class="n">' + val + '</td></tr>'; };
      var list = function (items, sign) { return (items || []).filter(function (it) { return Math.abs(it[1]) > 0.005; }).map(function (it) { return tr('s', it[0], sign ? signed(it[1], m, s, sign) : M(it[1])); }).join(''); };
      var h = '<table class="breakdown"><tbody>' +
        tr('t', 'Hrubá mzda', M(r.gross)) +
        tr('h', 'Daň z príjmu', '') +
        list(d.ded, '−') +
        tr('', 'Základ dane', M(d.taxBase)) +
        tr('', 'Daň pred zľavami', M(d.grossTax)) +
        list(d.credits, '−') +
        (d.cgTaxParts ? list(d.cgTaxParts) : '') +
        tr('', 'Štátna daň z príjmu (po zľavách)', M(r.cgTax)) +
        list(d.local) +
        tr('t', 'Daň z príjmu spolu', M(r.incomeTax)) +
        tr('h', 'Odvody zamestnanca', '') +
        list(d.ee) +
        tr('t', 'Odvody zamestnanca spolu', M(r.eeSSC)) +
        (r.cash ? tr('h', 'Dávky', '') + list(d.cash, '+') : '') +
        tr('t', 'Čistá mzda', M(r.net)) +
        tr('h', 'Zamestnávateľ', '') +
        list(d.er) +
        tr('t', 'Odvody zamestnávateľa spolu', M(r.erSSC)) +
        tr('t', 'Celková cena práce', M(r.labourCost)) +
        tr('h', 'Sadzby', '') +
        tr('', 'Efektívne zdanenie zamestnanca', pct(r.effectiveRate)) +
        tr('', 'Daňový klin', pct(r.taxWedge)) +
        tr('', 'ERM – efektívna hraničná sadzba', pct(r.marginalTaxWedge)) +
        tr('', 'Hraničná sadzba zamestnanca', pct(r.marginalNetRate)) +
        '</tbody></table>';
      var bandHtml = (d.bands || []).map(function (bd) {
        var rows2 = E.bands(bd.base, bd.sch, bd.fn);
        var totalTax = 0;
        var body = rows2.map(function (x, i) {
          totalTax += x.tax;
          var active = x.amount > 0 && bd.base < x.hi + 1e-9 && bd.base > x.lo;
          var range = M(x.lo).replace(/ [^ ]+$/, '') + (x.hi === Infinity ? ' a viac' : ' – ' + M(x.hi));
          var rate = bd.rateLabels ? bd.rateLabels[i] : nf1.format(x.rate * 100).replace(',0', '') + ' %';
          return '<tr class="' + (active ? 'cur' : (x.amount > 0 ? '' : 'off')) + '"><td>' + range + '</td><td class="n">' + rate + '</td><td class="n">' + M(x.amount) + '</td><td class="n">' + M(x.tax) + '</td></tr>';
        }).join('');
        return '<p class="bt">' + esc(bd.title) + ' · základ ' + M(bd.base) + '</p><table class="bands-t"><thead><tr><th>Pásmo</th><th class="n">Sadzba</th><th class="n">Príjem v pásme</th><th class="n">Daň v pásme</th></tr></thead><tbody>' + body +
          '<tr class="t"><td>Spolu</td><td class="n">' + (bd.base > 0 ? 'priemer ' + pct(totalTax / bd.base) : '') + '</td><td class="n">' + M(bd.base) + '</td><td class="n">' + M(totalTax) + '</td></tr></tbody></table>';
      }).join('');
      if (bandHtml) bandHtml = '<details class="bands"' + (open['b-' + r.code] ? ' open' : '') + ' id="b-' + r.code + '"><summary>Rozpis podľa daňových pásiem</summary>' + bandHtml +
        '<p class="note">Daň v pásmach je pred odpočítaním daňových zliav a kreditov. Zvýraznené je pásmo, v ktorom končí vaša mzda.</p></details>';
      var id = 'det-' + r.code;
      return '<details class="country" id="' + id + '"' + (open[id] ? ' open' : '') + '><summary><span>' + esc(m.name) + '</span><span class="meta">čistá ' + M(r.net) +
        ' · klin ' + pct(r.taxWedge) + ' · ERM ' + pct(r.marginalTaxWedge) + '</span></summary>' +
        (m.note ? '<p class="note">' + esc(m.note) + '</p>' : '') + bandHtml + h + '</details>';
    }).join('');
  }

  // ---------- hlavné vykreslenie ----------
  function render() {
    var s = state();
    $('awField').classList.toggle('hidden', s.mode !== 'aw');
    $('nomField').classList.toggle('hidden', s.mode !== 'nominal');
    var rows = results(s);
    renderTable(rows, s);
    renderStack(rows, s);
    renderCurve(s, s.mode === 'aw' ? s.mult : null);
    renderDetails(rows, s);
    try { localStorage.setItem('mzdy-state', JSON.stringify({ s: s, sel: selected })); } catch (e) { /* bez úložiska */ }
    lastRows = rows; lastState = s;
    clearTimeout(hashTimer); hashTimer = setTimeout(writeHash, 400);
  }
  var lastRows = [], lastState = null, hashTimer;

  // ---------- zdieľateľný odkaz ----------
  // Nastavenie sa ukladá do #mena v adrese (len písmená, číslice a pomlčky, aby ho prenieslo aj zdieľanie artefaktu):
  // k1-<a150|n2000>-<indexy výberových polí>-<krajiny bez pomlčky, napr. SK2024>
  var SEL_FIELDS = ['conv', 'period', 'display', 'sortBy', 'curveMetric', 'curveRange', 'diffMode', 'yearSel'];
  var PUBLIC_URL = 'https://claude.ai/artifact/7nUu5sMHdLx2jLXw7W5qoB';
  function encodeState() {
    var s = state();
    var v = s.mode === 'aw' ? 'a' + Math.round(s.mult * 100) : 'n' + Math.round(s.nominal);
    var idx = SEL_FIELDS.map(function (id) { return Math.max(0, $(id).selectedIndex); }).join('');
    return ['k1', v, idx].concat(selected.map(function (c) { return c.replace('-', ''); })).join('-');
  }
  function decodeState(h) {
    var t = h.replace(/^#/, '').split('-');
    if (t[0] !== 'k1' || t.length < 3) return false;
    var mode = t[1].charAt(0) === 'n' ? 'nominal' : 'aw', val = parseFloat(t[1].slice(1)) || 0;
    document.querySelector('input[name=mode][value=' + mode + ']').checked = true;
    if (mode === 'aw') { $('awMult').value = val / 100; $('awSlider').value = val / 100; } else $('nominal').value = val;
    SEL_FIELDS.forEach(function (id, i) { var n = parseInt(t[2].charAt(i), 10); if (!isNaN(n) && n < $(id).options.length) $(id).selectedIndex = n; });
    selected = t.slice(3).map(function (c) { var m = /^([A-Z]{2})(\d{4})?$/.exec(c); return m ? m[1] + (m[2] ? '-' + m[2] : '') : null; })
      .filter(function (c) { return c && E.COUNTRIES[c]; });
    return true;
  }
  var lastHash = '';
  function writeHash() {
    var h = encodeState();
    if (h === lastHash) return;
    lastHash = h;
    try { location.replace('#' + h); } catch (e) { /* ignorovať */ }
  }
  function shareUrl() {
    var h = '#' + encodeState();
    var framed = false; try { framed = window.top !== window; } catch (e) { framed = true; }
    if (framed || !/^https?:/.test(location.protocol)) return PUBLIC_URL + h;
    return location.href.split('#')[0] + h;
  }
  function flash(el, msg) { el.textContent = msg; el.hidden = false; clearTimeout(el._t); el._t = setTimeout(function () { el.hidden = true; }, 4000); }
  $('shareBtn').addEventListener('click', function () {
    var url = shareUrl(), out = $('shareOut');
    out.value = url; out.hidden = false; out.select();
    var done = function () { flash($('shareMsg'), 'Odkaz je skopírovaný. Kolega po otvorení uvidí rovnaké krajiny, roky a mzdu.'); };
    var fail = function () { flash($('shareMsg'), 'Skopírujte odkaz z poľa vedľa (Ctrl+C).'); };
    try { navigator.clipboard.writeText(url).then(done, fail); } catch (e) { fail(); }
  });

  // ---------- export ----------
  var nfx = new Intl.NumberFormat('sk-SK', { useGrouping: false, maximumFractionDigits: 2 });
  function tableMatrix() {
    var s = lastState, rows = lastRows;
    var out = [['Ukazovateľ'].concat(rows.map(function (r) { return r.model.name; }))];
    out.push(['Mena'].concat(rows.map(function (r) { return unit(r.model, s); })));
    tableSpec(s).forEach(function (row) {
      if (row.g) { out.push([row.g]); return; }
      out.push([row.label].concat(rows.map(function (r) {
        var v = row.f(r);
        if (row.t === 'pct' || row.t === 'aw') return nfx.format(v * 100);
        return nfx.format(Math.round(disp(v, r.model, s) * 100) / 100);
      })));
    });
    out.push([]);
    out.push(['Percentá sú v %, sumy ' + (s.period === 'month' ? 'mesačne' : 'ročne') + '. Zdroj: OECD Taxing Wages, mzdová kalkulačka.']);
    out.push(['Odkaz na toto nastavenie', shareUrl()]);
    return out;
  }
  function toDelimited(m, d) {
    return m.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[";\t\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(d); }).join('\r\n');
  }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function saveFile(name, data, msgEl) {
    var api = window.claude && window.claude.use ? window.claude.use('downloads') : Promise.resolve(undefined);
    return api.then(function (dl) {
      if (dl) return dl.save({ filename: name, data: data }).then(function () { flash(msgEl, 'Uložené: ' + name); },
        function (e) { flash(msgEl, e && e.code === 'declined' ? 'Sťahovanie zrušené.' : 'Súbor sa tu nedá uložiť. Použite tlačidlo Kopírovať.'); });
      if (dl === null) { flash(msgEl, 'Súbor sa tu nedá uložiť. Použite tlačidlo Kopírovať.'); return; }
      var url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'text/csv;charset=utf-8' }));
      var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      flash(msgEl, 'Uložené: ' + name);
    });
  }
  $('copyTable').addEventListener('click', function () {
    var txt = toDelimited(tableMatrix(), '\t');
    try { navigator.clipboard.writeText(txt).then(function () { flash($('exportMsg'), 'Tabuľka je skopírovaná, vložte ju do Excelu (Ctrl+V).'); }, function () { flash($('exportMsg'), 'Kopírovanie sa nepodarilo.'); }); }
    catch (e) { flash($('exportMsg'), 'Kopírovanie sa nepodarilo.'); }
  });
  $('csvTable').addEventListener('click', function () {
    saveFile('mzdy-porovnanie-' + stamp() + '.csv', '\ufeff' + toDelimited(tableMatrix(), ';'), $('exportMsg'));
  });

  // Graf ako PNG: SVG s dosadenými farbami a legendou sa vykreslí na plátno v dvojnásobnom rozlíšení
  function chartPng(chartId, legendId, title) {
    var svg = $(chartId).querySelector('svg');
    if (!svg) return Promise.reject();
    var cs = getComputedStyle(document.documentElement);
    var col = function (str) { return str.replace(/var\((--[\w-]+)\)/g, function (m0, v) { return cs.getPropertyValue(v).trim() || '#888'; }); };
    var vb = svg.viewBox.baseVal, W = vb.width, H = vb.height;
    var leg = Array.prototype.map.call($(legendId).querySelectorAll(':scope > span'), function (sp) {
      var sw = sp.querySelector('.sw'); return { c: sw ? col(sw.style.background) : null, t: sp.textContent };
    });
    var clone = svg.cloneNode(true), xs = new XMLSerializer();
    ['#crossG', '#hit'].forEach(function (q) { var n = clone.querySelector(q); if (n) n.remove(); });
    var inner = Array.prototype.map.call(clone.childNodes, function (n) { return xs.serializeToString(n); }).join('');
    var legH = 0, legSvg = '', x = 0, y = 0;
    leg.forEach(function (l) {
      var w = 22 + l.t.length * 7.2;
      if (x + w > W) { x = 0; y += 22; }
      legSvg += (l.c ? '<rect x="' + x + '" y="' + (y + 3) + '" width="12" height="12" rx="2" fill="' + l.c + '"/>' : '') + '<text class="lg" x="' + (x + (l.c ? 18 : 0)) + '" y="' + (y + 13) + '">' + esc(l.t) + '</text>';
      x += w + 14;
    });
    if (leg.length) legH = y + 30;
    var head = 34, foot = 22, TH = head + legH + H + foot;
    var txt = cs.getPropertyValue('--text-primary').trim(), sec = cs.getPropertyValue('--text-secondary').trim(), grid = cs.getPropertyValue('--grid').trim(), bg = cs.getPropertyValue('--surface-1').trim() || '#fff';
    var out = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + TH + '" viewBox="0 0 ' + W + ' ' + TH + '">' +
      '<style>text{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:12px;fill:' + sec + '}.lbl,.lg{fill:' + txt + ';font-size:13px}.t{font-size:17px;font-weight:600;fill:' + txt + '}.gridline{stroke:' + grid + '}.axis{stroke:' + sec + '}.now{stroke:' + sec + ';stroke-dasharray:4 4}</style>' +
      '<rect width="100%" height="100%" fill="' + bg + '"/>' +
      '<text class="t" x="0" y="20">' + esc(title) + '</text>' +
      '<g transform="translate(0,' + head + ')">' + legSvg + '</g>' +
      '<g transform="translate(0,' + (head + legH) + ')">' + col(inner) + '</g>' +
      '<text x="0" y="' + (TH - 4) + '">Zdroj: OECD Taxing Wages, výpočet mzdovej kalkulačky</text></svg>';
    return new Promise(function (res, rej) {
      var img = new Image(), pad = 16, k = 2;
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = (W + 2 * pad) * k; c.height = (TH + 2 * pad) * k;
        var g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); g.drawImage(img, pad, pad, W, TH);
        c.toBlob(function (b) { b ? res(b) : rej(); }, 'image/png');
      };
      img.onerror = rej;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(out);
    });
  }
  document.querySelectorAll('[data-png]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.dataset.png.split(','), msg = $(p[2]);
      var title = b.closest('section').querySelector('h2').textContent;
      if (p[0] === 'curveChart') title += ' – ' + $('curveMetric').selectedOptions[0].textContent + ($('diffMode').value ? ' (rozdiel)' : '');
      chartPng(p[0], p[1], title).then(function (blob) {
        if (b.dataset.mode === 'copy') {
          try { return navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(function () { flash(msg, 'Graf je skopírovaný ako obrázok, vložte ho do prezentácie.'); }, function () { flash(msg, 'Kopírovanie obrázka tu nie je povolené. Použite Stiahnuť PNG.'); }); }
          catch (e) { flash(msg, 'Kopírovanie obrázka tu nie je povolené. Použite Stiahnuť PNG.'); return; }
        }
        return saveFile('graf-' + p[0].replace('Chart', '') + '-' + stamp() + '.png', blob, msg);
      }, function () { flash(msg, 'Graf sa nepodarilo vytvoriť.'); });
    });
  });

  function restore() {
    try {
      var saved = JSON.parse(localStorage.getItem('mzdy-state'));
      if (!saved) return;
      selected = (saved.sel || selected).map(function (c) { return c === 'SK26' ? 'SK-2026' : c; }).filter(function (c) { return E.COUNTRIES[c]; });
      var s = saved.s;
      document.querySelector('input[name=mode][value=' + (s.mode === 'nominal' ? 'nominal' : 'aw') + ']').checked = true;
      $('awMult').value = s.mult; $('awSlider').value = s.mult; $('nominal').value = s.nominal;
      ['conv', 'period', 'display', 'sortBy'].forEach(function (k) { if (s[k] != null) $(k).value = s[k]; });
      if (s.diff != null) $('diffMode').value = s.diff;
      if (s.year) $('yearSel').value = String(s.year);
      if (s.curve) $('curveMetric').value = s.curve;
      if (s.range) $('curveRange').value = String(s.range);
    } catch (e) { /* ignorovať */ }
  }

  $('awSlider').addEventListener('input', function () { $('awMult').value = this.value; render(); });
  $('awMult').addEventListener('input', function () { $('awSlider').value = this.value; render(); });
  ['nominal', 'conv', 'period', 'display', 'sortBy', 'curveMetric', 'curveRange', 'diffMode'].forEach(function (id) {
    $(id).addEventListener(id === 'nominal' ? 'input' : 'change', render);
  });
  document.querySelectorAll('input[name=mode]').forEach(function (r) { r.addEventListener('change', render); });

  if (!decodeState(location.hash)) restore(); else lastHash = location.hash.slice(1);
  buildCountryList();
  render();
})();
