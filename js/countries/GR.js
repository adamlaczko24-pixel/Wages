// Grécko – OECD Taxing Wages, kapitola Greece (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
(function (E) {
  var sch = [[0, 0.09], [10000, 0.22], [20000, 0.28], [30000, 0.36], [40000, 0.44]];
  function make(p) {
    var pct = function (x) { return String(+(x * 100).toFixed(2)).replace('.', ','); };
    return {
      code: 'GR', year: p.year, name: 'Grécko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      calc: function (earn) {
        var ssc = p.ee * Math.min(earn, p.ceil);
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
          ee: [['Sociálne a zdravotné poistenie (' + pct(p.ee) + ' %)', ssc]],
          er: [['Sociálne a zdravotné poistenie (' + pct(p.er) + ' %)', p.er * Math.min(earn, p.ceil)]],
          cash: []
        };
      }
    };
  }
  E.register(make({ year: 2025, aw: 26563, perUSD: 0.88, awPPP: 50974, ee: 0.1337, er: 0.2179, ceil: 106016.68 }));
  E.register(make({ year: 2024, aw: 25198, perUSD: 0.92, awPPP: 48368, ee: 0.1387, er: 0.2229, ceil: 103229.42 }));
  // 2014: sadzby 22/32/42 %, zľava 2 100 € (krátená o 100 € za každých 1 000 € nad 21 000 €), solidárny príspevok
  (function () {
    var sch14 = [[0, 0.22], [25000, 0.32], [42000, 0.42]];
    var sol = [[0, 0], [12000, 0.01], [20000, 0.02], [50000, 0.03], [100000, 0.04]];
    var CEIL = 77655.2;
    E.register({
      code: 'GR', year: 2014, name: 'Grécko', currency: 'EUR', aw: 20168, perUSD: 0.75, awPPP: 32467,
      calc: function (earn) {
        var ssc = 0.16 * Math.min(earn, CEIL);
        var taxInc = E.pos(earn - ssc);
        var t = E.tax(taxInc, sch14);
        var cr = Math.min(t, E.pos(2100 - Math.floor(E.pos(earn - 21000) / 1000) * 100));
        var solC = taxInc > 12000 ? E.rateAt(taxInc, sol) * taxInc : 0;
        return {
          ded: [['Odvody zamestnanca', ssc]],
          taxBase: taxInc,
          bands: [{ title: 'Daň z príjmu', base: taxInc, sch: sch14 }],
          grossTax: t,
          credits: [['Daňová zľava (2 100 €)', cr]],
          cgTax: t - cr + solC,
          cgTaxParts: [['Daň z príjmu', t - cr], ['Solidárny príspevok (sadzba z celého príjmu)', solC]],
          local: [],
          ee: [['Sociálne a zdravotné poistenie (16 %)', ssc]],
          er: [['Sociálne a zdravotné poistenie (26,01 %)', 0.2601 * Math.min(earn, CEIL)]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
