// Taliansko – OECD Taxing Wages, kapitola Italy (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
// Regionálna a obecná prirážka podľa OECD (priemer).
(function (E) {
  var regSch = [[0, 0.0173], [15000, 0.0333]];
  function make(p) {
    var sch = [[0, 0.23], [28000, 0.35], [50000, 0.43]];
    return {
      code: 'IT', year: p.year, name: 'Taliansko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      calc: function (earn) {
        var ssc = p.ssc(earn);
        var x = E.pos(earn - ssc);
        var t = E.tax(x, sch);
        var empMax = x <= 15000 ? 1955 : 1910, emp;
        if (x <= 15000) emp = empMax;
        else if (x <= 28000) emp = empMax + 1190 * (28000 - x) / 13000;
        else if (x <= 50000) emp = empMax * (50000 - x) / 22000;
        else emp = 0;
        if (x > 25000 && x < 35000) emp += 65;
        var add = p.y25 ? (x > 20000 && x <= 32000 ? 1000 : (x > 32000 && x <= 40000 ? 1000 * (40000 - x) / 8000 : 0)) : 0;
        var credits = Math.min(emp + add, t);
        // nevratné bonusy pre nízke príjmy (vyplácané cez mzdu)
        var fiscal = x >= 8146 && x <= 15000 ? 1200 : 0;
        var bonus = p.y25 ? (x > 20000 ? 0 : x * (x <= 8500 ? 0.071 : x <= 15000 ? 0.053 : 0.048)) : 0;
        var cg = E.pos(t - credits) - fiscal - bonus;
        var reg = E.pos(t - credits) > 0 ? E.tax(x, regSch) : 0;
        var loc = E.pos(t - credits) > 0 && x >= 12000 ? 0.009 * x : 0;
        var cr = [['Zľava pre zamestnancov (detrazione lavoro dipendente)', Math.min(emp, t)]];
        if (p.y25) cr.push(['Dodatočná zľava (20 – 40 tis.)', credits - Math.min(emp, t)]);
        if (fiscal) cr.push(['Trattamento integrativo (1 200 €)', fiscal]);
        if (bonus) cr.push(['Bonus pre zamestnancov s príjmom do 20 000 €', bonus]);
        return {
          ded: [['Odvody zamestnanca', ssc]],
          taxBase: x,
          bands: [{ title: 'Štátna daň (IRPEF)', base: x, sch: sch }, { title: 'Regionálna prirážka', base: E.pos(t - credits) > 0 ? x : 0, sch: regSch }],
          grossTax: t,
          credits: cr,
          cgTax: cg,
          local: [['Regionálna prirážka (1,73 – 3,33 %)', reg], ['Obecná prirážka (0,9 %)', loc]],
          ee: [[p.sscLabel, ssc]],
          er: [['Sociálne poistenie (31,58 %)', 0.3158 * Math.min(earn, p.ceil)]],
          cash: []
        };
      }
    };
  }
  E.register(make({
    year: 2025, aw: 36594, perUSD: 0.88, awPPP: 60503, y25: true, ceil: 120607,
    sscLabel: 'Sociálne poistenie (9,49 %, nad 55 448 € 10,49 %)',
    ssc: function (earn) { return 0.0949 * Math.min(earn, 55448) + 0.1049 * E.pos(Math.min(earn, 120607) - 55448); }
  }));
  E.register(make({
    year: 2024, aw: 35616, perUSD: 0.92, awPPP: 59517, ceil: 119650,
    sscLabel: 'Sociálne poistenie (9,49 %; do 35 000 € znížené na 3,03 – 3,95 % z celej mzdy)',
    ssc: function (earn) {
      if (earn <= 25000) return 0.03028 * earn;
      if (earn <= 35000) return 0.03952 * earn;
      return 0.0949 * Math.min(earn, 55008) + 0.1049 * E.pos(Math.min(earn, 119650) - 55008);
    }
  }));
  // 2014: sadzby 23/27/38/41/43 %, regionálna a obecná prirážka 3,23 %, bonus 80 € mesačne (640 € za máj–december)
  (function () {
    var sch = [[0, 0.23], [15000, 0.27], [28000, 0.38], [55000, 0.41], [75000, 0.43]];
    E.register({
      code: 'IT', year: 2014, name: 'Taliansko', currency: 'EUR', aw: 30463, perUSD: 0.75, awPPP: 40426,
      calc: function (earn) {
        var ssc = 0.0949 * Math.min(earn, 46031) + 0.1049 * E.pos(Math.min(earn, 100123) - 46031);
        var x = E.pos(earn - ssc);
        var t = E.tax(x, sch);
        var emp = x <= 8000 ? 1880 : x <= 28000 ? 978 + 902 * (28000 - x) / 20000 : x <= 55000 ? 978 * (55000 - x) / 27000 : 0;
        emp = Math.min(t, emp);
        var bonus = x <= 8146 ? 0 : x <= 24000 ? 640 : x <= 26000 ? 640 * (1 - (x - 24000) / 2000) : 0;
        var credits = Math.min(emp + bonus, t);
        var cg = t - credits;
        var reg = cg > 0 ? 0.0323 * x : 0;
        return {
          ded: [['Odvody zamestnanca', ssc]],
          taxBase: x,
          bands: [{ title: 'Štátna daň (IRPEF)', base: x, sch: sch }],
          grossTax: t,
          credits: [['Zľava pre zamestnancov (detrazione lavoro dipendente)', emp], ['Bonus 80 € (máj – december)', credits - emp]],
          cgTax: cg,
          local: [['Regionálna a obecná prirážka (3,23 %)', reg]],
          ee: [['Sociálne poistenie (9,49 %, nad 46 031 € 10,49 %)', ssc]],
          er: [['Sociálne poistenie (32,08 %)', 0.3208 * Math.min(earn, 100123)]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
