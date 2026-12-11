// Főzés mód: teljes képernyős, lépésenkénti nézet nagy betűkkel,
// időzítőkkel és ébren tartott képernyővel (Screen Wake Lock API).
Izatlasz.FozesMod = (function () {
  "use strict";
  var I = Izatlasz;

  // --- Időtartamok kikeresése a lépés szövegéből ---
  // Pl. "8–10 percig" -> 10 perc (a felső értékkel számolunk), "1,5 perc", "30 másodpercig", "1 órán át".
  var IDO_MINTA = /(\d+(?:,\d+)?)(?:\s*[–-]\s*(\d+(?:,\d+)?))?\s*(másodperc|perc|óra|órá)/gi;
  function idotartamok(szoveg) {
    var ki = [], m, latott = {};
    IDO_MINTA.lastIndex = 0;
    while ((m = IDO_MINTA.exec(szoveg)) !== null) {
      var ertek = parseFloat((m[2] || m[1]).replace(",", "."));
      var egyseg = m[3].toLowerCase();
      var mp = egyseg === "másodperc" ? ertek : egyseg === "perc" ? ertek * 60 : ertek * 3600;
      mp = Math.round(mp);
      if (mp > 0 && mp <= 24 * 3600 && !latott[mp]) {
        latott[mp] = true;
        ki.push({ mp: mp, felirat: m[0].replace(/\s+/g, " ").replace(/órá$/i, "óra") });
      }
    }
    return ki.slice(0, 3);
  }
  function oraFormatum(mp) {
    var o = Math.floor(mp / 3600), p = Math.floor((mp % 3600) / 60), s = mp % 60;
    var ket = function (x) { return (x < 10 ? "0" : "") + x; };
    return (o ? o + ":" + ket(p) : p) + ":" + ket(s);
  }

  // --- Hangjelzés (Web Audio API, nincs szükség hangfájlra) ---
  var hang = null;
  function hangElokeszit() {
    // Hangot csak felhasználói kattintás után engednek a böngészők, ezért itt hozzuk létre
    if (hang) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) hang = new AC();
    } catch (e) { hang = null; }
  }
  function csipog() {
    if (!hang) return;
    try {
      if (hang.state === "suspended") hang.resume();
      for (var i = 0; i < 3; i++) {
        var t = hang.currentTime + i * 0.45;
        var osc = hang.createOscillator(), g = hang.createGain();
        osc.type = "sine";
        osc.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        osc.connect(g); g.connect(hang.destination);
        osc.start(t); osc.stop(t + 0.36);
      }
    } catch (e) { /* hang nélkül is működik */ }
    if (navigator.vibrate) { try { navigator.vibrate([300, 150, 300]); } catch (e) { /* nem kötelező */ } }
  }

  // --- Képernyő ébren tartása ---
  var zar = null, zarKell = false;
  function ebrenTart(allapotElem) {
    zarKell = true;
    if (!("wakeLock" in navigator)) {
      allapotElem.textContent = "A böngésződ nem tudja ébren tartani a képernyőt, ezért az elsötétülhet.";
      return;
    }
    navigator.wakeLock.request("screen").then(function (z) {
      zar = z;
      allapotElem.textContent = "A képernyő ébren marad, amíg a főzés mód nyitva van.";
      z.addEventListener("release", function () { zar = null; });
    }).catch(function () {
      allapotElem.textContent = "A képernyő ébren tartása most nem érhető el (pl. energiatakarékos mód).";
    });
  }
  function ebrenEngedd() {
    zarKell = false;
    if (zar) { zar.release().catch(function () {}); zar = null; }
  }
  // Másik lapra váltáskor a böngésző elengedi a zárat; visszatéréskor újra kérjük
  document.addEventListener("visibilitychange", function () {
    var a = document.getElementById("fozes-ebren");
    if (zarKell && !zar && document.visibilityState === "visible" && a) ebrenTart(a);
  });

  // --- A nézet ---
  var elozoFokusz = null;

  function indit(r) {
    if (document.getElementById("fozes")) return;
    elozoFokusz = document.activeElement;
    hangElokeszit();
    var lepes = 0;
    var idozitok = []; // { mp, maradt, fut, felirat, lepes, id }
    var idozitoSorszam = 0;
    var ora = null;

    var d = document.createElement("div");
    d.id = "fozes";
    d.className = "fozes";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-labelledby", "fozes-cim");
    d.innerHTML =
      '<div class="fozes__fej">' +
        '<div><span class="fozes__recept" id="fozes-cim">' + I.esc(r.nev) + "</span>" +
        '<span class="fozes__hol" id="fozes-hol" aria-live="polite"></span></div>' +
        '<div class="fozes__gombok">' +
          '<button type="button" class="gomb gomb--masod gomb--kicsi" id="fozes-hv" aria-expanded="false" aria-controls="fozes-hozzavalok">Hozzávalók</button>' +
          '<button type="button" class="gomb gomb--masod gomb--kicsi" id="fozes-zar">Bezárás <span class="fozes__bill">Esc</span></button>' +
        "</div>" +
      "</div>" +
      '<div class="fozes__sav" aria-hidden="true"><div class="fozes__sav-belso" id="fozes-sav"></div></div>' +
      '<div class="fozes__idozitok" id="fozes-idozitok" aria-live="polite"></div>' +
      '<div class="fozes__torzs" id="fozes-torzs">' +
        '<p class="fozes__szam" id="fozes-szam"></p>' +
        '<p class="fozes__szoveg" id="fozes-szoveg"></p>' +
        '<div class="fozes__inditok" id="fozes-inditok"></div>' +
      "</div>" +
      '<aside class="fozes__hozzavalok" id="fozes-hozzavalok" hidden aria-label="Hozzávalók"></aside>' +
      '<div class="fozes__lab">' +
        '<button type="button" class="gomb gomb--masod fozes__nav" id="fozes-vissza"><span aria-hidden="true">←</span> Előző</button>' +
        '<p class="fozes__tipp" id="fozes-ebren"></p>' +
        '<button type="button" class="gomb gomb--fo fozes__nav" id="fozes-elore">Következő <span aria-hidden="true">→</span></button>' +
      "</div>";
    document.body.appendChild(d);
    document.documentElement.classList.add("fozes-nyitva");

    var el = function (id) { return document.getElementById(id); };

    // Teljes képernyő, ha a böngésző engedi (ha nem, a nézet akkor is kitölti az ablakot)
    try {
      if (d.requestFullscreen) d.requestFullscreen().catch(function () {});
      else if (d.webkitRequestFullscreen) d.webkitRequestFullscreen();
    } catch (e) { /* nem kötelező */ }
    ebrenTart(el("fozes-ebren"));

    function hozzavalokFrissit() {
      // Az aktuális (adagváltóval átszámolt) mennyiségeket vesszük át a receptoldalról
      var forras = document.querySelector(".hozzavalok");
      var adag = document.getElementById("adag-kiiras");
      el("fozes-hozzavalok").innerHTML =
        '<div class="fozes__hv-fej"><h2 class="fozes__alcim">Hozzávalók' + (adag ? " <small>(" + I.esc(adag.textContent) + ")</small>" : "") + "</h2>" +
        '<button type="button" class="idozito__gomb" id="fozes-hv-zar" aria-label="Hozzávalók bezárása">✕</button></div>' +
        '<ul class="fozes__hv-lista">' + Array.prototype.map.call(forras.children, function (li) {
          if (li.classList.contains("hozzavalok__csoport")) return '<li class="fozes__hv-csoport">' + I.esc(li.textContent) + "</li>";
          var kesz = li.querySelector("input") && li.querySelector("input").checked;
          return '<li class="' + (kesz ? "kesz" : "") + '">' + I.esc(li.textContent.trim()) + "</li>";
        }).join("") + "</ul>";
    }

    function rajzol() {
      var n = r.lepesek.length;
      el("fozes-szam").textContent = "Lépés " + (lepes + 1) + " / " + n;
      el("fozes-hol").textContent = (lepes + 1) + ". lépés a " + n + "-ből";
      el("fozes-szoveg").textContent = r.lepesek[lepes];
      el("fozes-sav").style.width = ((lepes + 1) / n * 100) + "%";
      el("fozes-vissza").disabled = lepes === 0;
      el("fozes-elore").innerHTML = lepes === n - 1 ? "Kész! <span aria-hidden=\"true\">✓</span>" : "Következő <span aria-hidden=\"true\">→</span>";
      var idok = idotartamok(r.lepesek[lepes]);
      el("fozes-inditok").innerHTML = idok.map(function (t) {
        return '<button type="button" class="gomb gomb--masod fozes__indito" data-mp="' + t.mp + '">' +
          '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>' +
          "Időzítő: " + I.esc(t.felirat) + "</button>";
      }).join("");
      // Animáció a lépésváltáskor
      var t = el("fozes-torzs");
      t.classList.remove("valt"); void t.offsetWidth; t.classList.add("valt");
    }

    function idozitokRajzol() {
      var hely = el("fozes-idozitok");
      hely.innerHTML = idozitok.map(function (z) {
        return '<div class="idozito' + (z.maradt === 0 ? " idozito--kesz" : "") + '" data-id="' + z.id + '">' +
          '<span class="idozito__nev">' + (z.lepes + 1) + ". lépés · " + I.esc(z.felirat) + "</span>" +
          '<span class="idozito__ido" role="timer">' + (z.maradt === 0 ? "Lejárt!" : oraFormatum(z.maradt)) + "</span>" +
          (z.maradt > 0 ? '<button type="button" class="idozito__gomb" data-muvelet="szunet" aria-label="' + (z.fut ? "Szünet" : "Folytatás") + '">' + (z.fut ? "❚❚" : "▶") + "</button>" : "") +
          '<button type="button" class="idozito__gomb" data-muvelet="torol" aria-label="Időzítő törlése">✕</button>' +
        "</div>";
      }).join("");
    }

    function ketyeg() {
      var valtozott = false;
      idozitok.forEach(function (z) {
        if (z.fut && z.maradt > 0) {
          z.maradt = Math.max(0, Math.round((z.cel - Date.now()) / 1000));
          valtozott = true;
          if (z.maradt === 0) { z.fut = false; csipog(); }
        }
      });
      if (valtozott) idozitokRajzol();
    }

    function lep(irany) {
      var uj = lepes + irany;
      if (uj < 0) return;
      if (uj >= r.lepesek.length) { bezar(); return; }
      lepes = uj;
      rajzol();
    }

    function bezar() {
      clearInterval(ora);
      ebrenEngedd();
      document.removeEventListener("keydown", billentyu, true);
      try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); } catch (e) { /* nem kötelező */ }
      d.remove();
      document.documentElement.classList.remove("fozes-nyitva");
      if (elozoFokusz && elozoFokusz.focus) elozoFokusz.focus();
    }

    function billentyu(e) {
      if (e.key === "Escape") { e.preventDefault(); bezar(); return; }
      // Gombon/űrlapelemen állva ne lapozzunk a szóközzel/nyilakkal
      var cel = e.target;
      var urlap = cel && (cel.tagName === "BUTTON" || cel.tagName === "INPUT");
      if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && !urlap)) { e.preventDefault(); lep(1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); lep(-1); }
      else if (e.key === "Tab") {
        // A fókusz maradjon a párbeszédablakon belül
        var f = d.querySelectorAll("button:not([disabled])");
        if (!f.length) return;
        var elso = f[0], utolso = f[f.length - 1];
        if (e.shiftKey && document.activeElement === elso) { e.preventDefault(); utolso.focus(); }
        else if (!e.shiftKey && document.activeElement === utolso) { e.preventDefault(); elso.focus(); }
      }
    }
    document.addEventListener("keydown", billentyu, true);

    // Érintés: vízszintes húzással lapozás
    var x0 = null, y0 = null;
    el("fozes-torzs").addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el("fozes-torzs").addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) lep(dx < 0 ? 1 : -1);
      x0 = null;
    });

    el("fozes-elore").addEventListener("click", function () { lep(1); });
    el("fozes-vissza").addEventListener("click", function () { lep(-1); });
    el("fozes-zar").addEventListener("click", bezar);
    function hozzavalokValt(nyit) {
      var p = el("fozes-hozzavalok");
      if (nyit) {
        hozzavalokFrissit();
        // A panel a fejléc alatt kezdődjön (telefonon a fejléc magasabb, két sorba tördel)
        p.style.top = d.querySelector(".fozes__fej").offsetHeight + "px";
        el("fozes-hv-zar").addEventListener("click", function () { hozzavalokValt(false); el("fozes-hv").focus(); });
      }
      p.hidden = !nyit;
      el("fozes-hv").setAttribute("aria-expanded", String(nyit));
    }
    el("fozes-hv").addEventListener("click", function () { hozzavalokValt(el("fozes-hozzavalok").hidden); });
    el("fozes-inditok").addEventListener("click", function (e) {
      var g = e.target.closest("[data-mp]");
      if (!g) return;
      hangElokeszit();
      var mp = +g.getAttribute("data-mp");
      idozitok.push({ id: ++idozitoSorszam, mp: mp, maradt: mp, fut: true, cel: Date.now() + mp * 1000,
        felirat: g.textContent.replace("Időzítő: ", ""), lepes: lepes });
      idozitokRajzol();
      if (!ora) ora = setInterval(ketyeg, 250);
    });
    el("fozes-idozitok").addEventListener("click", function (e) {
      var g = e.target.closest("[data-muvelet]");
      if (!g) return;
      var id = +g.closest(".idozito").getAttribute("data-id");
      var z = idozitok.filter(function (x) { return x.id === id; })[0];
      if (!z) return;
      if (g.getAttribute("data-muvelet") === "torol") idozitok = idozitok.filter(function (x) { return x !== z; });
      else if (z.fut) { z.fut = false; }
      else { z.fut = true; z.cel = Date.now() + z.maradt * 1000; }
      idozitokRajzol();
    });

    rajzol();
    el("fozes-elore").focus();
  }

  return { indit: indit, idotartamok: idotartamok };
})();
