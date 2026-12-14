// Slovinsko – OECD Taxing Wages, kapitola Slovenia (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
(function (E) {
  function make(p) {
  var sch = p.sch, MINBASE = p.minbase, BASIC = p.basic, EE = p.ee, ER = p.er;
  var pct = function (x) { return String(+(x * 100).toFixed(2)).replace('.', ','); };
  return {
    code: 'SI', year: p.year, name: 'Slovinsko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
    calc: function (earn) {
      var on = earn > 0 ? 1 : 0;
      var ssc = EE * earn, chc = on * p.chc;
      var add = E.pos(p.add - 1.17259 * earn);
      var al = Math.min(on * BASIC + add + ssc + chc, earn);
      var x = E.pos(earn - al);
      var t = E.tax(x, sch);
      var low = on && earn < MINBASE ? (ER + EE) * (MINBASE - earn) : 0;
      return {
        ded: [['Všeobecná úľava', Math.min(on * BASIC, earn)], ['Dodatočná úľava pre nízke príjmy', Math.min(add, E.pos(earn - BASIC))], ['Odvody zamestnanca', ssc + chc]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu', base: x, sch: sch }],
        grossTax: t,
        credits: [],
        cgTax: t,
        local: [],
        ee: [['Sociálne a zdravotné poistenie (' + pct(EE) + ' %)', ssc]].concat(p.chc ? [['Povinný zdravotný príspevok (paušál)', chc]] : []),
        er: [['Sociálne a zdravotné poistenie (' + pct(ER) + ' %)', ER * earn + low]],
        cash: []
      };
    }
  };
  }
  E.register(make({ year: 2025, aw: 30135, perUSD: 0.88, awPPP: 53697, basic: 5260, add: 19736.99, ee: 0.226, er: 0.166, chc: 441.7, minbase: 17243.42,
    sch: [[0, 0.16], [9210.26, 0.26], [27089, 0.33], [54178, 0.39], [78016.32, 0.50]] }));
  E.register(make({ year: 2024, aw: 27756, perUSD: 0.92, awPPP: 51729, basic: 5000, add: 18761.40, ee: 0.221, er: 0.161, chc: 420, minbase: 14572.22,
    sch: [[0, 0.16], [8755, 0.26], [25750, 0.33], [51500, 0.39], [74160, 0.50]] }));

  // 2014: všeobecná úľava v troch stupňoch podľa príjmu, sadzby 16 / 27 / 41 / 50 %
  (function () {
    var sch = [[0, 0.16], [8021.34, 0.27], [18960.28, 0.41], [70907.2, 0.50]];
    E.register({
      code: 'SI', year: 2014, name: 'Slovinsko', currency: 'EUR', aw: 17851, perUSD: 0.75, awPPP: 29758,
      calc: function (earn) {
        var ssc = 0.221 * earn;
        var basic = earn <= 0 ? 0 : earn < 10866.37 ? 6519.82 : earn < 12570.89 ? 4418.64 : 3302.70;
        var al = Math.min(basic + ssc, earn);
        var x = E.pos(earn - al);
        var t = E.tax(x, sch);
        return {
          ded: [['Všeobecná úľava (podľa výšky príjmu)', Math.min(basic, earn)], ['Odvody zamestnanca', al - Math.min(basic, earn)]],
          taxBase: x,
          bands: [{ title: 'Daň z príjmu', base: x, sch: sch }],
          grossTax: t,
          credits: [],
          cgTax: t,
          local: [],
          ee: [['Sociálne a zdravotné poistenie (22,1 %)', ssc]],
          er: [['Sociálne a zdravotné poistenie (16,1 %)', 0.161 * earn]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
