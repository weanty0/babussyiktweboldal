// Bevásárlólista: kiválasztott receptek hozzávalóinak összesítése (adagszámmal arányosan),
// az azonos hozzávalók összevonásával, kategóriákba rendezve. Az állapot a böngészőben marad.
(function () {
  "use strict";
  var I = Izatlasz;
  var hely = document.getElementById("bevasarlas");
  if (!hely) return;

  var KULCS = "izatlasz-bevasarlolista";

  // ---------------------------------------------------------
  // Hozzávalónév -> bolti név (összevonáshoz)
  // ---------------------------------------------------------
  var CEL_ELOTAG = [" a sütéshez", " a forgatáshoz", " a krémbe", " a töltelékbe", " a tetejére", " a szóráshoz",
    " a tésztába", " a tálaláshoz", " a habaráshoz", " a puhításhoz", " a tésztavízhez"];
  var JELZO = ["nagyon friss ", "nagyon érett ", "érett ", "frissen reszelt ", "frissen őrölt ", "friss ", "forró ", "kis ",
    "közepes ", "nagy ", "hideg "];
  var ALNEV = {
    "egész tojás": "tojás", "tojássárgája": "tojás",
    "extra szűz olívaolaj": "olívaolaj",
    "semleges olaj": "olaj", "olaj vagy ghí": "olaj",
    "nádcukor vagy kristálycukor": "cukor",
    "finomliszt": "liszt (finomliszt)",
    "füstölt szalonna": "füstölt szalonna",
    "kashmiri chilipor": "kashmiri chilipor",
    "parmezán": "parmezán",
    "érett avokádó": "avokádó",
    "fekete bors": "bors"
  };
  // Ezeket nem kell megvenni
  var KIHAGY = ["víz", "jéghideg víz", "langyos víz"];

  function boltiNev(nev) {
    var n = nev.toLowerCase();
    if (n.indexOf("fűszernövények") !== -1) return "friss fűszernövények (metélőhagyma, petrezselyem, tárkony, turbolya)";
    n = n.replace(/\s*\([^)]*\)/g, "");   // zárójeles megjegyzések
    n = n.split(",")[0];                  // vágási mód ("apróra vágva")
    CEL_ELOTAG.forEach(function (c) { var i = n.indexOf(c); if (i !== -1) n = n.slice(0, i); });
    n = n.replace(/\s+/g, " ").trim();
    JELZO.forEach(function (j) { if (n.indexOf(j) === 0) n = n.slice(j.length); });
    if (ALNEV[n]) n = ALNEV[n];
    return n;
  }

  // "Ízlés szerint" sorok (mennyiség nélkül): "só, frissen őrölt bors" -> só, bors
  function izlesSzerint(nev) {
    return nev.toLowerCase().replace(/ízlés szerint|a tésztavízhez|pelyhes tengeri|frissen őrölt|fehér/g, "")
      .split(",").map(function (x) { return x.replace(/\s+/g, " ").trim(); }).filter(Boolean);
  }

  // ---------------------------------------------------------
  // Mértékegységek: g/kg és ml/dl/l összevonható, a többi egységenként
  // ---------------------------------------------------------
  var ATVALT = { g: ["g", 1], kg: ["g", 1000], ml: ["ml", 1], dl: ["ml", 100], l: ["ml", 1000], tk: ["tk", 1], ek: ["tk", 3] };
  function egysegAlap(e) { return ATVALT[e] || [e, 1]; }
  function kiir(ertek, alap) {
    if (alap === "g") return ertek >= 1000 ? I.mennyiseg(ertek / 1000, "kg", 1) : I.mennyiseg(ertek, "g", 1);
    if (alap === "ml") {
      if (ertek >= 1000) return I.mennyiseg(ertek / 1000, "l", 1);
      if (ertek >= 100) return I.mennyiseg(ertek / 100, "dl", 1);
      return I.mennyiseg(ertek, "ml", 1);
    }
    // teáskanál: 3 tk felett evőkanálban (negyedekre kerekítve)
    if (alap === "tk") return ertek >= 3 ? I.mennyiseg(ertek / 3, "ek", 1) : I.mennyiseg(ertek, "tk", 1);
    // Darabra vett tételt a boltban egészben veszünk: felfelé kerekítünk (8,5 tojás -> 9)
    if (["db", "fej", "gerezd", "szelet", "doboz"].indexOf(alap) !== -1) return I.mennyiseg(Math.ceil(ertek - 0.001), alap, 1);
    return I.mennyiseg(ertek, alap, 1);
  }

  // ---------------------------------------------------------
  // Kategóriák (bolti sorrend)
  // ---------------------------------------------------------
  var KATEGORIAK = [
    { nev: "Zöldség, gyümölcs, friss fűszer", szavak: ["hagyma", "fokhagyma", "paradicsom", "zöldpaprika", "burgonya", "répa", "petrezselyem", "zeller", "cukkini", "padlizsán", "uborka", "gomba", "zöldbab", "avokádó", "ananász", "lime", "citrom", "koriander", "bazsalikom", "kapor", "rozmaring", "kakukkfű", "fűszernövények", "csili", "jalapeño", "gyömbér", "tomatillo", "retek"],
      kiveve: ["konzerv", "hámozott", "passata", "sűrített", "szárított", "chilipor", "ananászlé", "paszta", "citromlé", "koriandermag", "pirospaprika", "alaplé"] },
    { nev: "Hús és hal", szavak: ["marha", "csirke", "sertés", "szalonna", "guanciale", "jamón", "nyúl", "darált", "lazac"], kiveve: ["alaplé"] },
    { nev: "Tejtermék és tojás", szavak: ["tej", "vaj", "ghí", "sajt", "parmezán", "pecorino", "feta", "kefalotiri", "queso", "joghurt", "mascarpone", "túró", "tojás"], kiveve: ["vajbab", "kókusz"] },
    { nev: "Pékáru, tészta, gabona", szavak: ["kenyér", "bagett", "pita", "tortilla", "spagetti", "rizs", "liszt", "filotészta", "babapiskóta", "atta"] },
    { nev: "Fűszerek", szavak: ["bors", "só", "kömény", "pirospaprika", "oregánó", "fahéj", "szerecsendió", "sáfrány", "kurkuma", "garam masala", "chilipor", "koriandermag", "szegfűbors", "kardamom", "amchur", "kasuri", "vanília", "babérlevél"], kiveve: ["szódabikarbóna", "borsó", "sűrített"] },
    { nev: "Kamra és egyéb", szavak: [] }
  ];
  function kategoria(nev) {
    for (var i = 0; i < KATEGORIAK.length - 1; i++) {
      var k = KATEGORIAK[i];
      var talal = k.szavak.some(function (s) { return nev.indexOf(s) !== -1; });
      var kizar = (k.kiveve || []).some(function (s) { return nev.indexOf(s) !== -1; });
      if (talal && !kizar) return i;
    }
    return KATEGORIAK.length - 1;
  }

  // ---------------------------------------------------------
  // Állapot
  // ---------------------------------------------------------
  var allapot = { receptek: [], pipak: {}, sajat: [] };
  try {
    var t = JSON.parse(localStorage.getItem(KULCS) || "null");
    if (t && Array.isArray(t.receptek)) {
      allapot.receptek = t.receptek.filter(function (x) { return x && I.recept(x.id) && x.adag >= 1 && x.adag <= 99; })
        .map(function (x) { return { id: x.id, adag: Math.round(x.adag) }; });
      allapot.pipak = t.pipak && typeof t.pipak === "object" ? t.pipak : {};
      allapot.sajat = Array.isArray(t.sajat) ? t.sajat.filter(function (x) { return typeof x === "string"; }).slice(0, 100) : [];
    }
  } catch (e) { /* sérült adat: üres listával indulunk */ }

  function ment() {
    try { localStorage.setItem(KULCS, JSON.stringify(allapot)); } catch (e) { /* privát módban nem menthető */ }
  }
  function receptHozzaad(id, adag) {
    var r = I.recept(id);
    if (!r) return;
    adag = Math.min(Math.max(Math.round(adag || r.adag), 1), 99);
    var meglevo = allapot.receptek.filter(function (x) { return x.id === id; })[0];
    if (meglevo) meglevo.adag = adag; else allapot.receptek.push({ id: id, adag: adag });
  }

  // Más oldalról érkező receptek: bevasarlolista.html?hozzaad=olasz-ebed.4~japan-ebed.2
  var param = I.parameter("hozzaad");
  if (param) {
    param.split("~").forEach(function (d) {
      var r = d.split(".");
      receptHozzaad(r[0], parseInt(r[1], 10));
    });
    ment();
    try { history.replaceState(null, "", window.location.pathname + window.location.hash); } catch (e) { /* nem kötelező */ }
  }

  // ---------------------------------------------------------
  // Összesítés
  // ---------------------------------------------------------
  function osszesit() {
    var tetelek = {}; // bolti név -> { nev, egysegek: {alap: ertek}, mennyisegNelkul, receptek: [] }
    function tetel(nev) {
      if (!tetelek[nev]) tetelek[nev] = { nev: nev, egysegek: {}, receptek: [] };
      return tetelek[nev];
    }
    allapot.receptek.forEach(function (x) {
      var r = I.recept(x.id);
      var szorzo = x.adag / r.adag;
      r.hozzavalok.forEach(function (h) {
        if (h.csoport) return;
        if (h.m == null || h.m === "") {
          izlesSzerint(h.nev).forEach(function (n) {
            var t = tetel(n === "bors" ? "bors" : n);
            if (t.receptek.indexOf(r.nev) === -1) t.receptek.push(r.nev);
          });
          return;
        }
        var nev = boltiNev(h.nev);
        if (KIHAGY.indexOf(nev) !== -1) return;
        var t = tetel(nev);
        // A só mennyiségét nem érdemes összeadni (csipet + teáskanál), elég, hogy kell
        if (nev !== "só") {
          var a = egysegAlap(h.e);
          var ertek = h.m * szorzo * a[1];
          t.egysegek[a[0]] = (t.egysegek[a[0]] || 0) + ertek;
        }
        if (t.receptek.indexOf(r.nev) === -1) t.receptek.push(r.nev);
      });
    });
    var csoportok = KATEGORIAK.map(function (k) { return { nev: k.nev, tetelek: [] }; });
    Object.keys(tetelek).forEach(function (k) {
      var t = tetelek[k];
      t.mennyiseg = Object.keys(t.egysegek).map(function (e) { return kiir(t.egysegek[e], e); }).join(" + ");
      csoportok[kategoria(t.nev)].tetelek.push(t);
    });
    csoportok.forEach(function (c) { c.tetelek.sort(function (a, b) { return a.nev.localeCompare(b.nev, "hu"); }); });
    return csoportok.filter(function (c) { return c.tetelek.length; });
  }

  // ---------------------------------------------------------
  // Kirajzolás
  // ---------------------------------------------------------
  var recepLista = document.getElementById("bv-receptek");
  var lista = document.getElementById("bv-lista");
  var valaszto = document.getElementById("bv-valaszto");
  var kedvGomb = document.getElementById("bv-kedvencek");

  // Receptválasztó: konyhánként csoportosítva
  valaszto.innerHTML = '<option value="">Válassz receptet…</option>' + NEMZETEK.map(function (n) {
    return '<optgroup label="' + I.esc(n.cim) + '">' + I.receptekNemzetSzerint(n.id).map(function (r) {
      return '<option value="' + r.id + '">' + I.esc(r.nev) + " (" + I.esc(I.etkezesNev(r.etkezes).toLowerCase()) + ")</option>";
    }).join("") + "</optgroup>";
  }).join("");

  function kulcs(nev) { return "t:" + nev; }

  function rajzol() {
    // Kedvencek gomb
    var kedv = I.kedvencek();
    kedvGomb.disabled = kedv.length === 0;
    kedvGomb.querySelector("span").textContent = kedv.length ? "Kedvencek hozzáadása (" + kedv.length + ")" : "Nincs még kedvenced";

    // Kiválasztott receptek
    if (!allapot.receptek.length) {
      recepLista.innerHTML = '<li class="bv-ures">Még nincs recept a listán. Adj hozzá a kedvencekből vagy a választóból.</li>';
    } else {
      recepLista.innerHTML = allapot.receptek.map(function (x, i) {
        var r = I.recept(x.id), n = I.nemzet(r.nemzet);
        return '<li class="bv-recept">' +
          '<div class="bv-recept__nev"><a href="recept.html?id=' + encodeURIComponent(r.id) + '">' + I.esc(r.nev) + "</a>" +
          "<small>" + I.esc(n.nev) + " · " + I.esc(I.etkezesNev(r.etkezes)) + "</small></div>" +
          '<div class="adagolo adagolo--kicsi" role="group" aria-label="' + I.esc(r.nev) + ' adagszáma">' +
            '<button type="button" data-i="' + i + '" data-d="-1" aria-label="Kevesebb adag"' + (x.adag <= 1 ? " disabled" : "") + ">−</button>" +
            "<output>" + x.adag + " adag</output>" +
            '<button type="button" data-i="' + i + '" data-d="1" aria-label="Több adag"' + (x.adag >= 99 ? " disabled" : "") + ">+</button>" +
          "</div>" +
          '<button type="button" class="idozito__gomb" data-torol="' + i + '" aria-label="' + I.esc(r.nev) + ' eltávolítása a listáról">✕</button>' +
          "</li>";
      }).join("");
    }

    // Összesített lista
    var csoportok = osszesit();
    var sajatHTML = allapot.sajat.length ? '<section class="bv-csoport"><h3>Saját tételek</h3><ul>' +
      allapot.sajat.map(function (s, i) {
        var k = "s:" + s;
        return '<li class="bv-tetel"><label><input type="checkbox" data-pipa="' + I.esc(k) + '"' + (allapot.pipak[k] ? " checked" : "") + ">" +
          '<span class="bv-tetel__szoveg">' + I.esc(s) + "</span></label>" +
          '<button type="button" class="bv-tetel__torol" data-sajat-torol="' + i + '" aria-label="' + I.esc(s) + ' törlése">✕</button></li>';
      }).join("") + "</ul></section>" : "";

    if (!csoportok.length && !allapot.sajat.length) {
      lista.innerHTML = '<div class="ures"><h3>A lista üres</h3><p>Válassz recepteket, és itt megjelennek a hozzávalók összesítve.</p></div>';
    } else {
      var db = 0, kesz = 0;
      lista.innerHTML = csoportok.map(function (c) {
        return '<section class="bv-csoport"><h3>' + I.esc(c.nev) + "</h3><ul>" + c.tetelek.map(function (t) {
          var k = kulcs(t.nev);
          db++; if (allapot.pipak[k]) kesz++;
          return '<li class="bv-tetel"><label><input type="checkbox" data-pipa="' + I.esc(k) + '"' + (allapot.pipak[k] ? " checked" : "") + ">" +
            '<span class="bv-tetel__szoveg">' + (t.mennyiseg ? '<span class="hozzavalo__menny">' + I.esc(t.mennyiseg) + "</span> " : "") +
            I.esc(t.nev) + '<small class="bv-tetel__honnan">' + I.esc(t.receptek.join(", ")) + "</small></span></label></li>";
        }).join("") + "</ul></section>";
      }).join("") + sajatHTML;
      document.getElementById("bv-allapot").textContent = db ? kesz + " / " + db + " tétel kipipálva" : "";
    }
    if (!csoportok.length) document.getElementById("bv-allapot").textContent = "";
  }

  // ---------------------------------------------------------
  // Események
  // ---------------------------------------------------------
  document.getElementById("bv-hozzaad").addEventListener("click", function () {
    if (!valaszto.value) { valaszto.focus(); return; }
    receptHozzaad(valaszto.value);
    valaszto.value = "";
    ment(); rajzol();
  });
  kedvGomb.addEventListener("click", function () {
    I.kedvencek().forEach(function (id) {
      if (!allapot.receptek.some(function (x) { return x.id === id; })) receptHozzaad(id);
    });
    ment(); rajzol();
  });
  recepLista.addEventListener("click", function (e) {
    var g = e.target.closest("button");
    if (!g) return;
    if (g.hasAttribute("data-torol")) {
      allapot.receptek.splice(+g.getAttribute("data-torol"), 1);
    } else if (g.hasAttribute("data-d")) {
      var x = allapot.receptek[+g.getAttribute("data-i")];
      x.adag = Math.min(Math.max(x.adag + +g.getAttribute("data-d"), 1), 99);
    }
    ment(); rajzol();
    // A fókusz ne vesszen el az újrarajzoláskor
    var cel = g.hasAttribute("data-d") ? recepLista.querySelector('[data-i="' + g.getAttribute("data-i") + '"][data-d="' + g.getAttribute("data-d") + '"]') : valaszto;
    if (cel && !cel.disabled) cel.focus(); else valaszto.focus();
  });
  lista.addEventListener("change", function (e) {
    var k = e.target.getAttribute("data-pipa");
    if (!k) return;
    if (e.target.checked) allapot.pipak[k] = true; else delete allapot.pipak[k];
    ment();
    var c = lista.querySelectorAll("[data-pipa]"), kesz = lista.querySelectorAll("[data-pipa]:checked");
    document.getElementById("bv-allapot").textContent = kesz.length + " / " + c.length + " tétel kipipálva";
  });
  lista.addEventListener("click", function (e) {
    var g = e.target.closest("[data-sajat-torol]");
    if (!g) return;
    var s = allapot.sajat.splice(+g.getAttribute("data-sajat-torol"), 1)[0];
    delete allapot.pipak["s:" + s];
    ment(); rajzol();
    document.getElementById("bv-sajat-mezo").focus();
  });
  document.getElementById("bv-sajat").addEventListener("submit", function (e) {
    e.preventDefault();
    var mezo = document.getElementById("bv-sajat-mezo");
    var v = mezo.value.trim().slice(0, 80);
    if (v && allapot.sajat.indexOf(v) === -1) allapot.sajat.push(v);
    mezo.value = "";
    ment(); rajzol();
  });
  document.getElementById("bv-pipak-torol").addEventListener("click", function () {
    allapot.pipak = {};
    ment(); rajzol();
  });
  document.getElementById("bv-urit").addEventListener("click", function () {
    if (!allapot.receptek.length && !allapot.sajat.length) return;
    allapot = { receptek: [], pipak: {}, sajat: [] };
    ment(); rajzol();
  });
  document.getElementById("bv-nyomtat").addEventListener("click", function () { window.print(); });
  document.addEventListener("kedvencek-valtozott", rajzol);
  window.addEventListener("storage", function (e) {
    if (e.key === KULCS) { window.location.reload(); }
  });

  // Teszteléshez és a tervezőhöz is elérhető
  Izatlasz.Bevasarlas = { boltiNev: boltiNev, osszesit: osszesit };
  rajzol();
})();
