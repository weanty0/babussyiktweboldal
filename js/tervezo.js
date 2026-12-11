// Étkezéstervező: egy nap reggelije, ebédje, vacsorája és desszertje,
// összesített tápértékkel; a tervből bevásárlólista készíthető.
(function () {
  "use strict";
  var I = Izatlasz;
  var hely = document.getElementById("terv-helyek");
  if (!hely) return;

  var KULCS = "izatlasz-terv";
  // Uniós referencia-beviteli értékek (átlagos felnőtt, 8400 kJ / 2000 kcal) – 1169/2011/EU rendelet
  var REF = { kcal: 2000, feherje: 50, szenhidrat: 260, zsir: 70 };

  var terv = { reggeli: null, ebed: null, vacsora: null, desszert: null, fo: 2 };
  try {
    var t = JSON.parse(localStorage.getItem(KULCS) || "null");
    if (t && typeof t === "object") {
      ETKEZESEK.forEach(function (e) { if (typeof t[e.id] === "string" && I.recept(t[e.id])) terv[e.id] = t[e.id]; });
      if (t.fo >= 1 && t.fo <= 20) terv.fo = Math.round(t.fo);
    }
  } catch (e) { /* sérült adat: üres terv */ }
  function ment() { try { localStorage.setItem(KULCS, JSON.stringify(terv)); } catch (e) { /* nem kötelező */ } }

  // Választó: az adott étkezés receptjei elöl, utána a többi
  function opciok(etkezes) {
    var sajat = RECEPTEK.filter(function (r) { return r.etkezes === etkezes; });
    var tobbi = RECEPTEK.filter(function (r) { return r.etkezes !== etkezes; });
    var o = function (r) {
      return '<option value="' + r.id + '"' + (terv[etkezes] === r.id ? " selected" : "") + ">" +
        I.esc(r.nev) + " · " + I.esc(I.nemzet(r.nemzet).nev) + " · " + r.tapertek.kcal + " kcal</option>";
    };
    return '<option value="">– Nincs kiválasztva –</option>' +
      '<optgroup label="' + I.esc(I.etkezesNev(etkezes)) + '">' + sajat.map(o).join("") + "</optgroup>" +
      '<optgroup label="Más étkezések receptjei">' + tobbi.map(o).join("") + "</optgroup>";
  }

  function helyHTML(e) {
    var r = terv[e.id] ? I.recept(terv[e.id]) : null;
    return '<article class="terv-hely' + (r ? "" : " terv-hely--ures") + '">' +
      '<div class="terv-hely__kep">' + (r ? I.receptKepHTML(r, "kep--16x9") : '<div class="kep kep--16x9 kep--ures" aria-hidden="true"></div>') + "</div>" +
      '<div class="terv-hely__torzs">' +
        '<h3 class="terv-hely__etkezes">' + I.esc(e.nev) + "</h3>" +
        (r ? '<p class="terv-hely__nev"><a href="recept.html?id=' + encodeURIComponent(r.id) + '">' + I.esc(r.nev) + "</a></p>" +
             '<p class="terv-hely__adat">' + r.tapertek.kcal + " kcal · " + r.tapertek.feherje + " g fehérje · " + I.esc(I.idoSzoveg(I.osszIdo(r))) + "</p>"
           : '<p class="terv-hely__adat">Válassz receptet!</p>') +
        '<div class="valaszto"><label for="terv-' + e.id + '" class="sr-only">' + I.esc(e.nev) + " receptje</label>" +
          '<select id="terv-' + e.id + '" data-etkezes="' + e.id + '">' + opciok(e.id) + "</select></div>" +
      "</div></article>";
  }

  function osszegHTML() {
    var v = ETKEZESEK.map(function (e) { return terv[e.id] ? I.recept(terv[e.id]) : null; }).filter(Boolean);
    if (!v.length) return '<p class="tervezo__ures">Még nincs kiválasztott étel. Válassz legalább egyet, vagy kérj egy véletlen napot.</p>';
    var o = { kcal: 0, feherje: 0, szenhidrat: 0, zsir: 0, rost: 0 };
    v.forEach(function (r) { for (var k in o) o[k] += r.tapertek[k]; });
    function sor(nev, kulcs, egyseg, osztaly) {
      var sz = Math.round(o[kulcs] / REF[kulcs] * 100);
      return '<li class="makro makro--' + osztaly + '"><div class="makro__sor"><span class="makro__nev">' + nev + "</span>" +
        '<span class="makro__ertek">' + o[kulcs] + " " + egyseg + "<small>" + sz + "% RBÉ</small></span></div>" +
        '<div class="makro__savh" aria-hidden="true"><div class="makro__sav" style="width:' + Math.min(sz, 100) + '%"></div></div></li>';
    }
    return '<p class="tervezo__kcal"><strong>' + o.kcal + "</strong> kcal <span>/ nap, 1 főre (" + v.length + " étel)</span></p>" +
      '<ul class="makrok">' +
        sor("Energia", "kcal", "kcal", "kcal") +
        sor("Fehérje", "feherje", "g", "feherje") +
        sor("Szénhidrát", "szenhidrat", "g", "szenhidrat") +
        sor("Zsír", "zsir", "g", "zsir") +
        '<li class="makro makro--rost"><div class="makro__sor"><span class="makro__nev">Rost</span><span class="makro__ertek">' + o.rost + " g</span></div></li>" +
      "</ul>" +
      '<p class="tervezo__megj">Becsült értékek, 1 adag/étel. RBÉ = referencia-beviteli érték egy átlagos felnőttre (2000 kcal). A tényleges szükséglet életkortól, nemtől és mozgástól függ.</p>';
  }

  function rajzol() {
    hely.innerHTML = ETKEZESEK.map(helyHTML).join("");
    document.getElementById("terv-osszeg").innerHTML = osszegHTML();
    document.getElementById("terv-fo").textContent = terv.fo + " fő";
    document.getElementById("terv-fo-minusz").disabled = terv.fo <= 1;
    document.getElementById("terv-fo-plusz").disabled = terv.fo >= 20;
    var ids = ETKEZESEK.map(function (e) { return terv[e.id]; }).filter(Boolean);
    var link = document.getElementById("terv-bevasarlas");
    if (ids.length) {
      link.setAttribute("href", "bevasarlolista.html?hozzaad=" + encodeURIComponent(ids.map(function (id) { return id + "." + terv.fo; }).join("~")));
      link.removeAttribute("aria-disabled");
      link.classList.remove("gomb--tiltott");
    } else {
      link.setAttribute("href", "bevasarlolista.html");
      link.setAttribute("aria-disabled", "true");
      link.classList.add("gomb--tiltott");
    }
  }

  hely.addEventListener("change", function (e) {
    var et = e.target.getAttribute("data-etkezes");
    if (!et) return;
    terv[et] = e.target.value || null;
    ment(); rajzol();
    var s = document.getElementById("terv-" + et);
    if (s) s.focus();
  });
  document.getElementById("terv-veletlen").addEventListener("click", function () {
    ETKEZESEK.forEach(function (e) {
      var l = RECEPTEK.filter(function (r) { return r.etkezes === e.id; });
      terv[e.id] = l[Math.floor(Math.random() * l.length)].id;
    });
    ment(); rajzol();
  });
  document.getElementById("terv-urit").addEventListener("click", function () {
    ETKEZESEK.forEach(function (e) { terv[e.id] = null; });
    ment(); rajzol();
  });
  document.getElementById("terv-fo-minusz").addEventListener("click", function () { terv.fo = Math.max(1, terv.fo - 1); ment(); rajzol(); });
  document.getElementById("terv-fo-plusz").addEventListener("click", function () { terv.fo = Math.min(20, terv.fo + 1); ment(); rajzol(); });
  document.getElementById("terv-bevasarlas").addEventListener("click", function (e) {
    if (this.getAttribute("aria-disabled") === "true") e.preventDefault();
  });

  rajzol();
})();
