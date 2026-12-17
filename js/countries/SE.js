// Švédsko – OECD Taxing Wages, kapitola Sweden (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
// Dôchodkový príspevok zamestnanca (7 %) sa celý započíta voči dani, preto je štátna daň záporná.
(function (E) {
  function make(p) {
  var PBB = p.pbb, IBB = p.ibb, LOCAL = p.local, TT = p.tt;
  function basicAl(e) {
    var v;
    if (e <= 2.72 * PBB) v = Math.max(0.423 * PBB, (0.423 + 0.2 * (2.72 - 0.99)) * PBB - 0.2 * E.pos(2.72 * PBB - e));
    else v = Math.max(0.293 * PBB, 0.77 * PBB - 0.1 * E.pos(e - 3.11 * PBB));
    return Math.min(v, e);
  }
  function eitcBase(e) {
    var er2 = p.er2 || 3.24, ep1 = p.ep1 || 1.813, ep2 = p.ep2 || 0.3874;
    if (e > 8.08 * PBB) return p.ep[1] * PBB;
    if (e > er2 * PBB) return ep1 * PBB + p.ep[0] * (e - er2 * PBB);
    return Math.min(e, 0.91 * PBB + ep2 * E.pos(e - 0.91 * PBB));
  }
  var pct = function (x) { return String(+(x * 100).toFixed(2)).replace('.', ','); };
  return {
    code: 'SE', year: p.year, name: 'Švédsko', currency: 'SEK', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
    calc: function (earn) {
      var b = earn > 0 ? basicAl(earn) : 0;
      var x = E.pos(earn - b);
      var state = 0.2 * E.pos(x - TT) + (p.tt2 ? 0.05 * E.pos(x - p.tt2) : 0);
      var local = x > 0 ? LOCAL * x : 0;
      var ssc = earn >= 0.423 * PBB ? Math.min(0.07 * earn, 0.07 * 8.07 * IBB) : 0;
      var eitc = Math.min(E.pos((eitcBase(earn) - b) * LOCAL - (p.ep[2] ? p.ep[2] * E.pos(earn - 13.54 * PBB) : 0)), E.pos(state + local - ssc));
      var gen = p.noGen ? 0 : Math.min(0.0075 * E.pos(x - 40000), 1500);
      return {
        ded: [['Základný odpočet (grundavdrag)', b]],
        taxBase: x,
        bands: [{ title: 'Obecná daň', base: x, sch: [[0, LOCAL]] }, { title: 'Štátna daň', base: x, sch: p.tt2 ? [[0, 0], [TT, 0.2], [p.tt2, 0.25]] : [[0, 0], [TT, 0.2]] }],
        grossTax: state,
        credits: [['Zápočet dôchodkového príspevku zamestnanca', ssc], ['Daňový kredit za prácu (jobbskatteavdrag)', eitc]].concat(p.noGen ? [] : [['Všeobecný daňový kredit', gen]]),
        cgTax: state - ssc - eitc - gen,
        local: [['Obecná a krajská daň (' + pct(LOCAL) + ' %)', local]],
        ee: [['Dôchodkový príspevok (7 %)', ssc]],
        er: [['Sociálne odvody zamestnávateľa (' + pct(0.3142 - p.prt) + ' %)', (0.3142 - p.prt) * earn], ['Mzdová daň (' + pct(p.prt) + ' %)', p.prt * earn]],
        cash: []
      };
    }
  };
  }
  E.register(make({ year: 2025, aw: 557053, perUSD: 9.82, awPPP: 66356, pbb: 58800, ibb: 80600, local: 0.3241, tt: 625800, ep: [0.199, 2.776, 0], prt: 0.1162 }));
  E.register(make({ year: 2024, aw: 537302, perUSD: 10.6, awPPP: 62715, pbb: 57300, ibb: 76200, local: 0.3237, tt: 598500, ep: [0.1643, 2.608, 0.03], prt: 0.1162 }));
  E.register(make({ year: 2014, aw: 407974, perUSD: 6.86, awPPP: 46379, pbb: 44400, ibb: 56900, local: 0.3186, tt: 420800, tt2: 602600, noGen: true,
    er2: 2.94, ep1: 1.584, ep2: 0.332, ep: [0.111, 2.155, 0], prt: 0.0988 }));
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
