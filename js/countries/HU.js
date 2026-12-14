// Maďarsko – OECD Taxing Wages, kapitola Hungary (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
(function (E) {
  function make(p) {
    var pct = function (x) { return String(+(x * 100).toFixed(2)).replace('.', ','); };
    return {
      code: 'HU', year: p.year, name: 'Maďarsko', currency: 'HUF', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      note: 'Bez zvýhodnení pre mladých do 25 rokov a matky.',
      calc: function (earn) {
        var t = p.rate * earn;
        var er = [['Sociálny príspevok (' + pct(p.er) + ' %)', p.er * earn]];
        if (p.payroll) er.push(['Príspevok na odborné vzdelávanie (' + pct(p.payroll) + ' %)', p.payroll * earn]);
        return {
          ded: [],
          taxBase: earn,
          bands: [{ title: 'Daň z príjmu', base: earn, sch: [[0, p.rate]] }],
          grossTax: t,
          credits: [],
          cgTax: t,
          local: [],
          ee: [['Sociálne poistenie (18,5 %)', 0.185 * earn]],
          er: er,
          cash: []
        };
      }
    };
  }
  E.register(make({ year: 2025, aw: 8455487, perUSD: 353.14, awPPP: 45967, rate: 0.15, er: 0.13 }));
  E.register(make({ year: 2024, aw: 8252579, perUSD: 365.5, awPPP: 46174, rate: 0.15, er: 0.13 }));
  E.register(make({ year: 2014, aw: 3009284, perUSD: 232.62, awPPP: 23133, rate: 0.16, er: 0.27, payroll: 0.015 }));
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
