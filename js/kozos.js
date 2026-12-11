// Közös működés minden oldalon: mobilmenü, sötét mód gomb, aktív menüpont.
(function () {
  "use strict";

  // --- Mobilmenü ---
  var menuGomb = document.querySelector(".menu-gomb");
  var fomenu = document.getElementById("fomenu");
  if (menuGomb && fomenu) {
    menuGomb.addEventListener("click", function () {
      var nyitva = menuGomb.getAttribute("aria-expanded") === "true";
      menuGomb.setAttribute("aria-expanded", String(!nyitva));
      fomenu.classList.toggle("nyitva", !nyitva);
    });
    // Linkre kattintva (pl. #kereses) zárjuk a menüt, különben takarná a tartalmat
    fomenu.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        menuGomb.setAttribute("aria-expanded", "false");
        fomenu.classList.remove("nyitva");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && fomenu.classList.contains("nyitva")) {
        menuGomb.setAttribute("aria-expanded", "false");
        fomenu.classList.remove("nyitva");
        menuGomb.focus();
      }
    });
  }

  // --- Sötét mód ---
  var temaGomb = document.querySelector(".tema-gomb");
  function temaFrissit() {
    if (!temaGomb) return;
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

  // --- Aktív menüpont jelölése (képernyőolvasónak is) ---
  var oldal = document.body.classList.contains("oldal-fooldal") ? "fooldal"
    : document.body.classList.contains("oldal-kedvencek") ? "kedvencek" : null;
  if (oldal) {
    var aktiv = document.querySelector('.fomenu a[data-oldal="' + oldal + '"]');
    if (aktiv) aktiv.setAttribute("aria-current", "page");
  }
})();
