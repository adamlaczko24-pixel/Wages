// Portugalsko – OECD Taxing Wages, kapitola Portugal (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
(function (E) {
  function make(p) {
  var sch = p.sch, MW = p.mw, SD = p.sd;
  return {
    code: 'PT', year: p.year, name: 'Portugalsko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
    note: 'Existenčné minimum zjednodušené: daň nesmie znížiť príjem pod ' + MW + ' €.',
    calc: function (earn) {
      var ssc = 0.11 * earn;
      var ded = Math.min(Math.max(SD, ssc), earn);
      var x = E.pos(earn - ded);
      var t = E.tax(x, sch) + 0.025 * E.pos(Math.min(x, 250000) - 80000) + 0.05 * E.pos(x - 250000);
      var capped = earn < MW ? 0 : Math.min(t, earn - MW);
      return {
        ded: [['Špecifický odpočet (max. z ' + String(SD).replace('.', ',') + ' € a odvodov)', ded]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu (IRS)', base: x, sch: sch }],
        grossTax: t,
        credits: capped < t ? [['Existenčné minimum', t - capped]] : [],
        cgTax: capped,
        local: [],
        ee: [['Sociálne poistenie (11 %)', ssc]],
        er: [['Sociálne poistenie (23,75 %)', 0.2375 * earn]],
        cash: []
      };
    }
  };
  }
  E.register(make({ year: 2025, aw: 24254, perUSD: 0.88, awPPP: 45882, sd: 4462.15, mw: 12180,
    sch: [[0, 0.125], [8059, 0.16], [12160, 0.215], [17233, 0.244], [22306, 0.314], [28400, 0.349], [41629, 0.431], [44987, 0.446], [83696, 0.48]] }));
  E.register(make({ year: 2024, aw: 22588, perUSD: 0.92, awPPP: 43184, sd: 4350.24, mw: 11480,
    sch: [[0, 0.13], [7703, 0.165], [11623, 0.22], [16472, 0.25], [21321, 0.32], [27146, 0.355], [39791, 0.435], [51997, 0.45], [81199, 0.48]] }));

  // 2014: sadzby 14,5 – 48 %, mimoriadna prirážka (sobretaxa) 3,5 % nad minimálnou mzdou
  (function () {
    var sch = [[0, 0.145], [7000, 0.285], [20000, 0.37], [40000, 0.45], [80000, 0.48]];
    E.register({
      code: 'PT', year: 2014, name: 'Portugalsko', currency: 'EUR', aw: 17436, perUSD: 0.75, awPPP: 29805,
      calc: function (earn) {
        var ssc = 0.11 * earn;
        var ded = Math.min(Math.max(Math.min(earn, 4104), ssc), earn);
        var x = E.pos(earn - ded);
        var t = x > 1911 ? E.tax(x, sch) : 0;
        var cr = Math.min(t, 213.75);
        var base = earn - t > 8148 ? t - cr : 0;
        var sur = 0.035 * E.pos(x - 6790);
        var sol = 0.025 * E.pos(Math.min(x, 250000) - 80000) + 0.05 * E.pos(x - 250000);
        return {
          ded: [['Špecifický odpočet (max. zo 4 104 € a odvodov)', ded]],
          taxBase: x,
          bands: [{ title: 'Daň z príjmu (IRS)', base: x, sch: sch }],
          grossTax: t + sur + sol,
          credits: [['Základná zľava (213,75 €)', t - base]],
          cgTax: base + sur + sol,
          cgTaxParts: [['Daň z príjmu (IRS)', base], ['Mimoriadna prirážka (3,5 %)', sur], ['Solidárna prirážka', sol]],
          local: [],
          ee: [['Sociálne poistenie (11 %)', ssc]],
          er: [['Sociálne poistenie (23,75 %)', 0.2375 * earn]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
