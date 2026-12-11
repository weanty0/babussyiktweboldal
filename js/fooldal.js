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
          I.receptKepHTML(r, "", true) + "</a>";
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
})();
