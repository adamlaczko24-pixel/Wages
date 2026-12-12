// Portugalsko – OECD Taxing Wages 2026, kapitola Portugal (2025)
(function (E) {
  var sch = [[0, 0.125], [8059, 0.16], [12160, 0.215], [17233, 0.244], [22306, 0.314], [28400, 0.349], [41629, 0.431], [44987, 0.446], [83696, 0.48]];
  E.register({
    code: 'PT', name: 'Portugalsko', currency: 'EUR', aw: 24254, perUSD: 0.88, awPPP: 45882,
    note: 'Existenčné minimum zjednodušené: daň nesmie znížiť príjem pod 12 180 €.',
    calc: function (earn) {
      var ssc = 0.11 * earn;
      var ded = Math.min(Math.max(4462.15, ssc), earn);
      var x = E.pos(earn - ded);
      var t = E.tax(x, sch) + 0.025 * E.pos(Math.min(x, 250000) - 80000) + 0.05 * E.pos(x - 250000);
      var capped = earn < 12180 ? 0 : Math.min(t, earn - 12180);
      return {
        ded: [['Špecifický odpočet (max. z 4 462,15 € a odvodov)', ded]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu (IRS)', base: x, sch: sch }],
        grossTax: t,
        credits: capped < t ? [['Existenčné minimum', t - capped]] : [],
        cgTax: capped,
        local: [],
        ee: [['Sociálne poistenie (11 %)', ssc]],
        er: [['Sociálne poistenie (23,75 %)', 0.2375 * earn]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
