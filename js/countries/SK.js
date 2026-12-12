// Slovensko – OECD Taxing Wages 2026, kapitola Slovak Republic (2025)
(function (E) {
  var MLS = 273.99;                 // životné minimum (basic_adult)
  var MSSAB = 188760;               // max. vymeriavací základ sociálne poistenie (11 × AW(t-2))
  var schedule = [[0, 0.19], [48441.43, 0.25]];
  E.register({
    code: 'SK', name: 'Slovensko', currency: 'EUR', aw: 19590, perUSD: 0.88, awPPP: 38118,
    calc: function (earn) {
      // Odvody zamestnanca
      var hicAllow = earn <= 4560 ? earn : E.pos(4560 - 2 * (earn - 4560)); // odpočítateľná položka ZP (zjednodušene ročne)
      var eeHealth = 0.04 * E.pos(earn - Math.min(hicAllow, earn));
      var socBase = Math.min(earn, MSSAB);
      var eeSoc = 0.094 * socBase;
      var erHealth = 0.11 * earn;
      var minHIC = 0.15 * MLS * 12;   // minimálne zdravotné poistenie (zamestnanec + zamestnávateľ)
      if (earn > 0 && eeHealth + erHealth < minHIC) eeHealth = minHIC - erHealth;
      var ssc = eeHealth + eeSoc;
      // Nezdaniteľná časť na daňovníka
      var basic = (earn - ssc <= 92.8 * MLS) ? 21 * MLS : E.pos(44.2 * MLS - 0.25 * (earn - ssc));
      var base = E.pos(earn - ssc - basic);
      var tax = E.tax(base, schedule);
      return {
        ded: [['Odvody zamestnanca', ssc], ['Nezdaniteľná časť na daňovníka', basic]],
        taxBase: base,
        bands: [{ title: 'Daň z príjmu', base: base, sch: schedule }],
        grossTax: tax,
        credits: [],
        cgTax: tax,
        local: [],
        ee: [['Zdravotné poistenie (4 %)', eeHealth], ['Sociálne poistenie (9,4 %)', eeSoc]],
        er: [['Zdravotné poistenie (11 %)', erHealth], ['Sociálne poistenie (20,4 %, bez II. piliera)', 0.204 * socBase], ['Úrazové poistenie (0,8 %)', 0.008 * earn]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
