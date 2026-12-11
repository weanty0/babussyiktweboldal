// Kedvencek oldal: a böngészőben (localStorage) elmentett receptek listája.
(function () {
  "use strict";
  var I = Izatlasz;
  var hely = document.getElementById("kedvenc-lista");
  if (!hely) return;

  function rajzol() {
    var lista = I.kedvencek().map(I.recept).filter(Boolean);
    if (!lista.length) {
      hely.innerHTML = '<div class="ures" style="grid-column:1/-1">' +
        '<h2>Még nincs kedvenced</h2>' +
        "<p>Bármelyik recept kártyáján vagy oldalán a szív ikonra kattintva elmentheted, és itt megtalálod.</p>" +
        '<a class="gomb gomb--fo" href="index.html#konyhak">Receptek böngészése</a></div>';
      return;
    }
    hely.innerHTML = lista.map(function (r) { return I.kartyaHTML(r); }).join("");
  }

  // Ha itt veszik ki a szívet, a kártya azonnal tűnjön el a listából
  document.addEventListener("kedvencek-valtozott", rajzol);
  window.addEventListener("storage", function (e) { if (e.key === "izatlasz-kedvencek") rajzol(); });
  rajzol();
})();
