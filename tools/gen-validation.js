// Vygeneruje js/validation.js: najväčšia odchýlka modelu od tabuliek OECD (67/100/167 % AW) pre každú krajinu a rok.
// Rozhranie ju zobrazuje ako stav overenia. Spustenie: node tools/gen-validation.js (volá ho aj build.js)
const fs = require('fs'), path = require('path');
const E = require('../js/engine.js');
const dir = path.join(__dirname, '../js/countries');
fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => require(path.join(dir, f)));
const t = path.join(__dirname, '../tests');
const refs = {
  2025: JSON.parse(fs.readFileSync(path.join(t, 'oecd_reference_single.json'))),
  2024: JSON.parse(fs.readFileSync(path.join(t, 'oecd_reference_2024.json'))),
  2014: JSON.parse(fs.readFileSync(path.join(t, 'oecd_reference_2014.json')))
};
const out = {};
for (const code of Object.keys(E.COUNTRIES).sort()) {
  const m = E.COUNTRIES[code], r = (refs[m.year] || {})[m.country];
  if (!r) continue;
  let avg = 0, marg = 0, net = 0;
  [0, 1, 2].forEach(i => {
    const c = E.compute(m, r.gross[i]);
    if (r.atw[i] != null) avg = Math.max(avg, Math.abs(c.taxWedge * 100 - r.atw[i]));
    if (r.mtw[i] != null) marg = Math.max(marg, Math.abs(c.marginalTaxWedge * 100 - r.mtw[i]));
    if (r.takehome[i]) net = Math.max(net, Math.abs(c.net / r.takehome[i] - 1) * 100);
  });
  out[code] = { avg: +avg.toFixed(2), marg: +marg.toFixed(2), net: +net.toFixed(2) };
}
fs.writeFileSync(path.join(__dirname, '../js/validation.js'),
  '// Vygenerované: node tools/gen-validation.js. Najväčšia odchýlka od tabuliek OECD pri 67/100/167 % AW\n' +
  '// (avg = daňový klin v p. b., marg = ERM v p. b., net = čistá mzda v %).\n' +
  'window.WageValidation = ' + JSON.stringify(out) + ';\n');
console.log('js/validation.js', Object.keys(out).length, 'modelov');
