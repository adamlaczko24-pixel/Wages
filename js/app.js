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
      year: presetYear(),
      layout: $('layout').value,
      euAvg: $('euAvg').checked,
      curveEu: $('curveEu').checked,
      scen: $('scenName').value.trim(),
      allRows: $('allRows').checked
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
      var n = E.COUNTRIES[c].sim ? c : codeFor(E.COUNTRIES[c].country, y) || c;
      if (out.indexOf(n) < 0) out.push(n);
    });
    selected = out; buildCountryList(); render();
  });

  function selSummary() {
    $('selSummary').textContent = selected.length ? selected.map(function (c) { return E.COUNTRIES[c].name; }).join(', ') : 'nič nie je vybrané';
  }

  // ---------- simulácia reformy (Slovensko) ----------
  var SIM = E.SK_SIM, SIM_CODE = 'SK-SIM';
  var simP = null, simBaseYear = 2026;
  function simDefaults(y) {
    var b = SIM.params[y];
    return { mls: b.mls, eeHealth: b.eeHealth, mssabM: Math.round(b.mssab / 12), allowBase: b.allowBase || 21, allowThr: b.allowThr, allowMax: b.allowMax, allowRed: b.allowRed,
      brackets: b.brackets.map(function (x) { return [x[0], x[1]]; }) };
  }
  function buildSim() {
    var base = SIM.params[simBaseYear];
    var m = SIM.make({ year: simBaseYear, aw: base.aw, perUSD: base.perUSD, awPPP: base.awPPP, mls: simP.mls, mssab: simP.mssabM * 12, eeHealth: simP.eeHealth,
      allowBase: simP.allowBase, allowThr: simP.allowThr, allowMax: simP.allowMax, allowRed: simP.allowRed,
      brackets: simP.brackets.slice().sort(function (a, b) { return a[0] - b[0]; }),
      note: 'Simulácia reformy: parametre upravené v kalkulačke, vychádza z modelu Slovensko ' + simBaseYear + '. Orientačný výpočet.' });
    var b = E.COUNTRIES[codeFor('SK', simBaseYear)];
    m.code = SIM_CODE; m.country = 'SK'; m.cname = 'Slovensko'; m.name = 'Slovensko – simulácia'; m.sim = true;
    m.eurUSD = b.eurUSD; m.baseCode = b.code;
    E.COUNTRIES[SIM_CODE] = m;
    Object.keys(curveCache).forEach(function (k) { if (k.indexOf(SIM_CODE + '|') === 0) delete curveCache[k]; });
  }
  var nfi = new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 4 });
  function simEur(x) { return nf0.format(x * simP.mls * 12) + ' € ročne'; }
  function renderSimForm() {
    $('simBase').value = String(simBaseYear);
    $('simMls').value = simP.mls; $('simEeHealth').value = +(simP.eeHealth * 100).toFixed(3); $('simMssab').value = simP.mssabM;
    $('simAllowBase').value = simP.allowBase; $('simAllowThr').value = simP.allowThr; $('simAllowMax').value = simP.allowMax; $('simAllowRed').value = +simP.allowRed.toFixed(4);
    $('simBands').innerHTML = '<thead><tr><th>Od základu dane (× ŽM)</th><th></th><th>Sadzba (%)</th><th></th></tr></thead><tbody>' + simP.brackets.map(function (b, i) {
      return '<tr><td><input type="number" step="0.1" min="0" data-b="' + i + '" data-k="0" value="' + b[0] + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Hranica pásma ' + (i + 1) + '"></td>' +
        '<td class="sim-eur">' + (i === 0 ? 'od 0 €' : simEur(b[0])) + '</td>' +
        '<td><input type="number" step="0.5" min="0" max="100" data-b="' + i + '" data-k="1" value="' + +(b[1] * 100).toFixed(3) + '" aria-label="Sadzba pásma ' + (i + 1) + '"></td>' +
        '<td>' + (i > 0 ? '<button type="button" class="sim-del" data-del="' + i + '" aria-label="Odstrániť pásmo">×</button>' : '') + '</td></tr>';
    }).join('') + '</tbody>';
    simEurLabels();
  }
  function simEurLabels() {
    document.querySelectorAll('[data-eur]').forEach(function (el) { el.textContent = '= ' + simEur(simP[{ simAllowBase: 'allowBase', simAllowThr: 'allowThr', simAllowMax: 'allowMax' }[el.dataset.eur]]); });
    document.querySelectorAll('#simBands tbody tr').forEach(function (tr, i) { if (i > 0) tr.children[1].textContent = simEur(simP.brackets[i][0]); });
  }
  function simOn() { return selected.indexOf(SIM_CODE) >= 0; }
  function setSimOn(on) {
    if (on && !simOn()) {
      var at = selected.indexOf(codeFor('SK', simBaseYear));
      if (at < 0) { selected.unshift(codeFor('SK', simBaseYear)); at = 0; }
      selected.splice(at + 1, 0, SIM_CODE);
    }
    if (!on) selected = selected.filter(function (c) { return c !== SIM_CODE; });
  }
  function readSimForm() {
    var num = function (id) { var v = parseFloat($(id).value); return isNaN(v) ? null : v; };
    var v;
    if ((v = num('simMls')) != null && v > 0) simP.mls = v;
    if ((v = num('simEeHealth')) != null) simP.eeHealth = v / 100;
    if ((v = num('simMssab')) != null) simP.mssabM = v;
    if ((v = num('simAllowBase')) != null) simP.allowBase = v;
    if ((v = num('simAllowThr')) != null) simP.allowThr = v;
    if ((v = num('simAllowMax')) != null) simP.allowMax = v;
    if ((v = num('simAllowRed')) != null) simP.allowRed = v;
    document.querySelectorAll('#simBands input').forEach(function (inp) {
      var x = parseFloat(inp.value); if (isNaN(x)) return;
      simP.brackets[+inp.dataset.b][+inp.dataset.k] = +inp.dataset.k === 1 ? x / 100 : x;
    });
  }
  function simChanged() {
    buildSim();
    if (!simOn()) { setSimOn(true); $('simOn').checked = true; buildCountryList(); }
    simEurLabels(); render();
  }
  $('simWrap').addEventListener('input', function (e) {
    if (e.target.id === 'simOn' || e.target.id === 'simBase') return;
    if (e.target.matches('input[type=number]')) { readSimForm(); simChanged(); }
  });
  $('simOn').addEventListener('change', function () { setSimOn(this.checked); buildCountryList(); render(); });
  $('simBase').addEventListener('change', function () {
    var was = simOn(); setSimOn(false);
    simBaseYear = +this.value; simP = simDefaults(simBaseYear); renderSimForm(); buildSim();
    if (was) setSimOn(true);
    buildCountryList(); render();
  });
  $('simReset').addEventListener('click', function () { simP = simDefaults(simBaseYear); renderSimForm(); simChanged(); });
  $('simAddBand').addEventListener('click', function () {
    var last = simP.brackets[simP.brackets.length - 1];
    simP.brackets.push([Math.round(last[0] + 50), Math.min(1, last[1] + 0.05)]);
    renderSimForm(); simChanged();
  });
  $('simBands').addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]'); if (!d) return;
    simP.brackets.splice(+d.dataset.del, 1); renderSimForm(); simChanged();
  });
  function renderSimImpact(s) {
    $('simOn').checked = simOn();
    $('simState').textContent = simOn() ? 'zapnutá' : 'vypnutá';
    $('simState').classList.toggle('on', simOn());
    var el = $('simImpact');
    if (!simOn()) { el.innerHTML = ''; return; }
    var base = E.COUNTRIES[codeFor('SK', simBaseYear)], sim = E.COUNTRIES[SIM_CODE];
    var pts = [0.5, 0.67, 1, 1.67, 3];
    if (s.mode === 'aw' && pts.indexOf(s.mult) < 0 && s.mult > 0) pts.push(s.mult);
    pts.sort(function (a, b) { return a - b; });
    var per = s.period === 'month' ? 12 : 1;
    el.innerHTML = '<h3>Dopad simulácie oproti ' + esc(base.name) + '</h3><div class="table-wrap"><table class="decomp"><thead><tr><th>Mzda</th><th>Hrubá mzda</th><th>Čistá mzda</th><th>Rozdiel v čistej</th><th>Daňový klin</th><th>Zmena klinu</th><th>ERM</th><th>Zmena ERM</th></tr></thead><tbody>' +
      pts.map(function (x) {
        var a = E.compute(base, base.aw * x), b = E.compute(sim, sim.aw * x);
        var dn = (b.net - a.net) / per;
        return '<tr' + (s.mode === 'aw' && x === s.mult ? ' class="cur"' : '') + '><td>' + nf0.format(x * 100) + ' % priemernej mzdy</td><td>' + nf0.format(a.gross / per) + ' €</td><td>' + nf0.format(b.net / per) + ' €</td>' +
          '<td class="' + (dn > 0.5 ? 'pos' : dn < -0.5 ? 'neg' : '') + '">' + (Math.abs(dn) < 0.5 ? '±0' : nfd.format(dn).replace('-', '−')) + ' €</td>' +
          '<td>' + pct(b.taxWedge) + '</td><td>' + ppTxt(b.taxWedge - a.taxWedge) + '</td><td>' + pct(b.marginalTaxWedge) + '</td><td>' + ppTxt(b.marginalTaxWedge - a.marginalTaxWedge) + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="hint">Sumy ' + (per === 12 ? 'mesačne' : 'ročne') + ' v €. Kladný rozdiel v čistej mzde = zamestnanec si polepší.</p>';
  }
  function ppTxt(d) { d = d * 100; return Math.abs(d) < 0.05 ? '±0,0 p. b.' : nfd1.format(d).replace('-', '−') + ' p. b.'; }

  // ---------- priemer EÚ a poradie ----------
  var NON_EU = { NO: 1, IS: 1 };
  function benchYear(y) { return y > 2025 ? 2025 : y; }
  var benchCache = {};
  function bench(y, s) {
    y = benchYear(y);
    var k = y + '|' + s.mode + '|' + s.mult + '|' + s.nominal + '|' + s.conv + '|' + s.period;
    if (!benchCache[k]) {
      var all = Object.keys(E.COUNTRIES).filter(function (c) { var m = E.COUNTRIES[c]; return !m.sim && m.year === y; }).map(function (c) {
        var m = E.COUNTRIES[c], r = E.compute(m, earnFor(m, s)); r.code = c; r.model = m; return r;
      });
      var eu = all.filter(function (r) { return !NON_EU[r.model.country]; });
      var avg = { code: 'EU-' + y, eu: true, n: eu.length, model: { name: 'Priemer EÚ ' + y, year: y } };
      ['taxWedge', 'marginalTaxWedge', 'effectiveRate', 'marginalNetRate', 'avgIncomeTax', 'avgEeSSC', 'pctAW'].forEach(function (f) {
        avg[f] = eu.reduce(function (t, r) { return t + r[f]; }, 0) / (eu.length || 1);
      });
      // zložky klinu ako podiel ceny práce (pre rozklad)
      ['tax', 'ee', 'er', 'net'].forEach(function (f) { avg['sh_' + f] = eu.reduce(function (t, r) { return t + shares(r)[f]; }, 0) / (eu.length || 1); });
      benchCache = {}; benchCache[k] = { all: all, avg: avg };
    }
    return benchCache[k];
  }
  function shares(r) {
    if (r.eu) return { tax: r.sh_tax, ee: r.sh_ee, er: r.sh_er, net: r.sh_net };
    var lc = r.labourCost || 1;
    return { tax: (r.incomeTax - r.cash) / lc, ee: r.eeSSC / lc, er: r.erSSC / lc, net: r.net / lc };
  }
  function rankOf(r, s, field) {
    field = field || 'taxWedge';
    var b = bench(r.model.year, s), v = r[field];
    var others = b.all.filter(function (x) { return x.model.country !== r.model.country; });
    return { pos: 1 + others.filter(function (x) { return x[field] > v + 1e-9; }).length, of: others.length + 1, year: benchYear(r.model.year) };
  }
  function valBadge(code) {
    var m = E.COUNTRIES[code];
    if (m.sim) return { cls: 'warn', short: 'simulácia', text: 'Simulácia reformy, neoverené voči OECD.' };
    var v = (window.WageValidation || {})[code];
    if (!v) return { cls: 'warn', short: 'legislatíva', text: 'Model podľa legislatívy, OECD tento rok zatiaľ nepublikovalo, preto ho nemožno overiť voči tabuľkám OECD.' };
    var mx = Math.max(v.avg, v.marg);
    if (mx <= 0.15) return { cls: 'ok', short: 'overené', text: 'Overené voči tabuľkám OECD (67, 100 a 167 % priemernej mzdy): odchýlka daňového klinu najviac ' + nf1.format(v.avg) + ' p. b., ERM najviac ' + nf1.format(v.marg) + ' p. b.' };
    return { cls: 'warn', short: 'odchýlka', text: 'Daňový klin sedí s OECD (odchýlka najviac ' + nf1.format(v.avg) + ' p. b.), ale ERM sa líši až o ' + nf1.format(v.marg) + ' p. b. OECD tabuľka uvádza vyššiu hraničnú sadzbu, než vychádza z jej vlastných rovníc.' };
  }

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
    if (code === SIM_CODE && s.diff === 'year') { var bc = E.COUNTRIES[SIM_CODE].baseCode; return selected.indexOf(bc) >= 0 ? bc : null; }
    if (s.diff === 'first') return selected.length && selected[0] !== code ? selected[0] : null;
    if (s.diff !== 'year') return null;
    var m = E.COUNTRIES[code], best = null;
    selected.forEach(function (c) {
      var o = E.COUNTRIES[c];
      if (!o.sim && o.country === m.country && o.year < m.year && (!best || o.year > E.COUNTRIES[best].year)) best = c;
    });
    return best;
  }

  // ---------- definícia riadkov tabuľky (tabuľka aj export) ----------
  function tableSpec(s) {
    var per = s.period === 'month' ? 'mesačne' : 'ročne';
    var M = function (k) { return function (r) { return r[k]; }; };
    return [
      { g: 'Mzda (' + per + ')' },
      { cls: 'key', label: 'Hrubá mzda', core: true, info: 'Mzda pred zdanením dohodnutá v zmluve (ročná suma OECD, pri mesačnom zobrazení vydelená 12).', t: 'money', f: M('gross') },
      { cls: 'sub', label: 'násobok priemernej mzdy', t: 'aw', f: M('pctAW') },
      { cls: 'sub', label: 'priemerná mzda krajiny', t: 'money', f: M('aw') },
      { g: 'Zamestnanec' },
      { label: 'Odvody zamestnanca', t: 'money', sign: '−', f: M('eeSSC') },
      { label: 'Daň z príjmu', t: 'money', sign: '−', f: M('incomeTax') },
      { cls: 'sub', label: 'z toho štátna (vrátane kreditov)', t: 'money', f: M('cgTax') },
      { cls: 'sub', label: 'z toho miestna / regionálna', t: 'money', f: M('localTax') },
      { label: 'Dávky (cash transfers)', info: 'Peňažné dávky, ktoré štát vypláca zamestnancovi (napr. daňový bonus vyplatený ako dávka). Pri slobodnom bez detí sú zvyčajne nulové.', t: 'money', sign: '+', f: M('cash') },
      { cls: 'key', label: 'Čistá mzda', core: true, info: 'Hrubá mzda mínus daň z príjmu a odvody zamestnanca, plus dávky. To, čo zamestnanec dostane na účet.', t: 'money', f: M('net'), sort: 'net' },
      { g: 'Zamestnávateľ' },
      { label: 'Odvody zamestnávateľa a mzdové dane', info: 'Čo zamestnávateľ platí štátu navyše k hrubej mzde (sociálne a zdravotné poistenie, mzdové dane). Zamestnanec ich na výplatnej páske nevidí.', t: 'money', sign: '+', f: M('erSSC') },
      { cls: 'key', label: 'Celková cena práce', core: true, short: 'Cena práce', info: 'OECD: „total labour costs“. Koľko zamestnanec naozaj stojí zamestnávateľa: hrubá mzda + odvody zamestnávateľa.', t: 'money', f: M('labourCost'), sort: 'labourCost' },
      { cls: 'sub', label: 'čistá mzda / cena práce', t: 'pct', f: function (r) { return r.net / r.labourCost; } },
      { g: 'Sadzby' },
      { label: 'Priemerná sadzba dane z príjmu', t: 'pct', f: M('avgIncomeTax') },
      { label: 'Odvody zamestnanca / hrubá mzda', t: 'pct', f: M('avgEeSSC') },
      { cls: 'rate', label: 'Efektívne zdanenie zamestnanca', core: true, short: 'Efektívne zdanenie', info: 'OECD: „average personal tax rate“ (vrátane odvodov). Aká časť hrubej mzdy odíde na daň a odvody zamestnanca. Pohľad zamestnanca na výplatnú pásku.', t: 'pct', f: M('effectiveRate'), sort: 'effectiveRate' },
      { cls: 'rate', label: 'Daňový klin', core: true, info: 'Aká časť celkovej ceny práce odíde štátu (dane a všetky odvody vrátane zamestnávateľa). OECD: „tax wedge“. Hlavný ukazovateľ OECD na porovnanie krajín. Napr. 42 % znamená, že zo 100 € nákladov zamestnávateľa dostane zamestnanec 58 €.', t: 'pct', f: M('taxWedge'), sort: 'taxWedge' },
      { cls: 'rate', label: 'ERM – efektívna hraničná sadzba', core: true, short: 'ERM (hraničný klin)', info: 'OECD: „marginal tax wedge“. Koľko zo zvýšenia platu si zoberie štát. Napr. 47 % znamená, že keď zamestnávateľ dá na mzdu o 100 € viac, zamestnancovi pribudne 53 € v čistom. Môže byť vyššia ako daňový klin, lebo platí len pre ďalšie euro.', t: 'pct', f: M('marginalTaxWedge'), sort: 'marginalTaxWedge' },
      { label: 'Hraničná sadzba zamestnanca', info: 'OECD: „net personal marginal tax rate“. To isté ako ERM, ale vo vzťahu k hrubej mzde: koľko zo zvýšenia hrubej mzdy o 100 € odíde na daň a odvody zamestnanca.', t: 'pct', f: M('marginalNetRate') }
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
  function headCell(r, i, s, refs) {
    var rk = r.eu ? null : rankOf(r, s), vb = r.eu ? null : valBadge(r.code);
    return (s.sortBy ? '<span class="rank">' + (i + 1) + '.</span> ' : '') +
      (r.eu ? '<span class="eu-h">Priemer EÚ' + infoBtn(r.model.name, 'Nevážený priemer ' + r.n + ' krajín EÚ v OECD pri rovnakom zadaní mzdy. Zobrazujú sa len sadzby, sumy v rôznych menách a cenových hladinách sa nepriemerujú.') + '<span class="yr">' + r.model.year + '</span></span>'
        : '<a href="#det-' + r.code + '" data-open="' + r.code + '">' + nameHtml(r.model) + '</a>') +
      (vb && vb.cls !== 'ok' ? '<span class="vbadge ' + vb.cls + '" title="' + esc(vb.text) + '">⚠ ' + vb.short + '</span>' : '') +
      (refs && refs[i] ? '<span class="vs">rozdiel oproti ' + esc(refs[i].model.name) + '</span>' : '');
  }
  // Názov krajiny a rok pod sebou, aby sa zmestilo viac stĺpcov
  function nameHtml(m) {
    if (m.sim) return 'Slovensko<span class="yr">simulácia</span>';
    return esc(m.cname) + '<span class="yr">' + m.year + '</span>';
  }
  function cellText(row, r, s) {
    var v = row.f(r);
    if (r.eu && row.t !== 'pct') return row.t === 'aw' ? nf0.format(v * 100) + ' %' : '–';
    if (v == null || isNaN(v)) return '–';
    return row.t === 'pct' ? pct(v) : row.t === 'aw' ? nf0.format(v * 100) + ' %' : row.sign ? signed(v, r.model, s, row.sign) : money(v, r.model, s);
  }
  function renderTable(rows, s) {
    if (!rows.length) { $('compare').innerHTML = '<tbody><tr><td>Vyberte aspoň jednu krajinu.</td></tr></tbody>'; return; }
    var byCode = {}; rows.forEach(function (r) { byCode[r.code] = r; });
    var refs = rows.map(function (r) { var c = refOf(r.code, s); return c ? byCode[c] : null; });
    var cols = rows.slice();
    if (s.euAvg) { cols.push(bench(rows[0].model.year, s).avg); refs.push(null); }
    var layout = s.layout === 'auto' ? (rows.length > 7 ? 'rows' : 'cols') : s.layout;
    $('compare').classList.toggle('by-rows', layout === 'rows');
    $('compare').classList.toggle('all-rows', !!s.allRows);
    var skCls = function (r) { return r.eu ? 'eu' : r.model.country === 'SK' ? 'sk' : ''; };
    if (layout === 'rows') return renderRowsTable(cols, refs, s, skCls);
    var head = '<thead><tr><th></th>' + cols.map(function (r, i) {
      return '<th class="' + skCls(r) + '">' + headCell(r, i, s, refs) + '</th>';
    }).join('') + '</tr></thead>';
    var spec = tableSpec(s);
    if (!s.allRows) spec = spec.filter(function (row) { return row.core; });
    var body = '<tbody>' + spec.map(function (row) {
      if (row.g) return '<tr class="group"><td colspan="' + (cols.length + 1) + '">' + row.g + '</td></tr>';
      var txt = !s.allRows && row.short ? row.short : row.label;
      var label = row.sort ? '<button type="button" class="sortlink' + (s.sortBy === row.sort ? ' on' : '') + '" data-sort="' + row.sort + '" title="Zoradiť krajiny podľa tohto riadku">' + txt + '</button>' : txt;
      if (row.info) label += infoBtn(row.label, row.info);
      return '<tr class="' + (row.cls || '') + '"><td>' + label + '</td>' + cols.map(function (r, i) {
        return '<td class="' + skCls(r) + '">' + cellText(row, r, s) + (r.eu ? '' : deltaHtml(row, r, refs[i], s)) + '</td>';
      }).join('') + '</tr>';
    }).join('') +
      '<tr class="rankrow"><td>Poradie podľa klinu' + infoBtn('Poradie podľa klinu', 'Miesto krajiny medzi všetkými 24 krajinami toho istého roka pri rovnakom zadaní mzdy. 1. = najvyšší daňový klin. Simulácia a Slovensko 2026 sa porovnávajú s rokom 2025.') + '</td>' + cols.map(function (r) {
        if (r.eu) return '<td class="eu"></td>';
        var rk = rankOf(r, s); return '<td class="' + skCls(r) + '">' + rk.pos + '. <span class="of">z ' + rk.of + '</span></td>';
      }).join('') + '</tr></tbody>';
    $('compare').innerHTML = head + body;
  }
  function renderValLine(rows) {
    var warn = rows.map(function (r) { return { r: r, v: valBadge(r.code) }; }).filter(function (x) { return x.v.cls !== 'ok'; });
    var ok = rows.length - warn.length;
    $('valLine').innerHTML = (ok ? '<span class="vbadge ok">✓</span> ' + (warn.length ? ok + ' z ' + rows.length + ' modelov' : 'Všetky modely') + ' sú overené voči tabuľkám OECD (odchýlka do 0,1 p. b.).' : '') +
      warn.map(function (x) { return ' <span class="vbadge warn">⚠</span> <b>' + esc(x.r.model.name) + ':</b> ' + esc(x.v.text); }).join('');
  }
  // Krajiny v riadkoch: kľúčové ukazovatele v stĺpcoch, sadzby farebne podľa výšky (heatmapa)
  function renderRowsTable(cols, refs, s, skCls) {
    var spec = tableSpec(s);
    var pick = ['Hrubá mzda', 'Čistá mzda', 'Celková cena práce', 'Efektívne zdanenie zamestnanca', 'Daňový klin', 'ERM – efektívna hraničná sadzba'];
    var short = { 'Celková cena práce': 'Cena práce', 'Efektívne zdanenie zamestnanca': 'Efektívne zdanenie', 'ERM – efektívna hraničná sadzba': 'ERM' };
    var cs = pick.map(function (l) { return spec.filter(function (r) { return r.label === l; })[0]; });
    var range = cs.map(function (c) {
      if (c.t !== 'pct') return null;
      var v = cols.map(function (r) { return c.f(r); });
      return [Math.min.apply(null, v), Math.max.apply(null, v)];
    });
    var head = '<thead><tr><th>Krajina</th>' + cs.map(function (c) {
      var l = short[c.label] || c.label;
      return '<th>' + (c.sort ? '<button type="button" class="sortlink' + (s.sortBy === c.sort ? ' on' : '') + '" data-sort="' + c.sort + '">' + l + '</button>' : l) + (c.info ? infoBtn(c.label, c.info) : '') + '</th>';
    }).join('') + '<th>Poradie klinu</th><th>Overenie</th></tr></thead>';
    var body = '<tbody>' + cols.map(function (r, i) {
      var rk = r.eu ? null : rankOf(r, s), vb = r.eu ? null : valBadge(r.code);
      return '<tr class="' + skCls(r) + '"><td>' + (s.sortBy && !r.eu ? '<span class="rank">' + (i + 1) + '.</span> ' : '') +
        (r.eu ? '<span class="eu-h">' + esc(r.model.name) + '</span>' : '<a href="#det-' + r.code + '" data-open="' + r.code + '">' + esc(r.model.name) + '</a>') +
        (refs[i] ? '<span class="vs">oproti ' + esc(refs[i].model.name) + '</span>' : '') + '</td>' +
        cs.map(function (c, j) {
          var st = '';
          if (range[j] && range[j][1] - range[j][0] > 1e-6) {
            var k = (c.f(r) - range[j][0]) / (range[j][1] - range[j][0]);
            st = ' style="background:color-mix(in srgb, var(--heat) ' + Math.round(6 + k * 44) + '%, transparent)"';
          }
          return '<td' + st + '>' + cellText(c, r, s) + (r.eu ? '' : deltaHtml(c, r, refs[i], s)) + '</td>';
        }).join('') +
        '<td>' + (rk ? rk.pos + '. z ' + rk.of : '') + '</td><td>' + (vb ? '<span class="vbadge ' + vb.cls + '" title="' + esc(vb.text) + '">' + (vb.cls === 'ok' ? '✓ ' : '⚠ ') + vb.short + '</span>' : '') + '</td></tr>';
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

  // ---------- vysvetlivky (i) ----------
  function infoBtn(title, text) {
    return '<button type="button" class="info" data-info-title="' + esc(title) + '" data-info="' + esc(text) + '" aria-label="Čo znamená ' + esc(title) + '?">i</button>';
  }
  var pop = document.createElement('div');
  pop.className = 'info-pop'; pop.setAttribute('role', 'dialog'); pop.hidden = true;
  document.body.appendChild(pop);
  var popFor = null;
  function closePop() { pop.hidden = true; if (popFor) popFor.setAttribute('aria-expanded', 'false'); popFor = null; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button.info');
    if (!b) { if (!pop.contains(e.target)) closePop(); return; }
    e.stopPropagation();
    if (popFor === b) return closePop();
    closePop();
    pop.innerHTML = '<strong>' + esc(b.dataset.infoTitle) + '</strong><p>' + esc(b.dataset.info) + '</p>';
    pop.hidden = false; popFor = b; b.setAttribute('aria-expanded', 'true');
    var r = b.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 16);
    pop.style.width = w + 'px';
    var x = Math.max(8, Math.min(r.left + window.scrollX - 20, window.scrollX + window.innerWidth - w - 8));
    pop.style.left = x + 'px'; pop.style.top = (r.bottom + window.scrollY + 6) + 'px';
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });
  window.addEventListener('resize', closePop);
  document.querySelectorAll('[data-info-static]').forEach(function (el) {
    el.insertAdjacentHTML('beforeend', infoBtn(el.dataset.infoTitle || el.textContent.trim(), el.dataset.infoStatic));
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

  // Šírka grafu podľa kontajnera, aby písmo ostalo čitateľné aj na mobile
  function chartW(el) { var w = el.clientWidth || 900; return Math.max(320, Math.min(900, Math.round(w))); }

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
    var W = chartW(el), labelW = W < 500 ? 120 : 165, valW = 56, rowH = 26, gap = 10, top = 6;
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
      svg += '<text class="lbl' + (r.model.country === 'SK' ? ' sk' : '') + '" x="' + (labelW - 8) + '" y="' + (y + rowH / 2 + 4) + '" text-anchor="end">' + esc(r.model.name) + '</text>';
      var x = labelW;
      var visible = STACK.filter(function (k) { return parts[k.key] > 0.0005; });
      visible.forEach(function (k, j) {
        var w = sx(parts[k.key]);
        var gw = j < visible.length - 1 ? Math.max(0, w - 2) : w;   // 2px medzera medzi segmentmi
        var rx = j === visible.length - 1 ? 4 : 0;
        svg += '<rect data-i="' + i + '" x="' + x + '" y="' + y + '" width="' + gw + '" height="' + rowH + '" fill="' + k.color + '"' + (rx ? ' rx="4"' : '') + '/>';
        if (gw > 34) svg += '<text class="inbar' + (k.key === 'er' ? ' dark' : '') + '" x="' + (x + gw / 2) + '" y="' + (y + rowH / 2 + 4) + '" text-anchor="middle">' + Math.round(parts[k.key] * 100) + ' %</text>';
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
  var euCache = {};
  function euCurve(y, metric) {
    var k = y + '|' + metric + '|' + xsMax;
    if (!euCache[k]) {
      var ms = Object.keys(E.COUNTRIES).map(function (c) { return E.COUNTRIES[c]; }).filter(function (m) { return !m.sim && m.year === y && !NON_EU[m.country]; });
      euCache[k] = XS.map(function (x) { return ms.reduce(function (t, m) { return t + E.compute(m, m.aw * x)[metric]; }, 0) / ms.length; });
    }
    return euCache[k];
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
    var W = chartW(el), H = W < 500 ? 300 : 380, L = 48, R = W < 500 ? 16 : 130, T = 18, B = 34;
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
    var euY = !diff && s.curveEu ? benchYear(E.COUNTRIES[codes[0]].year) : null;
    var euData = euY ? euCurve(euY, s.curve) : null;
    if (euData) {
      $('legendCurve').innerHTML += '<span><span class="sw sw-dash"></span>Priemer EÚ ' + euY + '</span>';
      data.push(euData);
    }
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
    [0.67, 1, 1.67].forEach(function (x) {
      if (x < XS[0] || x > XS[XS.length - 1]) return;
      svg += '<line class="oecd" x1="' + sx(x) + '" x2="' + sx(x) + '" y1="' + T + '" y2="' + (H - B) + '"/>' +
        '<text class="oecdl" x="' + sx(x) + '" y="' + (T - 5) + '" text-anchor="middle">' + Math.round(x * 100) + ' %</text>';
    });
    if (cur != null && cur >= XS[0] && cur <= XS[XS.length - 1]) {
      svg += '<line class="now" x1="' + sx(cur) + '" x2="' + sx(cur) + '" y1="' + T + '" y2="' + (H - B) + '"/>';
    }
    data.forEach(function (d, i) {
      var path = d.map(function (y, j) { return (j ? 'L' : 'M') + sx(XS[j]).toFixed(1) + ' ' + sy(y).toFixed(1); }).join('');
      var isEu = euData && d === euData;
      svg += '<path d="' + path + '" fill="none" stroke="' + (isEu ? 'var(--text-secondary)' : colorOf(codes[i])) + '" stroke-width="' + (!isEu && E.COUNTRIES[codes[i]].country === 'SK' ? 3 : 2) + '"' + (isEu ? ' stroke-dasharray="6 4"' : '') + ' stroke-linejoin="round"/>';
    });
    if (R > 60) {
      var ends = data.map(function (d, i) { var isEu = euData && d === euData; return { y: sy(d[d.length - 1]), t: isEu ? 'Priemer EÚ' : E.COUNTRIES[codes[i]].name, c: isEu ? 'var(--text-secondary)' : colorOf(codes[i]) }; })
        .sort(function (a, b) { return a.y - b.y; });
      // Rozostupy popisov: zhluky blízkych popisov sa rozložia okolo ich stredu
      ends.forEach(function (e) { e.y0 = e.y; });
      for (var pass = 0; pass < 30; pass++) {
        var moved = false;
        for (var q = 1; q < ends.length; q++) {
          var gap = ends[q].y - ends[q - 1].y;
          if (gap < 14) { var d2 = (14 - gap) / 2; ends[q - 1].y -= d2; ends[q].y += d2; moved = true; }
        }
        if (!moved) break;
      }
      var over = ends.length ? ends[ends.length - 1].y - (H - B) : 0;
      if (over > 0) ends.forEach(function (e) { e.y -= over; });
      var under = ends.length ? T + 4 - ends[0].y : 0;
      if (under > 0) ends.forEach(function (e) { e.y += under; });
      ends.forEach(function (e) { svg += '<text class="endlbl" x="' + (W - R + 6) + '" y="' + (e.y + 4) + '" style="fill:' + e.c + '">' + esc(e.t) + '</text>'; });
    }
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
      var order = codes.map(function (c, i) { return { c: c, y: data[i][j] }; });
      if (euData) order.push({ c: null, y: euData[j] });
      order.sort(function (a, b) { return b.y - a.y; });
      codes.forEach(function (c, i) {
        cg += '<circle cx="' + sx(XS[j]) + '" cy="' + sy(data[i][j]) + '" r="4.5" fill="' + colorOf(c) + '" stroke="var(--surface-1)" stroke-width="2"/>';
      });
      el.querySelector('#crossG').innerHTML = cg;
      showTip('<div class="tt-head">' + nf1.format(XS[j]) + '× priemernej mzdy</div>' + order.map(function (o) {
        return '<div class="tt-row"><span><span class="sw" style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;background:' + (o.c ? colorOf(o.c) : 'var(--text-secondary)') + '"></span>' + esc(o.c ? E.COUNTRIES[o.c].name : 'Priemer EÚ ' + euY) + '</span><span>' + (diff ? nfd1.format(o.y * 100) + ' p. b.' : pct(o.y)) + '</span></div>';
      }).join(''), ev);
    };
    el.onmouseleave = function () { hideTip(); var g2 = el.querySelector('#crossG'); if (g2) g2.innerHTML = ''; };
  }

  // ---------- rozklad rozdielu daňového klinu ----------
  var DPARTS = [
    { k: 'tax', label: 'Daň z príjmu (po dávkach)', color: 'var(--series-2)' },
    { k: 'ee', label: 'Odvody zamestnanca', color: 'var(--series-3)' },
    { k: 'er', label: 'Odvody zamestnávateľa a mzdové dane', color: 'var(--series-4)' }
  ];
  function renderDecomp(rows, s) {
    var sel = $('decompRef'), prev = sel.value;
    var opts = rows.map(function (r) { return [r.code, r.model.name]; });
    if (rows.length) { var a = bench(rows[0].model.year, s).avg; opts.push([a.code, a.model.name]); }
    sel.innerHTML = opts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('');
    if (opts.some(function (o) { return o[0] === prev; })) sel.value = prev;
    if (!rows.length) { $('decompTable').innerHTML = ''; $('decompText').textContent = ''; return; }
    var all = rows.slice(); all.push(bench(rows[0].model.year, s).avg);
    var ref = all.filter(function (r) { return r.code === sel.value; })[0] || all[0];
    var rs = shares(ref);
    var items = all.filter(function (r) { return r !== ref; }).map(function (r) {
      var sh = shares(r), d = {};
      DPARTS.forEach(function (p) { d[p.k] = sh[p.k] - rs[p.k]; });
      return { r: r, d: d, tot: r.taxWedge - ref.taxWedge };
    });
    // Rozsah osi: najväčší súčet kladných alebo záporných zložiek
    var mx = 0.01;
    items.forEach(function (it) {
      var p = 0, n = 0; DPARTS.forEach(function (q) { var v = it.d[q.k]; if (v > 0) p += v; else n -= v; });
      mx = Math.max(mx, p, n);
    });
    var pctX = function (v) { return 50 + v / mx * 48; };
    var barHtml = function (it) {
      var pos = 0, neg = 0, segs = '';
      DPARTS.forEach(function (q) {
        var v = it.d[q.k]; if (Math.abs(v) < 0.00005) return;
        var x0 = v > 0 ? pctX(pos) : pctX(-neg - Math.abs(v)), w = Math.abs(v) / mx * 48;
        if (v > 0) pos += v; else neg += Math.abs(v);
        segs += '<span class="seg-b" style="left:' + x0.toFixed(2) + '%;width:' + w.toFixed(2) + '%;background:' + q.color + '" title="' + esc(q.label) + ': ' + ppTxt(v) + '"></span>';
      });
      return '<div class="dchart">' + segs + '<span class="zero"></span><span class="net" style="left:' + pctX(it.tot).toFixed(2) + '%" title="Rozdiel klinu ' + ppTxt(it.tot) + '"></span></div>' +
        '<div class="dnums">' + DPARTS.map(function (q) { return '<span><i style="background:' + q.color + '"></i>' + ppTxt(it.d[q.k]).replace(' p. b.', '') + '</span>'; }).join('') + '</div>';
    };
    var axis = '<div class="daxis"><span style="left:2%">−' + nf1.format(mx * 100) + '</span><span style="left:50%">0</span><span style="left:98%">+' + nf1.format(mx * 100) + ' p. b.</span></div>';
    $('decompTable').innerHTML = '<thead><tr><th>Krajina</th><th>Daňový klin</th><th>Rozdiel</th><th class="dcol"><div class="dlegend">' +
      DPARTS.map(function (q) { return '<span><i style="background:' + q.color + '"></i>' + q.label + '</span>'; }).join('') + '<span><i class="netl"></i>celkový rozdiel</span></div>' + axis + '</th></tr></thead><tbody>' +
      '<tr class="ref"><td>' + esc(ref.model.name) + ' <span class="vs">(referencia)</span></td><td>' + pct(ref.taxWedge) + '</td><td>–</td><td class="hint-cell">z ceny práce: daň ' + pct(rs.tax) + ' · odvody zamestnanca ' + pct(rs.ee) + ' · odvody zamestnávateľa ' + pct(rs.er) + '</td></tr>' +
      items.map(function (it) {
        return '<tr class="' + (it.r.eu ? 'eu' : it.r.model.country === 'SK' ? 'sk' : '') + '"><td>' + esc(it.r.model.name) + '</td><td>' + pct(it.r.taxWedge) + '</td><td class="tot ' + (it.tot > 0.0005 ? 'up' : it.tot < -0.0005 ? 'down' : '') + '">' + ppTxt(it.tot) + '</td><td class="dcol">' + barHtml(it) + '</td></tr>';
      }).join('') + '</tbody>';
    // Slovné zhrnutie pre prvú porovnávanú krajinu
    var it = items[0];
    if (!it) { $('decompText').textContent = 'Vyberte aspoň dve krajiny alebo porovnajte s priemerom EÚ.'; return; }
    var main = DPARTS.slice().sort(function (a, b) { return Math.abs(it.d[b.k]) - Math.abs(it.d[a.k]); })[0];
    var dir = it.tot > 0.0005 ? 'vyšší' : it.tot < -0.0005 ? 'nižší' : null;
    $('decompText').innerHTML = dir ? '<b>' + esc(it.r.model.name) + '</b> má o ' + nf1.format(Math.abs(it.tot) * 100) + ' p. b. ' + dir + ' daňový klin než ' + esc(ref.model.name) +
      '. Najviac k tomu prispievajú <b>' + main.label.toLowerCase() + '</b> (' + ppTxt(it.d[main.k]) + ').' :
      '<b>' + esc(it.r.model.name) + '</b> má rovnaký daňový klin ako ' + esc(ref.model.name) + '.';
  }
  $('decompRef').addEventListener('change', function () { renderDecomp(lastRows, lastState); });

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
        (m.note ? '<p class="note">' + esc(m.note) + '</p>' : '') + (function () { var vb = valBadge(r.code); return '<p class="note vnote"><span class="vbadge ' + vb.cls + '">' + (vb.cls === 'ok' ? '✓ ' : '⚠ ') + vb.short + '</span> ' + esc(vb.text) + '</p>'; })() + bandHtml + h + '</details>';
    }).join('');
  }

  // ---------- súhrnné karty ----------
  var kpiFocus = null;
  function renderKpis(rows, s) {
    var el = $('kpis');
    if (!rows.length) { el.innerHTML = '<p class="kpi-empty">Vyberte vľavo aspoň jednu krajinu.</p>'; return; }
    var r = rows.filter(function (x) { return x.code === kpiFocus; })[0] || rows.filter(function (x) { return x.code === selected[0]; })[0] || rows[0];
    var b = bench(r.model.year, s).avg, rk = rankOf(r, s);
    var dEu = r.taxWedge - b.taxWedge;
    var keep = Math.round((1 - r.marginalTaxWedge) * 100);
    el.innerHTML = '<div class="kpi-head">Súhrn pre <select id="kpiFocus" aria-label="Krajina v súhrne">' + rows.map(function (x) {
        return '<option value="' + x.code + '"' + (x === r ? ' selected' : '') + '>' + esc(x.model.name) + '</option>'; }).join('') + '</select> pri ' + inputText(s).replace(' krajiny', '') + '</div>' +
      '<div class="kpi-row">' +
      kpi('Daňový klin', pct(r.taxWedge), rk.pos + '. najvyšší z ' + rk.of + ' · ' + (Math.abs(dEu) < 0.0005 ? 'rovnako ako' : ppTxt(dEu) + ' oproti') + ' priemeru EÚ', 'main') +
      kpi('ERM', pct(r.marginalTaxWedge), 'zo zvýšenia ceny práce o 100 € dostane zamestnanec ' + keep + ' €') +
      kpi('Čistá mzda', money(r.net, r.model, s), nf0.format(r.net / r.labourCost * 100) + ' % z ceny práce ' + money(r.labourCost, r.model, s)) +
      kpi('Efektívne zdanenie', pct(r.effectiveRate), 'z hrubej mzdy ' + money(r.gross, r.model, s)) +
      '</div>';
  }
  function kpi(t, v, sub, cls) { return '<div class="kpi ' + (cls || '') + '"><div class="kpi-t">' + t + '</div><div class="kpi-v">' + v + '</div><div class="kpi-s">' + sub + '</div></div>'; }
  $('kpis').addEventListener('change', function (e) { if (e.target.id === 'kpiFocus') { kpiFocus = e.target.value; renderKpis(lastRows, lastState); } });

  // ---------- vybrané krajiny ako štítky ----------
  function renderChips() {
    $('selChips').innerHTML = selected.length ? selected.map(function (c) {
      return '<span class="chip' + (E.COUNTRIES[c].country === 'SK' ? ' sk' : '') + '">' + esc(E.COUNTRIES[c].name) + '<button type="button" data-unsel="' + c + '" aria-label="Odobrať ' + esc(E.COUNTRIES[c].name) + '">×</button></span>';
    }).join('') : '<span class="hint">Nie je vybraná žiadna krajina.</span>';
  }
  $('selChips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-unsel]'); if (!b) return;
    selected = selected.filter(function (c) { return c !== b.dataset.unsel; }); buildCountryList(); render();
  });

  // ---------- záložky ----------
  var TABS = ['table', 'decomp', 'curve', 'stack', 'sim', 'detail', 'method'], curTab = 'table';
  function showTab(t, noRender) {
    if (TABS.indexOf(t) < 0) t = 'table';
    curTab = t;
    document.querySelectorAll('.tabs [data-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === t ? 'true' : 'false'); });
    TABS.forEach(function (x) { var p = $('tab-' + x); if (p) p.hidden = x !== t; });
    if (!noRender) render();
  }
  document.querySelector('.tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab); });
  document.querySelectorAll('[data-goto]').forEach(function (b) { b.addEventListener('click', function () { showTab(b.dataset.goto); document.querySelector('.tabs').scrollIntoView({ behavior: 'smooth', block: 'start' }); }); });
  $('awQuick').addEventListener('click', function (e) { var b = e.target.closest('[data-aw]'); if (!b) return; $('awMult').value = b.dataset.aw; $('awSlider').value = b.dataset.aw; render(); });

  // ---------- hlavné vykreslenie ----------
  function render() {
    var s = state();
    $('awField').classList.toggle('hidden', s.mode !== 'aw');
    $('nomField').classList.toggle('hidden', s.mode !== 'nominal');
    var rows = results(s);
    renderTable(rows, s);
    $('sourceLine').textContent = sourceText(rows);
    renderValLine(rows);
    renderKpis(rows, s);
    renderDecomp(rows, s);
    renderSimImpact(s);
    selSummary(); renderChips();
    $('simDot').hidden = !simOn();
    document.querySelectorAll('#awQuick [data-aw]').forEach(function (b) { b.classList.toggle('on', s.mode === 'aw' && Math.abs(+b.dataset.aw - s.mult) < 1e-9); });
    if (curTab === 'stack') renderStack(rows, s);
    if (curTab === 'curve') renderCurve(s, s.mode === 'aw' ? s.mult : null);
    renderDetails(rows, s);
    try { localStorage.setItem('mzdy-state', JSON.stringify({ s: s, sel: selected, sim: { y: simBaseYear, p: simP } })); } catch (e) { /* bez úložiska */ }
    lastRows = rows; lastState = s;
    clearTimeout(hashTimer); hashTimer = setTimeout(writeHash, 400);
  }
  var lastRows = [], lastState = null, hashTimer;

  // ---------- zdieľateľný odkaz ----------
  // Nastavenie sa ukladá do #mena v adrese (len písmená, číslice a pomlčky, aby ho prenieslo aj zdieľanie artefaktu):
  // k1-<a150|n2000>-<indexy výberových polí>-<krajiny bez pomlčky, napr. SK2024>
  var SEL_FIELDS = ['conv', 'period', 'display', 'sortBy', 'curveMetric', 'curveRange', 'diffMode', 'yearSel', 'layout'];
  // Doplnkové časti odkazu: F<príznaky>, S<názov v hex UTF-8>, X<parametre simulácie>
  function hexOf(t) { return Array.prototype.map.call(new TextEncoder().encode(t), function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join(''); }
  function unhex(h) { var a = []; for (var i = 0; i + 1 < h.length; i += 2) a.push(parseInt(h.substr(i, 2), 16)); try { return new TextDecoder().decode(new Uint8Array(a)); } catch (e) { return ''; } }
  function simEncode() {
    var r = function (x, k) { return Math.round(x * k); };
    var v = [simBaseYear, r(simP.mls, 100), r(simP.eeHealth, 1e5), r(simP.mssabM, 1), r(simP.allowBase, 100), r(simP.allowThr, 100), r(simP.allowMax, 100), r(simP.allowRed, 1e6)];
    simP.brackets.forEach(function (b) { v.push(r(b[0], 100), r(b[1], 1e5)); });
    return 'X' + v.map(function (x) { return Math.max(0, x); }).join('x');
  }
  function simDecode(t) {
    var v = t.slice(1).split('x').map(Number);
    if (v.length < 10 || v.some(isNaN) || !SIM.params[v[0]]) return;
    simBaseYear = v[0];
    simP = { mls: v[1] / 100, eeHealth: v[2] / 1e5, mssabM: v[3], allowBase: v[4] / 100, allowThr: v[5] / 100, allowMax: v[6] / 100, allowRed: v[7] / 1e6, brackets: [] };
    for (var i = 8; i + 1 < v.length; i += 2) simP.brackets.push([v[i] / 100, v[i + 1] / 1e5]);
  }
  var PUBLIC_URL = 'https://claude.ai/artifact/7nUu5sMHdLx2jLXw7W5qoB';
  function encodeState() {
    var s = state();
    var v = s.mode === 'aw' ? 'a' + Math.round(s.mult * 100) : 'n' + Math.round(s.nominal);
    var idx = SEL_FIELDS.map(function (id) { return Math.max(0, $(id).selectedIndex); }).join('');
    var extra = ['F' + (s.euAvg ? 1 : 0) + (s.curveEu ? 1 : 0) + (s.allRows ? 1 : 0)];
    if (curTab !== 'table') extra.push('T' + TABS.indexOf(curTab));
    if (s.scen) extra.push('S' + hexOf(s.scen));
    if (simOn()) extra.push(simEncode());
    return ['k1', v, idx].concat(selected.map(function (c) { return c === SIM_CODE ? 'SKSIM' : c.replace('-', ''); }), extra).join('-');
  }
  function decodeState(h) {
    var t = h.replace(/^#/, '').split('-');
    if (t[0] !== 'k1' || t.length < 3) return false;
    var mode = t[1].charAt(0) === 'n' ? 'nominal' : 'aw', val = parseFloat(t[1].slice(1)) || 0;
    document.querySelector('input[name=mode][value=' + mode + ']').checked = true;
    if (mode === 'aw') { $('awMult').value = val / 100; $('awSlider').value = val / 100; } else $('nominal').value = val;
    SEL_FIELDS.forEach(function (id, i) { var n = parseInt(t[2].charAt(i), 10); if (!isNaN(n) && n < $(id).options.length) $(id).selectedIndex = n; });
    t.slice(3).forEach(function (c) {
      if (/^F\d\d\d?$/.test(c)) { $('euAvg').checked = c.charAt(1) === '1'; $('curveEu').checked = c.charAt(2) === '1'; $('allRows').checked = c.charAt(3) === '1'; }
      else if (/^T\d$/.test(c)) showTab(TABS[+c.charAt(1)], true);
      else if (/^S[0-9a-f]+$/.test(c)) $('scenName').value = unhex(c.slice(1));
      else if (/^X[\dx]+$/.test(c)) simDecode(c);
    });
    buildSim();
    selected = t.slice(3).map(function (c) { if (c === 'SKSIM') return SIM_CODE; var m = /^([A-Z]{2})(\d{4})?$/.exec(c); return m ? m[1] + (m[2] ? '-' + m[2] : '') : null; })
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

  // ---------- zdroj pre citáciu ----------
  var EDITION = { 2014: 'Taxing Wages 2015 (daňový rok 2014)', 2024: 'Taxing Wages 2025 (rok 2024)', 2025: 'Taxing Wages 2026 (rok 2025)' };
  function sourceText(rows) {
    var years = {}, sk26 = false, se24 = false, sim = false;
    (rows || []).forEach(function (r) {
      if (EDITION[r.model.year]) years[r.model.year] = 1;
      if (r.code === 'SK-2026') sk26 = true;
      if (r.code === 'SE-2024') se24 = true;
      if (r.code === SIM_CODE) sim = true;
    });
    var ed = Object.keys(years).sort().reverse().map(function (y) { return EDITION[y]; });
    var t = 'Zdroj: OECD ' + (ed.length ? ed.join(', ') : 'Taxing Wages') + (sk26 ? '; Slovensko 2026 podľa zákona č. 261/2025 Z. z.' : '') +
      (sim ? '; Slovensko – simulácia: upravené parametre, orientačný výpočet' : '') + '; vlastný výpočet (mzdová kalkulačka). Slobodný zamestnanec bez detí.';
    if (se24) t += ' Švédsko 2024: OECD tabuľka pri 67 % AW uvádza hraničnú sadzbu o 1,1 p. b. vyššiu, než vychádza z jej vlastných rovníc.';
    return t;
  }

  function inputText(s) {
    return s.mode === 'aw' ? nf0.format(s.mult * 100) + ' % priemernej mzdy krajiny' :
      nf0.format(s.nominal) + ' € ' + (s.period === 'month' ? 'mesačne' : 'ročne') + (s.conv === 'ppp' ? ' (parita kúpnej sily SK)' : ' (výmenný kurz)');
  }
  // ---------- export ----------
  var nfx = new Intl.NumberFormat('sk-SK', { useGrouping: false, maximumFractionDigits: 2 });
  function tableMatrix() {
    var s = lastState, rows = lastRows;
    var out = [];
    if (s.scen) out.push([s.scen]);
    out.push(['Zadanie: ' + inputText(s)]);
    out.push(['Ukazovateľ'].concat(rows.map(function (r) { return r.model.name; })));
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
    out.push(['Percentá sú v %, sumy ' + (s.period === 'month' ? 'mesačne' : 'ročne') + '.']);
    out.push([sourceText(rows)]);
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
  // Dlhý (tidy) formát: jeden riadok = krajina × ukazovateľ; čiarka ako oddeľovač, bodka ako desatinná čiarka
  var LONG_ID = { 'Hrubá mzda': 'gross', 'násobok priemernej mzdy': 'pct_aw', 'priemerná mzda krajiny': 'aw', 'Odvody zamestnanca': 'ee_ssc', 'Daň z príjmu': 'income_tax',
    'z toho štátna (vrátane kreditov)': 'cg_tax', 'z toho miestna / regionálna': 'local_tax', 'Dávky (cash transfers)': 'cash_transfers', 'Čistá mzda': 'net',
    'Odvody zamestnávateľa a mzdové dane': 'er_ssc', 'Celková cena práce': 'labour_cost', 'čistá mzda / cena práce': 'net_to_lc', 'Priemerná sadzba dane z príjmu': 'avg_income_tax_rate',
    'Odvody zamestnanca / hrubá mzda': 'avg_ee_ssc_rate', 'Efektívne zdanenie zamestnanca': 'avg_personal_rate', 'Daňový klin': 'tax_wedge',
    'ERM – efektívna hraničná sadzba': 'marginal_tax_wedge', 'Hraničná sadzba zamestnanca': 'marginal_net_rate' };
  function longMatrix() {
    var s = lastState, rows = lastRows.slice();
    if (rows.length) rows.push(bench(rows[0].model.year, s).avg);
    var out = [['scenario', 'code', 'country', 'year', 'input', 'period', 'indicator', 'indicator_sk', 'value', 'unit', 'tax_wedge_rank', 'source']];
    var src = sourceText(lastRows);
    rows.forEach(function (r) {
      var rk = r.eu ? null : rankOf(r, s);
      tableSpec(s).forEach(function (row) {
        if (row.g) return;
        if (r.eu && row.t !== 'pct' && row.t !== 'aw') return;
        var v = row.f(r), val, un;
        if (row.t === 'pct' || row.t === 'aw') { val = +(v * 100).toFixed(3); un = '%'; }
        else { val = +disp(v, r.model, s).toFixed(2); un = unit(r.model, s); }
        out.push([s.scen, r.code, r.eu ? 'EU average' : r.model.cname, r.model.year, inputText(s), s.period === 'month' ? 'month' : 'year',
          LONG_ID[row.label] || row.label, row.label, String(val), un, rk ? rk.pos : '', src]);
      });
    });
    return out;
  }
  $('csvLong').addEventListener('click', function () {
    saveFile('mzdy-data-' + stamp() + '.csv', '\ufeff' + longMatrix().map(function (r) {
      return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(',');
    }).join('\r\n'), $('exportMsg'));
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
      var sw = sp.querySelector('.sw'); return { c: sw ? (sw.classList.contains('sw-dash') ? 'dash' : col(sw.style.background)) : null, t: sp.textContent };
    });
    var clone = svg.cloneNode(true), xs = new XMLSerializer();
    ['#crossG', '#hit'].forEach(function (q) { var n = clone.querySelector(q); if (n) n.remove(); });
    var inner = Array.prototype.map.call(clone.childNodes, function (n) { return xs.serializeToString(n); }).join('');
    var legH = 0, legSvg = '', x = 0, y = 0;
    leg.forEach(function (l) {
      var w = 22 + l.t.length * 7.2;
      if (x + w > W) { x = 0; y += 22; }
      legSvg += (l.c === 'dash' ? '<line x1="' + x + '" x2="' + (x + 12) + '" y1="' + (y + 9) + '" y2="' + (y + 9) + '" stroke="' + cs.getPropertyValue('--text-secondary').trim() + '" stroke-width="2" stroke-dasharray="4 2"/>' :
        l.c ? '<rect x="' + x + '" y="' + (y + 3) + '" width="12" height="12" rx="2" fill="' + l.c + '"/>' : '') + '<text class="lg" x="' + (x + (l.c ? 18 : 0)) + '" y="' + (y + 13) + '">' + esc(l.t) + '</text>';
      x += w + 14;
    });
    if (leg.length) legH = y + 30;
    var srcLines = [], perLine = Math.floor(W / 6.4), words = sourceText(lastRows).split(' '), ln = '';
    words.forEach(function (w) { if ((ln + ' ' + w).length > perLine && ln) { srcLines.push(ln); ln = w; } else ln = ln ? ln + ' ' + w : w; });
    if (ln) srcLines.push(ln);
    var head = 34, foot = 8 + srcLines.length * 16, TH = head + legH + H + foot;
    var txt = cs.getPropertyValue('--text-primary').trim(), sec = cs.getPropertyValue('--text-secondary').trim(), grid = cs.getPropertyValue('--grid').trim(), bg = cs.getPropertyValue('--surface-1').trim() || '#fff';
    var out = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + TH + '" viewBox="0 0 ' + W + ' ' + TH + '">' +
      '<style>text{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:12px;fill:' + sec + '}.lbl,.lg{fill:' + txt + ';font-size:13px}.t{font-size:17px;font-weight:600;fill:' + txt + '}.gridline{stroke:' + grid + '}.axis{stroke:' + sec + '}.now{stroke:' + sec + ';stroke-dasharray:4 4}.oecd{stroke:' + grid + ';stroke-width:2}.inbar{fill:#fff;font-size:11.5px;font-weight:600}.inbar.dark{fill:#3a2a00}.endlbl{font-weight:600}.lbl.sk{font-weight:700}</style>' +
      '<rect width="100%" height="100%" fill="' + bg + '"/>' +
      '<text class="t" x="0" y="20">' + esc(title) + '</text>' +
      '<g transform="translate(0,' + head + ')">' + legSvg + '</g>' +
      '<g transform="translate(0,' + (head + legH) + ')">' + col(inner) + '</g>' +
      srcLines.map(function (l, i) { return '<text x="0" y="' + (TH - 4 - (srcLines.length - 1 - i) * 16) + '">' + esc(l) + '</text>'; }).join('') + '</svg>';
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
      var title = b.closest('section').querySelector('h2').firstChild.textContent.trim();
      if (p[0] === 'curveChart') title += ' – ' + $('curveMetric').selectedOptions[0].textContent + ($('diffMode').value ? ' (rozdiel)' : '');
      else title += ' – ' + inputText(lastState);
      if (lastState.scen) title = lastState.scen + ': ' + title;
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
      if (s.layout) $('layout').value = s.layout;
      if (s.euAvg != null) $('euAvg').checked = s.euAvg;
      if (s.curveEu != null) $('curveEu').checked = s.curveEu;
      if (s.scen) $('scenName').value = s.scen;
      if (s.allRows != null) $('allRows').checked = s.allRows;
      if (saved.sim && saved.sim.p && SIM.params[saved.sim.y]) { simBaseYear = saved.sim.y; simP = saved.sim.p; buildSim(); }
    } catch (e) { /* ignorovať */ }
  }

  $('awSlider').addEventListener('input', function () { $('awMult').value = this.value; render(); });
  $('awMult').addEventListener('input', function () { $('awSlider').value = this.value; render(); });
  ['nominal', 'conv', 'period', 'display', 'sortBy', 'curveMetric', 'curveRange', 'diffMode', 'layout', 'euAvg', 'curveEu', 'allRows'].forEach(function (id) {
    $(id).addEventListener(id === 'nominal' ? 'input' : 'change', render);
  });
  $('scenName').addEventListener('input', render);
  var resizeT, lastW = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth === lastW) return; lastW = window.innerWidth; clearTimeout(resizeT); resizeT = setTimeout(render, 150); });
  document.querySelectorAll('input[name=mode]').forEach(function (r) { r.addEventListener('change', render); });

  simP = simDefaults(simBaseYear); buildSim();
  if (!decodeState(location.hash)) restore(); else lastHash = location.hash.slice(1);
  selected = selected.filter(function (c) { return E.COUNTRIES[c]; });
  renderSimForm();
  $('simOn').checked = simOn();
  buildCountryList();
  render();
})();
