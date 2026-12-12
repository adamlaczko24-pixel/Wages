// Česko – OECD Taxing Wages 2026, kapitola Czechia (2025)
(function (E) {
  var CEIL = 2234736, BRACKET = 1676052;
  E.register({
    code: 'CZ', name: 'Česko', currency: 'CZK', aw: 584744, perUSD: 21.882, awPPP: 45133,
    calc: function (earn) {
      var soc = 0.071 * Math.min(earn, CEIL), health = 0.045 * earn;
      var gross = E.tax(earn, [[0, 0.15], [BRACKET, 0.23]]);
      var cr = Math.min(30840, gross);
      return {
        ded: [],
        taxBase: earn,
        bands: [{ title: 'Daň z príjmu', base: earn, sch: [[0, 0.15], [BRACKET, 0.23]] }],
        grossTax: gross,
        credits: [['Zľava na poplatníka', cr]],
        cgTax: gross - cr,
        local: [],
        ee: [['Sociálne poistenie (7,1 %)', soc], ['Zdravotné poistenie (4,5 %)', health]],
        er: [['Sociálne poistenie (24,8 %)', 0.248 * Math.min(earn, CEIL)], ['Zdravotné poistenie (9 %)', 0.09 * earn]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
