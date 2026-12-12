// Maďarsko – OECD Taxing Wages 2026, kapitola Hungary (2025)
(function (E) {
  E.register({
    code: 'HU', name: 'Maďarsko', currency: 'HUF', aw: 8455487, perUSD: 353.14, awPPP: 45967,
    note: 'Bez zvýhodnení pre mladých do 25 rokov a matky.',
    calc: function (earn) {
      var t = 0.15 * earn;
      return {
        ded: [],
        taxBase: earn,
        bands: [{ title: 'Daň z príjmu', base: earn, sch: [[0, 0.15]] }],
        grossTax: t,
        credits: [],
        cgTax: t,
        local: [],
        ee: [['Sociálne poistenie (18,5 %)', 0.185 * earn]],
        er: [['Sociálny príspevok (13 %)', 0.13 * earn]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
