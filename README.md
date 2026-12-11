# Ízatlasz – receptek a világ nyolc konyhájából

Iskolai csoportprojekt (szoftverfejlesztés és rendszerüzemeltetés). Az Ízatlasz egy statikus receptgyűjtemény-weboldal: **8 nemzet**, nemzetenként reggeli, ebéd, vacsora és desszert, összesen **32 recept**, pontos hozzávalókkal, számozott lépésekkel és becsült tápértékkel.

A weboldal csak fájlokból áll (HTML, CSS, JavaScript). Nincs backend, adatbázis vagy build lépés, és **internetkapcsolat sem kell hozzá**.

## Oldalak

| Fájl | Mit mutat |
|---|---|
| `index.html` | Kezdőoldal: bemutatkozás, a 8 konyha képes kártyákon, keresés, a nap receptjei |
| `nemzet.html?n=olasz` | Egy konyha receptjei szűrőgombokkal (Mind / Reggeli / Ebéd / Vacsora / Desszert) |
| `recept.html?id=olasz-ebed` | Egy recept: kép, adatok, tápérték, pipálható hozzávalók, lépések |
| `kedvencek.html` | A szív ikonnal elmentett receptek |

A `nemzet.html` és a `recept.html` **sablon**: mind a 8 nemzet és mind a 32 recept ugyanazt a fájlt használja, a címsor `?n=` vagy `?id=` része mondja meg, mit kell megjeleníteni.

A nemzetek azonosítói: `magyar`, `olasz`, `francia`, `gorog`, `spanyol`, `mexikoi`, `japan`, `indiai`. Egy recept azonosítója `nemzet-etkezes` alakú, az étkezések: `reggeli`, `ebed`, `vacsora`, `desszert` (pl. `gorog-vacsora`).

## Funkciók

- **Keresés** a kezdőoldalon: ételnévre, hozzávalóra, konyhára vagy étkezésre, ékezet nélkül is (pl. „japan desszert”).
- **Szűrés étkezés szerint** a nemzeti oldalon.
- **Adagszám-váltó** a receptoldalon: átszámolja a hozzávalók mennyiségét és a teljes recept tápértékét.
- **Pipálható hozzávalók** főzés közben.
- **Kedvencek**: a böngészőben (localStorage) tárolódnak, regisztráció nélkül.
- **Sötét mód**: a gomb a fejlécben van. A választás megmarad, alapból a rendszerbeállítást követi.
- **Nyomtatóbarát nézet**: a receptoldal „Nyomtatás” gombja csak a recept lényegét nyomtatja.
- **Reszponzív** (mobile-first), billentyűzettel is használható, a képeknek van alt szövege.

## Mappaszerkezet

```
index.html, nemzet.html, recept.html, kedvencek.html   – az oldalak
css/style.css          – az egyetlen, közös stíluslap (színek CSS változókban)
js/receptek.js         – MINDEN recept és nemzet adata
js/kozos.js            – közös függvények, menü, sötét mód, kedvencek
js/tema.js             – a téma beállítása betöltéskor (ne villanjon)
js/fooldal.js, js/nemzet.js, js/recept.js, js/kedvencek.js – oldalankénti működés
fonts/                 – betűtípusok helyi másolata a licencekkel
images/                – képek (favicon.svg, ide kerülnek a fotók is)
INSTALL.md             – telepítési útmutató az üzemeltetőknek
run.sh                 – az üzemeltetők indítószkriptje (nem a weboldal része)
```

## Külső könyvtárak és betűtípusok

- **Nincs CDN-ről betöltött fájl, és nincs JavaScript-keretrendszer.** Az oldal internetkapcsolat nélkül is teljesen működik.
- Betűtípusok: **Playfair Display** (címek) és **Inter** (szöveg). Helyi másolatban vannak a `fonts/` mappában, woff2 formátumban, a [Fontsource](https://fontsource.org/) csomagjaiból. Mindkettő SIL Open Font License 1.1 alatt szabadon használható, a licencek a `fonts/` mappában vannak.
- Az ikonok saját, a kódba ágyazott SVG-k.

## Új recept hozzáadása

Nyisd meg a `js/receptek.js` fájlt, másolj le egy teljes bejegyzést a `RECEPTEK` listában, és írd át az adatait. Az `id` legyen egyedi. Ennyi kell hozzá: a kártyák, a keresés, a szűrés és a receptoldal automatikusan megjelenítik. Új nemzethez a `NEMZETEK` listába kell egy új bejegyzés.

## Képek (helyőrzők és saját fotók)

Szabad felhasználású, biztosan jogtiszta fotót nem tettünk az oldalra, ezért minden kép helyén egy **színátmenetes helyőrző** áll az étel nevével. A kép helye és mérete rögzített, így egy valódi fotó pontosan ugyanott és ugyanakkora méretben jelenik meg.

**Saját fotó betétele:**

1. Másold a fotót az `images/` mappába a lenti listában szereplő néven (kisbetű, ékezet nélkül, `.jpg`).
2. A `js/receptek.js` elején írd be a fájlnevet a `FELTOLTOTT_KEPEK` listába, pl.:
   ```js
   var FELTOLTOTT_KEPEK = [
     "olasz-ebed.jpg",
     "magyar.jpg"
   ];
   ```
3. Frissítsd az oldalt. A helyőrző helyén megjelenik a fotó.

Javasolt méret: **1600 × 1200 px (4:3 fekvő)**, JPG, kb. 300 KB alatt, a téma a kép közepén legyen (a kártyák széleiből a böngésző levághat). A 2. lépés azért kell, mert így a böngésző nem próbál meg nem létező fájlt betölteni, és nem ír hibát a konzolba.

A képfájlok pontos listája (40 db):

| Fájlnév | Mi látszik rajta |
|---|---|
| `images/magyar.jpg` | Magyar konyha (nemzeti kép) |
| `images/olasz.jpg` | Olasz konyha (nemzeti kép) |
| `images/francia.jpg` | Francia konyha (nemzeti kép) |
| `images/gorog.jpg` | Görög konyha (nemzeti kép) |
| `images/spanyol.jpg` | Spanyol konyha (nemzeti kép) |
| `images/mexikoi.jpg` | Mexikói konyha (nemzeti kép) |
| `images/japan.jpg` | Japán konyha (nemzeti kép) |
| `images/indiai.jpg` | Indiai konyha (nemzeti kép) |
| `images/magyar-reggeli.jpg` | Körözött friss kenyérrel (magyar, reggeli) |
| `images/magyar-ebed.jpg` | Gulyásleves csipetkével (magyar, ebéd) |
| `images/magyar-vacsora.jpg` | Csirkepaprikás nokedlivel (magyar, vacsora) |
| `images/magyar-desszert.jpg` | Palacsinta baracklekvárral (magyar, desszert) |
| `images/olasz-reggeli.jpg` | Cukkinis frittata (olasz, reggeli) |
| `images/olasz-ebed.jpg` | Spaghetti alla carbonara (olasz, ebéd) |
| `images/olasz-vacsora.jpg` | Gombás rizottó (olasz, vacsora) |
| `images/olasz-desszert.jpg` | Tiramisu (olasz, desszert) |
| `images/francia-reggeli.jpg` | Fűszernövényes francia omlett (francia, reggeli) |
| `images/francia-ebed.jpg` | Quiche lorraine (francia, ebéd) |
| `images/francia-vacsora.jpg` | Vörösboros csirke (francia, vacsora) |
| `images/francia-desszert.jpg` | Crème brûlée (francia, desszert) |
| `images/gorog-reggeli.jpg` | Paradicsomos tojás fetával (görög, reggeli) |
| `images/gorog-ebed.jpg` | Sertés souvlaki tzatzikivel (görög, ebéd) |
| `images/gorog-vacsora.jpg` | Muszaka (görög, vacsora) |
| `images/gorog-desszert.jpg` | Diós baklava (görög, desszert) |
| `images/spanyol-reggeli.jpg` | Paradicsomos pirítós sonkával (spanyol, reggeli) |
| `images/spanyol-ebed.jpg` | Valenciai paella (spanyol, ebéd) |
| `images/spanyol-vacsora.jpg` | Spanyol tortilla (spanyol, vacsora) |
| `images/spanyol-desszert.jpg` | Churros forró csokoládéval (spanyol, desszert) |
| `images/mexikoi-reggeli.jpg` | Huevos rancheros (mexikói, reggeli) |
| `images/mexikoi-ebed.jpg` | Csirkés enchiladas zöld szósszal (mexikói, ebéd) |
| `images/mexikoi-vacsora.jpg` | Tacos al pastor (mexikói, vacsora) |
| `images/mexikoi-desszert.jpg` | Fahéjas tejberizs (mexikói, desszert) |
| `images/japan-reggeli.jpg` | Tamagoyaki (japán, reggeli) |
| `images/japan-ebed.jpg` | Oyakodon (japán, ebéd) |
| `images/japan-vacsora.jpg` | Teriyaki lazac (japán, vacsora) |
| `images/japan-desszert.jpg` | Dorayaki (japán, desszert) |
| `images/indiai-reggeli.jpg` | Krumplis töltött lepény (indiai, reggeli) |
| `images/indiai-ebed.jpg` | Csicseriborsó-curry (indiai, ebéd) |
| `images/indiai-vacsora.jpg` | Vajas csirke (indiai, vacsora) |
| `images/indiai-desszert.jpg` | Gulab jamun (indiai, desszert) |

## Tápérték

A tápértékek **becsült értékek egy adagra**, ezt az oldal is jelzi. Számítás: minden hozzávalóhoz grammban becsültük az ehető mennyiséget, ezt megszoroztuk az élelmiszer-táblázatok (USDA FoodData Central) 100 grammra vonatkozó, kerekített értékeivel (kcal, fehérje, szénhidrát, zsír, rost), az eredményeket összeadtuk, és elosztottuk az adagszámmal. A sütőolajnál csak a becsült felszívódó mennyiséget, a főzéshez használt bornál a főzés utáni becsült részt számoltuk. A só, a fűszerek és a víz elhanyagolható. A tényleges érték a konkrét alapanyagoktól és a tálalt mennyiségtől függ.

## Kipróbálás

Kattints duplán az `index.html` fájlra: az oldal fájlból megnyitva is működik, mert az adatok `.js` fájlban vannak, nem külön betöltött JSON-ban. A telepítés lépései az [INSTALL.md](INSTALL.md) fájlban vannak.

## AI-használat

A projekt egyik célja megmutatni, hogyan lehet AI-jal együtt dolgozni, ezért ezt átláthatóan leírjuk.

- **A weboldal kódját, a receptek szövegét és a tápérték-számítást egy AI asszisztens (Claude, Anthropic) készítette** a felhasználó (a csapat szoftverfejlesztője) utasításai alapján. A felhasználó határozta meg a témát, az oldalakat, a funkciókat és a munkamódot.
- A munka kis lépésekben, külön commitokban készült (oldalváz, arculat, adatfájl, kezdőoldal, nemzeti oldal, receptoldal, funkciók, reszponzív finomítás, dokumentáció). Minden commit üzenete magyarul írja le, **mi** változott, **hogyan** működik és **miért** kellett. A Git-előzmény így a fejlesztés naplója is.
- Az AI minden oldalt egy valódi böngészőben ellenőrzött: képernyőképekkel több képernyőszélességen, világos és sötét módban, valamint automatikus kattintásos tesztekkel (keresés, szűrés, kedvencek, adagváltó). Ellenőrizte, hogy a konzolban nincs-e hiba, és nincs-e nem működő hivatkozás.
- A receptek jól ismert, hagyományos ételek, de a pontos mennyiségeket és az időket érdemes egy szakácskönyvvel is összevetni. A tápérték becslés.
- **A felhasználó saját módosításai:** eddig nem módosított kézzel a kódon. Ha később módosít, azt ide és az adott commit üzenetébe is beírjuk.
