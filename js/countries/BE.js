// Belgicko – OECD Taxing Wages, kapitola Belgium (2025: TW 2026, 2024: TW 2025, 2014: TW 2015); región Brusel
(function (E) {
  function make(p) {
    var sch = p.sch, exSch = p.exSch;
    var special = [[0, 0], [18592.02, 0.05], [21070.96, 0.013], [37344, 0.04009], [40997.26, 0.012996], [60161.85, 0]];
    var fmt = function (x) { return String(x).replace('.', ','); };
    return {
      code: 'BE', year: p.year, name: 'Belgicko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      note: 'Regionálna a obecná prirážka podľa Bruselu (32,591 % a ' + fmt(p.localRate * 100) + ' %).',
      calc: function (earn) {
        var red = p.sscRedn(earn);
        var sscBase = E.pos(0.1307 * earn - red.total);
        var workRel = Math.min(p.wrMax, 0.30 * E.pos(earn - sscBase));
        var taxInc = E.pos(earn - sscBase - workRel);
        var specialSSC = E.tax(taxInc, special);
        var gross = E.tax(taxInc, sch);
        var exempt = E.tax(p.exempt, exSch);
        var init = E.pos(gross - exempt) * (1 - 0.24957);
        var lic = taxInc > 0 ? Math.min(p.lic(red), p.licMax) : 0;
        var regional = init * 0.32591;
        var local = p.localRate * (init + regional);
        var erRed = p.erRedn(earn);
        return {
          ded: [['Odvody zamestnanca', sscBase], ['Paušálne výdavky (30 %, max. ' + p.wrMax + ')', workRel]],
          taxBase: taxInc,
          bands: [{ title: 'Federálna daň (nezdaniteľné minimum ' + p.exempt + ' € sa odpočíta od najnižšieho pásma)', base: taxInc, sch: sch }],
          grossTax: gross,
          credits: [['Nezdaniteľné minimum ' + p.exempt + ' € (zdanené od spodného pásma)', exempt], ['Presun 24,957 % dane na regióny', (gross - exempt > 0 ? (gross - exempt) * 0.24957 : 0)], ['Vratný bonus pre nízkopríjmových', lic]],
          cgTax: init - lic,
          local: [['Regionálna prirážka (Brusel 32,591 %)', regional], ['Obecná prirážka (' + fmt(p.localRate * 100) + ' %)', local]],
          ee: [['Sociálne poistenie (13,07 %)', 0.1307 * earn], ['Pracovný bonus (zníženie odvodov)', -(0.1307 * earn - sscBase)], ['Osobitný príspevok na sociálne zabezpečenie', specialSSC]],
          er: [['Sociálne poistenie (' + fmt(p.erRate * 100) + ' %)', p.erRate * earn], ['Štrukturálne zníženie odvodov', -Math.min(erRed, p.erRate * earn)]],
          cash: []
        };
      }
    };
  }
  E.register(make({
    year: 2025, aw: 62348, perUSD: 0.88, awPPP: 87530,
    sch: [[0, 0.25], [16320, 0.40], [28800, 0.45], [49840, 0.50]],
    exSch: [[0, 0.25], [11460, 0.30], [16320, 0.40], [27190, 0.45], [49840, 0.50]],
    exempt: 10910, wrMax: 5930, localRate: 0.06, erRate: 0.2722, licMax: 1540,
    sscRedn: function (S) {
      var A = S < 33333.96 ? 1447.08 : E.pos(1447.08 - 0.2443 * (S - 33333.96));
      var B = S < 26103 ? 1951.44 : E.pos(1951.44 - 0.2699 * (S - 26103));
      return { total: A + B, A: A, B: B };
    },
    lic: function (r) { return 0.3314 * r.A + 0.5254 * r.B; },
    erRedn: function (S) { return 0.14 * E.pos(44715.29 - S) + 0.2275 * E.pos(34063.32 - S); }
  }));
  E.register(make({
    year: 2024, aw: 60841, perUSD: 0.92, awPPP: 86437,
    sch: [[0, 0.25], [15820, 0.40], [27920, 0.45], [48320, 0.50]],
    exSch: [[0, 0.25], [11120, 0.30], [15820, 0.40], [26360, 0.45], [48320, 0.50]],
    exempt: 10570, wrMax: 5750, localRate: 0.063, erRate: 0.2704, licMax: 1380,
    sscRedn: function (S) {
      var r = S < 25313.53 ? 3295.67 : S < 32325.84 ? 3295.67 - 0.2669 * (S - 25313.53) : S < 38237 ? 1818.45 - 0.24098 * (S - 30618.87) : 0;
      return { total: E.pos(r) };
    },
    lic: function (r) { return 0.3314 * r.total; },
    erRedn: function (S) { return 0.14 * E.pos(43622.58 - S) + 0.40 * E.pos(27196.51 - S); }
  }));

  // 2014: pred 6. štátnou reformou – bez regionálnej dane, obecná prirážka 7,4 %
  (function () {
    var sch = [[0, 0.25], [8680, 0.30], [12360, 0.40], [20600, 0.45], [37750, 0.50]];
    var wrSch = [[0, 0.287], [5710, 0.10], [11340, 0.05], [18880, 0.03]];
    var special = [[0, 0], [18592.02, 0.09], [21070.96, 0.013], [60161.85, 0]];
    E.register({
      code: 'BE', year: 2014, name: 'Belgicko', currency: 'EUR', aw: 46464, perUSD: 0.75, awPPP: 73449,
      note: 'Obecná prirážka 7,4 % (priemer).',
      calc: function (earn) {
        var red = earn < 18021.84 ? 2207.64 : earn < 28624.92 ? E.pos(2207.64 - 0.2082 * (earn - 18021.84)) : 0;
        var ssc = E.pos(0.1307 * earn - red);
        var workRel = Math.min(3950, E.tax(E.pos(earn - ssc), wrSch));
        var taxInc = E.pos(earn - ssc - workRel);
        var exemptInc = 7070 + (taxInc <= 26280 ? 280 : E.pos(280 + 26280 - taxInc));
        var gross = E.tax(taxInc, sch);
        var exempt = E.tax(exemptInc, sch);
        var init = E.pos(gross - exempt);
        var lic = taxInc > 0 ? Math.min(0.1304 * red, 200) : 0;
        var erRed = 1850.5 + 0.162 * E.pos(22241.96 - earn) + 0.06 * E.pos(earn - 53604.28);
        var erGross = (0.3479 - 0.01) * earn;
        return {
          ded: [['Odvody zamestnanca', ssc], ['Paušálne výdavky (max. 3 950)', workRel]],
          taxBase: taxInc,
          bands: [{ title: 'Federálna daň (nezdaniteľné minimum sa odpočíta od najnižšieho pásma)', base: taxInc, sch: sch }],
          grossTax: gross,
          credits: [['Nezdaniteľné minimum (zdanené od spodného pásma)', Math.min(exempt, gross)], ['Vratný bonus pre nízkopríjmových', lic]],
          cgTax: init - lic,
          local: [['Obecná prirážka (7,4 %)', 0.074 * init]],
          ee: [['Sociálne poistenie (13,07 %)', 0.1307 * earn], ['Pracovný bonus (zníženie odvodov)', -(0.1307 * earn - ssc)], ['Osobitný príspevok na sociálne zabezpečenie', E.tax(taxInc, special)]],
          er: [['Sociálne poistenie (33,79 %)', erGross], ['Štrukturálne zníženie odvodov', -Math.min(erRed, erGross)]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
