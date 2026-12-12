// Slovinsko – OECD Taxing Wages 2026, kapitola Slovenia (2025)
(function (E) {
  var sch = [[0, 0.16], [9210.26, 0.26], [27089, 0.33], [54178, 0.39], [78016.32, 0.50]];
  var MINBASE = 17243.42;
  E.register({
    code: 'SI', name: 'Slovinsko', currency: 'EUR', aw: 30135, perUSD: 0.88, awPPP: 53697,
    calc: function (earn) {
      var on = earn > 0 ? 1 : 0;
      var ssc = 0.226 * earn, chc = on * 441.7;
      var add = E.pos(19736.99 - 1.17259 * earn);
      var al = Math.min(on * 5260 + add + ssc + chc, earn);
      var x = E.pos(earn - al);
      var t = E.tax(x, sch);
      var low = on && earn < MINBASE ? (0.166 + 0.226) * (MINBASE - earn) : 0;
      return {
        ded: [['Všeobecná úľava', Math.min(on * 5260, earn)], ['Dodatočná úľava pre nízke príjmy', Math.min(add, E.pos(earn - 5260))], ['Odvody zamestnanca', ssc + chc]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu', base: x, sch: sch }],
        grossTax: t,
        credits: [],
        cgTax: t,
        local: [],
        ee: [['Sociálne a zdravotné poistenie (22,6 %)', ssc], ['Povinný zdravotný príspevok (paušál)', chc]],
        er: [['Sociálne a zdravotné poistenie (16,6 %)', 0.166 * earn + low]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
