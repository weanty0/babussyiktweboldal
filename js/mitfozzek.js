// "Mit főzzek?": véletlen recept étkezésre, konyhára és étrendi címkére szűrve.
// Natív <dialog> elemet használ: a fókusz benne marad, az Esc bezárja.
Izatlasz.MitFozzek = (function () {
  "use strict";
  var I = Izatlasz;
  var ablak = null, elozo = null;

  function opciok(lista, alap) {
    return '<option value="">' + alap + "</option>" + lista.map(function (o) {
      return '<option value="' + o.e + '">' + I.esc(o.n) + "</option>";
    }).join("");
  }

  function letrehoz() {
    ablak = document.createElement("dialog");
    ablak.className = "mitfozzek";
    ablak.setAttribute("aria-labelledby", "mf-cim");
    ablak.innerHTML =
      '<div class="mitfozzek__fej"><h2 id="mf-cim">Mit főzzek?</h2>' +
      '<button type="button" class="idozito__gomb" data-mf-zar aria-label="Bezárás">✕</button></div>' +
      '<p class="mitfozzek__lead">Szűkíts, ha szeretnél, aztán sorsolj!</p>' +
      '<div class="valasztok mitfozzek__szurok">' +
        '<div class="valaszto"><label for="mf-etkezes">Étkezés</label><select id="mf-etkezes">' +
          opciok(ETKEZESEK.map(function (e) { return { e: e.id, n: e.nev }; }), "Bármelyik") + "</select></div>" +
        '<div class="valaszto"><label for="mf-nemzet">Konyha</label><select id="mf-nemzet">' +
          opciok(NEMZETEK.map(function (n) { return { e: n.id, n: n.nev }; }), "Bármelyik") + "</select></div>" +
        '<div class="valaszto"><label for="mf-etrend">Étrend</label><select id="mf-etrend">' +
          opciok(ETREND_CIMKEK.map(function (c) { return { e: c.id, n: c.nev }; }), "Bármilyen") + "</select></div>" +
      "</div>" +
      '<div class="mitfozzek__eredmeny" id="mf-eredmeny" aria-live="polite"></div>' +
      '<div class="mitfozzek__lab"><button type="button" class="gomb gomb--fo" id="mf-sorsol">' +
        '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>' +
        "Sorsolás</button></div>";
    document.body.appendChild(ablak);

    var utolso = null;
    function sorsol() {
      var et = ablak.querySelector("#mf-etkezes").value;
      var nz = ablak.querySelector("#mf-nemzet").value;
      var er = ablak.querySelector("#mf-etrend").value;
      var lista = RECEPTEK.filter(function (r) {
        return (!et || r.etkezes === et) && (!nz || r.nemzet === nz) && (!er || r.etrend.indexOf(er) !== -1);
      });
      var hely = ablak.querySelector("#mf-eredmeny");
      if (!lista.length) {
        hely.innerHTML = '<div class="ures"><h3>Nincs ilyen recept</h3><p>Ezzel a feltétel-kombinációval nincs találat. Lazíts valamelyik szűrőn!</p></div>';
        return;
      }
      // Ha van más választás, ne ugyanazt sorsolja kétszer egymás után
      var jeloltek = lista.length > 1 ? lista.filter(function (r) { return r.id !== utolso; }) : lista;
      var r = jeloltek[Math.floor(Math.random() * jeloltek.length)];
      utolso = r.id;
      hely.innerHTML = '<p class="mitfozzek__db">' + lista.length + " lehetséges recept közül:</p>" + I.kartyaHTML(r);
    }
    ablak.querySelector("#mf-sorsol").addEventListener("click", sorsol);
    ablak.querySelectorAll("select").forEach(function (s) { s.addEventListener("change", sorsol); });
    ablak.querySelector("[data-mf-zar]").addEventListener("click", function () { ablak.close(); });
    // Kattintás a sötét háttérre: bezárás
    ablak.addEventListener("click", function (e) { if (e.target === ablak) ablak.close(); });
    ablak.addEventListener("close", function () { if (elozo && elozo.focus) elozo.focus(); });
    ablak.sorsol = sorsol;
  }

  function nyit(o) {
    o = o || {};
    if (!ablak) letrehoz();
    elozo = document.activeElement;
    if (o.nemzet) ablak.querySelector("#mf-nemzet").value = o.nemzet;
    if (typeof ablak.showModal === "function") ablak.showModal();
    else ablak.setAttribute("open", "");
    ablak.sorsol();
    ablak.querySelector("#mf-sorsol").focus();
  }

  // Minden [data-mit-fozzek] gomb megnyitja (data-nemzet: előre kiválasztott konyha)
  document.addEventListener("click", function (e) {
    var g = e.target.closest && e.target.closest("[data-mit-fozzek]");
    if (!g) return;
    e.preventDefault();
    nyit({ nemzet: g.getAttribute("data-nemzet") || "" });
  });

  return { nyit: nyit };
})();
