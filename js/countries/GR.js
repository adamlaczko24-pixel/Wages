// Grécko – OECD Taxing Wages 2026, kapitola Greece (2025)
(function (E) {
  var sch = [[0, 0.09], [10000, 0.22], [20000, 0.28], [30000, 0.36], [40000, 0.44]];
  var CEIL = 106016.68;
  E.register({
    code: 'GR', name: 'Grécko', currency: 'EUR', aw: 26563, perUSD: 0.88, awPPP: 50974,
    calc: function (earn) {
      var ssc = 0.1337 * Math.min(earn, CEIL);
      var taxInc = E.pos(earn - ssc);
      var t = E.tax(taxInc, sch);
      var cr = Math.min(t, E.pos(777 - 0.02 * E.pos(taxInc - 12000)));
      return {
        ded: [['Odvody zamestnanca', ssc]],
        taxBase: taxInc,
        bands: [{ title: 'Daň z príjmu', base: taxInc, sch: sch }],
        grossTax: t,
        credits: [['Daňová zľava (777 €, klesá o 2 % príjmu nad 12 000)', cr]],
        cgTax: t - cr,
        local: [],
        ee: [['Sociálne a zdravotné poistenie (13,37 %)', ssc]],
        er: [['Sociálne a zdravotné poistenie (21,79 %)', 0.2179 * Math.min(earn, CEIL)]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
