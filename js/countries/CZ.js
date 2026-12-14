// Česko – OECD Taxing Wages, kapitola Czechia (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
(function (E) {
  function make(p) {
    var sch = [[0, 0.15], [p.bracket, 0.23]];
    return {
      code: 'CZ', year: p.year, name: 'Česko', currency: 'CZK', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      calc: function (earn) {
        var soc = 0.071 * Math.min(earn, p.ceil), health = 0.045 * earn;
        var gross = E.tax(earn, sch);
        var cr = Math.min(30840, gross);
        return {
          ded: [],
          taxBase: earn,
          bands: [{ title: 'Daň z príjmu', base: earn, sch: sch }],
          grossTax: gross,
          credits: [['Zľava na poplatníka', cr]],
          cgTax: gross - cr,
          local: [],
          ee: [['Sociálne poistenie (7,1 %)', soc], ['Zdravotné poistenie (4,5 %)', health]],
          er: [['Sociálne poistenie (24,8 %)', 0.248 * Math.min(earn, p.ceil)], ['Zdravotné poistenie (9 %)', 0.09 * earn]],
          cash: []
        };
      }
    };
  }
  E.register(make({ year: 2025, aw: 584744, perUSD: 21.882, awPPP: 45133, ceil: 2234736, bracket: 1676052 }));
  E.register(make({ year: 2024, aw: 549741, perUSD: 23.2, awPPP: 43241, ceil: 2110416, bracket: 1582812 }));
  // 2014: „superhrubá mzda“ – základ dane = hrubá mzda + odvody zamestnávateľa (34 %), sadzba 15 %
  (function () {
    var CEIL = 1245216, sch = [[0, 0.15]];
    E.register({
      code: 'CZ', year: 2014, name: 'Česko', currency: 'CZK', aw: 312084, perUSD: 20.76, awPPP: 23058,
      note: 'Základom dane je tzv. superhrubá mzda (hrubá mzda + 34 % odvodov zamestnávateľa).',
      calc: function (earn) {
        var base = earn * 1.34;
        var gross = E.tax(base, sch);
        var cr = Math.min(24840, gross);
        return {
          ded: [['Odvody zamestnávateľa pripočítané k základu (34 %)', -0.34 * earn]],
          taxBase: base,
          bands: [{ title: 'Daň z príjmu (zo superhrubej mzdy)', base: base, sch: sch }],
          grossTax: gross,
          credits: [['Zľava na poplatníka', cr]],
          cgTax: gross - cr,
          local: [],
          ee: [['Sociálne poistenie (6,5 %)', 0.065 * Math.min(earn, CEIL)], ['Zdravotné poistenie (4,5 %)', 0.045 * earn]],
          er: [['Sociálne poistenie (25 %)', 0.25 * Math.min(earn, CEIL)], ['Zdravotné poistenie (9 %)', 0.09 * earn]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
