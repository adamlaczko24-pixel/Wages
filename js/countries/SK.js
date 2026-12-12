// Slovensko – rok 2025 podľa OECD Taxing Wages 2026 (kapitola Slovak Republic)
// a rok 2026 podľa platnej legislatívy (zákon č. 261/2025 Z. z. o konsolidácii verejných financií).
(function (E) {
  function make(p) {
    var MLS = p.mls;
    var schedule = p.brackets.map(function (b) { return [b[0] * MLS, b[1]]; });
    return {
      code: p.code, name: p.name, currency: 'EUR', aw: 19590, perUSD: 0.88, awPPP: 38118, note: p.note,
      calc: function (earn) {
        var hicAllow = earn <= 4560 ? earn : E.pos(4560 - 2 * (earn - 4560)); // odpočítateľná položka ZP (380 €/mes., zaniká pri 570 €/mes.)
        var eeHealth = p.eeHealth * E.pos(earn - Math.min(hicAllow, earn));
        var socBase = Math.min(earn, p.mssab);
        var eeSoc = 0.094 * socBase;
        var erHealth = 0.11 * earn;
        var minHIC = (p.eeHealth + 0.11) * MLS * 12;   // minimálne zdravotné poistenie (zamestnanec + zamestnávateľ)
        if (earn > 0 && eeHealth + erHealth < minHIC) eeHealth = minHIC - erHealth;
        var ssc = eeHealth + eeSoc;
        var zd = earn - ssc;
        var basic = zd <= p.allowThr * MLS ? 21 * MLS : E.pos(p.allowMax * MLS - p.allowRed * zd);
        var base = E.pos(zd - basic);
        var tax = E.tax(base, schedule);
        return {
          ded: [['Odvody zamestnanca', ssc], ['Nezdaniteľná časť na daňovníka', Math.min(basic, E.pos(zd))]],
          taxBase: base,
          bands: [{ title: 'Daň z príjmu', base: base, sch: schedule }],
          grossTax: tax,
          credits: [],
          cgTax: tax,
          local: [],
          ee: [['Zdravotné poistenie (' + (p.eeHealth * 100) + ' %)', eeHealth], ['Sociálne poistenie (9,4 %)', eeSoc]],
          er: [['Zdravotné poistenie (11 %)', erHealth], ['Sociálne poistenie (20,4 %, bez II. piliera)', 0.204 * socBase], ['Úrazové poistenie (0,8 %)', 0.008 * earn]],
          cash: []
        };
      }
    };
  }
  // 2025: OECD Taxing Wages 2026
  E.register(make({
    code: 'SK', name: 'Slovensko', mls: 273.99, mssab: 188760, eeHealth: 0.04,
    allowThr: 92.8, allowMax: 44.2, allowRed: 0.25,
    brackets: [[0, 0.19], [176.8, 0.25]]
  }));
  // 2026: zákon č. 595/2003 Z. z. v znení zákona č. 261/2025 Z. z.
  //  - § 11 ods. 2: NČZD 21 × ŽM, krátenie od 91,8 × ŽM: 51,6 × ŽM − 1/3 základu
  //  - § 15: 19 % do 154,8 × ŽM, 25 % do 212,4 × ŽM, 30 % do 264 × ŽM, 35 % nad
  //  - zákon č. 580/2004 Z. z., § 38ezk: zdravotné poistenie 2026–2027 zamestnanec 5 %, zamestnávateľ 11 %
  //  - ŽM platné k 1. 1. 2026 = 284,13 €; max. vymeriavací základ SP = 11 × 1 524 € (priemerná mzda 2024) mesačne
  E.register(make({
    code: 'SK26', name: 'Slovensko 2026', mls: 284.13, mssab: 11 * 1524 * 12, eeHealth: 0.05,
    allowThr: 91.8, allowMax: 51.6, allowRed: 1 / 3,
    brackets: [[0, 0.19], [154.8, 0.25], [212.4, 0.30], [264, 0.35]],
    note: 'Legislatíva 2026 (zákon č. 261/2025 Z. z.). Priemerná mzda je ponechaná na úrovni 2025 podľa OECD (19 590 €), aby bol násobok porovnateľný s ostatnými krajinami. Ostatné krajiny sú za rok 2025.'
  }));
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
