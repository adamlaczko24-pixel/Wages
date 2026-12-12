// Belgicko – OECD Taxing Wages 2026, kapitola Belgium (2025); región Brusel
(function (E) {
  var sch = [[0, 0.25], [16320, 0.40], [28800, 0.45], [49840, 0.50]];
  var exSch = [[0, 0.25], [11460, 0.30], [16320, 0.40], [27190, 0.45], [49840, 0.50]];
  var special = [[0, 0], [18592.02, 0.05], [21070.96, 0.013], [37344, 0.04009], [40997.26, 0.012996], [60161.85, 0]];
  function bonusA(S) { return S < 33333.96 ? 1447.08 : E.pos(1447.08 - 0.2443 * (S - 33333.96)); }
  function bonusB(S) { return S < 26103 ? 1951.44 : E.pos(1951.44 - 0.2699 * (S - 26103)); }
  E.register({
    code: 'BE', name: 'Belgicko', currency: 'EUR', aw: 62348, perUSD: 0.88, awPPP: 87530,
    note: 'Regionálna a obecná prirážka podľa Bruselu (32,591 % a 6 %).',
    calc: function (earn) {
      var A = bonusA(earn), B = bonusB(earn);
      var sscBase = E.pos(0.1307 * earn - A - B);
      var workRel = Math.min(5930, 0.30 * E.pos(earn - sscBase));
      var taxInc = E.pos(earn - sscBase - workRel);
      var specialSSC = E.tax(taxInc, special);
      var gross = E.tax(taxInc, sch);
      var exempt = E.tax(10910, exSch);
      var init = E.pos(gross - exempt) * (1 - 0.24957);
      var lic = taxInc > 0 ? Math.min(0.3314 * A + 0.5254 * B, 1540) : 0;
      var regional = init * 0.32591;
      var local = 0.06 * (init + regional);
      var erRed = 0.14 * E.pos(44715.29 - earn) + 0.2275 * E.pos(34063.32 - earn);
      return {
        ded: [['Odvody zamestnanca', sscBase], ['Paušálne výdavky (30 %, max. 5 930)', workRel]],
        taxBase: taxInc,
        bands: [{ title: 'Federálna daň (nezdaniteľné minimum 10 910 € sa odpočíta od najnižšieho pásma)', base: taxInc, sch: sch }],
        grossTax: gross,
        credits: [['Nezdaniteľné minimum 10 910 € (zdanené od spodného pásma)', exempt], ['Presun 24,957 % dane na regióny', (gross - exempt > 0 ? (gross - exempt) * 0.24957 : 0)], ['Vratný bonus pre nízkopríjmových', lic]],
        cgTax: init - lic,
        local: [['Regionálna prirážka (Brusel 32,591 %)', regional], ['Obecná prirážka (6 %)', local]],
        ee: [['Sociálne poistenie (13,07 %)', 0.1307 * earn], ['Pracovný bonus (zníženie odvodov)', -(0.1307 * earn - sscBase)], ['Osobitný príspevok na sociálne zabezpečenie', specialSSC]],
        er: [['Sociálne poistenie (27,22 %)', 0.2722 * earn], ['Štrukturálne zníženie odvodov', -Math.min(erRed, 0.2722 * earn)]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
