# Wages
Porovnanie miezd a daňového zaťaženia

## Mzdová kalkulačka (EÚ)

Statická webová kalkulačka postavená na dokumentoch OECD *Taxing Wages* v repozitári:

| Dokument | Daňový rok |
|---|---|
| [`Taxing wages/Taxing_Wages_2026.pdf`](Taxing%20wages/Taxing_Wages_2026.pdf) | 2025 |
| `Taxing wages 2025.pdf` | 2024 |
| `Taxing wages 2014.pdf` (v skutočnosti vydanie 2015) | 2014 |

Slovensko má navyše rok 2026 podľa zákona č. 261/2025 Z. z. (priemerná mzda ponechaná z OECD 2025).

Pokrýva 22 krajín EÚ, ktoré sú členmi OECD, plus Nórsko a Island (všetky severské krajiny):
Belgicko, Česko, Dánsko, Estónsko, Fínsko, Francúzsko, Grécko, Holandsko, Írsko, Island, Litva, Lotyšsko,
Luxembursko, Maďarsko, Nemecko, Nórsko, Poľsko, Portugalsko, Rakúsko, Slovensko, Slovinsko, Španielsko,
Švédsko, Taliansko. Litva a Lotyšsko nie sú v roku 2014 (vtedy ešte neboli v OECD).

Rok sa volí v prepínači, každú krajinu možno zaškrtnúť aj vo viacerých rokoch naraz (napr. predvoľba
„Slovensko v čase“). Nominálne sumy sa prepočítavajú kurzom EUR/USD daného roka.

**Spustenie:** stiahnite a dvojklikom otvorte `kalkulacka.html` – jeden samostatný súbor so všetkým vnútri. `index.html` funguje len spolu s priečinkami `css/` a `js/`. Po zmene zdrojov spustite `node build.js`.

### Čo kalkulačka robí
- Vstup: hrubá mzda ako **násobok priemernej mzdy** krajiny alebo **nominálna suma v EUR**
  (prepočet výmenným kurzom alebo paritou kúpnej sily voči Slovensku), mesačne alebo ročne.
- Výstup pre každú vybranú krajinu vedľa seba: odvody zamestnanca a zamestnávateľa po zložkách,
  odpočty zo základu dane, základ dane, daň pred zľavami, zľavy/kredity, štátna a miestna daň,
  dávky, čistá mzda, celková cena práce.
- Sadzby: priemerná daň, **efektívne zdanenie** zamestnanca, **daňový klin** a **ERM**
  (efektívna hraničná sadzba = hraničný daňový klin podľa OECD), plus hraničná sadzba zamestnanca.
- Grafy: štruktúra ceny práce a priebeh klinu / ERM podľa výšky mzdy (až do 10 × priemernej mzdy).
- Zoradenie krajín (kliknutím na riadok tabuľky), **rozdiel oproti skoršiemu roku** tej istej krajiny alebo
  oproti prvej vybranej krajine (v tabuľke aj v grafe, v p. b.).
- **Zdieľateľný odkaz**: nastavenie sa ukladá do adresy (`#k1-…`), tlačidlo „Kopírovať odkaz“.
- **Export**: tabuľka do schránky pre Excel, CSV (oddeľovač `;`, desatinná čiarka), grafy ako PNG.

### Predpoklady
Slobodný zamestnanec bez detí, plný úväzok celý rok, iba štandardné úľavy – rovnaká domácnosť
ako v tabuľkách OECD. Platby do súkromných fondov (napr. II. pilier) OECD nepočíta ako odvody.

### Štruktúra
- `js/engine.js` – spoločné výpočty (progresívna sadzba, priemerné a hraničné sadzby).
- `js/countries/XX.js` – model každej krajiny podľa kapitol „Parameter values“ a „Tax equations“, jeden model na každý rok.
- `js/app.js`, `css/style.css`, `index.html` – rozhranie.
- `tests/validate.js` – overenie všetkých modelov voči tabuľkám OECD (67 %, 100 % a 167 % priemernej mzdy):

```
node tests/validate.js        # všetky krajiny
node tests/validate.js SK     # jedna krajina, všetky roky
node tests/validate.js 2014   # jeden rok
node tests/validate.js SK-2024 # jeden model
```

Známe odchýlky od tabuliek OECD: Švédsko 2024 pri 67 % má hraničnú sadzbu v tabuľke o 1,1 p. b. vyššiu,
než dávajú rovnice z dokumentu; Luxembursko a Švédsko 2014 majú drobné rozdiely zo zaokrúhľovania tabuliek.
Niektoré parametre v dokumentoch sú z iného roka (napr. USC 2024 v Írsku, pásma Islandu 2024); v modeloch sú opravené.
