// Nórsko – OECD Taxing Wages, kapitola Norway (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
// Daň z „bežného príjmu“ (štát + obec) a stupňovitá daň z osobného príjmu (trinnskatt) z hrubej mzdy.
(function (E) {
  function make(p) {
    var pct = function (x) { return String(+(x * 100).toFixed(2)).replace('.', ','); };
    return {
      code: 'NO', year: p.year, name: 'Nórsko', currency: 'NOK', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      note: 'Odvody zamestnávateľa: priemerná sadzba podľa OECD (' + pct(p.er) + ' %); skutočná sadzba závisí od regiónu (0 – 14,1 %).',
      calc: function (earn) {
        var minDed = Math.max(p.minDed || 0, Math.min(earn * p.mdRate, p.mdMax));
        var al = Math.min(minDed + p.personal, earn);
        var x = E.pos(earn - al);
        var step = E.tax(earn, p.step);
        var ord = p.cent * x, local = p.local * x;
        var ssc = Math.min(p.ee * earn, E.pos(0.25 * (earn - p.sscLow)));
        var er = [['Sociálne odvody zamestnávateľa (' + pct(p.er) + ' %)', p.er * earn]];
        if (p.sup) er.push(['Dodatočný odvod nad ' + Math.round(p.sup[0]) + ' NOK (' + pct(p.sup[1]) + ' %)', p.sup[1] * E.pos(earn - p.sup[0])]);
        return {
          ded: [['Paušálny odpočet (minstefradrag)', Math.min(minDed, earn)], ['Osobný odpočet (personfradrag)', al - Math.min(minDed, earn)]],
          taxBase: x,
          bands: [{ title: 'Stupňovitá daň z hrubej mzdy (trinnskatt)', base: earn, sch: p.step }, { title: 'Daň z bežného príjmu (štát ' + pct(p.cent) + ' % + obec ' + pct(p.local) + ' %)', base: x, sch: [[0, p.cent + p.local]] }],
          grossTax: step + ord,
          credits: [],
          cgTax: step + ord,
          cgTaxParts: [['Stupňovitá daň (trinnskatt)', step], ['Štátna daň z bežného príjmu (' + pct(p.cent) + ' %)', ord]],
          local: [['Obecná a krajská daň (' + pct(p.local) + ' %)', local]],
          ee: [['Príspevok do národného poistenia (' + pct(p.ee) + ' %)', ssc]],
          er: er,
          cash: []
        };
      }
    };
  }
  E.register(make({
    year: 2025, aw: 801695, perUSD: 10.4, awPPP: 87722, mdRate: 0.46, mdMax: 92000, personal: 108550, cent: 0.066, local: 0.154, ee: 0.077, sscLow: 99650, er: 0.13,
    step: [[0, 0], [217400, 0.017], [306050, 0.04], [697150, 0.137], [942400, 0.167], [1410750, 0.177]]
  }));
  E.register(make({
    year: 2024, aw: 763733, perUSD: 10.8, awPPP: 85893, mdRate: 0.46, mdMax: 104450, personal: 88250, cent: 0.087, local: 0.133, ee: 0.078, sscLow: 69650, er: 0.13,
    sup: [122225 * 6.9543874, 0.05],
    step: [[0, 0], [208050, 0.017], [292850, 0.04], [670000, 0.136], [937900, 0.166], [1350000, 0.176]]
  }));
  E.register(make({
    year: 2014, aw: 542386, perUSD: 6.3, awPPP: 59355, minDed: 31800, mdRate: 0.43, mdMax: 84150, personal: 48800, cent: 0.1295, local: 0.1405, ee: 0.082, sscLow: 39600, er: 0.13,
    step: [[0, 0], [527400, 0.09], [857300, 0.12]]
  }));
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
