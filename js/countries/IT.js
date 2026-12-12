// Taliansko – OECD Taxing Wages 2026, kapitola Italy (2025); regionálna a obecná prirážka podľa OECD (priemer)
(function (E) {
  var sch = [[0, 0.23], [28000, 0.35], [50000, 0.43]];
  var regSch = [[0, 0.0173], [15000, 0.0333]];
  E.register({
    code: 'IT', name: 'Taliansko', currency: 'EUR', aw: 36594, perUSD: 0.88, awPPP: 60503,
    calc: function (earn) {
      var ssc = 0.0949 * Math.min(earn, 55448) + 0.1049 * E.pos(Math.min(earn, 120607) - 55448);
      var x = E.pos(earn - ssc);
      var t = E.tax(x, sch);
      var empMax = x <= 15000 ? 1955 : 1910, emp;
      if (x <= 15000) emp = empMax;
      else if (x <= 28000) emp = empMax + 1190 * (28000 - x) / 13000;
      else if (x <= 50000) emp = empMax * (50000 - x) / 22000;
      else emp = 0;
      if (x > 25000 && x < 35000) emp += 65;
      var add = x > 20000 && x <= 32000 ? 1000 : (x > 32000 && x <= 40000 ? 1000 * (40000 - x) / 8000 : 0);
      var credits = Math.min(emp + add, t);
      // nevratné bonusy pre nízke príjmy (vyplácané cez mzdu)
      var fiscal = x >= 8146 && x <= 15000 ? 1200 : 0;
      var bonus = x > 20000 ? 0 : x * (x <= 8500 ? 0.071 : x <= 15000 ? 0.053 : 0.048);
      var cg = E.pos(t - credits) - fiscal - bonus;
      var reg = E.pos(t - credits) > 0 ? E.tax(x, regSch) : 0;
      var loc = E.pos(t - credits) > 0 && x >= 12000 ? 0.009 * x : 0;
      var cr = [['Zľava pre zamestnancov (detrazione lavoro dipendente)', Math.min(emp, t)], ['Dodatočná zľava (20 – 40 tis.)', credits - Math.min(emp, t)]];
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
        ee: [['Sociálne poistenie (9,49 %, nad 55 448 € 10,49 %)', ssc]],
        er: [['Sociálne poistenie (31,58 %)', 0.3158 * Math.min(earn, 120607)]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
