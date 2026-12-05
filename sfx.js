// =====================================================================
//  SKETCH — SOUND EFFECTS
//  Click sounds are made on the fly with Web Audio: cards are a soft paper
//  flick, buttons a crisp mechanical switch click. Game events (hits, misses,
//  statuses, your turn...) play recorded files from sounds/ via SFX.play(name).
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

  // Gong: a soft mallet thump, then a deep metallic tone made of a low note
  // plus slightly out-of-tune overtones, ringing out over a couple of seconds.
  function gongSound() {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime, base = 98;
    // Louder than the other sounds, so you notice it's on you. A compressor keeps it from clipping.
    const out = a.createDynamicsCompressor();
    out.threshold.value = -10; out.knee.value = 6; out.ratio.value = 6; out.attack.value = 0.003; out.release.value = 0.25;
    const boost = a.createGain(); boost.gain.value = 2.2;
    out.connect(boost).connect(master);
    burst(a, t, "lowpass", 260, 0.7, 0.6, 0.06);                // mallet thump
    const partials = [[1, 0.5, 2.6], [1.47, 0.28, 2.0], [2.09, 0.2, 1.6], [2.76, 0.12, 1.2], [3.9, 0.07, 0.8], [5.4, 0.04, 0.5]];
    for (const [ratio, level, len] of partials) {
      const o = a.createOscillator(); o.type = "sine";
      const f0 = base * ratio;
      o.frequency.setValueAtTime(f0 * 1.012, t);                  // a slight pitch drop as it settles
      o.frequency.exponentialRampToValueAtTime(f0, t + 0.4);
      const lfo = a.createOscillator(), lg = a.createGain();      // gentle shimmer
      lfo.frequency.value = 3 + ratio; lg.gain.value = f0 * 0.004;
      lfo.connect(lg).connect(o.frequency);
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(level * 0.9, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(out);
      o.start(t); o.stop(t + len + 0.05); lfo.start(t); lfo.stop(t + len + 0.05);
    }
  }

  // Apocalypse siren: a deep, slow air-raid wail with a sub-bass layer and a low rumble.
  function sirenSound() {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime, len = 5.2;
    const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; lp.Q.value = 2;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.26, t + 0.8);
    g.gain.setValueAtTime(0.26, t + len - 1.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    lp.connect(g).connect(master);
    // the wail (two slightly detuned saws) plus a sine an octave below
    for (const [type, mult, detune] of [["sawtooth", 1, 0], ["sawtooth", 1, 9], ["sine", 0.5, 0]]) {
      const o = a.createOscillator(); o.type = type; o.detune.value = detune;
      const f = (hz) => hz * mult;
      o.frequency.setValueAtTime(f(150), t);
      o.frequency.linearRampToValueAtTime(f(400), t + 1.5);   // slowly up
      o.frequency.linearRampToValueAtTime(f(180), t + 2.9);   // down
      o.frequency.linearRampToValueAtTime(f(400), t + 4.2);   // up again
      o.frequency.linearRampToValueAtTime(f(120), t + len);   // sinking away
      const og = a.createGain(); og.gain.value = type === "sine" ? 1.4 : 1;
      o.connect(og).connect(lp); o.start(t); o.stop(t + len + 0.05);
    }
    // low rumble underneath
    const src = a.createBufferSource(); src.buffer = noise; src.loop = true;
    const rl = a.createBiquadFilter(); rl.type = "lowpass"; rl.frequency.value = 120;
    const rg = a.createGain();
    rg.gain.setValueAtTime(0.0001, t);
    rg.gain.exponentialRampToValueAtTime(0.5, t + 1);
    rg.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(rl).connect(rg).connect(master);
    src.start(t); src.stop(t + len + 0.05);
  }

  // Evil laugh: "mwa-ha-ha-ha", deep vocal-ish bursts that slide down in pitch.
  function laughSound() {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t0 = a.currentTime;
    const syll = [[0, 0.32, 150, 120], [0.42, 0.17, 165, 140], [0.66, 0.17, 150, 128], [0.9, 0.17, 138, 116], [1.14, 0.3, 125, 92]];
    for (const [at, len, f1, f2] of syll) {
      const t = t0 + at;
      const o = a.createOscillator(); o.type = "sawtooth";
      o.frequency.setValueAtTime(f1, t);
      o.frequency.exponentialRampToValueAtTime(f2, t + len);
      const vib = a.createOscillator(), vg = a.createGain(); vib.frequency.value = 7; vg.gain.value = 4;
      vib.connect(vg).connect(o.frequency);
      // two "mouth" formants make it sound like a voice saying "ha"
      const out = a.createGain();
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(0.3, t + 0.03);
      out.gain.exponentialRampToValueAtTime(0.0001, t + len);
      for (const [fq, q, lv] of [[750, 5, 1], [1150, 6, 0.6], [2400, 8, 0.25]]) {
        const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = fq; bp.Q.value = q;
        const lg = a.createGain(); lg.gain.value = lv;
        o.connect(bp).connect(lg).connect(out);
      }
      out.connect(master);
      o.start(t); o.stop(t + len + 0.05); vib.start(t); vib.stop(t + len + 0.05);
      burst(a, t, "highpass", 1800, 0.7, 0.05, 0.05); // breathy "h"
    }
  }

  // One listener for the whole page decides which sound fits the click.
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (t.closest(".btn, #navbar a, #footer a, .win-title .x, #stage-left.armed")) return buttonSound();
    const card = t.closest(".card");
    if (card && !card.closest("#stage-body")) return cardSound(card.classList.contains("disabled") ? 0.45 : 1);
    if (t.closest(".player.targetable")) return play("target");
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

  // Eerie sigh: a high, breathy, ghostly voice sliding down and fading away (a Dream disguise falls).
  function sighSound() {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime, len = 1.6;
    const out = a.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.32, t + 0.25);
    out.gain.exponentialRampToValueAtTime(0.0001, t + len);
    out.connect(master);
    // two slightly detuned voices sliding down, with a slow wobble
    for (const det of [0, 7]) {
      const o = a.createOscillator(); o.type = "triangle";
      o.frequency.setValueAtTime(1500 + det, t);
      o.frequency.exponentialRampToValueAtTime(980 + det, t + 0.35);
      o.frequency.exponentialRampToValueAtTime(620 + det, t + len);
      const vib = a.createOscillator(), vg = a.createGain(); vib.frequency.value = 5.5; vg.gain.value = 14;
      vib.connect(vg).connect(o.frequency);
      const g = a.createGain(); g.gain.value = 0.5;
      o.connect(g).connect(out);
      o.start(t); o.stop(t + len + 0.05); vib.start(t); vib.stop(t + len + 0.05);
    }
    // breath: airy noise through a band that follows the voice down
    const src = a.createBufferSource(); src.buffer = noise; src.loop = true;
    const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 3;
    bp.frequency.setValueAtTime(3200, t);
    bp.frequency.exponentialRampToValueAtTime(1300, t + len);
    const ng = a.createGain(); ng.gain.value = 0.35;
    src.connect(bp).connect(ng).connect(out);
    src.start(t); src.stop(t + len + 0.05);
  }

  // Reflect: a bright glassy mirror "ting", with a quick whoosh flying back the other way.
  function reflectSound() {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime;
    // whoosh: noise sweeping down (the attack being thrown back)
    const src = a.createBufferSource(); src.buffer = noise;
    const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(5200, t); bp.frequency.exponentialRampToValueAtTime(900, t + 0.28);
    const ng = a.createGain();
    ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.22, t + 0.03); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    src.connect(bp).connect(ng).connect(master); src.start(t, Math.random() * 0.2); src.stop(t + 0.32);
    // glass ting: a few bell-like partials, slightly detuned so it shimmers
    for (const [f, lv, len] of [[1760, 0.22, 0.9], [2637, 0.14, 0.7], [3951, 0.09, 0.5], [1766, 0.12, 0.9]]) {
      const o = a.createOscillator(); o.type = "sine"; o.frequency.value = f;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(lv, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.05);
    }
  }

  // Bounce: a springy, rubbery "boing" that wobbles as it settles.
  function bounceSound() {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime, len = 0.6;
    const o = a.createOscillator(); o.type = "triangle";
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(520, t + 0.08);
    o.frequency.exponentialRampToValueAtTime(330, t + len);
    const wob = a.createOscillator(), wg = a.createGain();   // the spring wobble, dying away
    wob.frequency.value = 14; wg.gain.setValueAtTime(70, t); wg.gain.exponentialRampToValueAtTime(2, t + len);
    wob.connect(wg).connect(o.frequency);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.05); wob.start(t); wob.stop(t + len + 0.05);
    burst(a, t, "lowpass", 220, 0.8, 0.3, 0.05); // rubbery thump as it hits
  }

  // A %-attack lands: a short, punchy thud with a bright snap on top.
  function landSound() {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime;
    const o = a.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.14);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.2);
    burst(a, t, "bandpass", 2400, 1.2, 0.35, 0.05);  // snap
    burst(a, t, "lowpass", 400, 0.7, 0.3, 0.08);     // body
  }
  // A %-attack misses: an airy swish passing by with nothing to hit.
  function whiffSound() {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime, len = 0.42;
    const src = a.createBufferSource(); src.buffer = noise;
    const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2.2;
    bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(2600, t + len * 0.45); bp.frequency.exponentialRampToValueAtTime(900, t + len);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.28, t + len * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp).connect(g).connect(master); src.start(t, Math.random() * 0.05); src.stop(t + len + 0.02);
  }

  // Dark K.O.: a deep, dissonant drone that sinks lower, two slow heartbeats, and a cold whisper of air.
  function darkSound() {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime, len = 2.6;
    const out = a.createGain();
    out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.5, t + 0.6); out.gain.setValueAtTime(0.5, t + 1.6); out.gain.exponentialRampToValueAtTime(0.0001, t + len);
    const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
    lp.connect(out).connect(master);
    // drone: a low note and a sour tritone above it, both sliding down
    for (const [f, type, lv] of [[55, "sawtooth", 0.35], [77.8, "sawtooth", 0.22], [110.5, "triangle", 0.25], [41, "sine", 0.5]]) {
      const o = a.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + len);
      const g = a.createGain(); g.gain.value = lv;
      o.connect(g).connect(lp); o.start(t); o.stop(t + len + 0.05);
    }
    // two slow heartbeats
    for (const hb of [0.5, 1.35]) {
      const o = a.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(70, t + hb); o.frequency.exponentialRampToValueAtTime(38, t + hb + 0.18);
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t + hb); g.gain.exponentialRampToValueAtTime(0.6, t + hb + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + hb + 0.22);
      o.connect(g).connect(master); o.start(t + hb); o.stop(t + hb + 0.25);
    }
    // a cold whisper: breathy noise swelling in and out
    const src = a.createBufferSource(); src.buffer = noise; src.loop = true;
    const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 4; bp.frequency.setValueAtTime(1800, t); bp.frequency.exponentialRampToValueAtTime(600, t + len);
    const wg = a.createGain(); wg.gain.setValueAtTime(0.0001, t); wg.gain.exponentialRampToValueAtTime(0.12, t + 1.2); wg.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp).connect(wg).connect(master); src.start(t); src.stop(t + len + 0.05);
  }

  // ---- Recorded sounds (sounds/<name>.mp3) ----
  // Each is loaded once; playing clones it so the same sound can overlap itself.
  const FILES = [
    "alert", "bounce", "card_draw", "countdown_timer", "damage_dark", "debuff_add", "debuff_remove",
    "defense_with_downside", "disease_proc", "disease_worsen", "dream_illusion", "dying_attack", "dying_sound",
    "exchange", "full_block_sound", "gain_hp", "game_win", "guardian_dies", "guardian_spawn", "hit",
    "item_remove_or_random_target_through_fog", "losing_money", "miss", "mp_gain", "no_effect", "reflect",
    "revive", "seizure", "something_random_happens", "taking_damage", "target", "your_turn_alert",
  ];
  const clips = {};
  for (const n of FILES) {
    try { const a = new Audio("sounds/" + n + ".mp3"); a.preload = "auto"; clips[n] = a; } catch (e) { /* no audio support */ }
  }
  // Play a recorded sound by name (level 0..1 on top of the volume slider).
  function play(name, level = 1) {
    if (volume <= 0 || !clips[name]) return;
    try {
      const a = clips[name].cloneNode();
      a.volume = Math.min(1, Math.max(0, volume * level));
      const p = a.play();
      if (p && p.catch) p.catch(() => {}); // blocked before the first click: just stay quiet
    } catch (e) { /* ignore */ }
  }

  // BOMBA: a sharp crack, a huge low thump dropping in pitch, and a long rumbling roar that fades out.
  function boomSound() {
    if (volume <= 0) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime;
    burst(a, t, "highpass", 900, 0.7, 1.0, 0.05);                 // the crack
    // the thump
    const o = a.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(28, t + 0.9);
    const og = a.createGain();
    og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(1.0, t + 0.02);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    o.connect(og).connect(master); o.start(t); o.stop(t + 1.25);
    // the roar: looping noise through a lowpass that closes down
    const src = a.createBufferSource(); src.buffer = noise; src.loop = true;
    const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(2400, t); lp.frequency.exponentialRampToValueAtTime(120, t + 2.6);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
    src.connect(lp).connect(g).connect(master); src.start(t); src.stop(t + 3.05);
  }

  window.SFX = { play, boomSound, cardSound, buttonSound, hitSound, gongSound, sirenSound, laughSound, sighSound, reflectSound, bounceSound, landSound, whiffSound, darkSound, setVolume };
})();
