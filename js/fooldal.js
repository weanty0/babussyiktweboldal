// Kezdőoldal: hero kollázs, nemzetkártyák és a nap receptjei.
(function () {
  "use strict";
  var I = Izatlasz;

  // --- Hero kollázs: négy különböző konyha étele ---
  var kollazs = document.getElementById("hero-kollazs");
  if (kollazs) {
    kollazs.innerHTML = ["olasz-ebed", "japan-vacsora", "mexikoi-vacsora", "francia-desszert"]
      .map(I.recept)
      .filter(Boolean)
      .map(function (r) {
        return '<a href="recept.html?id=' + encodeURIComponent(r.id) + '" aria-label="' + I.esc(r.nev) + '">' +
          I.receptKepHTML(r, "", true, "(min-width: 900px) 25vw, 50vw") + "</a>";
      }).join("");
  }

  // --- Nemzetkártyák ---
  var racs = document.getElementById("nemzet-racs");
  if (racs) {
    racs.innerHTML = NEMZETEK.map(function (n) {
      var db = I.receptekNemzetSzerint(n.id).length;
      return '<a class="nemzet-kartya felbukkan" href="nemzet.html?n=' + encodeURIComponent(n.id) + '">' +
        I.nemzetKepHTML(n, "kep--4x5", false) +
        '<span class="nemzet-kartya__retes">' +
          '<span class="nemzet-kartya__zaszlo">' + I.esc(n.regio) + "</span>" +
          '<span class="nemzet-kartya__nev">' + I.esc(n.cim) + "</span>" +
          '<span class="nemzet-kartya__info"><span>' + db + " recept</span>" +
          '<span class="nemzet-kartya__nyil">' + I.IKON.nyil + "</span></span>" +
        "</span>" +
      "</a>";
    }).join("");
  }

  // --- A nap receptjei: a dátumtól függően minden nap más három ---
  var ajanlo = document.getElementById("ajanlo-racs");
  if (ajanlo) {
    var ma = new Date();
    var nap = Math.floor((Date.UTC(ma.getFullYear(), ma.getMonth(), ma.getDate()) - Date.UTC(ma.getFullYear(), 0, 0)) / 86400000);
    var valasztott = [];
    // 11-esével lépünk, így a három recept különböző nemzetből és étkezésből jön
    for (var i = 0; i < 3; i++) valasztott.push(RECEPTEK[(nap * 3 + i * 11) % RECEPTEK.length]);
    ajanlo.innerHTML = valasztott.map(function (r) { return I.kartyaHTML(r); }).join("");
  }

  // --- Keresés: név, eredeti név, leírás, hozzávalók, konyha és étkezés alapján ---
  var mezo = document.getElementById("kereso-mezo");
  var talalatok = document.getElementById("talalatok");
  var info = document.getElementById("talalat-info");
  if (mezo && talalatok) {
    // Minden recepthez előre összerakjuk a kereshető szöveget (ékezet nélkül, kisbetűvel)
    var index = RECEPTEK.map(function (r) {
      var n = I.nemzet(r.nemzet);
      var szoveg = [r.nev, r.eredetiNev, r.leiras, n.nev, n.cim, I.etkezesNev(r.etkezes), r.nehezseg]
        .concat(r.hozzavalok.map(function (h) { return h.nev || ""; })).join(" ");
      return { r: r, szoveg: I.normal(szoveg) };
    });

    // Szűrőpanel (étrend, allergén, kalória, fehérje, idő, étkezés, konyha, rendezés)
    var szuroHely = document.getElementById("kereso-szuro");
    szuroHely.innerHTML = I.Szuro.panelHTML({ etkezes: true, nemzet: true });
    var szuro = I.Szuro.bekot(szuroHely.firstChild, function () { keres(); });

    var keres = function () {
      var szavak = I.normal(mezo.value).trim().split(/\s+/).filter(Boolean);
      var feltetel = szuro.allapot();
      var talalt = index.filter(function (x) {
        return szavak.every(function (sz) { return x.szoveg.indexOf(sz) !== -1; });
      }).map(function (x) { return x.r; });
      var lista = I.Szuro.alkalmaz(talalt, feltetel);
      var szukitett = szavak.length || I.Szuro.aktivDb(feltetel);

      info.textContent = lista.length
        ? (szukitett ? lista.length + " recept felel meg a feltételeknek." : "Mind a " + lista.length + " recept.")
        : "";
      talalatok.innerHTML = lista.length
        ? lista.map(function (r) { return I.kartyaHTML(r); }).join("")
        : '<div class="ures" style="grid-column:1/-1"><h3>Nincs találat</h3><p>Próbálj egy másik szót, vagy lazíts a szűrőkön.</p></div>';
    };

    var idozito;
    mezo.addEventListener("input", function () {
      clearTimeout(idozito);
      idozito = setTimeout(keres, 120);
    });
    // Enterre ne töltse újra az oldalt
    document.getElementById("kereso-urlap").addEventListener("submit", function (e) {
      e.preventDefault();
      keres();
    });
    document.querySelectorAll("[data-javaslat]").forEach(function (g) {
      g.addEventListener("click", function () {
        mezo.value = g.getAttribute("data-javaslat");
        keres();
        mezo.focus();
      });
    });
    keres();
  }
})();
