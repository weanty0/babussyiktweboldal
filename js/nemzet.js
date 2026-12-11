// Nemzeti oldal (sablon): a címsorból (nemzet.html?n=olasz) tudja, melyik konyhát mutassa.
(function () {
  "use strict";
  var I = Izatlasz;
  var hely = document.getElementById("nemzet-oldal");
  if (!hely) return;

  var n = I.nemzet(I.parameter("n"));

  // Ismeretlen vagy hiányzó nemzet: barátságos hibaüzenet a sablon helyett
  if (!n) {
    I.metaBeallit("Nem található konyha – Ízatlasz", "Ez a konyha nem található az Ízatlaszban.");
    hely.innerHTML = '<section class="kontener szakasz"><div class="ures">' +
      "<h1>Ezt a konyhát nem találjuk</h1>" +
      "<p>Lehet, hogy elírás van a címben. Válassz a konyhák közül a kezdőoldalon.</p>" +
      '<a class="gomb gomb--fo" href="index.html#konyhak">Vissza a konyhákhoz</a></div></section>';
    return;
  }

  I.metaBeallit(n.cim + " – Ízatlasz", n.cim + ": " + n.leiras);
  var receptek = I.receptekNemzetSzerint(n.id);

  // --- Fejléc ---
  var html = '<section class="lapfej"><div class="kontener">' +
    '<ol class="morzsa" aria-label="Morzsamenü"><li><a href="index.html">Főoldal</a></li>' +
    '<li><a href="index.html#konyhak">Konyhák</a></li><li aria-current="page">' + I.esc(n.cim) + "</li></ol>" +
    '<div class="lapfej__racs"><div>' +
      '<span class="felcim">' + I.esc(n.regio) + "</span>" +
      "<h1>" + I.esc(n.cim) + "</h1>" +
      '<p class="lapfej__leiras">' + I.esc(n.leiras) + "</p>" +
      '<ul class="cimkesor" aria-label="Jellemző alapanyagok">' +
        n.jellemzo.map(function (j) { return '<li class="cimke">' + I.esc(j) + "</li>"; }).join("") +
      "</ul>" +
      '<button type="button" class="gomb gomb--masod gomb--kicsi lapfej__gomb" data-mit-fozzek data-nemzet="' + I.esc(n.id) + '">' +
        '<span aria-hidden="true">🎲</span> Mit főzzek ' + I.esc(n.nev.toLowerCase()) + " konyhából?</button>" +
    "</div>" + I.nemzetKepHTML(n, "kep--16x9", true) + "</div>" +
    "</div></section>";

  // --- Bevezető a konyháról ---
  html += '<section class="kontener" aria-labelledby="bevezeto-cim"><div class="bevezeto">' +
    '<h2 class="bevezeto__cim" id="bevezeto-cim">A ' + I.esc(n.nev.toLowerCase()) + " konyháról</h2>" +
    '<p class="bevezeto__szoveg">' + I.esc(n.bevezeto) + "</p></div></section>";

  // --- Szűrőgombok ---
  html += '<section class="kontener" aria-labelledby="receptek-cim">' +
    '<h2 class="sr-only" id="receptek-cim">Receptek</h2>' +
    '<div class="szurok" role="group" aria-label="Szűrés étkezés szerint">' +
    '<button type="button" class="szuro" data-szuro="mind" aria-pressed="true">Mind<span class="szuro__szam">' + receptek.length + "</span></button>" +
    ETKEZESEK.map(function (e) {
      var db = receptek.filter(function (r) { return r.etkezes === e.id; }).length;
      return '<button type="button" class="szuro" data-szuro="' + e.id + '" aria-pressed="false">' +
        I.esc(e.nev) + '<span class="szuro__szam">' + db + "</span></button>";
    }).join("") +
    "</div>" +
    '<div id="nemzet-szuro">' + I.Szuro.panelHTML() + "</div>" +
    '<p class="talalat-info" aria-live="polite" id="szuro-allapot"></p>';

  // --- Receptek egy rácsban, étkezések sorrendjében ---
  // (Étkezésenként egy recept van, ezért egy közös rács szebb, mint négy félig üres sor.)
  html += '<div class="racs racs--4" id="nemzet-receptek">' +
    receptek.map(function (r) { return I.kartyaHTML(r, { nemzetNelkul: true }); }).join("") +
    "</div>" +
    '<div class="ures" id="nincs-talalat" hidden><h3>Nincs a feltételeknek megfelelő recept</h3><p>Válassz másik étkezést, vagy lazíts a szűrőkön.</p></div>';
  html += "</section>";

  // --- Többi konyha ---
  html += '<section class="tovabbi"><div class="kontener">' +
    '<h2 class="tovabbi__cim">Fedezz fel más konyhákat is</h2><ul class="cimkesor">' +
    NEMZETEK.filter(function (x) { return x.id !== n.id; }).map(function (x) {
      return '<li><a class="gomb gomb--masod" href="nemzet.html?n=' + encodeURIComponent(x.id) + '">' + I.esc(x.cim) + "</a></li>";
    }).join("") + "</ul></div></section>";

  hely.innerHTML = html;

  // --- Szűrés működése: étkezés gombok + szűrőpanel együtt ---
  var gombok = hely.querySelectorAll(".szuro");
  var racs = document.getElementById("nemzet-receptek");
  var nincs = document.getElementById("nincs-talalat");
  var allapot = document.getElementById("szuro-allapot");
  var etkezes = "mind";
  var panel = I.Szuro.bekot(document.querySelector("#nemzet-szuro .szuropanel"), rajzol);

  function rajzol() {
    var f = panel.allapot();
    if (etkezes !== "mind") f.etkezes = etkezes;
    var lista = I.Szuro.alkalmaz(receptek, f);
    racs.innerHTML = lista.map(function (r) { return I.kartyaHTML(r, { nemzetNelkul: true }); }).join("");
    nincs.hidden = lista.length > 0;
    allapot.textContent = lista.length + " / " + receptek.length + " recept látható";
  }
  gombok.forEach(function (g) {
    g.addEventListener("click", function () {
      etkezes = g.getAttribute("data-szuro");
      gombok.forEach(function (x) { x.setAttribute("aria-pressed", String(x === g)); });
      rajzol();
    });
  });
  rajzol();
})();
