// Közös működés minden oldalon: segédfüggvények (képek, kártyák,
// formázás), mobilmenü, sötét mód gomb, aktív menüpont.

// ---------------------------------------------------------
// Segédfüggvények – a többi oldal-szkript ezeket használja
// ---------------------------------------------------------
var Izatlasz = (function () {
  "use strict";

  // Szöveg biztonságos beillesztése HTML-be (ne lehessen benne HTML-kód)
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function nemzet(id) {
    for (var i = 0; i < NEMZETEK.length; i++) if (NEMZETEK[i].id === id) return NEMZETEK[i];
    return null;
  }
  function recept(id) {
    for (var i = 0; i < RECEPTEK.length; i++) if (RECEPTEK[i].id === id) return RECEPTEK[i];
    return null;
  }
  function etkezesNev(id) {
    for (var i = 0; i < ETKEZESEK.length; i++) if (ETKEZESEK[i].id === id) return ETKEZESEK[i].nev;
    return id;
  }
  function receptekNemzetSzerint(nemzetId) {
    return RECEPTEK.filter(function (r) { return r.nemzet === nemzetId; });
  }

  // URL paraméter kiolvasása (pl. nemzet.html?n=olasz -> "olasz")
  function parameter(nev) {
    var m = new RegExp("[?&]" + nev + "=([^&#]*)").exec(window.location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : null;
  }

  // --- Idő ---
  function idoSzoveg(perc) {
    if (perc < 60) return perc + " perc";
    var o = Math.floor(perc / 60), p = perc % 60;
    return o + " óra" + (p ? " " + p + " perc" : "");
  }
  function osszIdo(r) { return r.ido.elokeszites + r.ido.fozes; }
  // Rövid alak a kártyákra, ahol kevés a hely (pl. "1 ó 10 p")
  function idoRovid(perc) {
    if (perc < 60) return perc + " perc";
    var o = Math.floor(perc / 60), p = perc % 60;
    return o + " ó" + (p ? " " + p + " p" : "");
  }
  // Nehézség három kis oszloppal; a szöveg képernyőolvasónak és egérrel rámutatva is elérhető
  function nehezsegHTML(n) {
    var szint = n === "Nehéz" ? 3 : n === "Közepes" ? 2 : 1;
    return '<span class="cimke cimke--szint" title="Nehézség: ' + esc(n) + '">' +
      '<span class="szint" data-szint="' + szint + '" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<span class="sr-only">Nehézség: </span><span class="szint__szoveg">' + esc(n) + "</span></span>";
  }

  // --- Mennyiségek kiírása (az adagszám-váltó is ezt használja) ---
  var TORT = { 0.25: "¼", 0.5: "½", 0.75: "¾" };
  // Ezeknél az egységeknél tört alakot írunk (pl. 1 ½ ek), a többinél tizedest vagy kerekítést
  var TORTES_EGYSEG = ["ek", "tk", "csipet", "db", "fej", "gerezd", "szelet", "szál", "csokor", "marék", "doboz", ""];
  function szamSzoveg(v) {
    return String(Math.round(v * 10) / 10).replace(".", ",");
  }
  function mennyiseg(m, e, szorzo) {
    if (m == null || m === "") return "";
    var v = m * (szorzo || 1);
    var szoveg;
    if (e === "g" || e === "ml") {
      // Kerekítés a konyhai mérés pontosságához
      v = v < 20 ? Math.round(v) : v < 100 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10;
      szoveg = String(Math.max(v, 1));
    } else if (TORTES_EGYSEG.indexOf(e) !== -1) {
      var lepes = (e === "ek" || e === "tk") ? 0.25 : 0.5;
      v = Math.max(Math.round(v / lepes) * lepes, lepes);
      var egesz = Math.floor(v), maradek = Math.round((v - egesz) * 100) / 100;
      szoveg = (egesz ? String(egesz) : "") + (maradek ? (egesz ? " " : "") + TORT[maradek] : "");
    } else {
      // kg, l, dl: egy tizedesjegy, magyar tizedesvesszővel
      szoveg = szamSzoveg(Math.max(v, 0.1));
    }
    return szoveg + (e ? " " + e : "");
  }

  // --- Színek a helyőrzőkhöz ---
  function hexKever(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    var r = Math.round(((x >> 16) & 255) * (1 - t) + ((y >> 16) & 255) * t);
    var g = Math.round(((x >> 8) & 255) * (1 - t) + ((y >> 8) & 255) * t);
    var bl = Math.round((x & 255) * (1 - t) + (y & 255) * t);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  // Étkezésenként kicsit más árnyalat, hogy egy nemzet kártyái ne legyenek egyformák
  var ARNYALAT = {
    reggeli: ["#e8b86a", 0.28],
    ebed: ["#000000", 0],
    vacsora: ["#1d1530", 0.25],
    desszert: ["#d98a8a", 0.3]
  };

  // --- Kép vagy helyőrző ---
  // Ha a fájl szerepel a FELTOLTOTT_KEPEK listában, valódi <img> lesz,
  // különben színátmenetes doboz az étel nevével. A méret mindkét esetben ugyanaz.
  function kepHTML(o) {
    var vanFoto = FELTOLTOTT_KEPEK.indexOf(o.fajl) !== -1;
    var stilus = "--k1:" + o.k1 + ";--k2:" + o.k2;
    var osztaly = "kep" + (o.osztaly ? " " + o.osztaly : "") + (vanFoto ? " kep--foto" : "");
    if (vanFoto) {
      return '<div class="' + osztaly + '" style="' + stilus + '">' +
        '<img src="images/' + esc(o.fajl) + '" alt="' + esc(o.alt) + '"' +
        (o.kiemelt ? "" : ' loading="lazy"') + ' decoding="async"></div>';
    }
    return '<div class="' + osztaly + '" style="' + stilus + '" role="img" aria-label="' + esc(o.alt) + '">' +
      (o.felirat ? '<span class="kep__felirat" aria-hidden="true">' + esc(o.felirat) + "</span>" : "") +
      "</div>";
  }
  function receptKepHTML(r, osztaly, kiemelt) {
    var n = nemzet(r.nemzet);
    var a = ARNYALAT[r.etkezes] || ARNYALAT.ebed;
    return kepHTML({
      fajl: r.id + ".jpg",
      alt: r.kepAlt,
      felirat: r.nev,
      k1: hexKever(n.k1, a[0], a[1]),
      k2: n.k2,
      osztaly: osztaly,
      kiemelt: kiemelt
    });
  }
  function nemzetKepHTML(n, osztaly, felirat) {
    return kepHTML({
      fajl: n.id + ".jpg",
      alt: n.cim + ": jellegzetes ételek",
      felirat: felirat ? n.cim : "",
      k1: n.k1,
      k2: n.k2,
      osztaly: osztaly
    });
  }

  // --- Ikonok (beágyazott SVG, nem kell külső könyvtár) ---
  var IKON = {
    ora: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    tuz: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.2 1.6 1 2.5 2 3 0-3 0-5.5 1-8.5Z"/></svg>',
    szint: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19v-4M12 19V10M19 19V5"/></svg>',
    adag: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.2a3 3 0 0 1 0 5.6M17.5 14a5 5 0 0 1 3 5"/></svg>',
    sziv: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-9.3-9.2C1.4 7.4 3.6 4 7 4c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8C19.5 15.4 12 20 12 20Z"/></svg>',
    nyil: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    kereses: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    nyomtato: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/></svg>',
    info: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'
  };

  // --- Receptkártya ---
  // A szív gomb csak akkor kerül rá, ha a kedvencek funkció be van töltve.
  function kartyaHTML(r, o) {
    o = o || {};
    var n = nemzet(r.nemzet);
    var felcim = o.nemzetNelkul ? etkezesNev(r.etkezes) : n.nev + " · " + etkezesNev(r.etkezes);
    var szivGomb = (typeof Izatlasz !== "undefined" && Izatlasz.szivGombHTML) ? Izatlasz.szivGombHTML(r) : "";
    return '<article class="kartya felbukkan" data-etkezes="' + esc(r.etkezes) + '">' +
      '<div class="kartya__kep">' + receptKepHTML(r, "") + "</div>" +
      szivGomb +
      '<div class="kartya__torzs">' +
        '<span class="kartya__felcim">' + esc(felcim) + "</span>" +
        '<h3 class="kartya__cim"><a href="recept.html?id=' + encodeURIComponent(r.id) + '">' + esc(r.nev) + "</a></h3>" +
        '<p class="kartya__leiras">' + esc(r.leiras) + "</p>" +
        '<div class="kartya__meta">' +
          '<span class="cimke" title="Teljes idő: ' + esc(idoSzoveg(osszIdo(r))) + '">' + IKON.ora + esc(idoRovid(osszIdo(r))) + "</span>" +
          '<span class="cimke">' + IKON.tuz + r.tapertek.kcal + " kcal</span>" +
          nehezsegHTML(r.nehezseg) +
        "</div>" +
      "</div>" +
    "</article>";
  }

  // --- Kedvencek (a böngészőben, localStorage-ban tárolva) ---
  var KULCS = "izatlasz-kedvencek";
  function kedvencek() {
    try {
      var lista = JSON.parse(localStorage.getItem(KULCS) || "[]");
      // Csak létező receptek maradjanak (pl. ha egy receptet törölnek az adatfájlból)
      return Array.isArray(lista) ? lista.filter(function (id) { return recept(id); }) : [];
    } catch (e) {
      return [];
    }
  }
  function kedvencMent(lista) {
    try { localStorage.setItem(KULCS, JSON.stringify(lista)); } catch (e) { /* privát módban nem menthető */ }
    document.dispatchEvent(new CustomEvent("kedvencek-valtozott"));
  }
  function kedvenc(id) { return kedvencek().indexOf(id) !== -1; }
  function kedvencValt(id) {
    var lista = kedvencek();
    var i = lista.indexOf(id);
    if (i === -1) lista.push(id); else lista.splice(i, 1);
    kedvencMent(lista);
    return i === -1;
  }
  function szivGombHTML(r) {
    var be = kedvenc(r.id);
    return '<button type="button" class="sziv" data-kedvenc="' + esc(r.id) + '" aria-pressed="' + be + '" ' +
      'aria-label="' + esc(r.nev) + ' – kedvencekhez adás" title="Kedvencekhez">' + IKON.sziv + "</button>";
  }

  // --- Ékezet- és kisbetű-független kereséshez ---
  function normal(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  return {
    esc: esc,
    nemzet: nemzet,
    recept: recept,
    etkezesNev: etkezesNev,
    receptekNemzetSzerint: receptekNemzetSzerint,
    parameter: parameter,
    idoSzoveg: idoSzoveg,
    mennyiseg: mennyiseg,
    osszIdo: osszIdo,
    receptKepHTML: receptKepHTML,
    nemzetKepHTML: nemzetKepHTML,
    kartyaHTML: kartyaHTML,
    kedvencek: kedvencek,
    kedvenc: kedvenc,
    kedvencValt: kedvencValt,
    szivGombHTML: szivGombHTML,
    normal: normal,
    IKON: IKON
  };
})();

// ---------------------------------------------------------
// Felület: menü, téma, aktív menüpont
// ---------------------------------------------------------
(function () {
  "use strict";

  // --- Mobilmenü ---
  var menuGomb = document.querySelector(".menu-gomb");
  var fomenu = document.getElementById("fomenu");
  function menuZar() {
    menuGomb.setAttribute("aria-expanded", "false");
    fomenu.classList.remove("nyitva");
  }
  if (menuGomb && fomenu) {
    menuGomb.addEventListener("click", function () {
      var nyitva = menuGomb.getAttribute("aria-expanded") === "true";
      menuGomb.setAttribute("aria-expanded", String(!nyitva));
      fomenu.classList.toggle("nyitva", !nyitva);
    });
    // Linkre kattintva (pl. #kereses) zárjuk a menüt, különben takarná a tartalmat
    fomenu.addEventListener("click", function (e) {
      if (e.target.closest("a")) menuZar();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && fomenu.classList.contains("nyitva")) {
        menuZar();
        menuGomb.focus();
      }
    });
  }

  // --- Sötét mód ---
  var temaGomb = document.querySelector(".tema-gomb");
  function temaFrissit() {
    var sotet = document.documentElement.getAttribute("data-tema") === "sotet";
    temaGomb.setAttribute("aria-pressed", String(sotet));
  }
  if (temaGomb) {
    temaFrissit();
    temaGomb.addEventListener("click", function () {
      var uj = document.documentElement.getAttribute("data-tema") === "sotet" ? "vilagos" : "sotet";
      document.documentElement.setAttribute("data-tema", uj);
      try { localStorage.setItem("izatlasz-tema", uj); } catch (e) { /* nem kötelező a mentés */ }
      temaFrissit();
    });
  }

  // --- Kedvenc szív gombok (eseménydelegálás: a később kirajzolt kártyákon is működik) ---
  document.addEventListener("click", function (e) {
    var gomb = e.target.closest("[data-kedvenc]");
    if (!gomb) return;
    e.preventDefault();
    Izatlasz.kedvencValt(gomb.getAttribute("data-kedvenc"));
    gomb.classList.remove("pulzal");
    void gomb.offsetWidth; // az animáció újraindításához
    gomb.classList.add("pulzal");
  });

  // Minden szív gomb és a menü számlálója kövesse az állapotot
  function kedvencFrissit() {
    var lista = Izatlasz.kedvencek();
    document.querySelectorAll("[data-kedvenc]").forEach(function (g) {
      g.setAttribute("aria-pressed", String(lista.indexOf(g.getAttribute("data-kedvenc")) !== -1));
    });
    document.querySelectorAll("[data-kedvenc-szam]").forEach(function (sz) {
      sz.textContent = lista.length;
      sz.hidden = lista.length === 0;
    });
  }
  document.addEventListener("kedvencek-valtozott", kedvencFrissit);
  // Másik böngészőfülön történt változás
  window.addEventListener("storage", function (e) { if (e.key === "izatlasz-kedvencek") kedvencFrissit(); });
  kedvencFrissit();

  // --- Aktív menüpont jelölése (képernyőolvasónak is) ---
  var oldal = document.body.classList.contains("oldal-fooldal") ? "fooldal"
    : document.body.classList.contains("oldal-kedvencek") ? "kedvencek" : null;
  if (oldal) {
    var aktiv = document.querySelector('.fomenu a[data-oldal="' + oldal + '"]');
    if (aktiv) aktiv.setAttribute("aria-current", "page");
  }
})();
