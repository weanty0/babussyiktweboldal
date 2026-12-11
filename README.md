# Ízatlasz – receptek a világ nyolc konyhájából

Iskolai csoportprojekt (szoftverfejlesztés és rendszerüzemeltetés). Az Ízatlasz egy statikus receptgyűjtemény-weboldal: **8 nemzet**, nemzetenként reggeli, ebéd, vacsora és desszert, összesen **32 recept**, pontos hozzávalókkal, számozott lépésekkel, becsült tápértékkel, étrendi címkékkel és allergénekkel.

Az oldal csak fájlokból áll (HTML, CSS, JavaScript). Nincs backend, adatbázis, build lépés, CDN vagy JavaScript-keretrendszer, és **internetkapcsolat sem kell hozzá**.

## Oldalak

| Fájl | Mit mutat |
|---|---|
| `index.html` | Kezdőoldal: bemutatkozás, a 8 konyha, a nap receptjei, keresés szűrőkkel, „Mit főzzek?” |
| `nemzet.html?n=olasz` | Egy konyha bevezetője és receptjei, étkezés- és étrendi szűrővel |
| `recept.html?id=olasz-ebed` | Egy recept: tápérték, étrend és allergének, hozzávalók, lépések, főzés mód |
| `kedvencek.html` | A szív ikonnal elmentett receptek |
| `tervezo.html` | Étkezéstervező: egy nap menüje összesített kalóriával és makrókkal |
| `bevasarlolista.html` | Összesített, pipálható, nyomtatható bevásárlólista |
| `404.html` | Hibaoldal nem létező címekhez |

A `nemzet.html` és a `recept.html` **sablon**: a címsor `?n=` vagy `?id=` része mondja meg, mit kell megjeleníteni. Hibás értéknél barátságos hibaüzenet jelenik meg.

A nemzetek azonosítói: `magyar`, `olasz`, `francia`, `gorog`, `spanyol`, `mexikoi`, `japan`, `indiai`. Egy recept azonosítója `nemzet-etkezes` alakú, az étkezések: `reggeli`, `ebed`, `vacsora`, `desszert` (pl. `gorog-vacsora`).

## Funkciók

- **Keresés és szűrés** (kezdőoldal): szabad szöveg (ékezet nélkül is), és szűrők étrendre (vegetáriánus, vegán, gluténmentes, tejmentes), kizárt allergénre, kalóriára, fehérjére, elkészítési időre, étkezésre és konyhára. Rendezhető kalória, fehérje, idő vagy név szerint. A nemzeti oldalon ugyanez a panel működik az étkezés-gombokkal együtt.
- **Étrendi címkék és allergének** a kártyákon és a receptoldalon (lásd lent).
- **Receptoldal:** adagszám-váltó (átszámolja a mennyiségeket és a teljes recept tápértékét), pipálható hozzávalók, nyomtatás, „Bevásárlólistára” gomb.
- **Főzés mód:** teljes képernyős, egylépéses nézet nagy betűkkel. Lapozni nyilakkal, szóközzel vagy telefonon húzással lehet. A hozzávalók egy oldalpanelen érhetők el, a lépésekben szereplő időkhöz időzítő indítható hangjelzéssel, a képernyő pedig ébren marad (Screen Wake Lock API; ha a böngésző nem támogatja, erről üzenet jelenik meg).
- **Kedvencek:** a böngészőben (localStorage) tárolódnak, a fejlécben számláló mutatja őket.
- **Étkezéstervező:** egy nap reggelije, ebédje, vacsorája és desszertje, az összesített kalória és a makrók a referencia-beviteli értékhez (2000 kcal) viszonyítva, és egy gombbal bevásárlólista készíthető belőle.
- **Bevásárlólista:** receptek a kedvencekből, választóból, a receptoldalról vagy a tervezőből. Az azonos hozzávalók összevonva (g/kg, ml/dl/l átváltással), boltrészlegek szerint jelennek meg, pipálhatók, saját tétel is felvehető, és nyomtatható.
- **„Mit főzzek?”:** véletlen recept étkezésre, konyhára és étrendre szűrve.
- **Sötét mód**, **reszponzív** (mobile-first) megjelenés, billentyűzettel is használható elemek, alt szövegek, meta leírások és megosztási (Open Graph) címkék.

## Mappaszerkezet

```
index.html, nemzet.html, recept.html, kedvencek.html,
tervezo.html, bevasarlolista.html, 404.html    – az oldalak
css/style.css          – az egyetlen, közös stíluslap (színek CSS változókban)
js/receptek.js         – MINDEN adat: receptek, nemzetek, étrendi címkék, allergének
js/kozos.js            – közös függvények, menü, sötét mód, kedvencek
js/szuro.js            – közös szűrő- és rendezőpanel
js/fozes.js            – főzés mód
js/mitfozzek.js        – „Mit főzzek?” ablak
js/fooldal.js, js/nemzet.js, js/recept.js, js/kedvencek.js,
js/tervezo.js, js/bevasarlas.js – oldalankénti működés
fonts/                 – betűtípusok helyi másolata a licencekkel
images/                – favicon, ide kerülnek a fotók; images/KEPEK.md a képek nyilvántartása
eszkozok/kep_meretezo.py – segédszkript fotók méretezéséhez (az oldalnak nem része)
INSTALL.md             – telepítési útmutató az üzemeltetőknek
run.sh                 – az üzemeltetők indítószkriptje (nem a weboldal része)
```

## Külső könyvtárak és betűtípusok

- **Nincs CDN-ről betöltött fájl, és nincs JavaScript-keretrendszer.** Az oldal internetkapcsolat nélkül is teljesen működik.
- Betűtípusok: **Playfair Display** (címek) és **Inter** (szöveg), helyi másolatban a `fonts/` mappában, a [Fontsource](https://fontsource.org/) csomagjaiból. Mindkettő SIL Open Font License 1.1 alatt használható, a licencek a `fonts/` mappában vannak.
- Az ikonok saját, beágyazott SVG-k, a hangjelzés a böngésző Web Audio API-jával készül (nincs hangfájl).

## Új recept hozzáadása

Az adatok a `js/receptek.js` fájlban vannak. Másolj le egy teljes bejegyzést a `RECEPTEK` listában, és írd át (egyedi `id`, hozzávalók, lépések, tápérték, `etrend`, `allergenek`, `allergenekLehet`). A kártyák, a keresés, a szűrők, a tervező és a bevásárlólista automatikusan használják. Az étrendi címkéket és az allergéneket **mindig a hozzávalókból, gondosan** határozd meg.

## Étrendi címkék és allergének

A címkéket és az allergéneket receptenként, a hozzávalókból határoztuk meg, majd egy ellenőrző szkripttel is összevetettük a hozzávalók szövegével. Szigorú elveket követtünk:

- **Gluténmentes** csak az, aminek minden hozzávalója természeténél fogva gluténmentes. A kész alaplé, a leveskocka, a bolti kenyér, az achiote paszta és a csokoládé esetében a glutén vagy más allergén **„tartalmazhat”** jelölést kapott.
- A dasi halból, a szójaszósz búzából is készül, ezért a japán ételek halat, szóját és glutént tartalmaznak. A bor és a borecet szulfitot tartalmaz, a ghí tejtermék. A szerecsendió nem tartozik a diófélék közé.
- Az allergén szerinti kizárás a „tartalmazhat” recepteket is kiszűri.
- A receptoldal figyelmeztet: **késztermékeknél mindig a csomagolás az irányadó**, allergia vagy cöliákia esetén ellenőrizni kell.

Vizsgált allergének (az uniós kötelező listából, ami a receptekben előfordul, és a földimogyoró): glutén, tojás, tej, diófélék, földimogyoró, hal, szója, zeller, szezám, szulfitok.

## Képek

Minden kép helyén jelenleg **színátmenetes helyőrző** áll az étel nevével: **a 40 képhelyből 0-ra került fotó.** Az oldal elkészítésekor a munkakörnyezet hálózati beállításai tiltották a szabad képforrásokat (Wikimedia Commons, Unsplash, Pexels, Pixabay), ezért fotót nem lehetett letölteni. Kitalált hivatkozást vagy bizonytalan licencű képet nem használtunk.

A kép helye és mérete rögzített, így egy valódi fotó pontosan ugyanott, ugyanakkora méretben jelenik meg. A pótlás lépései és a 40 fájlnév az **[images/KEPEK.md](images/KEPEK.md)** fájlban vannak. Röviden:

1. Szabad licencű fotó (amin pontosan az az étel látható), vágás után legalább 1600 px széles.
2. `python3 eszkozok/kep_meretezo.py letoltott.jpg olasz-ebed` → elkészül az `images/olasz-ebed.jpg` (1600 × 1200) és az `images/kicsi/olasz-ebed.jpg` (800 × 600, a kártyákhoz), mindkettő 300 KB alatt.
3. A két fájlnevet be kell írni a `js/receptek.js` `FELTOLTOTT_KEPEK` listájába.
4. Az `images/KEPEK.md`-ben ki kell tölteni a szerzőt, a forrást és a licencet (CC BY / CC BY-SA esetén a láblécben is).

A fotók `loading="lazy"` mellett, rögzített mérettel töltődnek be, a kártyák pedig a kisebb változatot használják (`srcset`).

## Tápérték

A tápértékek **becsült értékek egy adagra**, ezt az oldal is jelzi. Minden hozzávalóhoz grammban becsültük az ehető mennyiséget, ezt megszoroztuk az élelmiszer-táblázatok (USDA FoodData Central) 100 grammra vonatkozó, kerekített értékeivel, összeadtuk, és elosztottuk az adagszámmal. A sütőolajnál csak a felszívódó mennyiséget, a bornál a főzés utáni becsült részt számoltuk. A tervező az uniós referencia-beviteli értékhez (átlagos felnőtt, 2000 kcal, 1169/2011/EU rendelet) viszonyít.

## Kipróbálás és ismert korlátok

Kattints duplán az `index.html` fájlra: az oldal fájlból megnyitva is működik. A telepítés lépései az [INSTALL.md](INSTALL.md) fájlban vannak.

- **Firefox, fájlból megnyitva:** a Firefox minden fájlnak külön tárolót ad. Ezért az oldal a kedvenceket a belső linkekkel viszi tovább (rövid `k=` paraméter, ami betöltés után eltűnik a címsorból). Ha egy oldalt nem linken át, hanem kézzel beírt címmel nyitnak meg, az átmenetileg régebbi kedvenclistát mutathat, de adat nem vész el. A sötét mód és a tervező mentése Firefoxban fájlból megnyitva oldalanként külön marad. Webszerverről kiszolgálva ezek a korlátok nem állnak fenn.
- **Lighthouse** (mobil profil, helyi webszerverről): hozzáférhetőség, bevált gyakorlatok és SEO 100 pont, teljesítmény 90–98 pont, elrendezés-ugrás (CLS) 0. A további javaslatok (gzip tömörítés, gyorsítótár-fejlécek) a webszerver beállításán múlnak, a kód minifikálása pedig build lépést igényelne, amit a projekt kizár.

## AI-használat

A projekt egyik célja megmutatni, hogyan lehet AI-jal együtt dolgozni, ezért ezt átláthatóan leírjuk.

- **A weboldal kódját, a receptek és a bevezetők szövegét, a tápérték-számítást, valamint az étrendi címkék és allergének meghatározását egy AI asszisztens (Claude, Anthropic) készítette** a felhasználó (a csapat szoftverfejlesztője) utasításai alapján. A felhasználó határozta meg a témát, az oldalakat, a funkciókat és a munkamódot.
- A munka kis lépésekben, külön commitokban készült. Minden commit üzenete magyarul írja le, **mi** változott, **hogyan** működik és **miért** kellett, így a Git-előzmény a fejlesztés naplója is.
- **Ellenőrzés:** az AI minden részt valódi böngészőben (Chrome) próbált ki telefon-, tablet- és gépméreten, világos és sötét módban, automatikus kattintásos tesztekkel (keresés, szűrés, kedvencek, adagváltó, főzés mód, bevásárlólista, tervező), fájlból és webszerverről megnyitva is. Közben a konzolhibákat és a hibás hivatkozásokat is figyelte. A teljesítményt és a hozzáférhetőséget Lighthouse-zal mérte.
- **Hibajavítás:** a kedvencek „eltűnése” Chrome-ban nem jött elő. Az ok a Firefox fájlonkénti tárolója volt, amit a Firefox viselkedésének szimulálásával reprodukált és javított (részletek a commit üzenetében). Valódi Firefoxot a munkakörnyezetben nem lehetett telepíteni.
- **Amit az AI nem tudott elvégezni:** a fotók letöltését, mert a képoldalak a munkakörnyezetből le voltak tiltva (lásd „Képek”). A közvetlen feltöltést (push) a GitHubra sem tudta elvégezni írási jog hiányában: a commitokat egy git bundle fájlban adta át, ezeket a felhasználó tölti fel.
- A receptek jól ismert, hagyományos ételek, de a mennyiségeket és az időket érdemes szakácskönyvvel is összevetni. A tápérték becslés, az allergénadatok pedig a felsorolt hozzávalókon alapulnak.
- **A felhasználó saját módosításai:** eddig nem módosított kézzel a kódon. Ha később módosít, azt ide és az adott commit üzenetébe is beírjuk.
