# Képek nyilvántartása

Ebben a táblázatban kell vezetni minden fotó szerzőjét, forrását és licencét. **Csak egyértelműen szabad felhasználású kép kerülhet az oldalra** (Unsplash, Pexels, Pixabay a saját licencük szerint, Wikimedia Commons CC0, közkincs, CC BY vagy CC BY-SA). Mindig a kép saját oldalán ellenőrizd a licencet, és ne használj vízjeles, feliratos képet.

**Állapot:** jelenleg **0 / 40** fotó van az oldalon, minden helyen színátmenetes helyőrző áll. Az oldal elkészítésekor a munkakörnyezetből nem lehetett elérni a képoldalakat, ezért a fotókat nem tudtuk letölteni (lásd README, AI-használat).

## Egy fotó betétele

1. Keress képet, amin **pontosan az az étel** látható, ami a táblázatban szerepel (pl. a carbonara tejszín nélküli). A vágás után is legalább 1600 px széles legyen.
2. Méretezd az `eszkozok/kep_meretezo.py` szkripttel, például:
   `python3 eszkozok/kep_meretezo.py letoltott.jpg olasz-ebed`
   Ez elkészíti az `images/olasz-ebed.jpg` (1600 × 1200) és az `images/kicsi/olasz-ebed.jpg` (800 × 600) fájlt, 300 KB alatt.
3. Írd be a két fájlnevet a `js/receptek.js` elején lévő `FELTOLTOTT_KEPEK` listába (`"olasz-ebed.jpg", "kicsi/olasz-ebed.jpg",`).
4. Ha a kép nem pontosan azt mutatja, mint az eddigi leírás, igazítsd hozzá a recept `kepAlt` szövegét a `js/receptek.js`-ben.
5. Töltsd ki a sort lent. **CC BY / CC BY-SA** licencnél a szerző nevét és a licencet az oldalon is fel kell tüntetni: ilyenkor szólj, és a láblécbe kerül egy „Képek forrása” hivatkozás.

## Táblázat

| Fájlnév | Mi legyen rajta | Szerző | Forrás URL | Licenc |
|---|---|---|---|---|
| `magyar.jpg` | Magyar konyha: jellemző ételek, alapanyagok | – | – | – |
| `olasz.jpg` | Olasz konyha: jellemző ételek, alapanyagok | – | – | – |
| `francia.jpg` | Francia konyha: jellemző ételek, alapanyagok | – | – | – |
| `gorog.jpg` | Görög konyha: jellemző ételek, alapanyagok | – | – | – |
| `spanyol.jpg` | Spanyol konyha: jellemző ételek, alapanyagok | – | – | – |
| `mexikoi.jpg` | Mexikói konyha: jellemző ételek, alapanyagok | – | – | – |
| `japan.jpg` | Japán konyha: jellemző ételek, alapanyagok | – | – | – |
| `indiai.jpg` | Indiai konyha: jellemző ételek, alapanyagok | – | – | – |
| `magyar-reggeli.jpg` | Körözött friss kenyérrel (Körözött) – Pirospaprikás körözött vastagon kenyérre kenve, mellette zöldpaprika és retek | – | – | – |
| `magyar-ebed.jpg` | Gulyásleves csipetkével (Gulyásleves) – Gőzölgő gulyásleves mélytányérban, marhahússal, burgonyával és csipetkével | – | – | – |
| `magyar-vacsora.jpg` | Csirkepaprikás nokedlivel (Paprikás csirke) – Csirkepaprikás tejfölös szafttal, mellette sárga nokedli tányéron | – | – | – |
| `magyar-desszert.jpg` | Palacsinta baracklekvárral (Palacsinta) – Feltekert palacsinták baracklekvárral töltve, porcukorral meghintve | – | – | – |
| `olasz-reggeli.jpg` | Cukkinis frittata (Frittata di zucchine) – Aranybarna cukkinis frittata serpenyőben, egy cikk kivágva | – | – | – |
| `olasz-ebed.jpg` | Spaghetti alla carbonara (Spaghetti alla carbonara) – Krémes carbonara spagetti ropogós guanciale-csíkokkal és reszelt pecorinóval | – | – | – |
| `olasz-vacsora.jpg` | Gombás rizottó (Risotto ai funghi) – Krémes gombás rizottó mélytányérban, petrezselyemmel és parmezánnal | – | – | – |
| `olasz-desszert.jpg` | Tiramisu (Tiramisù) – Tiramisu szelet rétegesen, kakaóporral megszórva | – | – | – |
| `francia-reggeli.jpg` | Fűszernövényes francia omlett (Omelette aux fines herbes) – Sima, halványsárga francia omlett zöld fűszernövényekkel tányéron | – | – | – |
| `francia-ebed.jpg` | Quiche lorraine (Quiche lorraine) – Aranybarna quiche lorraine piteformában, egy szelet kivágva | – | – | – |
| `francia-vacsora.jpg` | Vörösboros csirke (Coq au vin) – Vörösboros csirke sötét mártásban gombával és gyöngyhagymával öntöttvas edényben | – | – | – |
| `francia-desszert.jpg` | Crème brûlée (Crème brûlée) – Crème brûlée kerámiatálkában, a karamellréteg kanállal feltörve | – | – | – |
| `gorog-reggeli.jpg` | Paradicsomos tojás fetával (Strapatsada (Στραπατσάδα)) – Paradicsomos rántotta morzsolt fetával serpenyőben, mellette pirítós | – | – | – |
| `gorog-ebed.jpg` | Sertés souvlaki tzatzikivel (Souvlaki (Σουβλάκι)) – Grillezett sertés souvlaki nyársak pitával, tzatzikivel és paradicsommal | – | – | – |
| `gorog-vacsora.jpg` | Muszaka (Moussaka (Μουσακάς)) – Muszaka szelet tányéron, látható padlizsán-, húsos és besamelrétegekkel | – | – | – |
| `gorog-desszert.jpg` | Diós baklava (Baklavás (Μπακλαβάς)) – Rombusz alakú baklavaszeletek diós töltelékkel, pisztáciával megszórva | – | – | – |
| `spanyol-reggeli.jpg` | Paradicsomos pirítós sonkával (Pan con tomate y jamón) – Pirított kenyérszeletek reszelt paradicsommal, olívaolajjal és serrano sonkával | – | – | – |
| `spanyol-ebed.jpg` | Valenciai paella (Paella valenciana) – Sáfránysárga valenciai paella széles serpenyőben csirkével, nyúllal és zöldbabbal | – | – | – |
| `spanyol-vacsora.jpg` | Spanyol tortilla (Tortilla española (de patatas)) – Vastag, aranybarna spanyol burgonyás tortilla, egy cikk kivágva, krémes belsővel | – | – | – |
| `spanyol-desszert.jpg` | Churros forró csokoládéval (Churros con chocolate) – Fahéjas cukorral szórt churros rudak csésze sűrű forró csokoládéval | – | – | – |
| `mexikoi-reggeli.jpg` | Huevos rancheros (Huevos rancheros) – Tükörtojás tortillán piros salsával, fekete babbal, avokádóval és korianderrel | – | – | – |
| `mexikoi-ebed.jpg` | Csirkés enchiladas zöld szósszal (Enchiladas verdes de pollo) – Feltekert enchiladas zöld szószban tejföllel, fehér sajttal és hagymakarikákkal | – | – | – |
| `mexikoi-vacsora.jpg` | Tacos al pastor (Tacos al pastor) – Kis kukoricatortillák pirított sertéshússal, ananásszal, hagymával és korianderrel, lime-cikkekkel | – | – | – |
| `mexikoi-desszert.jpg` | Fahéjas tejberizs (Arroz con leche) – Krémes tejberizs tálkában, őrölt fahéjjal és fahéjrúddal díszítve | – | – | – |
| `japan-reggeli.jpg` | Tamagoyaki (Tamagoyaki (卵焼き)) – Szeletelt, réteges, sárga japán omlett tamagoyaki | – | – | – |
| `japan-ebed.jpg` | Oyakodon (Oyakodon (親子丼)) – Oyakodon rizstál lágy tojással, csirkével és újhagymával | – | – | – |
| `japan-vacsora.jpg` | Teriyaki lazac (Sake no teriyaki (鮭の照り焼き)) – Fényes teriyaki mázzal bevont lazacfilé rizzsel, szezámmaggal és újhagymával | – | – | – |
| `japan-desszert.jpg` | Dorayaki (Dorayaki (どら焼き)) – Dorayaki: két barna kis palacsinta, közöttük sötét vörösbab-krém, félbevágva | – | – | – |
| `indiai-reggeli.jpg` | Krumplis töltött lepény (Aloo paratha (आलू पराठा)) – Aranybarna, ghíben sült aloo paratha lepények joghurttal és savanyúsággal | – | – | – |
| `indiai-ebed.jpg` | Csicseriborsó-curry (Chana masala (चना मसाला)) – Csicseriborsó-curry sűrű paradicsomos szószban, friss korianderrel és basmati rizzsel | – | – | – |
| `indiai-vacsora.jpg` | Vajas csirke (Murgh makhani – butter chicken (मुर्ग मखनी)) – Narancssárga, krémes butter chicken szósz csirkedarabokkal, basmati rizzsel | – | – | – |
| `indiai-desszert.jpg` | Gulab jamun (Gulab jamun (गुलाब जामुन)) – Sötét aranybarna gulab jamun golyók szirupban tálkában, pisztáciával | – | – | – |
