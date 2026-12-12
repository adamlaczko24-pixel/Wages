// Litva – OECD Taxing Wages 2026, kapitola Lithuania (2025)
(function (E) {
  var CEIL = 126532.8, MINW = 12456;
  function basicAl(earn) {
    if (earn < 8964) return earn;
    if (earn < MINW) return 8964;
    if (earn < 28647.48) return E.pos(8964 - 0.49 * (earn - MINW));
    return E.pos(4800 - 0.18 * (earn - 7704));
  }
  E.register({
    code: 'LT', name: 'Litva', currency: 'EUR', aw: 28474, perUSD: 0.88, awPPP: 56643,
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
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
