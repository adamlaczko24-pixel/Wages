// Poľsko – OECD Taxing Wages, kapitola Poland (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
// Pozn.: OECD započítava ako odvod len časť dôchodkového poistenia (6,11 %); 3,65 % na podúčet ZUS sa síce odpočíta zo základu, ale nie je v daňovom kline.
(function (E) {
  function make(p) {
  var CEIL = p.ceil;
  return {
    code: 'PL', year: p.year, name: 'Poľsko', currency: 'PLN', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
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
        er: [['Dôchodkové a invalidné poistenie (12,61 %)', (0.0611 + 0.065) * capped], ['Úrazové poistenie a ďalšie (' + String(p.acc * 100).replace('.', ',') + ' %)', p.acc * earn], ['Fond práce a FGŚP (2,55 %)', 0.0255 * earn]],
        cash: []
      };
    }
  };
  }
  E.register(make({ year: 2025, aw: 105738, perUSD: 3.761, awPPP: 53558, ceil: 260190, acc: 0.0114 }));
  E.register(make({ year: 2024, aw: 96421, perUSD: 4.0, awPPP: 51628, ceil: 234720, acc: 0.0119 }));
  // 2014: sadzby 18 / 32 %, zľava 556,02 PLN, zdravotné poistenie z 7,75 % odpočítateľné priamo z dane
  E.register({
    code: 'PL', year: 2014, name: 'Poľsko', currency: 'PLN', aw: 42360, perUSD: 3.15, awPPP: 23403,
    note: 'OECD započítava ako odvod časť dôchodkového poistenia v ZUS (6,11 %); príspevok do OFE (2,92 %) je mimo verejného sektora.',
    calc: function (earn) {
      var C = 112380, capped = Math.min(earn, C);
      var ssc = (0.0610976 + 0.015) * capped + 0.0245 * earn;
      var sscFull = (0.0976 + 0.015) * capped + 0.0245 * earn;   // odpočítateľné odvody vrátane OFE
      var health = 0.09 * E.pos(earn - sscFull);
      var workExp = Math.min(1335, earn);
      var x = E.pos(earn - workExp - sscFull);
      var sch = [[0, 0.18], [85528, 0.32]];
      var t = E.tax(x, sch);
      var healthCr = 0.0775 * E.pos(earn - sscFull);
      var cr = Math.min(t, 556.02 + healthCr);
      return {
        ded: [['Paušálne výdavky', workExp], ['Odvody na sociálne poistenie (13,71 %)', sscFull]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu', base: x, sch: sch }],
        grossTax: t,
        credits: [['Daňová zľava (556,02 PLN)', Math.min(t, 556.02)], ['Zdravotné poistenie odpočítateľné z dane (7,75 %)', cr - Math.min(t, 556.02)]],
        cgTax: t - cr,
        local: [],
        ee: [['Dôchodkové poistenie (6,11 % – časť v ZUS)', 0.0610976 * capped], ['Invalidné poistenie (1,5 %)', 0.015 * capped], ['Nemocenské poistenie (2,45 %)', 0.0245 * earn], ['Zdravotné poistenie (9 %)', health]],
        er: [['Dôchodkové a invalidné poistenie (12,61 %)', (0.061097676 + 0.065) * capped], ['Úrazové poistenie, Fond práce a ďalšie (4,17 %)', 0.0417 * earn]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
