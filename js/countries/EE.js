// Estónsko – OECD Taxing Wages 2026, kapitola Estonia (2025)
(function (E) {
  E.register({
    code: 'EE', name: 'Estónsko', currency: 'EUR', aw: 25603, perUSD: 0.88, awPPP: 43448,
    note: 'Príspevok do II. piliera (2 %) je mimo verejného sektora, preto nie je započítaný.',
    calc: function (earn) {
      var ssc = 0.016 * earn;
      var basic = E.pos(7848 - E.pos(earn - 14400) * (7848 / (25200 - 14400)));
      var ded = Math.min(basic + ssc, earn);
      var base = E.pos(earn - ded);
      var tax = 0.22 * base;
      var soc = earn > 0 ? (earn > 9840 ? 0.33 * earn : 3247.2) : 0;
      return {
        ded: [['Nezdaniteľná suma (klesajúca)', Math.min(basic, earn)], ['Odvody zamestnanca', ded - Math.min(basic, earn)]],
        taxBase: base,
        bands: [{ title: 'Daň z príjmu', base: base, sch: [[0, 0.22]] }],
        grossTax: tax,
        credits: [],
        cgTax: tax,
        local: [],
        ee: [['Poistenie v nezamestnanosti (1,6 %)', ssc]],
        er: [['Sociálna daň (33 %, min. základ)', soc], ['Poistenie v nezamestnanosti (0,8 %)', 0.008 * earn]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
