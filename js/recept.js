// Receptoldal (sablon): a címsorból (recept.html?id=olasz-ebed) tudja, melyik receptet mutassa.
(function () {
  "use strict";
  var I = Izatlasz;
  var hely = document.getElementById("recept-oldal");
  if (!hely) return;

  var r = I.recept(I.parameter("id"));

  if (!r) {
    I.metaBeallit("Nem található recept – Ízatlasz", "Ez a recept nem található az Ízatlaszban.");
    hely.innerHTML = '<section class="kontener szakasz"><div class="ures">' +
      "<h1>Ezt a receptet nem találjuk</h1>" +
      "<p>Lehet, hogy elírás van a címben, vagy a recept már nem elérhető.</p>" +
      '<a class="gomb gomb--fo" href="index.html#konyhak">Vissza a konyhákhoz</a></div></section>';
    return;
  }

  var n = I.nemzet(r.nemzet);
  I.metaBeallit(r.nev + " – " + n.cim + " – Ízatlasz", r.nev + " (" + n.nev.toLowerCase() + " " + I.etkezesNev(r.etkezes).toLowerCase() + "): " + r.leiras);
  var t = r.tapertek;

  // Makrók energiaaránya (1 g fehérje/szénhidrát = 4 kcal, 1 g zsír = 9 kcal)
  var eP = t.feherje * 4, eC = t.szenhidrat * 4, eF = t.zsir * 9;
  var eOssz = eP + eC + eF || 1;
  var pP = Math.round(eP / eOssz * 100), pC = Math.round(eC / eOssz * 100), pF = 100 - pP - pC;

  function makroSor(osztaly, nev, gramm, szazalek) {
    return '<li class="makro makro--' + osztaly + '">' +
      '<div class="makro__sor"><span class="makro__nev">' + nev + "</span>" +
      '<span class="makro__ertek"><span data-tap="' + osztaly + '">' + gramm + "</span> g<small>" + szazalek + "% energia</small></span></div>" +
      '<div class="makro__savh" aria-hidden="true"><div class="makro__sav" data-szelesseg="' + szazalek + '"></div></div>' +
      "</li>";
  }

  // --- Étrend és allergének blokk ---
  function etrendBlokkHTML() {
    var cimkek = ETREND_CIMKEK.map(function (c) {
      var van = r.etrend.indexOf(c.id) !== -1;
      return '<li class="etrend-sor' + (van ? " etrend-sor--igen" : "") + '" title="' + I.esc(c.leiras) + '">' +
        '<span class="etrend-sor__jel" aria-hidden="true">' + (van ? "✓" : "–") + "</span>" +
        I.esc(c.nev) + '<span class="sr-only">: ' + (van ? "igen" : "nem") + "</span></li>";
    }).join("");
    var tart = r.allergenek.length
      ? r.allergenek.map(function (a) { return '<li class="allergen">' + I.esc(I.nagyKezdo(a)) + "</li>"; }).join("")
      : '<li class="allergen allergen--nincs">Egyik főbb allergént sem tartalmazza</li>';
    var lehet = r.allergenekLehet.length
      ? '<p class="allergenek__lehet"><strong>Tartalmazhat</strong> (késztermék miatt): ' + r.allergenekLehet.map(I.esc).join(", ") + "</p>"
      : "";
    return '<section class="etrend-blokk" aria-labelledby="etrend-cim">' +
      '<h2 id="etrend-cim">Étrend és allergének</h2>' +
      '<div class="etrend-blokk__racs">' +
        '<div><h3 class="etrend-blokk__alcim">Étrend</h3><ul class="etrend-lista">' + cimkek + "</ul></div>" +
        '<div><h3 class="etrend-blokk__alcim">Allergének: tartalmaz</h3><ul class="allergenek">' + tart + "</ul>" + lehet + "</div>" +
      "</div>" +
      (r.etrendMegjegyzes ? '<p class="etrend-blokk__megj">' + I.IKON.info + "<span>" + I.esc(r.etrendMegjegyzes) + "</span></p>" : "") +
      '<p class="etrend-blokk__figy">Az adatok a felsorolt hozzávalókon alapulnak. Késztermékeknél (kenyér, alaplé, csokoládé, fűszerkeverék) az összetétel gyártónként eltér, ezért allergia vagy cöliákia esetén mindig ellenőrizd a csomagolást.</p>' +
      "</section>";
  }

  // --- Hozzávalók ---
  var hozzavaloHTML = "";
  var sorszam = 0;
  r.hozzavalok.forEach(function (h) {
    if (h.csoport) {
      hozzavaloHTML += '<li class="hozzavalok__csoport" role="presentation">' + I.esc(h.csoport) + "</li>";
      return;
    }
    sorszam++;
    hozzavaloHTML += '<li class="hozzavalo"><label>' +
      '<input type="checkbox" data-sor="' + sorszam + '">' +
      '<span class="hozzavalo__szoveg"><span class="hozzavalo__menny" data-m="' + (h.m == null ? "" : h.m) + '" data-e="' + I.esc(h.e) + '">' +
      I.esc(I.mennyiseg(h.m, h.e, 1)) + "</span> " + I.esc(h.nev) + "</span>" +
      "</label></li>";
  });

  var idoReszlet = I.idoSzoveg(r.ido.elokeszites) + " előkészítés" +
    (r.ido.fozes ? " + " + I.idoSzoveg(r.ido.fozes) + " főzés/sütés" : "");

  var html =
    // --- Fejrész ---
    '<article class="recept">' +
    '<header class="recept-fej"><div class="kontener">' +
      '<ol class="morzsa" aria-label="Morzsamenü"><li><a href="index.html">Főoldal</a></li>' +
      '<li><a href="nemzet.html?n=' + encodeURIComponent(n.id) + '">' + I.esc(n.cim) + "</a></li>" +
      '<li aria-current="page">' + I.esc(r.nev) + "</li></ol>" +
      '<div class="recept-fej__racs">' +
        I.receptKepHTML(r, "", true, "(min-width: 900px) 50vw, 100vw") +
        "<div>" +
          '<span class="felcim">' + I.esc(n.nev) + " · " + I.esc(I.etkezesNev(r.etkezes)) + "</span>" +
          "<h1>" + I.esc(r.nev) + "</h1>" +
          (r.eredetiNev !== r.nev ? '<p class="recept-fej__eredeti">' + I.esc(r.eredetiNev) + "</p>" : "") +
          '<p class="recept-fej__leiras">' + I.esc(r.leiras) + "</p>" +
          I.etrendCimkekHTML(r, "etrend-cimkek--nagy") +
          '<ul class="adatsor">' +
            '<li><span class="adatsor__cimke">Adag</span><span class="adatsor__ertek" id="adag-kiiras">' + r.adag + " " + I.esc(r.adagEgyseg) + "</span></li>" +
            '<li><span class="adatsor__cimke">Idő</span><span class="adatsor__ertek" title="' + I.esc(idoReszlet) + '">' + I.esc(I.idoSzoveg(I.osszIdo(r))) + "</span></li>" +
            '<li><span class="adatsor__cimke">Nehézség</span><span class="adatsor__ertek">' + I.esc(r.nehezseg) + "</span></li>" +
          "</ul>" +
          '<p class="recept-fej__ido">' + I.IKON.ora + "<span>" + I.esc(idoReszlet) +
            (r.ido.pihentetes ? ", plusz " + I.esc(r.ido.pihentetes) : "") + "</span></p>" +
          '<div class="recept-gombok" id="recept-gombok"></div>' +
        "</div>" +
      "</div>" +
    "</div></header>" +

    '<div class="kontener">' +
    // --- Tápérték ---
    '<section class="tapertek" aria-labelledby="tapertek-cim">' +
      '<div class="tapertek__fej"><h2 id="tapertek-cim">Tápérték <span class="tapertek__alcim" id="tapertek-alcim">1 adagra</span></h2>' +
      '<div class="tapertek__jobb"><div class="kapcsolo" role="group" aria-label="Tápérték nézet">' +
        '<button type="button" data-nezet="adag" aria-pressed="true">1 adag</button>' +
        '<button type="button" data-nezet="ossz" aria-pressed="false">Teljes recept</button></div>' +
      '<span class="tapertek__becsles">' + I.IKON.info + "Becsült érték</span></div></div>" +
      '<div class="tapertek__kaloria">' +
        '<div class="kcal-kor" style="--p:' + pP + ";--q:" + pC + '" role="img" aria-label="Kalória: kb. ' + t.kcal + " kcal; energiaarány: fehérje " + pP + "%, szénhidrát " + pC + "%, zsír " + pF + '%">' +
          '<div class="kcal-kor__ertek"><strong data-tap="kcal">' + t.kcal + "</strong><span>kcal</span></div></div>" +
        '<p class="tapertek__magyarazat">A hozzávalókból számolt <strong>becsült érték</strong>. A gyűrű azt mutatja, hogy az energia mekkora része származik fehérjéből, szénhidrátból és zsírból.</p>' +
      "</div>" +
      '<ul class="makrok">' +
        makroSor("feherje", "Fehérje", t.feherje, pP) +
        makroSor("szenhidrat", "Szénhidrát", t.szenhidrat, pC) +
        makroSor("zsir", "Zsír", t.zsir, pF) +
        '<li class="makro makro--rost"><div class="makro__sor"><span class="makro__nev">Rost</span>' +
          '<span class="makro__ertek"><span data-tap="rost">' + t.rost + "</span> g</span></div></li>" +
      "</ul>" +
    "</section>" +

    // --- Étrend és allergének ---
    etrendBlokkHTML() +

    // --- Hozzávalók és elkészítés ---
    '<div class="recept-torzs">' +
      '<section class="panel panel--hozzavalok" aria-labelledby="hozzavalok-cim">' +
        '<div class="panel__fej"><h2 id="hozzavalok-cim">Hozzávalók</h2><div id="adagolo-hely"></div></div>' +
        '<p class="panel__megjegyzes">Pipáld ki, ami már megvan.</p>' +
        '<ul class="hozzavalok">' + hozzavaloHTML + "</ul>" +
      "</section>" +
      '<section class="panel" aria-labelledby="lepesek-cim">' +
        '<div class="panel__fej"><h2 id="lepesek-cim">Elkészítés</h2><span class="cimke">' + r.lepesek.length + " lépés</span></div>" +
        '<ol class="lepesek">' + r.lepesek.map(function (l) { return '<li class="lepes"><p>' + I.esc(l) + "</p></li>"; }).join("") + "</ol>" +
        (r.tipp ? '<aside class="tipp"><strong>Tipp:</strong><span>' + I.esc(r.tipp) + "</span></aside>" : "") +
      "</section>" +
    "</div>" +
    "</div>" +
    "</article>" +

    // --- Ugyanebből a konyhából ---
    '<section class="tovabbi" aria-labelledby="tovabbi-cim"><div class="kontener">' +
      '<h2 class="tovabbi__cim" id="tovabbi-cim">További ' + I.esc(n.nev.toLowerCase()) + " receptek</h2>" +
      '<div class="racs">' + I.receptekNemzetSzerint(n.id).filter(function (x) { return x.id !== r.id; })
        .map(function (x) { return I.kartyaHTML(x, { nemzetNelkul: true }); }).join("") + "</div>" +
    "</div></section>";

  hely.innerHTML = html;

  // A makrósávok animálva töltődnek fel
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      hely.querySelectorAll(".makro__sav").forEach(function (s) {
        s.style.width = s.getAttribute("data-szelesseg") + "%";
      });
    });
  });

  // =========================================================
  // Interaktív funkciók
  // =========================================================

  // --- Kedvenc és nyomtatás gomb ---
  var gombHely = document.getElementById("recept-gombok");
  gombHely.innerHTML =
    '<button type="button" class="gomb gomb--masod gomb--kedvenc" data-kedvenc="' + I.esc(r.id) + '" aria-pressed="' + I.kedvenc(r.id) + '">' +
      I.IKON.sziv + '<span class="kedvenc-felirat"></span></button>' +
    '<button type="button" class="gomb gomb--masod" id="nyomtatas">' + I.IKON.nyomtato + "Nyomtatás</button>" +
    '<a class="gomb gomb--masod" id="bevasarlo-link" href="bevasarlolista.html?hozzaad=' + encodeURIComponent(r.id + "." + r.adag) + '">' +
      '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>' +
      "Bevásárlólistára</a>" +
    (I.FozesMod ? '<button type="button" class="gomb gomb--fo" id="fozes-indit">' +
      '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v2a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-2ZM2 11h2M20 11h2M9 7c0-1.5 1-1.5 1-3M14 7c0-1.5 1-1.5 1-3"/></svg>' +
      "Főzés mód</button>" : "");
  var kedvencGomb = gombHely.querySelector("[data-kedvenc]");
  function kedvencFelirat() {
    var be = I.kedvenc(r.id);
    kedvencGomb.setAttribute("aria-pressed", String(be));
    kedvencGomb.querySelector(".kedvenc-felirat").textContent = be ? "Kedvencekben" : "Kedvencekhez";
  }
  kedvencFelirat();
  document.addEventListener("kedvencek-valtozott", kedvencFelirat);
  document.getElementById("nyomtatas").addEventListener("click", function () { window.print(); });
  if (I.FozesMod) document.getElementById("fozes-indit").addEventListener("click", function () { I.FozesMod.indit(r); });

  // --- Adagszám-váltó: a mennyiségeket és a teljes recept tápértékét számolja át ---
  var adag = r.adag;
  var MAX = Math.max(r.adag * 4, 12);
  document.getElementById("adagolo-hely").innerHTML =
    '<div class="adagolo" role="group" aria-label="Adagszám">' +
      '<button type="button" id="adag-minusz" aria-label="Kevesebb adag">−</button>' +
      '<output id="adag-szam" aria-live="polite"></output>' +
      '<button type="button" id="adag-plusz" aria-label="Több adag">+</button>' +
    "</div>";
  var minusz = document.getElementById("adag-minusz");
  var plusz = document.getElementById("adag-plusz");
  var adagSzam = document.getElementById("adag-szam");
  var adagKiiras = document.getElementById("adag-kiiras");
  var nezet = "adag";

  // "adag (12 db)" típusú egységnél a darabszámot is arányosan írjuk ki
  function adagSzoveg(db) {
    var m = /^adag \((\d+) db\)$/.exec(r.adagEgyseg);
    if (m) return db + " adag (" + Math.round(m[1] * db / r.adag) + " db)";
    return db + " " + r.adagEgyseg;
  }

  function tapertekFrissit() {
    var szorzo = nezet === "ossz" ? adag : 1;
    ["kcal", "feherje", "szenhidrat", "zsir", "rost"].forEach(function (k) {
      var el = hely.querySelector('[data-tap="' + k + '"]');
      if (el) el.textContent = Math.round(t[k] * szorzo);
    });
    document.getElementById("tapertek-alcim").textContent = nezet === "ossz" ? "a teljes receptre: " + adagSzoveg(adag) : "1 adagra";
    hely.querySelector(".kcal-kor").setAttribute("aria-label",
      "Kalória: kb. " + Math.round(t.kcal * szorzo) + " kcal; energiaarány: fehérje " + pP + "%, szénhidrát " + pC + "%, zsír " + pF + "%");
  }

  function adagBeallit(uj) {
    adag = Math.min(Math.max(uj, 1), MAX);
    var szorzo = adag / r.adag;
    hely.querySelectorAll(".hozzavalo__menny").forEach(function (el) {
      var m = el.getAttribute("data-m");
      el.textContent = m === "" ? "" : I.mennyiseg(parseFloat(m), el.getAttribute("data-e"), szorzo);
    });
    adagSzam.textContent = adagSzoveg(adag).replace(/ \(.*\)$/, "");
    adagKiiras.textContent = adagSzoveg(adag);
    document.getElementById("bevasarlo-link").setAttribute("href", "bevasarlolista.html?hozzaad=" + encodeURIComponent(r.id + "." + adag));
    minusz.disabled = adag <= 1;
    plusz.disabled = adag >= MAX;
    tapertekFrissit();
  }
  minusz.addEventListener("click", function () { adagBeallit(adag - 1); });
  plusz.addEventListener("click", function () { adagBeallit(adag + 1); });

  hely.querySelectorAll("[data-nezet]").forEach(function (g) {
    g.addEventListener("click", function () {
      nezet = g.getAttribute("data-nezet");
      hely.querySelectorAll("[data-nezet]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === g)); });
      tapertekFrissit();
    });
  });

  adagBeallit(r.adag);
})();
