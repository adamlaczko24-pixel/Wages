// Nemecko – OECD Taxing Wages 2026, kapitola Germany (2025); bezdetný (príplatok k poisteniu dlhodobej starostlivosti)
(function (E) {
  var C_HC = 66150, C_PU = 96600, G = 6672, O = 24000, F = 0.6683;
  var R = { sick: 0.0855, pens: 0.093, unemp: 0.013, care: 0.018, careChildless: 0.024 };
  function itax(x) {
    x = Math.max(0, x);   // OECD: pre hraničné sadzby nezaokrúhlená verzia (purtax)
    if (x <= 12096) return 0;
    if (x <= 17443) { var y = (x - 12096) / 10000; return (932.30 * y + 1400) * y; }
    if (x <= 68480) { var z = (x - 17443) / 10000; return (176.64 * z + 2397) * z + 1015.13; }
    if (x <= 277825) return 0.42 * x - 10911.92;
    return 0.45 * x - 19246.67;
  }
  // Zóny pre rozpis (v 2. a 3. zóne je hraničná sadzba lineárne rastúca, preto sa daň v pásme počíta vzorcom)
  var deZones = [[0, 0], [12096, 0.14], [17443, 0.2397], [68480, 0.42], [277825, 0.45]];
  // Odvody: vrátia {ee:{...}, er:{...}} podľa pásma (minijob, prechodné pásmo, štandard)
  function ssc(earn) {
    var ee = { sick: 0, pens: 0, unemp: 0, care: 0 }, er = { sick: 0, pens: 0, unemp: 0, care: 0, mini: 0 };
    if (earn <= 0) return { ee: ee, er: er };
    if (earn <= G) {           // minijob: zamestnávateľ paušálne 15 % dôchodkové + 13 % zdravotné, zamestnanec 3,6 % dôchodkové
      ee.pens = 0.036 * earn; er.mini = 0.28 * earn; return { ee: ee, er: er };
    }
    var beTot = earn, beEe = earn;
    if (earn < O) {            // prechodné pásmo (Übergangsbereich)
      beTot = F * G + ((O / (O - G)) - (G / (O - G)) * F) * (earn - G);
      beEe = (O / (O - G)) * (earn - G);
    }
    var hc = function (b) { return Math.min(b, C_HC); }, pu = function (b) { return Math.min(b, C_PU); };
    ee.sick = R.sick * hc(beEe); ee.pens = R.pens * pu(beEe); ee.unemp = R.unemp * pu(beEe); ee.care = R.careChildless * hc(beEe);
    // celkový príspevok z beTot mínus podiel zamestnanca
    er.sick = 2 * R.sick * hc(beTot) - ee.sick;
    er.pens = 2 * R.pens * pu(beTot) - ee.pens;
    er.unemp = 2 * R.unemp * pu(beTot) - ee.unemp;
    er.care = (R.care + R.careChildless) * hc(beTot) - ee.care;
    if (earn >= O) { er.sick = R.sick * hc(earn); er.pens = R.pens * pu(earn); er.unemp = R.unemp * pu(earn); er.care = R.care * hc(earn); }
    return { ee: ee, er: er };
  }
  E.register({
    code: 'DE', name: 'Nemecko', currency: 'EUR', aw: 66700, perUSD: 0.88, awPPP: 93985,
    note: 'Bez cirkevnej dane. Do 6 672 € ročne minijob, 6 672 – 24 000 € prechodné pásmo s nižšími odvodmi zamestnanca.',
    calc: function (earn) {
      var s = ssc(earn);
      var eeTot = s.ee.sick + s.ee.pens + s.ee.unemp + s.ee.care;
      var pensDed = E.pos(Math.min(s.ee.pens + s.er.pens, 29344) - s.er.pens);
      var other = 0.96 * s.ee.sick + s.ee.care;
      if (other < 1900) other = Math.min(1900, other + s.ee.unemp);
      var sscAl = pensDed + other;
      var workAl = 1230, se = 36;
      var taxInc = E.pos(earn - sscAl - workAl - se);
      var t = itax(taxInc);
      var soli = Math.min(0.055 * t, E.pos(t - 19950) * 0.119);
      return {
        ded: [['Odpočet odvodov (dôchodkové, zdravotné, opatrovateľské)', sscAl], ['Paušál na výdavky (Werbungskosten)', workAl], ['Paušál na osobitné výdavky', se]],
        taxBase: taxInc,
        bands: [{ title: 'Daň z príjmu – nemecký vzorec (sadzba rastie plynule)', base: taxInc, sch: deZones, fn: itax, rateLabels: ['0 %', '14 – 24 %', '24 – 42 %', '42 %', '45 %'] }],
        grossTax: t + soli,
        credits: [],
        cgTax: t + soli,
        cgTaxParts: [['Daň z príjmu (Einkommensteuer)', t], ['Solidárna prirážka', soli]],
        local: [],
        ee: [['Zdravotné poistenie (8,55 %)', s.ee.sick], ['Dôchodkové poistenie (9,3 %)', s.ee.pens], ['Poistenie v nezamestnanosti (1,3 %)', s.ee.unemp], ['Poistenie dlhodobej starostlivosti (2,4 %, bezdetní)', s.ee.care]],
        er: earn <= G ? [['Minijob – paušálne odvody (28 %)', s.er.mini]] :
          [['Zdravotné poistenie (8,55 %)', s.er.sick], ['Dôchodkové poistenie (9,3 %)', s.er.pens], ['Poistenie v nezamestnanosti (1,3 %)', s.er.unemp], ['Poistenie dlhodobej starostlivosti (1,8 %)', s.er.care]],
        cash: []
      };
    }
  });
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
