// Írsko – OECD Taxing Wages 2026, kapitola Ireland (2025)
// Univerzálny sociálny príspevok (USC) je podľa OECD daň z príjmu.
(function (E) {
  var sch = [[0, 0.2], [44000, 0.4]];
  var usc = [[0, 0.005], [12012, 0.02], [27382, 0.03], [70044, 0.08]];
  E.register({
    code: 'IE', name: 'Írsko', currency: 'EUR', aw: 60258, perUSD: 0.88, awPPP: 80970,
    calc: function (earn) {
      var t = E.tax(earn, sch);
      var cr = Math.min(t, 4000);
      var u = earn > 13000 ? E.tax(earn, usc) : 0;
      var prsi = earn > 18304 ? E.pos(0.041 * earn - E.pos(624 - (earn - 18304) / 6)) : 0;
      var er = (earn <= 27404 ? 0.08925 : 0.11175) * earn;
      return {
        ded: [],
        taxBase: earn,
        bands: [{ title: 'Daň z príjmu (pred zľavami 4 000 €)', base: earn, sch: sch }, { title: 'USC', base: earn > 13000 ? earn : 0, sch: usc }],
        grossTax: t + u,
        credits: [['Osobná zľava + zľava pre zamestnancov (2 × 2 000 €)', cr]],
        cgTax: t - cr + u,
        cgTaxParts: [['Daň z príjmu (PAYE)', t - cr], ['Univerzálny sociálny príspevok (USC)', u]],
        local: [],
        ee: [['PRSI (4,1 %)', prsi]],
        er: [['PRSI zamestnávateľa (8,925 % / 11,175 %)', er]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
