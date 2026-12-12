// Švédsko – OECD Taxing Wages 2026, kapitola Sweden (2025); priemerná obecná daň 32,41 %
// Dôchodkový príspevok zamestnanca (7 %) sa celý započíta voči dani, preto je štátna daň záporná.
(function (E) {
  var PBB = 58800, IBB = 80600, LOCAL = 0.3241;
  function basicAl(e) {
    var v;
    if (e <= 2.72 * PBB) v = Math.max(0.423 * PBB, (0.423 + 0.2 * (2.72 - 0.99)) * PBB - 0.2 * E.pos(2.72 * PBB - e));
    else v = Math.max(0.293 * PBB, 0.77 * PBB - 0.1 * E.pos(e - 3.11 * PBB));
    return Math.min(v, e);
  }
  function eitcBase(e) {
    if (e > 8.08 * PBB) return 2.776 * PBB;
    if (e > 3.24 * PBB) return 1.813 * PBB + 0.199 * (e - 3.24 * PBB);
    return Math.min(e, 0.91 * PBB + 0.3874 * E.pos(e - 0.91 * PBB));
  }
  E.register({
    code: 'SE', name: 'Švédsko', currency: 'SEK', aw: 557053, perUSD: 9.82, awPPP: 66356,
    calc: function (earn) {
      var b = earn > 0 ? basicAl(earn) : 0;
      var x = E.pos(earn - b);
      var state = 0.2 * E.pos(x - 625800);
      var local = x > 0 ? LOCAL * x : 0;
      var ssc = earn >= 0.423 * PBB ? Math.min(0.07 * earn, 0.07 * 8.07 * IBB) : 0;
      var eitc = Math.min(E.pos((eitcBase(earn) - b) * LOCAL), E.pos(state + local - ssc));
      var gen = Math.min(0.0075 * E.pos(x - 40000), 1500);
      return {
        ded: [['Základný odpočet (grundavdrag)', b]],
        taxBase: x,
        bands: [{ title: 'Obecná daň', base: x, sch: [[0, LOCAL]] }, { title: 'Štátna daň', base: x, sch: [[0, 0], [625800, 0.2]] }],
        grossTax: state,
        credits: [['Zápočet dôchodkového príspevku zamestnanca', ssc], ['Daňový kredit za prácu (jobbskatteavdrag)', eitc], ['Všeobecný daňový kredit', gen]],
        cgTax: state - ssc - eitc - gen,
        local: [['Obecná a krajská daň (32,41 %)', local]],
        ee: [['Dôchodkový príspevok (7 %)', ssc]],
        er: [['Sociálne odvody zamestnávateľa (19,8 %)', (0.3142 - 0.1162) * earn], ['Mzdová daň (11,62 %)', 0.1162 * earn]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
