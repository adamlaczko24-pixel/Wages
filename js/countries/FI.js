// Fínsko – OECD Taxing Wages, kapitola Finland (2025: TW 2026, 2024: TW 2025, 2014: TW 2015)
(function (E) {
  function make(p) {
    var sch = p.sch, LOCAL = p.local, HEALTH = p.health;
    var pct = function (x, d) { return String(+(x * 100).toFixed(d || 2)).replace('.', ','); };
    return {
      code: 'FI', year: p.year, name: 'Fínsko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
      calc: function (earn) {
        var workRel = Math.min(750, earn);
        var sscAl = p.sscAl * earn;
        var eia = p.eia ? p.eia(earn, workRel) : 0;     // ansiotulovähennys
        var x = earn - workRel - sscAl - eia;
        var lowInc = E.pos(Math.min(x, p.low) - 0.18 * E.pos(x - p.low));
        var taxInc = E.pos(earn - workRel - sscAl - eia - lowInc);
        var gross = E.tax(taxInc, sch);
        var eitc = p.eitc(earn, workRel);
        var excess = E.pos(eitc - gross);
        var broadcast = Math.min(p.bc[1], E.pos((earn - workRel - p.bc[0]) * 0.025));
        var local = E.pos(taxInc * LOCAL - LOCAL / (LOCAL + HEALTH) * excess);
        var health = E.pos(HEALTH * taxInc - HEALTH / (LOCAL + HEALTH) * excess);
        var ded = [['Výdavky na dosiahnutie príjmu', workRel], ['Odvody zamestnanca (' + pct(p.sscAl) + ' %)', sscAl]];
        if (p.eia) ded.push(['Odpočet z príjmu zo zamestnania (ansiotulovähennys)', eia]);
        ded.push(['Základný odpočet (nízke príjmy)', lowInc]);
        return {
          ded: ded,
          taxBase: taxInc,
          bands: [{ title: 'Štátna daň (+ obecná daň ' + pct(LOCAL) + ' % z celého základu)', base: taxInc, sch: sch }],
          grossTax: gross,
          credits: [['Daňový kredit za príjem zo zamestnania', Math.min(eitc, gross)]],
          cgTax: E.pos(gross - eitc) + broadcast,
          local: [['Obecná daň (priemer ' + pct(LOCAL) + ' %)', local]],
          ee: [['Dôchodkové, nezamestnanosť, nemocenské (' + pct(p.sscAl) + ' %)', sscAl], ['Príspevok na zdravotnú starostlivosť (' + pct(HEALTH) + ' % zo zákl.)', health]],
          er: [['Sociálne poistenie zamestnávateľa (' + pct(p.er) + ' %)', p.er * earn]],
          cash: [],
          extraNote: 'Daň z vysielania (YLE) je zahrnutá v dani štátu.'
        };
      }
    };
  }
  E.register(make({
    year: 2025, aw: 55462, perUSD: 0.88, awPPP: 73499,
    sch: [[0, 0.1264], [21200, 0.19], [31500, 0.3025], [52100, 0.34], [88200, 0.4175], [150000, 0.4425]],
    local: 0.0754, health: 0.0106, sscAl: 0.0858, er: 0.2046, low: 4115, bc: [15150, 160],
    eitc: function (earn, wr) { return E.pos(Math.min(3225, 0.18 * earn) - 0.0222 * E.pos(Math.min(earn - wr, 42550) - 24250) - 0.0344 * E.pos(earn - wr - 42550)); }
  }));
  E.register(make({
    year: 2024, aw: 52893, perUSD: 0.92, awPPP: 69681,
    sch: [[0, 0.1264], [20500, 0.19], [30500, 0.3025], [50400, 0.34], [88200, 0.42], [150000, 0.44]],
    local: 0.0746, health: 0.0051, sscAl: 0.0895, er: 0.1995, low: 3980, bc: [14000, 163],
    eia: function (earn, wr) {
      var a = Math.min(3570, earn > 7230 ? 0.51 * (7230 - 2500) + 0.28 * (earn - 7230) : 0.51 * E.pos(earn - 2500));
      return E.pos(a - 0.045 * E.pos(earn - wr - 14000));
    },
    eitc: function (earn, wr) { return E.pos(Math.min(2140, 0.12 * earn) - 0.0203 * E.pos(Math.min(earn - wr, 71900) - 23420) - 0.0121 * E.pos(earn - wr - 71900)); }
  }));

  // 2014: odpočty z príjmu zo zamestnania a nízkeho príjmu znižujú len obecný základ
  (function () {
    var sch = [[0, 0], [16300, 0.065], [24300, 0.175], [39700, 0.215], [71400, 0.2975], [100000, 0.3175]];
    var LOCAL = 0.1974, HEALTH = 0.0132;
    E.register({
      code: 'FI', year: 2014, name: 'Fínsko', currency: 'EUR', aw: 42910, perUSD: 0.75, awPPP: 46165,
      calc: function (earn) {
        var workRel = Math.min(620, earn);
        var sscAl = 0.0689 * earn;
        var taxInc = E.pos(earn - workRel - sscAl);
        var gross = E.tax(taxInc, sch) + (taxInc > 16300 ? 8 : 0);
        var eitc = E.pos(Math.min(1010, 0.074 * E.pos(earn - 2500)) - Math.min(1010, 0.0115 * E.pos(earn - workRel - 33000)));
        var bcRaw = (earn - workRel) * 0.0068, broadcast = bcRaw < 51 ? 0 : Math.min(143, bcRaw);
        var eia = E.pos(Math.min(3570, earn > 7230 ? 0.51 * (7230 - 2500) + 0.28 * (earn - 7230) : 0.51 * E.pos(earn - 2500)) - Math.min(3570, 0.045 * E.pos(earn - workRel - 14000)));
        var x = earn - workRel - eia - sscAl;
        var lowInc = E.pos(Math.min(x, 2930) - 0.19 * E.pos(x - 2930));
        var taxIncL = E.pos(taxInc - eia - lowInc);
        var excess = E.pos(eitc - gross);
        var local = E.pos(taxIncL * LOCAL - LOCAL / (LOCAL + HEALTH) * excess);
        var health = E.pos(HEALTH * taxIncL - HEALTH / (LOCAL + HEALTH) * excess);
        return {
          ded: [['Výdavky na dosiahnutie príjmu', workRel], ['Odvody zamestnanca (6,89 %)', sscAl]],
          taxBase: taxInc,
          bands: [{ title: 'Štátna daň (+ 8 € nad 16 300)', base: taxInc, sch: sch }, { title: 'Obecná daň (po odpočte z príjmu zo zamestnania ' + Math.round(eia) + ' € a pre nízky príjem ' + Math.round(lowInc) + ' €)', base: taxIncL, sch: [[0, LOCAL]] }],
          grossTax: gross,
          credits: [['Daňový kredit za príjem zo zamestnania', Math.min(eitc, gross)]],
          cgTax: E.pos(gross - eitc) + broadcast,
          local: [['Obecná daň (priemer 19,74 %)', local]],
          ee: [['Dôchodkové a nezamestnanosť (6,89 %)', sscAl], ['Zdravotné poistenie (1,32 % zo zákl.)', health]],
          er: [['Sociálne poistenie zamestnávateľa (23,6 %)', 0.236 * earn]],
          cash: [],
          extraNote: 'Daň z vysielania (YLE) je zahrnutá v dani štátu.'
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
