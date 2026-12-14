// Španielsko – OECD Taxing Wages, kapitola Spain (2025: TW 2026, 2024: TW 2025, 2014: TW 2015); regionálna časť dane podľa OECD
(function (E) {
  var sg = [[0, 0, 0.095], [12450, 1182.75, 0.12], [20200, 2112.75, 0.15], [35200, 4362.75, 0.185], [60000, 8950.75, 0.225], [300000, 62950.75, 0.245]];
  var sa25 = [[0, 0, 0.0915], [12000, 1098.24, 0.0969], [12450, 1141.86, 0.0969], [13000, 1195.16, 0.1124], [13362, 1235.86, 0.118], [17707, 1748.71, 0.118],
    [19005, 1901.85, 0.1235], [21000, 2148.18, 0.1235], [21100, 2160.53, 0.132], [22000, 2279.32, 0.1471], [32000, 3750.29, 0.1516], [33007, 3902.98, 0.1599],
    [35200, 4253.65, 0.1699], [35426, 4291.98, 0.1817], [42000, 5486.86, 0.1862], [52000, 7349.34, 0.1907], [53407, 7617.76, 0.1977], [57320, 8391.32, 0.2057],
    [60000, 8942.46, 0.2171], [62000, 9376.59, 0.2216], [72000, 11592.26, 0.2243], [90000, 15629.04, 0.2298], [100000, 17927.16, 0.2316], [120000, 22559.39, 0.2344],
    [150000, 29590.93, 0.2362], [175000, 35495.54, 0.239], [200000, 41469.48, 0.2408]];
  function look(x, t) { var r = t[0]; for (var i = 0; i < t.length; i++) if (x >= t[i][0]) r = t[i]; return Math.max(0, r[1] + (x - r[0]) * r[2]); }
  function toSch(t) { return t.map(function (r) { return [r[0], r[2]]; }); }
  function make(p) {
  var sa = p.sa, MIN = p.min, TOP = p.top, EE = 0.047 + 0.0155 + p.oth, ER = 0.236 + 0.055 + p.othEr;
  var pct = function (x) { return String(+(x * 100).toFixed(2)).replace('.', ','); };
  return {
    code: 'ES', year: p.year, name: 'Španielsko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP, note: p.note,
    calc: function (earn) {
      var base = earn <= 0 ? 0 : Math.min(Math.max(earn, MIN), TOP);
      var ssc = EE * base;
      var n = earn - ssc, work;
      if (n <= 14852) work = 7302;
      else if (n <= 17673.52) work = 7302 - 1.75 * (n - 14852);
      else if (n <= 19748) work = 2364.34 - 1.14 * (n - 17673.52);
      else work = 0;
      work += 2000;
      var x = E.pos(earn - work - ssc);
      var st = look(x, sg), stCr = Math.min(st, look(5550, sg));
      var rg = look(x, sa), rgCr = Math.min(rg, look(5550, sa));
      return {
        ded: [['Odvody zamestnanca', ssc], ['Odpočet z príjmu zo zamestnania', Math.min(work, E.pos(earn - ssc))]],
        taxBase: x,
        bands: [{ title: 'Štátna časť', base: x, sch: toSch(sg) }, { title: 'Regionálna časť', base: x, sch: toSch(sa) }],
        grossTax: st,
        credits: [['Osobné minimum 5 550 € (štátna časť)', stCr]],
        cgTax: st - stCr,
        local: [['Regionálna časť dane (po zohľadnení osobného minima)', rg - rgCr]],
        ee: [['Spoločné riziká vrátane dôchodkového (4,7 %)', 0.047 * base], ['Nezamestnanosť (1,55 %)', 0.0155 * base], ['Odborná príprava a ďalšie (' + pct(p.oth) + ' %)', p.oth * base]],
        er: [['Spoločné riziká (23,6 %)', 0.236 * base], ['Nezamestnanosť (5,5 %)', 0.055 * base], ['Ostatné (FOGASA, odborná príprava, úrazy – ' + pct(p.othEr) + ' %)', p.othEr * base]],
        cash: []
      };
    }
  };
  }
  E.register(make({ year: 2025, aw: 32678, perUSD: 0.88, awPPP: 57517, sa: sa25, min: 16574.4, top: 58914, oth: 0.0023, othEr: 0.0147 }));
  E.register(make({ year: 2024, aw: 31698, perUSD: 0.92, awPPP: 55517, min: 15876, top: 56646, oth: 0.0022, othEr: 0.0138,
    note: 'Regionálna časť dane podľa stupnice Madridu (OECD 2024).',
    sa: [[0, 0, 0.085], [13362.23, 1135.79, 0.107], [19004.63, 1739.53, 0.128], [35425.68, 3841.42, 0.174], [57320.4, 7651.1, 0.205]] }));

  // 2014: sadzby 24,75 – 52 % (štát + región), osobné minimum 5 151 €
  (function () {
    var sg = [[0, 0, 0.1275], [17707.2, 2257.67, 0.16], [33007.2, 4705.67, 0.215], [53407.2, 9091.67, 0.255], [120000.2, 26072.88, 0.275], [175000.2, 41197.88, 0.295], [300000.2, 78072.88, 0.305]];
    var sa = [[0, 0, 0.12], [17707.2, 2124.86, 0.14], [33007.2, 4266.86, 0.185], [53407.2, 8040.86, 0.215]];
    var MIN = 9036, TOP = 43164;
    E.register({
      code: 'ES', year: 2014, name: 'Španielsko', currency: 'EUR', aw: 26162, perUSD: 0.75, awPPP: 39029,
      calc: function (earn) {
        var base = earn <= 0 ? 0 : Math.min(Math.max(earn, MIN), TOP);
        var ssc = 0.0635 * base;
        var n = earn - ssc;
        var work = n <= 9180 ? 4080 : n <= 13260 ? 4080 - 0.35 * (n - 9180.01) : 2652;
        var x = E.pos(earn - work - ssc);
        var st = look(x, sg), stCr = Math.min(st, look(5151, sg) + (earn > 0 ? Math.min(E.taper(400, x, 8000, 0.1), st) : 0));
        var rg = look(x, sa), rgCr = Math.min(rg, look(5151, sa));
        return {
          ded: [['Odvody zamestnanca', ssc], ['Odpočet z príjmu zo zamestnania', Math.min(work, E.pos(n))]],
          taxBase: x,
          bands: [{ title: 'Štátna časť', base: x, sch: toSch(sg) }, { title: 'Regionálna časť', base: x, sch: toSch(sa) }],
          grossTax: st,
          credits: [['Osobné minimum 5 151 € a zľava pre nízke príjmy (štátna časť)', stCr]],
          cgTax: st - stCr,
          local: [['Regionálna časť dane (po zohľadnení osobného minima)', rg - rgCr]],
          ee: [['Spoločné riziká vrátane dôchodkového (4,7 %)', 0.047 * base], ['Nezamestnanosť (1,55 %)', 0.0155 * base], ['Odborná príprava (0,1 %)', 0.001 * base]],
          er: [['Spoločné riziká (23,6 %)', 0.236 * base], ['Nezamestnanosť (5,5 %)', 0.055 * base], ['Ostatné (FOGASA, odborná príprava – 0,8 %)', 0.008 * base]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
