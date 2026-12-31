(() => {
  "use strict";
  const button = document.querySelector("#install-app");
  let installPrompt = null;

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js", { scope: "./" }).catch(() => {});
    });
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    if (button) button.classList.remove("hidden");
  });

  if (button) {
    button.addEventListener("click", async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      button.classList.add("hidden");
      if (choice && choice.outcome === "accepted") button.blur();
    });
  }

  window.addEventListener("appinstalled", () => {
    if (button) button.classList.add("hidden");
    installPrompt = null;
  });
})();