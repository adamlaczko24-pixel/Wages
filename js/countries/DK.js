// Dánsko – OECD Taxing Wages 2026, kapitola Denmark (2025)
// Priemerná obecná daň 25,068 %. Príspevky na ATP a zamestnanecké dôchodky sú podľa OECD neodvodové povinné platby (NTCP).
(function (E) {
  var LOW = 0.1201, LOCAL = 0.25068, TOP_T = 611800, LMC = 0.08, PA = 51600;
  var TOP = Math.min(0.15, 0.5207 - LOW - LOCAL);   // daňový strop (skatteloft) 52,07 %
  E.register({
    code: 'DK', name: 'Dánsko', currency: 'DKK', aw: 537071, perUSD: 6.62, awPPP: 88454,
    note: 'Bez zamestnaneckých odvodov; 8 % príspevok na trh práce (AM-bidrag) je podľa OECD daň z príjmu.',
    calc: function (earn) {
      var on = earn > 0 ? 1 : 0;
      var earnP = earn / 0.8689 + on * (2376 + 1188);   // mzda vrátane dôchodkových príspevkov
      var lmc = LMC * earn;
      var earnCr = Math.min(0.123 * earnP, 55600);
      var jobDed = Math.min(E.pos(earnP - 224500) * 0.045, 2900);
      var pensDed = 0.12 * Math.min((earnP - earn) * (1 - LMC), 83800);
      var taxInc = E.pos(earn - lmc - on * 1188 - earnCr - jobDed) - pensDed;
      var persInc = E.pos(earn - lmc);
      var bottom = LOW * persInc, top = TOP * E.pos(persInc - TOP_T);
      var pa = Math.min(PA * LOW, bottom + top);
      var local = E.pos(LOCAL * (taxInc - PA));
      return {
        ded: [['Príspevok na trh práce (8 %)', lmc], ['ATP (zamestnanec)', on * 1188], ['Odpočet za zamestnanie (12,3 %)', earnCr], ['Odpočet za prácu (job fradrag)', jobDed], ['Odpočet z dôchodkových príspevkov', pensDed]],
        taxBase: taxInc,
        bands: [{ title: 'Štátna daň (bundskat + topskat) z osobného príjmu', base: persInc, sch: [[0, LOW], [TOP_T, LOW + TOP]] }, { title: 'Obecná daň', base: E.pos(taxInc - PA), sch: [[0, LOCAL]] }],
        grossTax: bottom + top,
        credits: [['Osobná nezdaniteľná suma (51 600 × 12,01 %)', pa]],
        cgTax: bottom + top - pa + lmc,
        local: [['Obecná a cirkevná daň (priemer 25,068 %)', local]],
        ee: [],
        er: [['Povinné platby zamestnávateľa (AUB)', on * 3590]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
