// Világos/sötét téma beállítása a <head>-ben, még a rajzolás előtt,
// hogy sötét módban ne villanjon fel a világos oldal.
(function () {
  var tema = null;
  try {
    tema = localStorage.getItem("izatlasz-tema");
  } catch (e) {
    // Egyes böngészőkben (pl. privát mód) a localStorage tiltott; ekkor a rendszerbeállítás dönt.
  }
  if (tema !== "sotet" && tema !== "vilagos") {
    tema = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "sotet" : "vilagos";
  }
  document.documentElement.setAttribute("data-tema", tema);
})();
