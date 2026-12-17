// Holandsko – OECD Taxing Wages, kapitola Netherlands (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
// Prvé pásmo = daň + národné poistenie 27,65 % (AOW, ANW, Wlz). Dôchodkové príspevky sú NTCP, len znižujú základ.
(function (E) {
  var NI = 0.179 + 0.001 + 0.0965;
  function make(p) {
  var low = p.low, sch = [[0, low], [p.t1, p.mid], [p.t2, 0.495]];
  var NI_T = p.t1, CEIL = p.ceil, MINW = p.minw, FRANCH = p.franch, ec = p.ec, et = p.et;
  var pct = function (x) { return String(+(x * 100).toFixed(2)).replace('.', ','); };
  function empCredit(v) {
    if (v <= 0) return 0;
    if (v <= et[0]) return v / et[0] * ec[0];
    if (v <= et[1]) return ec[0] + (v - et[0]) / (et[1] - et[0]) * ec[1];
    if (v <= et[2]) return ec[0] + ec[1] + (v - et[1]) / (et[2] - et[1]) * ec[2];
    var mx = ec[0] + ec[1] + ec[2];
    if (v <= et[3]) return mx - (v - et[2]) / (et[3] - et[2]) * mx;
    return 0;
  }
  return {
    code: 'NL', year: p.year, name: 'Holandsko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
    note: 'Dôchodkový príspevok zamestnanca do sektorového fondu (' + pct(p.pens) + ' %) OECD neráta ako odvod, ale znižuje základ dane.',
    calc: function (earn) {
      var pens = E.pos(earn - FRANCH * Math.min(earn / MINW, 1)) * p.pens;
      var x = E.pos(earn - pens);
      var t = E.tax(x, sch);
      var ni = NI * Math.min(x, NI_T);
      var gen = x < p.g[1] ? p.g[0] : p.g[0] - Math.min(p.g[2] * (p.t2 - p.g[1]), p.g[2] * (x - p.g[1]));
      var cr = Math.min(t + ni, gen + empCredit(x));
      var shareT = low / (NI + low);
      var erBase = Math.min(earn - pens, CEIL);
      return {
        ded: [['Príspevok do dôchodkového fondu (' + pct(p.pens) + ' %)', pens]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu (bez národného poistenia 27,65 % v 1. pásme)', base: x, sch: sch }],
        grossTax: t,
        credits: [['Všeobecná a pracovná zľava (podiel na dani)', cr * shareT]],
        cgTax: t - cr * shareT,
        local: [],
        ee: [['Národné poistenie (27,65 % do ' + p.t1 + ' €)', ni], ['Všeobecná a pracovná zľava (podiel na poistení)', -cr * (1 - shareT)]],
        er: [['Poistenie v nezamestnanosti (' + pct(p.er[0]) + ' %)', p.er[0] * erBase], ['Invalidné poistenie (' + pct(p.er[1]) + ' %)', p.er[1] * erBase]],
        cash: []
      };
    }
  };
  }
  E.register(make({
    year: 2025, aw: 69028, perUSD: 0.88, awPPP: 92905, low: 0.0817, mid: 0.3748, t1: 38441, t2: 76817, ceil: 75864, minw: 28756, franch: 17794, pens: 0.0619,
    g: [3068, 28406, 0.06337], ec: [980, 4240, 379], et: [12169, 26288, 43071, 129077], er: [0.0399, 0.0922]
  }));
  E.register(make({
    year: 2024, aw: 65782, perUSD: 0.92, awPPP: 86642, low: 0.0932, mid: 0.3697, t1: 38098, t2: 75518, ceil: 71628, minw: 27235, franch: 17545, pens: 0.08,
    g: [3362, 24812, 0.0663], ec: [968, 4190, 374], et: [11491, 24821, 39958, 124935], er: [0.0389, 0.0901]
  }));

  // 2014: 1. pásmo 5,1 % + národné poistenie 31,15 % (do 33 363 €)
  (function () {
    var sch = [[0, 0.051], [19645, 0.1085], [33363, 0.42], [56531, 0.52]];
    var NI14 = 0.179 + 0.006 + 0.1265, CEIL = 51414;
    function empCredit(v) {
      if (v <= 0) return 0;
      if (v <= 8913) return v / 8913 * 161;
      if (v <= 19253) return 161 + (v - 8913) / (19253 - 8913) * 1936;
      if (v <= 40721) return 2097;
      if (v <= 83971) return 2097 - (v - 40721) / (83971 - 40721) * (1936 - 206);
      return 367;
    }
    E.register({
      code: 'NL', year: 2014, name: 'Holandsko', currency: 'EUR', aw: 48856, perUSD: 0.75, awPPP: 59280,
      note: 'Dôchodkový príspevok zamestnanca (OECD odhad 4,62 % nad 14 209 €) nie je odvod, ale znižuje základ dane.',
      calc: function (earn) {
        var pens = 0.04621 * E.pos(earn - 14209);
        var x = E.pos(earn - pens);
        var t = E.tax(x, sch);
        var ni = NI14 * Math.min(x, 33363);
        var gen = x < 19645 ? 2103 : 2103 - Math.min(0.02 * (56495 - 19645), 0.02 * (x - 19645));
        var cr = Math.min(t + ni, gen + empCredit(x));
        var shareT = 0.051 / (NI14 + 0.051);
        var b = Math.min(x, CEIL);
        return {
          ded: [['Príspevok do dôchodkového fondu', pens]],
          taxBase: x,
          bands: [{ title: 'Daň z príjmu (bez národného poistenia 31,15 % v 1. a 2. pásme)', base: x, sch: sch }],
          grossTax: t,
          credits: [['Všeobecná a pracovná zľava (podiel na dani)', cr * shareT]],
          cgTax: t - cr * shareT,
          local: [],
          ee: [['Národné poistenie (31,15 % do 33 363 €)', ni], ['Všeobecná a pracovná zľava (podiel na poistení)', -cr * (1 - shareT)]],
          er: [['Poistenie v nezamestnanosti', 0.0318 * b + 0.0215 * E.pos(b - 17693)], ['Invalidné poistenie (5,98 %)', 0.0598 * b]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
