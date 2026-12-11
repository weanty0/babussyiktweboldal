// Receptoldal (sablon): a címsorból (recept.html?id=olasz-ebed) tudja, melyik receptet mutassa.
(function () {
  "use strict";
  var I = Izatlasz;
  var hely = document.getElementById("recept-oldal");
  if (!hely) return;

  var r = I.recept(I.parameter("id"));

  if (!r) {
    document.title = "Nem található recept – Ízatlasz";
    hely.innerHTML = '<section class="kontener szakasz"><div class="ures">' +
      "<h1>Ezt a receptet nem találjuk</h1>" +
      "<p>Lehet, hogy elírás van a címben, vagy a recept már nem elérhető.</p>" +
      '<a class="gomb gomb--fo" href="index.html#konyhak">Vissza a konyhákhoz</a></div></section>';
    return;
  }

  var n = I.nemzet(r.nemzet);
  document.title = r.nev + " – " + n.cim + " – Ízatlasz";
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
        I.receptKepHTML(r, "", true) +
        "<div>" +
          '<span class="felcim">' + I.esc(n.nev) + " · " + I.esc(I.etkezesNev(r.etkezes)) + "</span>" +
          "<h1>" + I.esc(r.nev) + "</h1>" +
          (r.eredetiNev !== r.nev ? '<p class="recept-fej__eredeti">' + I.esc(r.eredetiNev) + "</p>" : "") +
          '<p class="recept-fej__leiras">' + I.esc(r.leiras) + "</p>" +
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
      '<div class="tapertek__fej"><h2 id="tapertek-cim">Tápérték <span class="tapertek__alcim">1 adagra</span></h2>' +
      '<span class="tapertek__becsles">' + I.IKON.info + "Becsült érték</span></div>" +
      '<div class="tapertek__kaloria">' +
        '<div class="kcal-kor" style="--p:' + pP + ";--q:" + pC + '" role="img" aria-label="Kalória: kb. ' + t.kcal + " kcal; energiaarány: fehérje " + pP + "%, szénhidrát " + pC + "%, zsír " + pF + '%">' +
          '<div class="kcal-kor__ertek"><strong data-tap="kcal">' + t.kcal + "</strong><span>kcal</span></div></div>" +
        '<p class="tapertek__magyarazat">A hozzávalókból számolt <strong>becsült érték</strong> egy adagra. A gyűrű azt mutatja, hogy az energia mekkora része származik fehérjéből, szénhidrátból és zsírból.</p>' +
      "</div>" +
      '<ul class="makrok">' +
        makroSor("feherje", "Fehérje", t.feherje, pP) +
        makroSor("szenhidrat", "Szénhidrát", t.szenhidrat, pC) +
        makroSor("zsir", "Zsír", t.zsir, pF) +
        '<li class="makro makro--rost"><div class="makro__sor"><span class="makro__nev">Rost</span>' +
          '<span class="makro__ertek"><span data-tap="rost">' + t.rost + "</span> g</span></div></li>" +
      "</ul>" +
    "</section>" +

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
})();
