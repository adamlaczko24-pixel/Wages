// Luxembursko – OECD Taxing Wages, kapitola Luxembourg (2025: TW 2026, 2024: TW 2025, 2014: TW 2015); daňová trieda 1 (slobodný)
(function (E) {
  var rt = [0, 0.08, 0.09, 0.10, 0.11, 0.12, 0.14, 0.16, 0.18, 0.20, 0.22, 0.24, 0.26, 0.28, 0.30, 0.32, 0.34, 0.36, 0.38, 0.39, 0.40, 0.41, 0.42];
  function make(p) {
  var th = p.th;
  var sch = rt.map(function (r, i) { return [i === 0 ? 0 : th[i - 1], r]; });
  var CEIL = p.ceil, MINSAL = p.minsal;
  var pct = function (x) { return String(+(x * 100).toFixed(2)).replace('.', ','); };
  return {
    code: 'LU', year: p.year, name: 'Luxembursko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
    calc: function (earn) {
      var sscDed = 0.1105 * Math.min(earn, CEIL);
      var care = 0.014 * E.pos(earn - 0.25 * MINSAL);
      var al = Math.min(480 + 540 + sscDed, earn);
      var x = E.pos(earn - al);
      var base = E.tax(x, sch);
      var mult = x > 150000 ? 1.09 : 1.07;
      var t = base * mult;
      var wtc = earn > 936 ? E.pos(300 + E.pos(Math.min(earn, 11265) - 936) * 0.029044438 - E.pos(earn - 40000) * 0.015) : 0;
      var co2 = earn > 936 && earn < 40000 ? p.co2 : (earn >= 40000 && earn < 80000 ? p.co2 - (earn - 40000) * p.co2 / 40000 : 0);
      var smw = earn > 21600 ? (earn < 36000 ? p.smw[0] : Math.min(p.smw[0], E.pos(43200 - earn) * p.smw[1])) : 0;
      return {
        ded: [['Paušál na všeobecné výdavky', Math.min(480, earn)], ['Paušál na profesijné výdavky', Math.min(540, E.pos(earn - 480))], ['Odvody zamestnanca (odpočítateľné)', al - Math.min(1020, earn)]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu (pred prirážkou 7 %)', base: x, sch: sch }],
        grossTax: t,
        credits: [['Daňový kredit pre zamestnancov (CIS)', wtc], ['CO2 daňový kredit', co2], ['Kredit pre minimálnu mzdu (CISSM)', smw]],
        cgTax: t - wtc - co2 - smw,
        cgTaxParts: [['Daň z príjmu', base], ['Príspevok do fondu zamestnanosti (7 % / 9 %)', t - base], ['Daňové kredity', -(wtc + co2 + smw)]],
        local: [],
        ee: [['Sociálne a zdravotné poistenie (11,05 %)', sscDed], ['Poistenie odkázanosti (1,4 %)', care]],
        er: [['Sociálne a zdravotné poistenie (11,19 %)', 0.1119 * Math.min(earn, CEIL)], ['Úrazové poistenie (0,70 %)', 0.007 * Math.min(earn, CEIL)], ['Vzájomná poisťovňa zamestnávateľov (' + pct(p.mutual) + ' %)', p.mutual * Math.min(earn, CEIL)]],
        cash: []
      };
    }
  };
  }
  E.register(make({
    year: 2025, aw: 77844, perUSD: 0.88, awPPP: 93203, ceil: 160905.4, minsal: 32181.08, mutual: 0.0176, co2: 192, smw: [972, 0.135],
    th: [13230, 15435, 17640, 19845, 22050, 24255, 26550, 28845, 31140, 33435, 35730, 38025, 40320, 42615, 44910, 47205, 49500, 51795, 54090, 117450, 176160, 234870]
  }));
  E.register(make({
    year: 2024, aw: 74296, perUSD: 0.92, awPPP: 88650, ceil: 154255.68, minsal: 30851.16, mutual: 0.0185, co2: 168, smw: [840, 0.12],
    th: [12438, 14508, 16578, 18648, 20718, 22788, 24939, 27090, 29241, 31392, 33543, 35694, 37845, 39996, 42147, 44298, 46449, 48600, 50751, 110403, 165600, 220788]
  }));

  // 2014: sadzby 0 – 40 %, paušálny kredit pre zamestnancov 300 €
  (function () {
    var th = [11265, 13173, 15081, 16989, 18897, 20805, 22713, 24621, 26529, 28437, 30345, 32253, 34161, 36069, 37977, 39885, 41793, 100000];
    var r14 = [0, 0.08, 0.10, 0.12, 0.14, 0.16, 0.18, 0.20, 0.22, 0.24, 0.26, 0.28, 0.30, 0.32, 0.34, 0.36, 0.38, 0.39, 0.40];
    var sch = r14.map(function (r, i) { return [i === 0 ? 0 : th[i - 1], r]; });
    var CEIL = 115261.8, MINSAL = 23052.36;
    E.register({
      code: 'LU', year: 2014, name: 'Luxembursko', currency: 'EUR', aw: 54560, perUSD: 0.75, awPPP: 60158,
      calc: function (earn) {
        var sscDed = 0.1105 * Math.min(earn, CEIL);
        var care = 0.014 * E.pos(earn - 0.25 * MINSAL);
        var al = Math.min(480 + 540 + sscDed, earn);
        var x = E.pos(earn - al);
        var base = E.tax(x, sch);
        var t = base * (x > 150000 ? 1.09 : 1.07);
        var wtc = earn > 0 ? 300 : 0;
        return {
          ded: [['Paušál na všeobecné výdavky', Math.min(480, earn)], ['Paušál na profesijné výdavky', Math.min(540, E.pos(earn - 480))], ['Odvody zamestnanca (odpočítateľné)', al - Math.min(1020, earn)]],
          taxBase: x,
          bands: [{ title: 'Daň z príjmu (pred prirážkou 7 %)', base: x, sch: sch }],
          grossTax: t,
          credits: [['Daňový kredit pre zamestnancov', wtc]],
          cgTax: t - wtc,
          cgTaxParts: [['Daň z príjmu', base], ['Príspevok do fondu zamestnanosti (7 % / 9 %)', t - base], ['Daňový kredit', -wtc]],
          local: [],
          ee: [['Sociálne a zdravotné poistenie (11,05 %)', sscDed], ['Poistenie odkázanosti (1,4 %)', care]],
          er: [['Sociálne a zdravotné poistenie (11,15 %)', 0.1115 * Math.min(earn, CEIL)], ['Úrazové poistenie (1,15 %)', 0.0115 * Math.min(earn, CEIL)]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
