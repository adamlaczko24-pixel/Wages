// Rakúsko – OECD Taxing Wages, kapitola Austria (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
// Mzda sa vypláca 14×: 12 bežných platov + vianočný a dovolenkový príspevok (1/7 ročnej mzdy) so zvláštnym zdanením.
(function (E) {
  var NCI_MAX = 83333;
  function make(p) {
    var schedule = p.sch, nciSchedule = [[0, 0], [p.nci[0], 0.30], [p.nci[1], 0.06], [25000, 0.27], [50000, 0.3575]];
    var CEIL = p.ceil, LOW = p.low;
    function unempRate(monthly) { return monthly <= p.ue[0] ? 0 : monthly <= p.ue[1] ? 0.01 : monthly <= p.ue[2] ? 0.02 : 0.0295; }
    return {
      code: 'AT', year: p.year, name: 'Rakúsko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      calc: function (earn) {
        var cearn = earn * 6 / 7, ncearn = earn - cearn;   // bežný príjem a 13./14. plat
        var monthly = cearn / 12;
        var ue = unempRate(monthly);
        var rateC = 0.1412 + ue + 0.01;                   // ZP 3,87 + dôchodkové 10,25 + nezam. + komora/bývanie 1 %
        var baseC = monthly >= p.full ? Math.min(12 * CEIL, cearn) : (monthly - p.full * 0.75) * 12;
        var sscC = cearn > 12 * LOW ? rateC * E.pos(baseC) : 0;
        var sscNC = ncearn > 2 * LOW ? (0.0387 + ue + 0.1025) * Math.min(2 * CEIL, ncearn) : 0;
        var ssc = sscC + sscNC;
        var workRel = earn > 14 * LOW ? 132 : 0;
        var ncAdj = ncearn - sscNC;
        var ncTaxed = Math.min(ncAdj, NCI_MAX);
        var ctbase = E.pos(cearn - sscC - workRel + E.pos(ncAdj - NCI_MAX));
        var climateTaxed = p.climate && ctbase > p.climateUL ? p.climate : 0;   // Klimabonus je zdaniteľný nad limitom
        ctbase += climateTaxed;
        var gtax = E.tax(ctbase, schedule);
        var traffic = earn > 14 * LOW ? p.tr[0] + E.clamp((p.tr[3] - ctbase) / (p.tr[3] - p.tr[2]), 0, 1) * p.tr[1] : 0;
        var ntax = Math.max(gtax - traffic, -Math.min(0.55 * ssc, p.neg));
        var taxNC = E.tax(E.pos(ncTaxed), nciSchedule);
        var cg = ntax + taxNC;
        var erOn = earn / 14 >= LOW;
        var erC = erOn ? Math.min(12 * CEIL, cearn) : 0, erNC = erOn ? Math.min(2 * CEIL, ncearn) : 0;
        var ded = [['Odvody zamestnanca (z bežného príjmu)', sscC], ['Paušál na výdavky súvisiace s prácou', workRel], ['13. a 14. plat (zvlášť zdanené)', ncearn]];
        if (climateTaxed) ded.push(['Klimabonus (zdaniteľný nad limitom)', -climateTaxed]);
        return {
          ded: ded,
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
          cash: p.climate ? [['Klimabonus', p.climate]] : []
        };
      }
    };
  }
  E.register(make({
    year: 2025, aw: 63054, perUSD: 0.88, awPPP: 86370,
    sch: [[0, 0], [13308, 0.20], [21617, 0.30], [35836, 0.40], [69166, 0.48], [103072, 0.50], [1000000, 0.55]],
    nci: [2447, 2903.75], ceil: 6450, low: 551.1, ue: [2074, 2262, 2451], full: 1460,
    tr: [487, 790, 19424, 29743], neg: 1277
  }));
  E.register(make({
    year: 2024, aw: 61699, perUSD: 0.92, awPPP: 86895,
    sch: [[0, 0], [12816, 0.20], [20818, 0.30], [34513, 0.40], [66612, 0.48], [99266, 0.50], [1000000, 0.55]],
    nci: [2330, 2757.5], ceil: 6060, low: 518.44, ue: [1951, 2128, 2306], full: 1460,
    tr: [463, 752, 18499, 28326], neg: 1215, climate: 230, climateUL: 66612
  }));

  // 2014: iná štruktúra (sadzby 36,5 / 43,214 / 50 %, 6 % daň z 13./14. platu nad 620 €)
  (function () {
    var sch = [[0, 0], [11000, 0.365], [25000, 0.43214], [60000, 0.5]];
    var nciSch = [[0, 0], [25000, 0.21], [50000, 0.2975], [83333, 0.44]];
    var CEIL = 4530, LOW = 395.31;
    function unempRate(monthly) { return monthly <= 1246 ? 0 : monthly <= 1359 ? 0.01 : monthly <= 1530 ? 0.02 : 0.03; }
    E.register({
      code: 'AT', year: 2014, name: 'Rakúsko', currency: 'EUR', aw: 42573, perUSD: 0.75, awPPP: 66996,
      calc: function (earn) {
        var cearn = earn * 6 / 7, ncearn = earn - cearn;
        var ue = unempRate(cearn / 12);
        var on = earn > 14 * LOW;
        var allow = on ? 60 : 0;
        var baseC = cearn > 12 * LOW ? Math.min(12 * CEIL, cearn) : 0;
        var sscC = (0.142 + ue + 0.01) * baseC;
        var baseNC = ncearn > 2 * LOW ? Math.min(2 * CEIL, ncearn) : 0;
        var sscNC = (0.0395 + ue + 0.1025) * baseNC;
        var ssc = sscC + sscNC;
        var ctbase = on ? E.pos(cearn - allow - sscC - 132) : 0;
        var gtax = E.tax(ctbase, sch);
        var othcr = Math.min(54, 0.1 * ssc) + 291;
        var it = gtax - othcr;
        var ntax = it > 0 ? it : Math.max(-0.1 * ssc, -110);
        var nc1 = ncearn - sscNC, taxfree = Math.min(620, E.pos(nc1)), nc2 = E.pos(nc1 - taxfree);
        var taxNC = E.pos(Math.min((nc1 - 2000) * 0.30, nc2 * 0.06)) + E.pos(E.tax(nc1, nciSch));
        return {
          ded: [['Odvody zamestnanca (z bežného príjmu)', sscC], ['Paušál na osobitné výdavky', allow], ['Paušál na výdavky súvisiace s prácou', on ? 132 : 0], ['13. a 14. plat (zvlášť zdanené)', ncearn]],
          taxBase: ctbase,
          bands: [{ title: 'Bežný príjem (12 platov)', base: ctbase, sch: sch }],
          grossTax: gtax + taxNC,
          credits: [['Zamestnanecký a dopravný bonus', gtax - ntax]],
          cgTax: ntax + taxNC,
          local: [],
          ee: [['Zdravotné poistenie (3,95 %)', 0.0395 * (baseC + baseNC)], ['Dôchodkové poistenie (10,25 %)', 0.1025 * (baseC + baseNC)],
               ['Poistenie v nezamestnanosti', ue * (baseC + baseNC)], ['Robotnícka komora a príspevok na bývanie (1 %)', 0.01 * baseC]],
          er: [['Sociálne a zdravotné poistenie (21,2 %)', 0.212 * (Math.min(12 * CEIL, cearn) + Math.min(2 * CEIL, ncearn))],
               ['Príspevok na bývanie (0,5 %)', 0.005 * Math.min(12 * CEIL, cearn)],
               ['Mzdové dane (7,5 %)', 0.075 * earn]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
