// Fínsko – OECD Taxing Wages 2026, kapitola Finland (2025); priemerná obecná daň 7,54 %
(function (E) {
  var sch = [[0, 0.1264], [21200, 0.19], [31500, 0.3025], [52100, 0.34], [88200, 0.4175], [150000, 0.4425]];
  var LOCAL = 0.0754, HEALTH = 0.0106;
  E.register({
    code: 'FI', name: 'Fínsko', currency: 'EUR', aw: 55462, perUSD: 0.88, awPPP: 73499,
    calc: function (earn) {
      var workRel = Math.min(750, earn);
      var sscAl = 0.0858 * earn;
      var x = earn - workRel - sscAl;
      var lowInc = E.pos(Math.min(x, 4115) - 0.18 * E.pos(x - 4115));
      var taxInc = E.pos(earn - workRel - sscAl - lowInc);
      var gross = E.tax(taxInc, sch);
      var eitc = E.pos(Math.min(3225, 0.18 * earn) - 0.0222 * E.pos(Math.min(earn - workRel, 42550) - 24250) - 0.0344 * E.pos(earn - workRel - 42550));
      var excess = E.pos(eitc - gross);
      var broadcast = Math.min(160, E.pos((earn - workRel - 15150) * 0.025));
      var local = E.pos(taxInc * LOCAL - LOCAL / (LOCAL + HEALTH) * excess);
      var health = E.pos(HEALTH * taxInc - HEALTH / (LOCAL + HEALTH) * excess);
      return {
        ded: [['Výdavky na dosiahnutie príjmu', workRel], ['Odvody zamestnanca (8,58 %)', sscAl], ['Základný odpočet (nízke príjmy)', lowInc]],
        taxBase: taxInc,
        bands: [{ title: 'Štátna daň (+ obecná daň 7,54 % z celého základu)', base: taxInc, sch: sch }],
        grossTax: gross,
        credits: [['Daňový kredit za príjem zo zamestnania', Math.min(eitc, gross)]],
        cgTax: E.pos(gross - eitc) + broadcast,
        local: [['Obecná daň (priemer 7,54 %)', local]],
        ee: [['Dôchodkové, nezamestnanosť, nemocenské (8,58 %)', sscAl], ['Príspevok na zdravotnú starostlivosť (1,06 % zo zákl.)', health]],
        er: [['Sociálne poistenie zamestnávateľa (20,46 %)', 0.2046 * earn]],
        cash: [],
        extraNote: 'Daň z vysielania (YLE) je zahrnutá v dani štátu.'
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
