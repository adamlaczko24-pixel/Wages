// Dánsko – OECD Taxing Wages, kapitola Denmark (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
// Priemerná obecná daň ~25,07 %. Príspevky na ATP a zamestnanecké dôchodky sú podľa OECD neodvodové povinné platby (NTCP).
(function (E) {
  var LMC = 0.08;
  function make(p) {
    var LOW = 0.1201, LOCAL = p.local, TOP_T = p.topT, PA = p.pa;
    var TOP = Math.min(0.15, 0.5207 - LOW - LOCAL);   // daňový strop (skatteloft) 52,07 %
    return {
      code: 'DK', year: p.year, name: 'Dánsko', currency: 'DKK', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      note: 'Bez zamestnaneckých odvodov; 8 % príspevok na trh práce (AM-bidrag) je podľa OECD daň z príjmu.',
      calc: function (earn) {
        var on = earn > 0 ? 1 : 0;
        var lmc = LMC * earn;
        var d = p.deductions(earn, on);
        var taxInc = E.pos(earn - lmc - d.atp - d.earnCr - d.jobDed) - d.pensDed;
        var persInc = E.pos(earn - lmc);
        var bottom = LOW * persInc, top = TOP * E.pos(persInc - TOP_T);
        var pa = Math.min(PA * LOW, bottom + top);
        var local = E.pos(LOCAL * (taxInc - PA));
        var ded = [['Príspevok na trh práce (8 %)', lmc]];
        if (d.atp) ded.push(['ATP (zamestnanec)', d.atp]);
        ded.push(['Odpočet za zamestnanie (beskæftigelsesfradrag)', d.earnCr], ['Odpočet za prácu (job fradrag)', d.jobDed]);
        if (d.pensDed) ded.push(['Odpočet z dôchodkových príspevkov', d.pensDed]);
        return {
          ded: ded,
          taxBase: taxInc,
          bands: [{ title: 'Štátna daň (bundskat + topskat) z osobného príjmu', base: persInc, sch: [[0, LOW], [TOP_T, LOW + TOP]] }, { title: 'Obecná daň', base: E.pos(taxInc - PA), sch: [[0, LOCAL]] }],
          grossTax: bottom + top,
          credits: [['Osobná nezdaniteľná suma (' + PA + ' × 12,01 %)', pa]],
          cgTax: bottom + top - pa + lmc,
          local: [['Obecná a cirkevná daň (priemer ' + String((LOCAL * 100).toFixed(3)).replace('.', ',') + ' %)', local]],
          ee: [],
          er: [['Povinné platby zamestnávateľa (AUB)', on * p.aub]],
          cash: []
        };
      }
    };
  }
  E.register(make({
    year: 2025, aw: 537071, perUSD: 6.62, awPPP: 88454, local: 0.25068, topT: 611800, pa: 51600, aub: 3590,
    deductions: function (earn, on) {
      var earnP = earn / 0.8689 + on * (2376 + 1188);   // mzda vrátane dôchodkových príspevkov
      return {
        atp: on * 1188,
        earnCr: Math.min(0.123 * earnP, 55600),
        jobDed: Math.min(E.pos(earnP - 224500) * 0.045, 2900),
        pensDed: 0.12 * Math.min((earnP - earn) * (1 - LMC), 83800)
      };
    }
  }));
  E.register(make({
    year: 2024, aw: 509093, perUSD: 6.9, awPPP: 82988, local: 0.25067, topT: 588900, pa: 49700, aub: 3149,
    deductions: function (earn) {
      var earnP = earn / 0.8699 + (earn > 0 ? 2272.2 + 1135.8 : 0);
      return {
        atp: 0,
        earnCr: Math.min(0.1065 * earnP, 45100),
        jobDed: Math.min(E.pos(earnP - 278322) * 0.045, 2800),
        pensDed: 0.12 * Math.min(earnP - earn, 80600)
      };
    }
  }));

  // 2014: zdravotná daň 5 %, spodná daň 6,83 %, príspevok do fondu v nezamestnanosti ako odvod, zelený šek
  (function () {
    var LOW = 0.0683, HEALTH = 0.05, TOP = 0.14968, TOP_T = 449100, PA = 42800, LOCAL = 0.25617;
    E.register({
      code: 'DK', year: 2014, name: 'Dánsko', currency: 'DKK', aw: 397484, perUSD: 5.62, awPPP: 52161,
      note: '8 % príspevok na trh práce je podľa OECD daň z príjmu; príspevok do fondu v nezamestnanosti je odvod zamestnanca.',
      calc: function (earn) {
        var on = earn > 0 ? 1 : 0;
        var lmc = LMC * earn;
        var earnCr = Math.min(0.0765 * earn, 25000);
        var unemp = on * 11013;
        var taxInc = E.pos(earn - lmc - unemp - earnCr);
        var persInc = E.pos(earn - on * 1080 - lmc);
        var bottom = LOW * persInc, top = TOP * E.pos(persInc - TOP_T), health = HEALTH * taxInc;
        var pa = Math.min(PA * LOW, bottom + top), paH = Math.min(PA * HEALTH, health);
        var local = E.pos(LOCAL * (taxInc - PA));
        var green = E.taper(1300, persInc, 369400, 0.075) + (persInc < 215900 ? 280 : 0);
        return {
          ded: [['Príspevok na trh práce (8 %)', lmc], ['Príspevok do fondu v nezamestnanosti', unemp], ['Odpočet za zamestnanie (7,65 %)', earnCr]],
          taxBase: taxInc,
          bands: [{ title: 'Štátna daň (spodná 6,83 % a horná) z osobného príjmu', base: persInc, sch: [[0, LOW], [TOP_T, LOW + TOP]] }, { title: 'Zdravotná daň (5 %)', base: taxInc, sch: [[0, HEALTH]] }, { title: 'Obecná a cirkevná daň', base: E.pos(taxInc - PA), sch: [[0, LOCAL]] }],
          grossTax: bottom + top + health,
          credits: [['Osobná nezdaniteľná suma (42 800)', pa + paH]],
          cgTax: bottom + top + health - pa - paH + lmc,
          local: [['Obecná a cirkevná daň (25,617 %)', local]],
          ee: [['Fond v nezamestnanosti', on * 11013]],
          er: [],
          cash: [['Zelený šek', on * green]]
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
