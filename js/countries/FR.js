// Francúzsko – OECD Taxing Wages 2026, kapitola France (2025)
// CSG a CRDS sú podľa OECD daň z príjmu (nie odvody).
(function (E) {
  var sch = [[0, 0], [11600, 0.11], [29579, 0.30], [84577, 0.41], [181917, 0.45]];
  var CEIL = 47100, SMIC = 21622, PA_FORF = 631;
  function csgBase(earn) { return (1 - 0.0175) * Math.min(earn, 4 * CEIL) + E.pos(earn - 4 * CEIL); }
  E.register({
    code: 'FR', name: 'Francúzsko', currency: 'EUR', aw: 45964, perUSD: 0.88, awPPP: 67273,
    calc: function (earn) {
      var pens = 0.004 * earn + (0.069 + 0.0401) * Math.min(earn, CEIL);
      var agirc = 0.09716 * E.pos(Math.min(earn, 8 * CEIL) - CEIL);
      var cet = earn < CEIL ? 0 : 0.0014 * Math.min(earn, 8 * CEIL);
      var ssc = pens + agirc + cet;
      var csgDed = 0.068 * csgBase(earn), csgNoded = 0.029 * csgBase(earn);
      var earnDec = earn - ssc - csgDed;
      var workExp = Math.min(14556, Math.max(0.1 * earnDec, Math.min(509, earnDec)));
      var taxInc = E.pos(earnDec - workExp);
      var t = E.tax(taxInc, sch) + 0.03 * Math.min(250000, E.pos(taxInc - 250000)) + 0.04 * E.pos(taxInc - 500000);
      var adj = E.pos(Math.min(t, 1.4525 * t - 0.4525 * 1982));
      var incTax = adj >= 61 ? adj : 0;
      // Prime d'activité (slobodný bez detí)
      var N = earnDec - csgNoded, pa = 0;
      if (earn > 0) {
        var bonus = 0;
        if (N > 0.29101 * SMIC && N < 0.38901 * SMIC) bonus = 0.29101 * PA_FORF / (0.38901 - 0.29101) * 12 * (N / SMIC - 0.29101);
        if (N >= 0.38901 * SMIC) bonus = 0.29101 * PA_FORF * 12;
        pa = 12 * PA_FORF + 0.5985 * N + bonus - Math.max(N + 0.12 * PA_FORF * 12, 12 * PA_FORF);
        if (pa <= 180) pa = 0;
      }
      var fam = earn < 3.3 * SMIC ? 0.0345 : 0.0525;
      var sick = earn < 2.25 * SMIC ? 0.07 : 0.13;
      var erGross = (0.003 + 0.0202 + 0.0212 + 0.02646) * earn + (0.0855 + 0.0601) * Math.min(earn, CEIL) +
        0.1457 * E.pos(Math.min(earn, 8 * CEIL) - CEIL) + 0.0425 * Math.min(earn, 4 * CEIL) + fam * earn +
        (earn < CEIL ? 0 : 0.0021 * Math.min(earn, 8 * CEIL)) + sick * earn;
      var red = (earn > 1.6 * SMIC || earn === 0) ? 0 : Math.min(0.3233 * earn, (0.3233 / 0.6) * (1.6 * SMIC / earn - 1) * earn);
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
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
