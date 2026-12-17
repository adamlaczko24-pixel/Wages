// Nemecko – OECD Taxing Wages 2026, kapitola Germany (2025); bezdetný (príplatok k poisteniu dlhodobej starostlivosti)
(function (E) {
  function make(p) {
  var C_HC = p.ceil[0], C_PU = p.ceil[1], G = p.G, O = 24000, F = p.F;
  var R = p.R, T = p.T;
  function itax(x) {
    x = Math.max(0, x);   // OECD: pre hraničné sadzby nezaokrúhlená verzia (purtax)
    if (x <= T[0]) return 0;
    if (x <= T[1]) { var y = (x - T[0]) / 10000; return (p.Y * y + 1400) * y; }
    if (x <= T[2]) { var z = (x - T[1]) / 10000; return (p.Z[0] * z + 2397) * z + p.Z[1]; }
    if (x <= 277825) return 0.42 * x - p.red[0];
    return 0.45 * x - p.red[1];
  }
  // Zóny pre rozpis (v 2. a 3. zóne je hraničná sadzba lineárne rastúca, preto sa daň v pásme počíta vzorcom)
  var deZones = [[0, 0], [T[0], 0.14], [T[1], 0.2397], [T[2], 0.42], [277825, 0.45]];
  var pct = function (x) { return String(+(x * 100).toFixed(2)).replace('.', ','); };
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
  return {
    code: 'DE', year: p.year, name: 'Nemecko', currency: 'EUR', aw: p.aw, perUSD: p.perUSD, awPPP: p.awPPP,
    note: 'Bez cirkevnej dane. Do ' + G + ' € ročne minijob, ' + G + ' – 24 000 € prechodné pásmo s nižšími odvodmi zamestnanca.' + (p.infl ? ' Súčasťou mzdy je odhadovaná inflačná prémia ' + p.infl + ' € oslobodená od dane aj odvodov.' : ''),
    calc: function (gross) {
      var free = Math.min(p.infl || 0, gross), earn = gross - free;
      var s = ssc(earn);
      var eeTot = s.ee.sick + s.ee.pens + s.ee.unemp + s.ee.care;
      var pensDed = E.pos(Math.min(s.ee.pens + s.er.pens, p.pensMax) - s.er.pens);
      var other = 0.96 * s.ee.sick + s.ee.care;
      if (other < 1900) other = Math.min(1900, other + s.ee.unemp);
      var sscAl = pensDed + other;
      var workAl = 1230, se = 36;
      var taxInc = E.pos(earn - sscAl - workAl - se);
      var t = itax(taxInc);
      var soli = Math.min(0.055 * t, E.pos(t - p.soli) * 0.119);
      return {
        ded: (free ? [['Inflačná prémia (oslobodená)', free]] : []).concat([['Odpočet odvodov (dôchodkové, zdravotné, opatrovateľské)', sscAl], ['Paušál na výdavky (Werbungskosten)', workAl], ['Paušál na osobitné výdavky', se]]),
        taxBase: taxInc,
        bands: [{ title: 'Daň z príjmu – nemecký vzorec (sadzba rastie plynule)', base: taxInc, sch: deZones, fn: itax, rateLabels: ['0 %', '14 – 24 %', '24 – 42 %', '42 %', '45 %'] }],
        grossTax: t + soli,
        credits: [],
        cgTax: t + soli,
        cgTaxParts: [['Daň z príjmu (Einkommensteuer)', t], ['Solidárna prirážka', soli]],
        local: [],
        ee: [['Zdravotné poistenie (' + pct(R.sick) + ' %)', s.ee.sick], ['Dôchodkové poistenie (9,3 %)', s.ee.pens], ['Poistenie v nezamestnanosti (1,3 %)', s.ee.unemp], ['Poistenie dlhodobej starostlivosti (' + pct(R.careChildless) + ' %, bezdetní)', s.ee.care]],
        er: earn <= G ? [['Minijob – paušálne odvody (28 %)', s.er.mini]] :
          [['Zdravotné poistenie (' + pct(R.sick) + ' %)', s.er.sick], ['Dôchodkové poistenie (9,3 %)', s.er.pens], ['Poistenie v nezamestnanosti (1,3 %)', s.er.unemp], ['Poistenie dlhodobej starostlivosti (' + pct(R.care) + ' %)', s.er.care]],
        cash: []
      };
    }
  };
  }
  E.register(make({
    year: 2025, aw: 66700, perUSD: 0.88, awPPP: 93985, ceil: [66150, 96600], G: 6672, F: 0.6683,
    R: { sick: 0.0855, pens: 0.093, unemp: 0.013, care: 0.018, careChildless: 0.024 },
    T: [12096, 17443, 68480], Y: 932.30, Z: [176.64, 1015.13], red: [10911.92, 19246.67], pensMax: 29344, soli: 19950
  }));
  E.register(make({
    year: 2024, aw: 63288, perUSD: 0.92, awPPP: 89203, ceil: [62100, 90600], G: 6456, F: 0.6846, infl: 750,
    R: { sick: 0.0815, pens: 0.093, unemp: 0.013, care: 0.017, careChildless: 0.023 },
    T: [11784, 17005, 66760], Y: 954.80, Z: [181.19, 991.21], red: [10636.31, 18971.06], pensMax: 27566, soli: 18130
  }));

  // 2014: iné tarifné zóny, Gleitzone 450–850 €/mes., odpočet 78 % dôchodkových príspevkov
  (function () {
    var C_HC = 48600, C_PU = 71400, G = 5400, O = 10200, F = 0.7605;
    var ER = { sick: 0.073, pens: 0.0945, unemp: 0.015, care: 0.01025 }, EE = { sick: 0.082, pens: 0.0945, unemp: 0.015, care: 0.01275 };
    function itax(x) {
      x = Math.max(0, x);
      if (x <= 8354) return 0;
      if (x <= 13469) { var y = (x - 8354) / 10000; return (974.58 * y + 1400) * y; }
      if (x <= 52881) { var z = (x - 13469) / 10000; return (228.74 * z + 2397) * z + 971; }
      if (x <= 250730) return 0.42 * x - 8239;
      return 0.45 * x - 15761;
    }
    var deZones = [[0, 0], [8354, 0.14], [13469, 0.2397], [52881, 0.42], [250730, 0.45]];
    E.register({
      code: 'DE', year: 2014, name: 'Nemecko', currency: 'EUR', aw: 45952, perUSD: 0.75, awPPP: 57628,
      note: 'Bez cirkevnej dane. Do 5 400 € ročne minijob, 5 400 – 10 200 € kĺzavé pásmo (Gleitzone).',
      calc: function (earn) {
        var ee = { sick: 0, pens: 0, unemp: 0, care: 0 }, er = { sick: 0, pens: 0, unemp: 0, care: 0 }, mini = 0;
        var hc = function (b) { return Math.min(b, C_HC); }, pu = function (b) { return Math.min(b, C_PU); };
        if (earn > 0 && earn <= G) { ee.pens = 0.039 * earn; mini = 0.30 * earn; }
        else if (earn > 0) {
          er = { sick: ER.sick * hc(earn), pens: ER.pens * pu(earn), unemp: ER.unemp * pu(earn), care: ER.care * hc(earn) };
          if (earn < O) {
            var be = F * G + (O / (O - G) - G / (O - G) * F) * (earn - G);
            ee = { sick: (ER.sick + EE.sick) * be - er.sick, pens: (ER.pens + EE.pens) * be - er.pens, unemp: (ER.unemp + EE.unemp) * be - er.unemp, care: (ER.care + EE.care) * be - er.care };
          } else ee = { sick: EE.sick * hc(earn), pens: EE.pens * pu(earn), unemp: EE.unemp * pu(earn), care: EE.care * hc(earn) };
        }
        var pensDed = E.pos(0.78 * Math.min(ee.pens + er.pens + (mini ? 0.15 * earn : 0), 20000) - er.pens - (mini ? 0.15 * earn : 0));
        var other = 0.96 * ee.sick + ee.care;
        if (other < 1900) other = Math.min(1900, other + ee.unemp);
        var sscAl = pensDed + other;
        var taxInc = E.pos(earn - sscAl - 1000 - 36);
        var t = itax(taxInc);
        var soli = Math.min(0.055 * t, E.pos(t - 972) * 0.2);
        return {
          ded: [['Odpočet odvodov (78 % dôchodkových, zdravotné, opatrovateľské)', sscAl], ['Paušál na výdavky (Werbungskosten)', 1000], ['Paušál na osobitné výdavky', 36]],
          taxBase: taxInc,
          bands: [{ title: 'Daň z príjmu – nemecký vzorec (sadzba rastie plynule)', base: taxInc, sch: deZones, fn: itax, rateLabels: ['0 %', '14 – 24 %', '24 – 42 %', '42 %', '45 %'] }],
          grossTax: t + soli,
          credits: [],
          cgTax: t + soli,
          cgTaxParts: [['Daň z príjmu (Einkommensteuer)', t], ['Solidárna prirážka', soli]],
          local: [],
          ee: [['Zdravotné poistenie (8,2 %)', ee.sick], ['Dôchodkové poistenie (9,45 %)', ee.pens], ['Poistenie v nezamestnanosti (1,5 %)', ee.unemp], ['Poistenie dlhodobej starostlivosti (1,275 %, bezdetní)', ee.care]],
          er: mini ? [['Minijob – paušálne odvody (30 %)', mini]] :
            [['Zdravotné poistenie (7,3 %)', er.sick], ['Dôchodkové poistenie (9,45 %)', er.pens], ['Poistenie v nezamestnanosti (1,5 %)', er.unemp], ['Poistenie dlhodobej starostlivosti (1,025 %)', er.care]],
          cash: []
        };
      }
    });
  })();
})(typeof window !== 'undefined' ? window.WageEngine : require('../engine.js'));
