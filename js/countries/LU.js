// Luxembursko – OECD Taxing Wages 2026, kapitola Luxembourg (2025); daňová trieda 1 (slobodný)
(function (E) {
  var th = [13230, 15435, 17640, 19845, 22050, 24255, 26550, 28845, 31140, 33435, 35730, 38025, 40320, 42615, 44910, 47205, 49500, 51795, 54090, 117450, 176160, 234870];
  var rt = [0, 0.08, 0.09, 0.10, 0.11, 0.12, 0.14, 0.16, 0.18, 0.20, 0.22, 0.24, 0.26, 0.28, 0.30, 0.32, 0.34, 0.36, 0.38, 0.39, 0.40, 0.41, 0.42];
  var sch = rt.map(function (r, i) { return [i === 0 ? 0 : th[i - 1], r]; });
  var CEIL = 160905.4, MINSAL = 32181.08;
  E.register({
    code: 'LU', name: 'Luxembursko', currency: 'EUR', aw: 77844, perUSD: 0.88, awPPP: 93203,
    calc: function (earn) {
      var sscDed = 0.1105 * Math.min(earn, CEIL);
      var care = 0.014 * E.pos(earn - 0.25 * MINSAL);
      var al = Math.min(480 + 540 + sscDed, earn);
      var x = E.pos(earn - al);
      var base = E.tax(x, sch);
      var mult = x > 150000 ? 1.09 : 1.07;
      var t = base * mult;
      var wtc = earn > 936 ? E.pos(300 + E.pos(Math.min(earn, 11265) - 936) * 0.029044438 - E.pos(earn - 40000) * 0.015) : 0;
      var co2 = earn > 936 && earn < 40000 ? 192 : (earn >= 40000 && earn < 80000 ? 192 - (earn - 40000) * 0.0048 : 0);
      var smw = earn > 21600 ? (earn < 36000 ? 972 : E.pos(43200 - earn) * 0.135) : 0;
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
        er: [['Sociálne a zdravotné poistenie (11,19 %)', 0.1119 * Math.min(earn, CEIL)], ['Úrazové poistenie (0,70 %)', 0.007 * Math.min(earn, CEIL)], ['Vzájomná poisťovňa zamestnávateľov (1,76 %)', 0.0176 * Math.min(earn, CEIL)]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
