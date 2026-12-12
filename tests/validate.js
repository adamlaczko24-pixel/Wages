// Overenie modelov voči tabuľkám OECD Taxing Wages 2026 (slobodný bez detí, 67/100/167 % AW).
// Spustenie: node tests/validate.js [KÓD]
const fs = require('fs'), path = require('path');
const E = require('../js/engine.js');
const dir = path.join(__dirname, '../js/countries');
fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => require(path.join(dir, f)));
const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'oecd_reference_single.json')));
const only = process.argv[2];
let fails = 0;
for (const code of Object.keys(E.COUNTRIES).sort()) {
  if (only && code !== only) continue;
  const m = E.COUNTRIES[code], r = ref[code];
  if (!r) { console.log(`${code} bez referenčných údajov OECD (preskočené)`); continue; }
  const lines = [];
  [0.67, 1, 1.67].forEach((p, i) => {
    const earn = r.gross[i];
    const c = E.compute(m, earn);
    const checks = [
      ['cgtax', c.cgTax, r.cgtax[i]], ['local', c.localTax, r.local[i]], ['ee', c.eeSSC, r.ee[i]],
      ['er', c.erSSC, r.er[i]], ['cash', c.cash, r.cash[i]], ['net', c.net, r.takehome[i]],
      ['atw%', c.taxWedge * 100, r.atw[i]], ['mtw%', c.marginalTaxWedge * 100, r.mtw[i]], ['mnet%', c.marginalNetRate * 100, r.mnet[i]]
    ];
    checks.forEach(([k, got, exp]) => {
      if (exp == null) return;
      const tol = k.endsWith('%') ? 0.15 : Math.max(2, Math.abs(exp) * 0.002);
      const ok = Math.abs(got - exp) <= tol;
      if (!ok) { fails++; lines.push(`  ${p * 100}% ${k}: got ${got.toFixed(1)} exp ${exp}`); }
    });
  });
  console.log(`${code} ${lines.length ? 'FAIL' : 'ok'}`);
  lines.forEach(l => console.log(l));
}
console.log(fails ? `${fails} odchýlok` : 'Všetko sedí');
process.exitCode = fails ? 1 : 0;
