// Rakúsko – OECD Taxing Wages 2026, kapitola Austria (2025)
// Mzda sa vypláca 14×: 12 bežných platov + vianočný a dovolenkový príspevok (1/7 ročnej mzdy) so zvláštnym zdanením.
(function (E) {
  var schedule = [[0, 0], [13308, 0.20], [21617, 0.30], [35836, 0.40], [69166, 0.48], [103072, 0.50], [1000000, 0.55]];
  var nciSchedule = [[0, 0], [2447, 0.30], [2903.75, 0.06], [25000, 0.27], [50000, 0.3575]];
  var NCI_MAX = 83333, CEIL = 6450, LOW = 551.1;
  function unempRate(monthly) { return monthly <= 2074 ? 0 : monthly <= 2262 ? 0.01 : monthly <= 2451 ? 0.02 : 0.0295; }
  E.register({
    code: 'AT', name: 'Rakúsko', currency: 'EUR', aw: 63054, perUSD: 0.88, awPPP: 86370,
    calc: function (earn) {
      var cearn = earn * 6 / 7, ncearn = earn - cearn;   // bežný príjem a 13./14. plat
      var monthly = cearn / 12;
      var ue = unempRate(monthly);
      var rateC = 0.1412 + ue + 0.01;                   // ZP 3,87 + dôchodkové 10,25 + nezam. + komora/bývanie 1 %
      var baseC = monthly >= 1460 ? Math.min(12 * CEIL, cearn) : (monthly - 1095) * 12;
      var sscC = cearn > 12 * LOW ? rateC * E.pos(baseC) : 0;
      var sscNC = ncearn > 2 * LOW ? (0.0387 + ue + 0.1025) * Math.min(2 * CEIL, ncearn) : 0;
      var ssc = sscC + sscNC;
      var workRel = earn > 14 * LOW ? 132 : 0;
      var ncAdj = ncearn - sscNC;
      var ncTaxed = Math.min(ncAdj, NCI_MAX);
      var ctbase = E.pos(cearn - sscC - workRel + E.pos(ncAdj - NCI_MAX));
      var gtax = E.tax(ctbase, schedule);
      var traffic = earn > 14 * LOW ? 487 + E.clamp((29743 - ctbase) / (29743 - 19424), 0, 1) * 790 : 0;
      var ntax = Math.max(gtax - traffic, -Math.min(0.55 * ssc, 1277));
      var taxNC = E.tax(E.pos(ncTaxed), nciSchedule);
      var cg = ntax + taxNC;
      var health = 0.0387 * Math.min(12 * CEIL, cearn) + 0.0387 * Math.min(2 * CEIL, ncearn);
      var erOn = earn / 14 >= LOW;
      var erC = erOn ? Math.min(12 * CEIL, cearn) : 0, erNC = erOn ? Math.min(2 * CEIL, ncearn) : 0;
      return {
        ded: [['Odvody zamestnanca (z bežného príjmu)', sscC], ['Paušál na výdavky súvisiace s prácou', workRel], ['13. a 14. plat (zvlášť zdanené)', ncearn]],
        taxBase: ctbase,
        bands: [{ title: 'Bežný príjem (12 platov)', base: ctbase, sch: schedule }, { title: '13. a 14. plat (po odvodoch)', base: E.pos(ncTaxed), sch: nciSchedule }],
        grossTax: gtax + taxNC,
        credits: [['Daňový bonus na dopravu (Verkehrsabsetzbetrag)', gtax - ntax]],
        cgTax: cg,
        local: [],
        ee: [['Zdravotné poistenie (3,87 %)', cearn > 12 * LOW ? 0.0387 * Math.min(12 * CEIL, cearn) + (ncearn > 2 * LOW ? 0.0387 * Math.min(2 * CEIL, ncearn) : 0) : 0],
             ['Dôchodkové poistenie (10,25 %)', (cearn > 12 * LOW ? 0.1025 * Math.min(12 * CEIL, cearn) : 0) + (ncearn > 2 * LOW ? 0.1025 * Math.min(2 * CEIL, ncearn) : 0)],
             ['Poistenie v nezamestnanosti', (cearn > 12 * LOW ? ue * Math.min(12 * CEIL, cearn) : 0) + (ncearn > 2 * LOW ? ue * Math.min(2 * CEIL, ncearn) : 0)],
             ['Robotnícka komora a príspevok na bývanie (1 %)', cearn > 12 * LOW ? 0.01 * Math.min(12 * CEIL, cearn) : 0]],
        er: [['Sociálne a zdravotné poistenie (20,48 %)', 0.2048 * (erC + erNC) + (erOn ? 0 : earn * 0.011)],
             ['Príspevok na bývanie (0,5 %)', 0.005 * erC],
             ['Mzdové dane (FLAF 3,7 % + obecná daň 3 %)', 0.067 * earn]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
