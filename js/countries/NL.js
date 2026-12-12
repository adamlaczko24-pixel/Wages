// Holandsko – OECD Taxing Wages 2026, kapitola Netherlands (2025)
// Prvé pásmo 35,82 % = daň 8,17 % + národné poistenie 27,65 % (AOW, ANW, Wlz). Dôchodkové príspevky (6,19 %) sú NTCP, len znižujú základ.
(function (E) {
  var sch = [[0, 0.0817], [38441, 0.3748], [76817, 0.495]];
  var NI = 0.179 + 0.001 + 0.0965, NI_T = 38441, CEIL = 75864, MINW = 28756, FRANCH = 17794;
  function empCredit(v) {
    if (v <= 0) return 0;
    if (v <= 12169) return v / 12169 * 980;
    if (v <= 26288) return 980 + (v - 12169) / (26288 - 12169) * 4240;
    if (v <= 43071) return 980 + 4240 + (v - 26288) / (43071 - 26288) * 379;
    if (v <= 129077) return 5599 - (v - 43071) / (129077 - 43071) * 5599;
    return 0;
  }
  E.register({
    code: 'NL', name: 'Holandsko', currency: 'EUR', aw: 69028, perUSD: 0.88, awPPP: 92905,
    note: 'Dôchodkový príspevok zamestnanca do sektorového fondu (6,19 %) OECD neráta ako odvod, ale znižuje základ dane.',
    calc: function (earn) {
      var pens = E.pos(earn - FRANCH * Math.min(earn / MINW, 1)) * 0.0619;
      var x = E.pos(earn - pens);
      var t = E.tax(x, sch);
      var ni = NI * Math.min(x, NI_T);
      var gen = x < 28406 ? 3068 : 3068 - Math.min(0.06337 * (76817 - 28406), 0.06337 * (x - 28406));
      var cr = Math.min(t + ni, gen + empCredit(x));
      var shareT = 0.0817 / (NI + 0.0817);
      var erBase = Math.min(earn - pens, CEIL);
      return {
        ded: [['Príspevok do dôchodkového fondu (6,19 %)', pens]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu (bez národného poistenia 27,65 % v 1. pásme)', base: x, sch: sch }],
        grossTax: t,
        credits: [['Všeobecná a pracovná zľava (podiel na dani)', cr * shareT]],
        cgTax: t - cr * shareT,
        local: [],
        ee: [['Národné poistenie (27,65 % do 38 441 €)', ni], ['Všeobecná a pracovná zľava (podiel na poistení)', -cr * (1 - shareT)]],
        er: [['Poistenie v nezamestnanosti (3,99 %)', 0.0399 * erBase], ['Invalidné poistenie (9,22 %)', 0.0922 * erBase]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
