// Poľsko – OECD Taxing Wages 2026, kapitola Poland (2025)
// Pozn.: OECD započítava ako odvod len časť dôchodkového poistenia (6,11 %); 3,65 % na podúčet ZUS sa síce odpočíta zo základu, ale nie je v daňovom kline.
(function (E) {
  var CEIL = 260190;
  E.register({
    code: 'PL', name: 'Poľsko', currency: 'PLN', aw: 105738, perUSD: 3.761, awPPP: 53558,
    calc: function (earn) {
      var capped = Math.min(earn, CEIL);
      var sscFull = (0.0976 + 0.015) * capped + 0.0245 * earn;     // odpočítateľné odvody
      var sscOECD = (0.0611 + 0.015) * capped + 0.0245 * earn;     // odvody v kline OECD
      var health = 0.09 * E.pos(earn - sscFull);
      var workExp = Math.min(3000, earn);
      var x = E.pos(earn - workExp - sscFull);
      var t = E.tax(x, [[0, 0.12], [120000, 0.32]]);
      var sol = 0.04 * E.pos(x - 1000000);
      var cr = Math.min(3600, t);
      return {
        ded: [['Paušálne výdavky', workExp], ['Odvody na sociálne poistenie (13,71 %)', sscFull]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu', base: x, sch: [[0, 0.12], [120000, 0.32]] }],
        grossTax: t + sol,
        credits: [['Daňová zľava (3 600 PLN)', cr]],
        cgTax: t - cr + sol,
        local: [],
        ee: [['Dôchodkové poistenie (6,11 % – časť v ZUS)', 0.0611 * capped], ['Invalidné poistenie (1,5 %)', 0.015 * capped], ['Nemocenské poistenie (2,45 %)', 0.0245 * earn], ['Zdravotné poistenie (9 % z mzdy po odvodoch)', health]],
        er: [['Dôchodkové a invalidné poistenie (12,61 %)', (0.0611 + 0.065) * capped], ['Úrazové poistenie a ďalšie (1,14 %)', 0.0114 * earn], ['Fond práce a FGŚP (2,55 %)', 0.0255 * earn]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
