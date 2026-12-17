// Estónsko – OECD Taxing Wages, kapitola Estonia (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
(function (E) {
  function make(p) {
    var pct = function (x) { return String(+(x * 100).toFixed(1)).replace('.', ','); };
    return {
      code: 'EE', year: p.year, name: 'Estónsko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      note: 'Príspevok do II. piliera (2 %) je mimo verejného sektora, preto nie je započítaný.',
      calc: function (earn) {
        var ssc = p.ee * earn;
        var basic = p.taper ? E.pos(p.basic - E.pos(earn - p.taper[0]) * (p.basic / (p.taper[1] - p.taper[0]))) : p.basic;
        var ded = Math.min(basic + ssc, earn);
        var base = E.pos(earn - ded);
        var tax = p.rate * base;
        var soc = earn > 0 ? (earn > p.minBase ? 0.33 * earn : p.lump) : 0;
        return {
          ded: [[p.taper ? 'Nezdaniteľná suma (klesajúca)' : 'Nezdaniteľná suma', Math.min(basic, earn)], ['Odvody zamestnanca', ded - Math.min(basic, earn)]],
          taxBase: base,
          bands: [{ title: 'Daň z príjmu', base: base, sch: [[0, p.rate]] }],
          grossTax: tax,
          credits: [],
          cgTax: tax,
          local: [],
          ee: [['Poistenie v nezamestnanosti (' + pct(p.ee) + ' %)', ssc]],
          er: [['Sociálna daň (33 %, min. základ)', soc], ['Poistenie v nezamestnanosti (' + pct(p.er) + ' %)', p.er * earn]],
          cash: []
        };
      }
    };
  }
  E.register(make({ year: 2025, aw: 25603, perUSD: 0.88, awPPP: 43448, basic: 7848, taper: [14400, 25200], rate: 0.22, ee: 0.016, er: 0.008, minBase: 9840, lump: 3247.2 }));
  E.register(make({ year: 2024, aw: 23930, perUSD: 0.92, awPPP: 42352, basic: 7848, taper: [14400, 25200], rate: 0.20, ee: 0.016, er: 0.008, minBase: 8700, lump: 2871 }));
  E.register(make({ year: 2014, aw: 12436, perUSD: 0.75, awPPP: 22537, basic: 1728, rate: 0.21, ee: 0.02, er: 0.01, minBase: 3840, lump: 1267.2 }));
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
