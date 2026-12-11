# Telepítési útmutató – Ízatlasz weboldal

Ez az útmutató az üzemeltetőknek szól. Csak a weboldalról szól, a szerver és a hálózat beállítását nem tárgyalja.

## 1. Mi ez a weboldal?

Az Ízatlasz egy receptgyűjtemény: 8 nemzet konyhája, összesen 32 recept, étkezéstervezővel és bevásárlólistával. Teljesen **statikus**: csak HTML-, CSS-, JavaScript-, betűtípus- és képfájlokból áll.

- Nincs backend, adatbázis, PHP vagy Node.js.
- Nincs build lépés és telepítendő csomag.
- Nem tölt be semmit internetről (CDN-ről). A betűtípusok is a repóban vannak, így az oldal internetkapcsolat nélkül is működik.

A fájlokat egy webszerver kiszolgálhatja úgy, ahogy vannak.

## 2. A fájlok beszerzése

**A) Git-tel (ajánlott, így később frissíteni is lehet):**

1. Nyiss egy terminált abban a mappában, ahová a weboldalt tenni szeretnéd.
2. Futtasd:
   ```bash
   git clone https://github.com/weanty0/babussyiktweboldal.git
   ```
3. Létrejön a `babussyiktweboldal` mappa, benne a weboldallal.
4. Később a frissítéshez lépj be ebbe a mappába, és futtasd: `git pull`

**B) ZIP-fájlként:**

1. Nyisd meg a böngészőben: https://github.com/weanty0/babussyiktweboldal
2. Kattints a zöld **Code** gombra, majd a **Download ZIP** pontra.
3. Csomagold ki a ZIP-et a kívánt helyre.

## 3. Mit tartalmaz a mappa?

| Fájl / mappa | Szerepe |
|---|---|
| `index.html` | **A kezdőoldal.** Ezt kell megnyitni elsőként. |
| `nemzet.html` | Egy konyha receptjei (sablon, pl. `nemzet.html?n=olasz`) |
| `recept.html` | Egy recept (sablon, pl. `recept.html?id=olasz-ebed`) |
| `kedvencek.html` | A látogató elmentett kedvencei |
| `tervezo.html` | Étkezéstervező |
| `bevasarlolista.html` | Bevásárlólista |
| `404.html` | Hibaoldal („az oldal nem található”). Ha az üzemeltetők a szerveren beállítják hibaoldalnak, a nem létező címekre ez jelenik meg. |
| `css/` | A stíluslap (`style.css`) |
| `js/` | A JavaScript-fájlok, köztük az összes recept adata (`receptek.js`) |
| `fonts/` | Betűtípusok és a licencük |
| `images/` | Képek (favicon; ide kerülnek a későbbi fotók is), `images/KEPEK.md`: a képek nyilvántartása |
| `eszkozok/` | Segédszkript fotók méretezéséhez, a weboldalnak nem része (nem kell kiszolgálni) |
| `README.md`, `INSTALL.md` | Dokumentáció (a látogatóknak nem kell) |
| `run.sh` | Az üzemeltetők szkriptje, nem a weboldal része |

Fontos:
- **Az összes fájlt és mappát ugyanebben a szerkezetben kell átmásolni.** Az oldal relatív útvonalakat használ, ezért bármelyik mappában működik, de a `css`, `js`, `fonts` és `images` mappáknak az `index.html` mellett kell lenniük.
- A fájlnevek kisbetűsek. Linux alatt számít a kis- és nagybetű, ezért ne nevezd át őket.
- A `.git` mappa, a `.gitignore` fájl és az `eszkozok/` mappa a weboldal működéséhez nem kell.

## 4. Gyors kipróbálás szerver nélkül

1. Kattints duplán az `index.html` fájlra.
2. Az oldal megnyílik a böngészőben, és fájlból megnyitva is teljesen működik.

## 5. Ellenőrzés telepítés után

Nyisd meg az oldalt a böngészőben, és nézd végig az alábbi pontokat. A böngésző fejlesztői eszközeit az **F12** gomb nyitja meg, a hibák a **Console** (Konzol) fülön látszanak.

1. **Kezdőoldal:** megjelenik a nagy cím, a négy színes kép, és a „Nyolc nemzet ízei” alatt 8 kártya.
2. **Betűtípus:** a címek talpas, elegáns betűvel jelennek meg (Playfair Display). Ha egyszerű, alapértelmezett betűt látsz, a `fonts/` mappa hiányzik vagy rossz helyen van.
3. **Nemzeti oldal:** kattints egy nemzetkártyára. Látszik egy rövid bevezető a konyháról és négy receptkártya, a „Reggeli”, „Ebéd” stb. gombok pedig szűrnek.
4. **Szűrők:** a kezdőoldal „Mit főznél ma?” részében pipáld be a **Vegán** címkét: 1 recept marad (Csicseriborsó-curry). A szövegmezőbe írd be: `csirke` (a Vegán pipa nélkül): 6 recept jelenik meg.
5. **Receptoldal:** kattints egy receptre. Látszik a tápérték-blokk, az „Étrend és allergének” blokk, a hozzávalók és a számozott lépések. A Hozzávalók melletti **+** gombra a mennyiségek megváltoznak.
6. **Főzés mód:** a receptoldalon a **Főzés mód** gombra teljes képernyős nézet nyílik, a jobbra nyíllal lapozni lehet, és az **Esc** bezárja.
7. **Kedvencek:** kattints egy kártya szív ikonjára, majd a menüben a **Kedvencek** pontra. A recept megjelenik, és a menüben egy szám mutatja a darabszámot.
8. **Tervező és bevásárlólista:** a menü **Tervező** pontjában nyomd meg a **Véletlen nap** gombot, majd a **Bevásárlólista a tervből** gombot. Összesített, csoportosított lista jelenik meg.
9. **Sötét mód és mobilnézet:** a fejléc hold ikonjára az oldal sötétre vált. Az F12 eszközökben mobilnézetre váltva (Chrome/Edge: Ctrl+Shift+M) a menü egy ☰ gomb mögé kerül, és nincs vízszintes görgetés.
10. **Konzol:** az F12 → Console fülön nem lehet piros hibaüzenet, és a Network (Hálózat) fülön sem lehet 404-es (nem található) fájl.

Ha mind a 10 pont rendben van, a telepítés sikeres.

## 6. Hibaelhárítás (csak a weboldal oldaláról)

- **Stílus nélküli, „csupasz” oldal:** a `css/` mappa hiányzik vagy nem az `index.html` mellett van.
- **Üres oldal, csak fejléc és lábléc:** a `js/` mappa hiányzik, vagy a böngészőben ki van kapcsolva a JavaScript.
- **„Ezt a receptet / konyhát nem találjuk” üzenet:** hibás a cím `?id=` vagy `?n=` része. Kattintással navigálj, ne kézzel írd be.
- **Saját fotó nem jelenik meg:** a fájlnak pontosan az `images/KEPEK.md`-ben megadott néven kell az `images/` mappában lennie, és a nevét be kell írni a `js/receptek.js` `FELTOLTOTT_KEPEK` listájába.
- **Firefoxban, fájlból megnyitva a kedvencek régebbinek látszanak:** ez a Firefox fájlonkénti tárolása miatt van, ha egy oldalt nem linken át nyitnak meg. Webszerverről kiszolgálva nem fordul elő (részletek a README-ben).
