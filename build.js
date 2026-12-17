// Zostaví jeden samostatný súbor kalkulacka.html (CSS a JS vložené), ktorý funguje aj po stiahnutí samotného súboru.
// Spustenie: node build.js
const fs = require('fs');
require('./tools/gen-validation.js');
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/, (_, p) => '<style>\n' + fs.readFileSync(p, 'utf8') + '</style>');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, p) => '<script>\n' + fs.readFileSync(p, 'utf8').replace(/<\/script/gi, '<\\/script') + '</script>');
fs.writeFileSync('kalkulacka.html', html);
console.log('kalkulacka.html', html.length, 'B');
