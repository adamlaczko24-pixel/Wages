// Francúzsko – OECD Taxing Wages 2026, kapitola France (2025)
// CSG a CRDS sú podľa OECD daň z príjmu (nie odvody).
(function (E) {
  function make(p) {
  var sch = p.sch;
  var CEIL = p.ceil, SMIC = p.smic, PA_FORF = p.paForf, B1 = p.paB[0], B2 = p.paB[1];
  function csgBase(earn) { return (1 - 0.0175) * Math.min(earn, 4 * CEIL) + E.pos(earn - 4 * CEIL); }
  return {
    code: 'FR', year: p.year, name: 'Francúzsko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
    calc: function (earn) {
      var pens = 0.004 * earn + (0.069 + 0.0401) * Math.min(earn, CEIL);
      var agirc = 0.09716 * E.pos(Math.min(earn, 8 * CEIL) - CEIL);
      var cet = earn < CEIL ? 0 : 0.0014 * Math.min(earn, 8 * CEIL);
      var ssc = pens + agirc + cet;
      var csgDed = 0.068 * csgBase(earn), csgNoded = 0.029 * csgBase(earn);
      var earnDec = earn - ssc - csgDed;
      var workExp = Math.min(p.wr[1], Math.max(0.1 * earnDec, Math.min(p.wr[0], earnDec)));
      var taxInc = E.pos(earnDec - workExp);
      var t = E.tax(taxInc, sch) + 0.03 * Math.min(250000, E.pos(taxInc - 250000)) + 0.04 * E.pos(taxInc - 500000);
      var adj = E.pos(Math.min(t, 1.4525 * t - 0.4525 * p.decote));
      var incTax = adj >= 61 ? adj : 0;
      // Prime d'activité (slobodný bez detí)
      var N = earnDec - csgNoded, pa = 0;
      if (earn > 0) {
        var bonus = 0;
        if (N > B1 * SMIC && N < B2 * SMIC) bonus = 0.29101 * PA_FORF / (B2 - B1) * 12 * (N / SMIC - B1);
        if (N >= B2 * SMIC) bonus = 0.29101 * PA_FORF * 12;
        pa = 12 * PA_FORF + p.paPct * N + bonus - Math.max(N + 0.12 * PA_FORF * 12, 12 * PA_FORF);
        if (pa <= 180) pa = 0;
      }
      var fam = earn < p.smic2 * SMIC ? 0.0345 : 0.0525;
      var sick = earn < p.smic3 * SMIC ? 0.07 : 0.13;
      var erGross = (0.003 + 0.0202 + 0.0212 + 0.02646) * earn + (0.0855 + 0.0601) * Math.min(earn, CEIL) +
        0.1457 * E.pos(Math.min(earn, 8 * CEIL) - CEIL) + 0.0425 * Math.min(earn, 4 * CEIL) + fam * earn +
        (earn < CEIL ? 0 : 0.0021 * Math.min(earn, 8 * CEIL)) + sick * earn;
      var red = (earn > 1.6 * SMIC || earn === 0) ? 0 : Math.min(p.redMax * earn, (p.redMax / 0.6) * (1.6 * SMIC / earn - 1) * earn);
      return {
        ded: [['Odvody zamestnanca', ssc], ['Odpočítateľná CSG (6,8 %)', csgDed], ['Paušálne výdavky (10 %)', workExp]],
        taxBase: taxInc,
        bands: [{ title: 'Daň z príjmu (impôt sur le revenu)', base: taxInc, sch: sch }],
        grossTax: t,
        credits: [['Décote (zníženie dane pre nízke príjmy)', t - incTax]],
        cgTax: incTax + csgDed + csgNoded,
        cgTaxParts: [['Daň z príjmu (impôt sur le revenu)', incTax], ['CSG + CRDS (9,7 % z 98,25 % mzdy)', csgDed + csgNoded]],
        local: [],
        ee: [['Dôchodkové poistenie (základné + doplnkové)', pens], ['Doplnkové dôchodkové nad stropom (AGIRC-ARRCO)', agirc], ['CET', cet]],
        er: [['Odvody zamestnávateľa (brutto)', erGross], ['Všeobecné zníženie odvodov (réduction générale)', -red]],
        cash: pa > 0 ? [["Prime d'activité", pa]] : []
      };
    }
  };
  }
  E.register(make({
    year: 2025, aw: 45964, perUSD: 0.88, awPPP: 67273,
    sch: [[0, 0], [11600, 0.11], [29579, 0.30], [84577, 0.41], [181917, 0.45]],
    ceil: 47100, smic: 21622, paForf: 631, paB: [0.29101, 0.38901], paPct: 0.5985,
    wr: [509, 14556], decote: 1982, smic2: 3.3, smic3: 2.25, redMax: 0.3233
  }));
  E.register(make({
    year: 2024, aw: 44968, perUSD: 0.92, awPPP: 67347,
    sch: [[0, 0], [11294, 0.11], [28797, 0.30], [82341, 0.41], [177106, 0.45]],
    ceil: 46368, smic: 21203, paForf: 616, paB: [59 * 11.65 * 12 / 21203, 120 * 11.65 * 12 / 21203], paPct: 0.61,
    wr: [495, 14171], decote: 1928, smic2: 3.46, smic3: 2.47, redMax: 0.3234
  }));

  // 2014: daňový bonus PPE (prime pour l'emploi) namiesto prime d'activité, CICE ako zníženie odvodov zamestnávateľa
  (function () {
    var sch = [[0, 0], [9690, 0.14], [26764, 0.30], [71754, 0.41], [151956, 0.45]];
    var CEIL = 37548, SMIC = 17344.6;
    function csgBase(earn) { return (1 - 0.0175) * Math.min(earn, 4 * CEIL) + E.pos(earn - 4 * CEIL); }
    E.register({
      code: 'FR', year: 2014, name: 'Francúzsko', currency: 'EUR', aw: 37427, perUSD: 0.75, awPPP: 44136,
      calc: function (earn) {
        var pens = 0.068 * Math.min(earn, CEIL) + 0.0025 * earn + 0.0385 * Math.min(earn, CEIL);
        var sick = 0.0075 * earn, unemp = 0.024 * Math.min(earn, 4 * CEIL);
        var agirc = 0.0895 * Math.min(E.pos(earn - CEIL), 2 * CEIL);
        var ssc = pens + sick + unemp + agirc;
        var csgDed = 0.051 * csgBase(earn), csgNoded = 0.029 * csgBase(earn);
        var earnDec = earn - ssc - csgDed;
        var workExp = Math.min(12157, Math.max(0.1 * earnDec, Math.min(426, earnDec)));
        var taxInc = E.pos(earnDec - workExp);
        var t = E.tax(taxInc, sch) + 0.03 * Math.min(250000, E.pos(taxInc - 250000)) + 0.04 * E.pos(taxInc - 500000);
        var adj = E.pos(Math.min(t, 2 * t - 1135));
        var incTax = adj >= 61 ? adj : 0;
        var ppe = 0;
        if (earn > 0 && taxInc < 16251 && earnDec >= 3743) {
          var r = Math.min(earn / SMIC, 1), x = earnDec * Math.max(SMIC / earn, 1);
          var k = earn >= SMIC ? 1 : r <= 0.5 ? r * 1.85 : 0.15 * r + 0.85;
          ppe = x < 12475 ? 0.077 * x * k : E.pos(17451 - x) * 0.193 * k;
          if (ppe < 30) ppe = 0;
        }
        var erGross = (0.128 + 0.003 + 0.0175 + 0.0525 + 0.0244 + 0.0323) * earn + (0.085 + 0.0578) * Math.min(earn, CEIL) +
          0.1338 * E.pos(Math.min(earn, 3 * CEIL) - CEIL) + 0.043 * Math.min(earn, 4 * CEIL);
        var fillon = (earn > 1.6 * SMIC || earn === 0) ? 0 : Math.min(0.26 * earn, (0.26 / 0.6) * (1.6 * SMIC / earn - 1) * earn);
        var cice = earn < 2.5 * SMIC ? 0.06 * earn : 0;
        return {
          ded: [['Odvody zamestnanca', ssc], ['Odpočítateľná CSG (5,1 %)', csgDed], ['Paušálne výdavky (10 %)', workExp]],
          taxBase: taxInc,
          bands: [{ title: 'Daň z príjmu (impôt sur le revenu)', base: taxInc, sch: sch }],
          grossTax: t,
          credits: [['Décote (zníženie dane pre nízke príjmy)', t - incTax], ["Prime pour l'emploi (vratný bonus)", ppe]],
          cgTax: incTax + csgDed + csgNoded - ppe,
          cgTaxParts: [['Daň z príjmu (impôt sur le revenu)', incTax - ppe], ['CSG + CRDS (8 % z 98,25 % mzdy)', csgDed + csgNoded]],
          local: [],
          ee: [['Dôchodkové poistenie (základné + doplnkové)', pens], ['Zdravotné poistenie (0,75 %)', sick], ['Poistenie v nezamestnanosti (2,4 %)', unemp], ['Doplnkové dôchodkové nad stropom', agirc]],
          er: [['Odvody zamestnávateľa (brutto)', erGross], ['Zníženie odvodov (réduction Fillon)', -fillon], ['CICE (6 %)', -cice]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
