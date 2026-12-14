// Lotyšsko – OECD Taxing Wages, kapitola Latvia (2025: TW 2026, 2024: TW 2025; v roku 2014 Lotyšsko nebolo členom OECD)
(function (E) {
  E.register({
    code: 'LV', year: 2025, name: 'Lotyšsko', currency: 'EUR', aw: 21321, perUSD: 0.88, awPPP: 42975,
    calc: function (earn) {
      var CEIL = 105300;
      var soc = 0.10 * Math.min(earn, CEIL), health = 0.005 * earn;
      var solEe = E.pos(earn - CEIL) * 0.10;
      var basic = earn > 0 ? 6120 : 0;
      var al = Math.min(basic + soc + health + solEe, earn);
      var x = E.pos(earn - al);
      var t = E.tax(x, [[0, 0.255], [CEIL, 0.33]]);
      return {
        ded: [['Nezdaniteľné minimum', Math.min(basic, earn)], ['Odvody zamestnanca', al - Math.min(basic, earn)]],
        taxBase: x,
        bands: [{ title: 'Daň z príjmu', base: x, sch: [[0, 0.255], [CEIL, 0.33]] }],
        grossTax: t + solEe,
        credits: [],
        cgTax: t + solEe,
        cgTaxParts: [['Daň z príjmu (25,5 % / 33 %)', t], ['Solidárna daň zamestnanca (nad 105 300 €)', solEe]],
        local: [],
        ee: [['Sociálne poistenie (10 %)', soc], ['Zdravotné poistenie (0,5 %)', health]],
        er: [['Sociálne poistenie (23,59 %)', 0.2359 * Math.min(earn, CEIL)], ['Solidárna daň zamestnávateľa', E.pos(earn - CEIL) * 0.145], ['Poplatok za podnikateľské riziko', earn > 0 ? 4.32 : 0]],
        cash: []
      };
    }
  });
  // 2024: sadzby 20 / 23 / 31 % s hranicami podľa hrubej mzdy, diferencované nezdaniteľné minimum (max. 6 000 €)
  E.register({
    code: 'LV', year: 2024, name: 'Lotyšsko', currency: 'EUR', aw: 20176, perUSD: 0.92, awPPP: 40237,
    note: 'Pásma dane sa určujú podľa hrubej mzdy; nezdaniteľná časť a odvody sa odpočítavajú od najnižšieho pásma.',
    calc: function (earn) {
      var CEIL = 78100, sch = [[0, 0.20], [20004, 0.23], [CEIL, 0.31]];
      var soc = 0.10 * Math.min(earn, CEIL), health = 0.005 * earn;
      var solEe = E.pos(earn - CEIL) * 0.10;
      var basic = earn <= 0 ? 0 : earn < 6000 ? 6000 : E.pos(6000 - 0.38462 * (earn - 6000));
      var al = Math.min(basic + soc + health, earn);
      var t = E.pos(E.tax(earn, sch) - E.tax(al, sch));
      return {
        ded: [['Nezdaniteľné minimum (klesajúce)', Math.min(basic, earn)], ['Odvody zamestnanca', al - Math.min(basic, earn)]],
        taxBase: E.pos(earn - al),
        bands: [{ title: 'Daň z príjmu (pásma podľa hrubej mzdy, odpočty od spodu)', base: earn, sch: sch }],
        grossTax: E.tax(earn, sch) + solEe,
        credits: [['Odpočty (nezdaniteľné minimum a odvody) zdanené najnižšou sadzbou', E.tax(al, sch)]],
        cgTax: t + solEe,
        cgTaxParts: [['Daň z príjmu (20 / 23 / 31 %)', t], ['Solidárna daň zamestnanca (nad 78 100 €)', solEe]],
        local: [],
        ee: [['Sociálne poistenie (10 %)', soc], ['Zdravotné poistenie (0,5 %)', health]],
        er: [['Sociálne poistenie (23,59 %)', 0.2359 * Math.min(earn, CEIL)], ['Solidárna daň zamestnávateľa', E.pos(earn - CEIL) * 0.145], ['Poplatok za podnikateľské riziko', earn > 0 ? 4.32 : 0]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
