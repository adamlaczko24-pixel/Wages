// Írsko – OECD Taxing Wages, kapitola Ireland (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
// Univerzálny sociálny príspevok (USC) je podľa OECD daň z príjmu.
(function (E) {
  function make(p) {
    var sch = [[0, 0.2], [p.band, p.top]], usc = p.usc;
    var pct = function (x) { return String(+(x * 100).toFixed(3)).replace('.', ','); };
    return {
      code: 'IE', year: p.year, name: 'Írsko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      calc: function (earn) {
        var t = E.tax(earn, sch);
        var cr = Math.min(t, p.credits);
        var u = earn > p.uscThr ? E.tax(earn, usc) : 0;
        var prsi = p.prsi(earn);
        var er = (earn <= p.erThr ? p.er[0] : p.er[1]) * earn;
        return {
          ded: [],
          taxBase: earn,
          bands: [{ title: 'Daň z príjmu (pred zľavami ' + p.credits + ' €)', base: earn, sch: sch }, { title: 'USC', base: earn > p.uscThr ? earn : 0, sch: usc }],
          grossTax: t + u,
          credits: [['Osobná zľava + zľava pre zamestnancov', cr]],
          cgTax: t - cr + u,
          cgTaxParts: [['Daň z príjmu (PAYE)', t - cr], ['Univerzálny sociálny príspevok (USC)', u]],
          local: [],
          ee: [['PRSI (' + pct(p.ee) + ' %)', prsi]],
          er: [['PRSI zamestnávateľa (' + pct(p.er[0]) + ' % / ' + pct(p.er[1]) + ' %)', er]],
          cash: []
        };
      }
    };
  }
  E.register(make({
    year: 2025, aw: 60258, perUSD: 0.88, awPPP: 80970, band: 44000, top: 0.4, credits: 4000,
    usc: [[0, 0.005], [12012, 0.02], [27382, 0.03], [70044, 0.08]], uscThr: 13000, ee: 0.041, er: [0.08925, 0.11175], erThr: 27404,
    prsi: function (earn) { return earn > 18304 ? E.pos(0.041 * earn - E.pos(624 - (earn - 18304) / 6)) : 0; }
  }));
  E.register(make({
    year: 2024, aw: 64158, perUSD: 0.92, awPPP: 85514, band: 42000, top: 0.4, credits: 3750,
    usc: [[0, 0.005], [12012, 0.02], [25760, 0.04], [70044, 0.08]], uscThr: 13000, ee: 0.04025, er: [0.088, 0.1105], erThr: 22932,
    prsi: function (earn) { return earn > 18304 ? E.pos(0.04025 * earn - E.pos(624 - (earn - 18304) / 6)) : 0; }
  }));
  E.register(make({
    year: 2014, aw: 34466, perUSD: 0.75, awPPP: 41958, band: 32800, top: 0.41, credits: 3300,
    usc: [[0, 0.02], [10036, 0.04], [16016, 0.07]], uscThr: 4004, ee: 0.04, er: [0.085, 0.1075], erThr: 18512,
    prsi: function (earn) { return earn > 18304 ? 0.04 * earn : 0; }
  }));
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
