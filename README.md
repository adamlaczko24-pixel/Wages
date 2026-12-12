# Wages
Porovnanie miezd a daňového zaťaženia

## Mzdová kalkulačka (EÚ)

Statická webová kalkulačka postavená na dokumente [`Taxing wages/Taxing_Wages_2026.pdf`](Taxing%20wages/Taxing_Wages_2026.pdf)
(OECD, *Taxing Wages 2026*, daňový rok 2025). Pokrýva 22 krajín EÚ, ktoré sú členmi OECD:
Belgicko, Česko, Dánsko, Estónsko, Fínsko, Francúzsko, Grécko, Holandsko, Írsko, Litva, Lotyšsko,
Luxembursko, Maďarsko, Nemecko, Poľsko, Portugalsko, Rakúsko, Slovensko, Slovinsko, Španielsko,
Švédsko, Taliansko.

**Spustenie:** stiahnite a dvojklikom otvorte `kalkulacka.html` – jeden samostatný súbor so všetkým vnútri. `index.html` funguje len spolu s priečinkami `css/` a `js/`. Po zmene zdrojov spustite `node build.js`.

### Čo kalkulačka robí
- Vstup: hrubá mzda ako **násobok priemernej mzdy** krajiny alebo **nominálna suma v EUR**
  (prepočet výmenným kurzom alebo paritou kúpnej sily voči Slovensku), mesačne alebo ročne.
- Výstup pre každú vybranú krajinu vedľa seba: odvody zamestnanca a zamestnávateľa po zložkách,
  odpočty zo základu dane, základ dane, daň pred zľavami, zľavy/kredity, štátna a miestna daň,
  dávky, čistá mzda, celková cena práce.
- Sadzby: priemerná daň, **efektívne zdanenie** zamestnanca, **daňový klin** a **ERM**
  (efektívna hraničná sadzba = hraničný daňový klin podľa OECD), plus hraničná sadzba zamestnanca.
- Grafy: štruktúra ceny práce a priebeh klinu / ERM podľa výšky mzdy (0,25 – 3 × priemerná mzda).

### Predpoklady
Slobodný zamestnanec bez detí, plný úväzok celý rok, iba štandardné úľavy – rovnaká domácnosť
ako v tabuľkách OECD. Platby do súkromných fondov (napr. II. pilier) OECD nepočíta ako odvody.

### Štruktúra
- `js/engine.js` – spoločné výpočty (progresívna sadzba, priemerné a hraničné sadzby).
- `js/countries/XX.js` – model každej krajiny podľa kapitoly „2025 Parameter values“ a „2025 Tax equations“.
- `js/app.js`, `css/style.css`, `index.html` – rozhranie.
- `tests/validate.js` – overenie všetkých modelov voči tabuľkám OECD (67 %, 100 % a 167 % priemernej mzdy):

```
node tests/validate.js        # všetky krajiny
node tests/validate.js SK     # jedna krajina
```
