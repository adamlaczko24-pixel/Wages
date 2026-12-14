// Island – OECD Taxing Wages, kapitola Iceland (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
// Štátna daň (pásma) + obecná daň (jednotná sadzba); osobný kredit sa uplatní najprv voči štátnej, potom voči obecnej dani.
(function (E) {
  function make(p) {
    var pct = function (x) { return String(+(x * 100).toFixed(2)).replace('.', ','); };
    return {
      code: 'IS', year: p.year, name: 'Island', currency: 'ISK', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      note: 'Povinný dôchodkový príspevok zamestnanca (4 %) je mimo verejného sektora, ale znižuje základ dane.',
      calc: function (earn) {
        var pens = 0.04 * earn;
        var x = E.pos(earn - pens);
        var cgEx = E.tax(x, p.sch);
        var cr = Math.min(cgEx, p.credit);
        var rest = E.pos(p.credit - cgEx);
        var localGross = p.local * x;
        var local = E.pos(localGross - rest);
        var on = earn > p.sscThr ? 1 : 0;
        var fee = p.fee ? on * p.fee : 0;
        return {
          ded: [['Dôchodkový príspevok zamestnanca (4 %)', pens]],
          taxBase: x,
          bands: [{ title: 'Štátna daň (+ obecná daň ' + pct(p.local) + ' % z celého základu)', base: x, sch: p.sch }],
          grossTax: cgEx + fee,
          credits: [['Osobný daňový kredit (voči štátnej dani)', cr], ['Osobný daňový kredit (zvyšok voči obecnej dani)', Math.min(rest, localGross)]],
          cgTax: cgEx - cr + fee,
          cgTaxParts: p.fee ? [['Štátna daň po kredite', cgEx - cr], ['Poplatok za verejnoprávne vysielanie', fee]] : null,
          local: [['Obecná daň (' + pct(p.local) + ' %)', local]],
          ee: [['Príspevok do fondu pre seniorov (paušál)', on * p.ssc]],
          er: [['Sociálne odvody a mzdové dane zamestnávateľa (' + pct(p.er) + ' %)', p.er * earn]],
          cash: []
        };
      }
    };
  }
  E.register(make({ year: 2025, aw: 12433527, perUSD: 128.4, awPPP: 83563, sch: [[0, 0.1655], [5664060, 0.2305], [15901524, 0.3135]],
    credit: 824288, local: 0.1494, fee: 21400, ssc: 14093, sscThr: 2474942, er: 0.0635 }));
  E.register(make({ year: 2024, aw: 11811028, perUSD: 138.1, awPPP: 82351, sch: [[0, 0.1655], [5353632, 0.2305], [15030012, 0.3135]],   // hranice podľa mesačných pásiem 446 136 a 1 252 501 ISK (v tabuľke OECD sú uvedené hodnoty 2023)
    credit: 779112, local: 0.1493, fee: 21400, ssc: 14093, sscThr: 2474942, er: 0.0635 }));
  E.register(make({ year: 2014, aw: 6856100, perUSD: 116.69, awPPP: 50001, sch: [[0, 0.2286], [3480000, 0.253], [9415428, 0.318]],
    credit: 605976, local: 0.1444, ssc: 27959, sscThr: 1624601, er: 0.0759 }));
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
