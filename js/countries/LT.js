// Litva – OECD Taxing Wages, kapitola Lithuania (2025: TW 2026, 2024: TW 2025; v roku 2014 Litva nebola členom OECD)
(function (E) {
  function make(p) {
  var CEIL = p.ceil, MINW = p.minw;
  function basicAl(earn) {
    if (earn < 8964) return earn;
    if (earn < MINW) return 8964;
    if (earn < p.brk) return E.pos(8964 - p.red * (earn - MINW));
    return E.pos(4800 - 0.18 * (earn - 7704));
  }
  return {
    code: 'LT', year: p.year, name: 'Litva', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
    calc: function (earn) {
      var b = earn > 0 ? basicAl(earn) : 0;
      var x = E.pos(earn - b);
      var t = E.tax(x, [[0, 0.20], [CEIL, 0.32]]);
      var soc = 0.1252 * Math.min(earn, CEIL), health = 0.0698 * earn;
      var low = earn > 0 && earn < MINW;
      return {
        ded: [['Nezdaniteľné minimum (klesajúce)', b]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu', base: x, sch: [[0, 0.20], [CEIL, 0.32]] }],
        grossTax: t,
        credits: [],
        cgTax: t,
        local: [],
        ee: [['Sociálne poistenie (12,52 %)', soc], ['Zdravotné poistenie (6,98 %)', health]],
        er: [['Sociálne poistenie (1,47 %)', 0.0147 * earn + (low ? (MINW - earn) * 0.2097 : 0)], ['Príspevok do garančného a dlhodobého fondu (0,32 %)', low ? MINW * 0.0032 : earn * 0.0032]],
        cash: []
      };
    }
  };
  }
  E.register(make({ year: 2025, aw: 28474, perUSD: 0.88, awPPP: 56643, ceil: 126532.8, minw: 12456, red: 0.49, brk: 28647.48 }));
  E.register(make({ year: 2024, aw: 25757, perUSD: 0.92, awPPP: 52604, ceil: 114162, minw: 11088, red: 0.5, brk: 26004 }));
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
