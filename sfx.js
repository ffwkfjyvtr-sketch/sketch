// =====================================================================
//  SKETCH — SOUND EFFECTS
//  Tiny click sounds made on the fly with Web Audio (no sound files).
//  Cards: a soft paper flick. Buttons: a crisp mechanical switch click.
//  Hits: a whip crack.
// =====================================================================
(function () {
  // Volume 0..1, set with the slider in the footer and remembered between visits.
  let volume = 0.5;
  try { const v = parseFloat(localStorage.getItem("sketch-volume")); if (!isNaN(v)) volume = Math.min(1, Math.max(0, v)); } catch (e) {}
  let ctx = null, master = null, noise = null;

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
      // Half a second of white noise, reused for every card flick.
      noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // Soft paper flick: a very short burst of filtered noise.
  function cardSound(level = 1) {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime;
    const src = a.createBufferSource(); src.buffer = noise;
    const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600 + Math.random() * 600; bp.Q.value = 0.9;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22 * level, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    src.connect(bp).connect(g).connect(master);
    src.start(t, Math.random() * 0.4); src.stop(t + 0.07);
  }

  // Tiny bright tick (part of the button click).
  function tick(a, t, freq, gain, len) {
    const src = a.createBufferSource(); src.buffer = noise;
    const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = 2.2;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp).connect(g).connect(master);
    src.start(t, Math.random() * 0.4); src.stop(t + len + 0.01);
  }

  // Mechanical switch click: a crisp "press" tick with a soft low thump,
  // then a quieter "release" tick a moment later.
  function buttonSound(level = 1) {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime;
    tick(a, t, 4200, 0.28 * level, 0.018);
    const o = a.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(110, t + 0.03);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12 * level, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + 0.04);
    tick(a, t + 0.045, 5200, 0.12 * level, 0.012);
  }

  // One short burst of filtered noise (building block for the slap).
  function burst(a, t, type, freq, q, gain, len) {
    const src = a.createBufferSource(); src.buffer = noise;
    const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(master);
    src.start(t, Math.random() * 0.4); src.stop(t + len + 0.01);
  }

  // Whip crack: a quick rising swish as the whip comes in, then a very
  // sharp, loud crack with a bright little tail and a low snap under it.
  // amount = damage taken; bigger hits are a bit louder.
  function hitSound(amount = 5) {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime;
    const level = Math.min(1, 0.7 + amount / 30); // every hit clearly audible, big ones louder
    const p = 0.9 + Math.random() * 0.2; // every crack a little different

    // swish: filtered noise sweeping upward and getting louder
    const sw = 0.07;
    const src = a.createBufferSource(); src.buffer = noise;
    const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(450 * p, t);
    bp.frequency.exponentialRampToValueAtTime(3200 * p, t + sw);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2 * level, t + sw);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sw + 0.01);
    src.connect(bp).connect(g).connect(master);
    src.start(t, Math.random() * 0.3); src.stop(t + sw + 0.02);

    // crack
    const c = t + sw;
    burst(a, c, "highpass", 1300 * p, 0.7, 1.0 * level, 0.028);        // the crack itself
    burst(a, c, "bandpass", 3600 * p, 0.9, 0.28 * level, 0.09);         // bright tail
    burst(a, c, "lowpass", 320, 0.7, 0.3 * level, 0.02);                // low snap
  }

  // One listener for the whole page decides which sound fits the click.
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (t.closest(".btn, #navbar a, #footer a, .win-title .x, #stage-left.armed")) return buttonSound();
    const card = t.closest(".card");
    if (card && !card.closest("#stage-body")) return cardSound(card.classList.contains("disabled") ? 0.45 : 1);
    if (t.closest(".player.targetable")) return cardSound(0.8);
  }, true);

  function setVolume(v) {
    volume = Math.min(1, Math.max(0, v));
    if (master) master.gain.value = volume;
    try { localStorage.setItem("sketch-volume", String(volume)); } catch (e) {}
  }

  // Footer slider: show the saved level, update while dragging, play a sample on release.
  function hookSlider() {
    const slider = document.getElementById("volume");
    if (!slider) return;
    const pct = document.getElementById("volume-pct"), icon = document.getElementById("volume-icon");
    const show = () => {
      const n = Math.round(volume * 100);
      slider.value = n; pct.textContent = n + "%";
      icon.textContent = n === 0 ? "🔇" : n < 50 ? "🔉" : "🔊";
    };
    slider.addEventListener("input", () => { setVolume(slider.value / 100); show(); });
    slider.addEventListener("change", () => cardSound());
    icon.addEventListener("click", () => { setVolume(volume > 0 ? 0 : 0.5); show(); buttonSound(); });
    show();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hookSlider);
  else hookSlider();

  window.SFX = { cardSound, buttonSound, hitSound, setVolume };
})();
