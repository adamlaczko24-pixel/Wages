// Španielsko – OECD Taxing Wages 2026, kapitola Spain (2025); regionálna časť dane = priemer regiónov podľa OECD
(function (E) {
  var sg = [[0, 0, 0.095], [12450, 1182.75, 0.12], [20200, 2112.75, 0.15], [35200, 4362.75, 0.185], [60000, 8950.75, 0.225], [300000, 62950.75, 0.245]];
  var sa = [[0, 0, 0.0915], [12000, 1098.24, 0.0969], [12450, 1141.86, 0.0969], [13000, 1195.16, 0.1124], [13362, 1235.86, 0.118], [17707, 1748.71, 0.118],
    [19005, 1901.85, 0.1235], [21000, 2148.18, 0.1235], [21100, 2160.53, 0.132], [22000, 2279.32, 0.1471], [32000, 3750.29, 0.1516], [33007, 3902.98, 0.1599],
    [35200, 4253.65, 0.1699], [35426, 4291.98, 0.1817], [42000, 5486.86, 0.1862], [52000, 7349.34, 0.1907], [53407, 7617.76, 0.1977], [57320, 8391.32, 0.2057],
    [60000, 8942.46, 0.2171], [62000, 9376.59, 0.2216], [72000, 11592.26, 0.2243], [90000, 15629.04, 0.2298], [100000, 17927.16, 0.2316], [120000, 22559.39, 0.2344],
    [150000, 29590.93, 0.2362], [175000, 35495.54, 0.239], [200000, 41469.48, 0.2408]];
  function look(x, t) { var r = t[0]; for (var i = 0; i < t.length; i++) if (x >= t[i][0]) r = t[i]; return Math.max(0, r[1] + (x - r[0]) * r[2]); }
  function toSch(t) { return t.map(function (r) { return [r[0], r[2]]; }); }
  var MIN = 16574.4, TOP = 58914, EE = 0.047 + 0.0155 + 0.0023, ER = 0.236 + 0.055 + 0.0147;
  E.register({
    code: 'ES', name: 'Španielsko', currency: 'EUR', aw: 32678, perUSD: 0.88, awPPP: 57517,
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
        ee: [['Spoločné riziká vrátane dôchodkového (4,7 %)', 0.047 * base], ['Nezamestnanosť (1,55 %)', 0.0155 * base], ['Odborná príprava a ďalšie (0,23 %)', 0.0023 * base]],
        er: [['Spoločné riziká (23,6 %)', 0.236 * base], ['Nezamestnanosť (5,5 %)', 0.055 * base], ['Ostatné (FOGASA, odborná príprava, úrazy – 1,47 %)', 0.0147 * base]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
