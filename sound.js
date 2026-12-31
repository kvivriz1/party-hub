(() => {
  "use strict";

  const KEY = "partyHubSoundEnabled";
  let context = null;
  let enabled = true;

  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "off") enabled = false;
  } catch (_) {}

  function audioContext() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return null;
    if (!context) context = new Audio();
    if (context.state === "suspended") context.resume().catch(() => {});
    return context;
  }

  function tone(frequency, start, duration, type, volume) {
    const ctx = audioContext();
    if (!ctx) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type || "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume || 0.035), start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.025);
  }

  const patterns = {
    click: [[620, 0, 0.055, "sine", 0.018]],
    move: [[430, 0, 0.045, "triangle", 0.026], [570, 0.055, 0.06, "triangle", 0.023]],
    dice: [[240, 0, 0.07, "square", 0.018], [390, 0.075, 0.07, "square", 0.018], [590, 0.15, 0.11, "triangle", 0.025]],
    reveal: [[520, 0, 0.09, "sine", 0.03], [720, 0.09, 0.13, "sine", 0.028]],
    success: [[520, 0, 0.12, "sine", 0.03], [660, 0.12, 0.12, "sine", 0.03], [790, 0.24, 0.2, "sine", 0.035]],
    warning: [[420, 0, 0.12, "triangle", 0.025], [310, 0.15, 0.16, "triangle", 0.022]],
    timer: [[880, 0, 0.06, "sine", 0.02]],
    "wolf-unlock": [[480, 0, 0.055, "sine", 0.004]],
    "wolf-turn": [
      [1046, 0, 0.18, "square", 0.38],
      [784, 0.23, 0.22, "triangle", 0.42],
      [1046, 0.57, 0.18, "square", 0.38],
      [784, 0.81, 0.24, "triangle", 0.42]
    ],
    "wolf-night-end": [
      [523, 0, 0.18, "triangle", 0.2],
      [659, 0.2, 0.18, "triangle", 0.22],
      [784, 0.4, 0.32, "triangle", 0.24]
    ]
  };

  function play(name) {
    if (!enabled) return;
    const pattern = patterns[name] || patterns.click;
    const ctx = audioContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.01;
    pattern.forEach(([frequency, delay, duration, type, volume]) =>
      tone(frequency, now + delay, duration, type, volume)
    );
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    try { localStorage.setItem(KEY, enabled ? "on" : "off"); } catch (_) {}
    document.querySelectorAll("[data-sound-toggle]").forEach((button) => {
      button.setAttribute("aria-pressed", enabled ? "true" : "false");
      button.textContent = enabled ? "♫ Som" : "♩ Som";
      button.classList.toggle("sound-is-off", !enabled);
    });
    if (enabled) play("success");
  }

  window.partyHubSound = play;
  window.partyHubSound.setEnabled = setEnabled;
  window.partyHubSound.isEnabled = () => enabled;

  document.addEventListener("DOMContentLoaded", () => setEnabled(enabled));

  document.addEventListener("click", (event) => {
    const toggle = event.target.closest("[data-sound-toggle]");
    if (toggle) {
      setEnabled(!enabled);
      return;
    }
    const button = event.target.closest("button");
    if (!button || button.disabled || button.closest(".rules-tabs")) return;
    if (button.matches(
      ".detective-direction-button,[data-step],.detective-enter-room,.detective-exit-control,.naval-target-cell," +
      '[data-detective-action="roll"],[data-detective-action="accuse-confirm"],' +
      '[data-who-action="correct"],[data-who-action="skip"],#stop-answer-form button'
    )) return;
    play("click");
  }, true);
})();