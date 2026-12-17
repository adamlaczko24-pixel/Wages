/*
 * Výpočtové jadro mzdovej kalkulačky.
 * Zdroj parametrov: OECD (2026), Taxing Wages 2026 (daňový rok 2025).
 * Modely krajín sú v js/countries.js, toto je spoločná logika.
 */
(function (root) {
  'use strict';

  // Progresívna sadzba: sch = [[dolná hranica pásma, sadzba], ...] zoradené vzostupne, prvé pásmo od 0.
  function tax(income, sch) {
    var t = 0;
    for (var i = 0; i < sch.length; i++) {
      var lo = sch[i][0];
      var hi = i + 1 < sch.length ? sch[i + 1][0] : Infinity;
      if (income <= lo) break;
      t += (Math.min(income, hi) - lo) * sch[i][1];
    }
    return t;
  }
  // Hraničná sadzba pre daný príjem (sadzba pásma).
  function rateAt(income, sch) {
    var r = sch[0][1];
    for (var i = 0; i < sch.length; i++) if (income > sch[i][0]) r = sch[i][1];
    return r;
  }
  // Rozpis základu po pásmach: [{lo, hi, rate, amount, tax}]. fn = vlastná funkcia dane (napr. nemecký vzorec).
  function bands(base, sch, fn) {
    var out = [];
    for (var i = 0; i < sch.length; i++) {
      var lo = sch[i][0], hi = i + 1 < sch.length ? sch[i + 1][0] : Infinity;
      var amount = Math.max(0, Math.min(base, hi) - lo);
      var tax = fn ? (amount > 0 ? fn(Math.min(base, hi)) - fn(lo) : 0) : amount * sch[i][1];
      out.push({ lo: lo, hi: hi, rate: sch[i][1], amount: amount, tax: tax });
    }
    return out;
  }
  function pos(x) { return x > 0 ? x : 0; }
  function clamp(x, lo, hi) { return Math.min(hi, Math.max(lo, x)); }
  // Taper(value, income, threshold, rate) podľa technickej poznámky OECD.
  function taper(value, income, threshold, rate) {
    if (income < threshold) return value;
    return pos(value - rate * (income - threshold));
  }
  function sum(items) {
    var s = 0;
    (items || []).forEach(function (it) { s += it[1]; });
    return s;
  }

  var COUNTRIES = {};
  // Kurz EUR za 1 USD v jednotlivých rokoch (OECD Taxing Wages, tabuľka A.7).
  var EUR_USD = { 2014: 0.75, 2024: 0.92, 2025: 0.88, 2026: 0.88 };
  // Model krajiny pre daný rok. Kód: 'AT' (rok 2025), 'AT-2024', 'AT-2014', 'SK-2026'.
  function register(model) {
    model.year = model.year || 2025;
    model.country = model.country || model.code;
    model.code = model.country + (model.year === 2025 ? '' : '-' + model.year);
    model.cname = model.cname || model.name;
    model.name = model.cname + ' ' + model.year;
    model.eurUSD = EUR_USD[model.year];
    COUNTRIES[model.code] = model;
  }
  var YEARS = [2014, 2024, 2025, 2026];

  // Hrubý výpočet bez hraničných sadzieb.
  function raw(model, earn) {
    var r = model.calc(Math.max(0, earn));
    var local = sum(r.local);
    var incomeTax = r.cgTax + local;
    var ee = sum(r.ee), er = sum(r.er), cash = sum(r.cash);
    var net = earn - incomeTax - ee + cash;
    var labourCost = earn + er;
    return {
      detail: r,
      gross: earn,
      cgTax: r.cgTax,
      localTax: local,
      incomeTax: incomeTax,
      eeSSC: ee,
      erSSC: er,
      cash: cash,
      net: net,
      labourCost: labourCost
    };
  }

  /*
   * Kompletný výpočet:
   *  - priemerné sadzby (podľa OECD): daň z príjmu / hrubá mzda, odvody zamestnanca / hrubá mzda,
   *    efektívne zdanenie zamestnanca = (daň + odvody zamestnanca − dávky) / hrubá mzda,
   *    daňový klin = (daň + odvody zamestnanca + odvody zamestnávateľa − dávky) / celková cena práce.
   *  - hraničné sadzby: zvýšenie hrubej mzdy o 1 jednotku meny (rovnako ako tabuľky OECD).
   *    ERM (efektívna hraničná sadzba) = 1 − Δčistá mzda / Δcena práce  (hraničný daňový klin)
   *    hraničná sadzba zamestnanca = 1 − Δčistá mzda / Δhrubá mzda
   */
  function compute(model, earn, opts) {
    opts = opts || {};
    var d = opts.delta || 1;
    var a = raw(model, earn);
    var b = raw(model, earn + d);
    var res = a;
    res.avgIncomeTax = earn > 0 ? a.incomeTax / earn : 0;
    res.avgEeSSC = earn > 0 ? a.eeSSC / earn : 0;
    res.effectiveRate = earn > 0 ? (a.incomeTax + a.eeSSC - a.cash) / earn : 0;
    res.taxWedge = a.labourCost > 0 ? (a.labourCost - a.net) / a.labourCost : 0;
    var dNet = b.net - a.net, dLc = b.labourCost - a.labourCost;
    res.marginalTaxWedge = dLc !== 0 ? 1 - dNet / dLc : 0;
    res.marginalNetRate = 1 - dNet / d;
    res.aw = model.aw;
    res.pctAW = earn / model.aw;
    return res;
  }

  var api = {
    tax: tax, rateAt: rateAt, bands: bands, pos: pos, clamp: clamp, taper: taper, sum: sum,
    COUNTRIES: COUNTRIES, YEARS: YEARS, register: register, compute: compute, raw: raw
  };
  root.WageEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
