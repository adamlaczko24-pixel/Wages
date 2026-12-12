// Lotyšsko – OECD Taxing Wages 2026, kapitola Latvia (2025)
(function (E) {
  var CEIL = 105300;
  E.register({
    code: 'LV', name: 'Lotyšsko', currency: 'EUR', aw: 21321, perUSD: 0.88, awPPP: 42975,
    calc: function (earn) {
      var soc = 0.10 * Math.min(earn, CEIL), health = 0.005 * earn;
      var solEe = E.pos(earn - CEIL) * 0.10;
      var basic = earn > 0 ? 6120 : 0;
      var al = Math.min(basic + soc + health + solEe, earn);
      var x = E.pos(earn - al);
      var t = E.tax(x, [[0, 0.255], [CEIL, 0.33]]);
      return {
        ded: [['Nezdaniteľné minimum', Math.min(basic, earn)], ['Odvody zamestnanca', al - Math.min(basic, earn)]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu', base: x, sch: [[0, 0.255], [CEIL, 0.33]] }],
        grossTax: t + solEe,
        credits: [],
        cgTax: t + solEe,
        cgTaxParts: [['Daň z príjmu (25,5 % / 33 %)', t], ['Solidárna daň zamestnanca (nad 105 300 €)', solEe]],
        local: [],
        ee: [['Sociálne poistenie (10 %)', soc], ['Zdravotné poistenie (0,5 %)', health]],
        er: [['Sociálne poistenie (23,59 %)', 0.2359 * Math.min(earn, CEIL)], ['Solidárna daň zamestnávateľa', E.pos(earn - CEIL) * 0.145], ['Poplatok za podnikateľské riziko', earn > 0 ? 4.32 : 0]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
