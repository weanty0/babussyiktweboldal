// Közös szűrő- és rendezőpanel (kezdőoldal és nemzeti oldal).
// Étrend, kizárt allergének, kalória, fehérje, elkészítési idő, rendezés;
// a kezdőoldalon étkezés és konyha is.
Izatlasz.Szuro = (function () {
  "use strict";
  var I = Izatlasz;

  var KCAL = [
    { e: "", n: "Bármennyi" },
    { e: "0-400", n: "400 kcal alatt" },
    { e: "400-700", n: "400–700 kcal" },
    { e: "700-99999", n: "700 kcal fölött" }
  ];
  var FEHERJE = [
    { e: "", n: "Bármennyi" },
    { e: "15", n: "Legalább 15 g" },
    { e: "25", n: "Legalább 25 g" },
    { e: "35", n: "Legalább 35 g" }
  ];
  var IDO = [
    { e: "", n: "Bármennyi" },
    { e: "30", n: "30 percen belül" },
    { e: "60", n: "1 órán belül" },
    { e: "120", n: "2 órán belül" }
  ];
  var RENDEZES = [
    { e: "", n: "Alapértelmezett" },
    { e: "kcal-n", n: "Legkevesebb kcal" },
    { e: "kcal-cs", n: "Legtöbb kcal" },
    { e: "feherje", n: "Legtöbb fehérje" },
    { e: "ido", n: "Leggyorsabb" },
    { e: "nev", n: "Név (A–Z)" }
  ];

  var sorszam = 0;

  function opciok(lista) {
    return lista.map(function (o) { return '<option value="' + I.esc(o.e) + '">' + I.esc(o.n) + "</option>"; }).join("");
  }
  function valaszto(nev, cimke, lista, id) {
    return '<div class="valaszto"><label for="' + id + "-" + nev + '">' + cimke + "</label>" +
      '<select id="' + id + "-" + nev + '" name="' + nev + '">' + opciok(lista) + "</select></div>";
  }
  function pipak(nev, lista) {
    return lista.map(function (o) {
      return '<label class="pipa"><input type="checkbox" name="' + nev + '" value="' + I.esc(o.e) + '">' +
        "<span>" + I.esc(o.n) + "</span></label>";
    }).join("");
  }

  // A panel HTML-je. o.etkezes / o.nemzet: legyen-e étkezés- és konyhaválasztó.
  function panelHTML(o) {
    o = o || {};
    var id = "szuro" + (++sorszam);
    var etrend = ETREND_CIMKEK.map(function (c) { return { e: c.id, n: c.nev }; });
    var allerg = ALLERGENEK.map(function (a) { return { e: a, n: I.nagyKezdo(a) }; });
    var valasztok = "";
    if (o.etkezes) valasztok += valaszto("etkezes", "Étkezés", [{ e: "", n: "Mind" }].concat(ETKEZESEK.map(function (e) { return { e: e.id, n: e.nev }; })), id);
    if (o.nemzet) valasztok += valaszto("nemzet", "Konyha", [{ e: "", n: "Mind" }].concat(NEMZETEK.map(function (n) { return { e: n.id, n: n.nev }; })), id);
    valasztok += valaszto("kcal", "Kalória / adag", KCAL, id) +
      valaszto("feherje", "Fehérje / adag", FEHERJE, id) +
      valaszto("ido", "Idő (pihentetés nélkül)", IDO, id) +
      valaszto("rendezes", "Rendezés", RENDEZES, id);

    return '<details class="szuropanel" id="' + id + '">' +
      '<summary class="szuropanel__fej"><span class="szuropanel__cim">' +
        '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>Szűrők és rendezés</span>' +
        '<span class="szamlalo" data-aktiv hidden></span></summary>' +
      '<div class="szuropanel__torzs">' +
        '<fieldset class="szurocsoport"><legend>Étrend</legend><div class="pipak">' + pipak("etrend", etrend) + "</div></fieldset>" +
        '<fieldset class="szurocsoport"><legend>Ne tartalmazza ezt az allergént</legend><div class="pipak">' + pipak("kizart", allerg) + "</div>" +
          '<p class="szurocsoport__megj">A „tartalmazhat” jelölésű recepteket is kiszűri.</p></fieldset>' +
        '<div class="valasztok">' + valasztok + "</div>" +
        '<button type="button" class="gomb gomb--masod gomb--kicsi" data-torol>Szűrők törlése</button>' +
      "</div></details>";
  }

  function allapot(panel) {
    var a = { etrend: [], kizart: [], kcal: "", feherje: "", ido: "", rendezes: "", etkezes: "", nemzet: "" };
    panel.querySelectorAll('input[name="etrend"]:checked').forEach(function (x) { a.etrend.push(x.value); });
    panel.querySelectorAll('input[name="kizart"]:checked').forEach(function (x) { a.kizart.push(x.value); });
    panel.querySelectorAll("select").forEach(function (s) { a[s.name] = s.value; });
    return a;
  }

  function aktivDb(a) {
    return a.etrend.length + a.kizart.length +
      ["kcal", "feherje", "ido", "etkezes", "nemzet"].filter(function (k) { return a[k]; }).length;
  }

  // Szűrés és rendezés; a "lista" nem módosul
  function alkalmaz(lista, a) {
    var ki = lista.filter(function (r) {
      if (a.etkezes && r.etkezes !== a.etkezes) return false;
      if (a.nemzet && r.nemzet !== a.nemzet) return false;
      for (var i = 0; i < a.etrend.length; i++) if (r.etrend.indexOf(a.etrend[i]) === -1) return false;
      for (var j = 0; j < a.kizart.length; j++) {
        if (r.allergenek.indexOf(a.kizart[j]) !== -1 || r.allergenekLehet.indexOf(a.kizart[j]) !== -1) return false;
      }
      if (a.kcal) {
        var h = a.kcal.split("-");
        if (r.tapertek.kcal < +h[0] || r.tapertek.kcal >= +h[1]) return false;
      }
      if (a.feherje && r.tapertek.feherje < +a.feherje) return false;
      if (a.ido && I.osszIdo(r) > +a.ido) return false;
      return true;
    });
    var rend = {
      "kcal-n": function (x, y) { return x.tapertek.kcal - y.tapertek.kcal; },
      "kcal-cs": function (x, y) { return y.tapertek.kcal - x.tapertek.kcal; },
      "feherje": function (x, y) { return y.tapertek.feherje - x.tapertek.feherje; },
      "ido": function (x, y) { return I.osszIdo(x) - I.osszIdo(y); },
      "nev": function (x, y) { return x.nev.localeCompare(y.nev, "hu"); }
    }[a.rendezes];
    if (rend) {
      // Stabil rendezés: egyenlőségnél az eredeti sorrend marad
      ki = ki.map(function (r, i) { return [r, i]; })
        .sort(function (p, q) { return rend(p[0], q[0]) || p[1] - q[1]; })
        .map(function (p) { return p[0]; });
    }
    return ki;
  }

  // A panel bekötése: minden változásnál meghívja a "valtozas" függvényt az új állapottal.
  function bekot(panel, valtozas) {
    var szamlalo = panel.querySelector("[data-aktiv]");
    function frissit() {
      var a = allapot(panel);
      var db = aktivDb(a);
      szamlalo.textContent = db;
      szamlalo.hidden = db === 0;
      valtozas(a);
    }
    panel.addEventListener("change", frissit);
    panel.querySelector("[data-torol]").addEventListener("click", function () {
      panel.querySelectorAll("input[type=checkbox]").forEach(function (x) { x.checked = false; });
      panel.querySelectorAll("select").forEach(function (s) { s.selectedIndex = 0; });
      frissit();
    });
    // Nagy képernyőn alapból nyitva, telefonon összecsukva (kevesebb görgetés)
    if (window.matchMedia && window.matchMedia("(min-width: 900px)").matches) panel.open = true;
    return { frissit: frissit, allapot: function () { return allapot(panel); } };
  }

  return { panelHTML: panelHTML, alkalmaz: alkalmaz, bekot: bekot, aktivDb: aktivDb };
})();
