(() => {
  "use strict";

  const ids = [
    "impostor-overlay", "sync-game-overlay", "detective-game-overlay",
    "mime-game-overlay", "stop-game-overlay", "whoami-game-overlay",
    "battleship-game-overlay", "ito-game-overlay", "spyfall-game-overlay",
    "justone-game-overlay", "wavelength-game-overlay", "fivesecond-game-overlay",
    "twotruths-game-overlay", "mostlikely-game-overlay", "roulette-game-overlay",
    "dicerace-game-overlay", "resistance-game-overlay", "werewolf-game-overlay"
  ];
  const baseScreens = [
    "#setup-screen", "#lobby-screen", "#ranking-screen", "#rules-screen"
  ];

  function hideOverlays(exceptId) {
    ids.forEach((id) => {
      if (id === exceptId) return;
      const element = document.getElementById(id);
      if (element) element.classList.add("hidden");
    });
  }

  function showOverlay(id, html, actionAttribute, handler, className) {
    const app = document.getElementById("app");
    if (app) app.classList.add("hidden");
    baseScreens.forEach((selector) => {
      const element = document.querySelector(selector);
      if (element) element.classList.add("hidden");
    });
    hideOverlays(id);

    let overlay = document.getElementById(id);
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = id;
      overlay.className = "sub-screen impostor-overlay hidden " + (className || "");
      document.body.append(overlay);
    }
    overlay.className = "sub-screen impostor-overlay " + (className || "");
    overlay.classList.remove("hidden");
    overlay.innerHTML = '<div class="sub-screen-inner party-game-stage">' + html + "</div>";

    if (actionAttribute && typeof handler === "function") {
      overlay.querySelectorAll("[" + actionAttribute + "]").forEach((button) => {
        button.addEventListener("click", handler);
      });
    }

    ["#ranking-open", "#rules-open"].forEach((selector) => {
      const button = document.querySelector(selector);
      if (button) button.classList.add("hidden");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    return overlay;
  }

  function home() {
    hideOverlays();
    baseScreens.forEach((selector) => {
      const element = document.querySelector(selector);
      if (element) element.classList.add("hidden");
    });
    const app = document.getElementById("app");
    if (app) app.classList.remove("hidden");
    ["#ranking-open", "#rules-open"].forEach((selector) => {
      const button = document.querySelector(selector);
      if (button) button.classList.remove("hidden");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function shuffle(items) {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [result[index], result[swap]] = [result[swap], result[index]];
    }
    return result;
  }

  function normalize(value) {
    return String(value || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim().replace(/\s+/g, " ");
  }

  function escape(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function sound(name) {
    if (window.partyHubSound) window.partyHubSound(name || "click");
  }

  function award(names) {
    const scores = window.partyHubVisitWins || (window.partyHubVisitWins = Object.create(null));
    (Array.isArray(names) ? names : [names]).filter(Boolean).forEach((name) => {
      scores[name] = (scores[name] || 0) + 1;
    });
  }

  function formatTime(value) {
    const seconds = Math.max(0, Math.floor(value));
    return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" +
      String(seconds % 60).padStart(2, "0");
  }

  window.partyHubVisitWins = window.partyHubVisitWins || Object.create(null);
  window.partyHubGameUI = Object.freeze({
    ids: Object.freeze(ids.slice()),
    show: showOverlay,
    home,
    hideOverlays,
    shuffle,
    normalize,
    escape,
    sound,
    award,
    formatTime
  });
})();