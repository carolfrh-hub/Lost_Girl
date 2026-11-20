/* ==========================================================================
   LOST GIRL — MOTOR DE TERROR PSICOLÓGICO (4ª PARED, AFK, GASLIGHTING, F12)
   ========================================================================== */
(function () {
  "use strict";

  const ORIGINAL_TITLE = document.title || "☹︎⚐︎💧︎❄︎ ☝︎✋︎☼︎☹︎";

  function isReducedMotion() {
    return (
      document.body && document.body.classList.contains("reduce-motion")
    ) || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* ---------- SÍNTESIS DE AUDIO SUTIL (WEB AUDIO API) ---------- */
  let horrorAudioCtx = null;
  function getAudioCtx() {
    if (!horrorAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) horrorAudioCtx = new AC();
    }
    if (horrorAudioCtx && horrorAudioCtx.state === "suspended") {
      horrorAudioCtx.resume().catch(() => {});
    }
    return horrorAudioCtx;
  }

  // Micro-chasquido de estática al volver a la pestaña o al mover el ratón tras AFK
  function playStaticSnap(durationSec, gainPeak) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const dur = durationSec || 0.09;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1800;
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainPeak || 0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch (e) {}
  }

  // Respiración/zumbido grave tenue durante acecho AFK
  let afkDrone = null;
  function startAfkBreath() {
    if (afkDrone) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const masterGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.value = 54;

      lfo.type = "sine";
      lfo.frequency.value = 0.28; // ritmo lento de respiración
      lfoGain.gain.value = 0.018;

      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.025, ctx.currentTime + 4);

      lfo.connect(lfoGain);
      lfoGain.connect(masterGain.gain);
      osc.connect(masterGain);
      masterGain.connect(ctx.destination);

      osc.start();
      lfo.start();
      afkDrone = { osc, lfo, masterGain, ctx };
    } catch (e) {}
  }

  function stopAfkBreath() {
    if (!afkDrone) return;
    try {
      const { osc, lfo, masterGain, ctx } = afkDrone;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      setTimeout(() => {
        try { osc.stop(); lfo.stop(); } catch (e) {}
      }, 60);
    } catch (e) {}
    afkDrone = null;
  }

  /* ==========================================================================
     1. EVENTOS DE PESTAÑA (visibilitychange)
     ========================================================================== */
  const AWAY_TITLES = [
    "¿Adónde fuiste?",
    "Te estoy esperando.",
    "No mires atrás.",
    "No me dejes aquí.",
    "Ella sabe que saliste.",
    "¿Sigues ahí?"
  ];
  let awayTimer = null;
  let awayIdx = 0;

  function triggerReturnFlash() {
    if (isReducedMotion()) return;
    playStaticSnap(0.11, 0.055);
    let flash = document.getElementById("lgReturnFlash");
    if (flash) flash.remove();

    flash = document.createElement("div");
    flash.id = "lgReturnFlash";
    flash.className = "lg-return-flash";
    flash.setAttribute("aria-hidden", "true");
    flash.innerHTML = '<div class="lg-return-eyes"></div>';
    document.body.appendChild(flash);

    setTimeout(() => {
      if (flash && flash.parentNode) flash.remove();
    }, 170);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      awayIdx = Math.floor(Math.random() * AWAY_TITLES.length);
      document.title = AWAY_TITLES[awayIdx];
      clearInterval(awayTimer);
      awayTimer = setInterval(() => {
        awayIdx = (awayIdx + 1) % AWAY_TITLES.length;
        document.title = AWAY_TITLES[awayIdx];
      }, 4500);
    } else {
      clearInterval(awayTimer);
      awayTimer = null;
      document.title = ORIGINAL_TITLE;
      triggerReturnFlash();
    }
  });

  /* ==========================================================================
     2. TERROR POR INACTIVIDAD (AFK STALKING)
     ========================================================================== */
  const AFK_DELAY_MS = 32000; // 32 segundos sin actividad
  let afkTimeout = null;
  let afkActive = false;

  function ensureAfkOverlay() {
    let el = document.getElementById("lgAfkStalkOverlay");
    if (!el && document.body) {
      el = document.createElement("div");
      el.id = "lgAfkStalkOverlay";
      el.className = "lg-afk-stalk-overlay";
      el.setAttribute("aria-hidden", "true");
      el.innerHTML =
        '<div class="lg-afk-eyes"></div>' +
        '<div class="lg-afk-whisper">¿sigues despierto?</div>';
      document.body.appendChild(el);
    }
    return el;
  }

  function startAfkStalk() {
    if (isReducedMotion()) return;
    // No interferir si estamos en la intro activa o pantalla de escape easy
    if (document.documentElement.classList.contains("lg-intro-active")) return;
    if (document.getElementById("lgEasyEscapeScreen")) return;

    afkActive = true;
    const overlay = ensureAfkOverlay();
    if (overlay) {
      overlay.classList.add("active");
    }
    startAfkBreath();
  }

  function resetAfkTimer() {
    if (afkActive) {
      afkActive = false;
      const overlay = document.getElementById("lgAfkStalkOverlay");
      if (overlay) overlay.classList.remove("active");
      stopAfkBreath();
      playStaticSnap(0.07, 0.045);
    }
    clearTimeout(afkTimeout);
    afkTimeout = setTimeout(startAfkStalk, AFK_DELAY_MS);
  }

  ["mousemove", "keydown", "mousedown", "touchstart", "scroll"].forEach(evt => {
    window.addEventListener(evt, resetAfkTimer, { passive: true });
  });

  /* ==========================================================================
     3. GASLIGHTING DE INTERFAZ (MUTACIONES SUTILES EN BLOG Y ESCRITORIO)
     ========================================================================== */
  const SUB_MUTATIONS = [
    "está detrás de ti...",
    "no mires el reflejo del monitor",
    "te está observando",
    "ella recuerda tu nombre"
  ];
  const FOOT_MUTATIONS = [
    "NO VOLTEES",
    "YA TE VIO",
    "NO APAGUES LA LUZ",
    "SE ACERCA"
  ];
  const FOLDER_MUTATIONS = {
    "Memories": ["She remembers", "You forgot her", "Don't forget"],
    "Trash": ["Don't look", "It's inside", "Empty?"],
    "Notes": ["Help me", "Run", "Read faster"],
    "?": ["FIND HER", "👁", "???"]
  };

  function briefTextMutation(el, altText, durationMs) {
    if (!el || el.dataset.lgMutating === "1") return;
    const original = el.textContent;
    if (!original || original === altText) return;

    el.dataset.lgMutating = "1";
    el.classList.add("lg-gaslight-glitch");
    el.textContent = altText;

    setTimeout(() => {
      el.textContent = original;
      el.classList.remove("lg-gaslight-glitch");
      delete el.dataset.lgMutating;
    }, durationMs || 420);
  }

  function triggerRandomGaslight() {
    if (isReducedMotion() || document.hidden) return;
    if (document.documentElement.classList.contains("lg-intro-active")) return;

    // Si el escritorio retro está abierto, mutar brevemente una etiqueta de carpeta
    const desktop = document.getElementById("lgRetroDesktop");
    if (desktop) {
      const labels = Array.from(desktop.querySelectorAll(".retro-desktop-icon[data-folder] .retro-folder-label"));
      const candidates = labels.filter(l => FOLDER_MUTATIONS[l.textContent.trim()]);
      if (candidates.length) {
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        const pool = FOLDER_MUTATIONS[chosen.textContent.trim()];
        const alt = pool[Math.floor(Math.random() * pool.length)];
        briefTextMutation(chosen, alt, 1100);
      }
      return;
    }

    // Si estamos en el blog principal, mutar el subtítulo o la advertencia del footer
    const roll = Math.random();
    if (roll < 0.55) {
      const warn = document.querySelector(".lg-foot-warn");
      if (warn) {
        const alt = FOOT_MUTATIONS[Math.floor(Math.random() * FOOT_MUTATIONS.length)];
        briefTextMutation(warn, alt, 480);
      }
    } else {
      const sub = document.querySelector(".lg-header-sub");
      if (sub && sub.childNodes.length >= 2) {
        // Modificar el nodo de texto central sin destruir el prompt ni el cursor
        for (let i = 0; i < sub.childNodes.length; i++) {
          const node = sub.childNodes[i];
          if (node.nodeType === 3 && node.nodeValue.trim().length > 4) {
            if (sub.dataset.lgMutating === "1") break;
            sub.dataset.lgMutating = "1";
            const orig = node.nodeValue;
            const alt = " " + SUB_MUTATIONS[Math.floor(Math.random() * SUB_MUTATIONS.length)];
            sub.classList.add("lg-gaslight-glitch");
            node.nodeValue = alt;
            setTimeout(() => {
              node.nodeValue = orig;
              sub.classList.remove("lg-gaslight-glitch");
              delete sub.dataset.lgMutating;
            }, 460);
            break;
          }
        }
      }
    }
  }

  // Programador aleatorio de gaslighting (cada 16–32 segundos)
  function scheduleGaslight() {
    const delay = 16000 + Math.random() * 16000;
    setTimeout(() => {
      triggerRandomGaslight();
      scheduleGaslight();
    }, delay);
  }

  // También una pequeña probabilidad al hacer scroll en el blog
  let lastScrollGaslight = 0;
  window.addEventListener("scroll", () => {
    const now = Date.now();
    if (now - lastScrollGaslight < 14000) return;
    if (Math.random() < 0.22) {
      lastScrollGaslight = now;
      triggerRandomGaslight();
    }
  }, { passive: true });

  /* ==========================================================================
     4. SECRETOS PARA LA CONSOLA F12 Y CÓDIGO FUENTE
     ========================================================================== */
  function printConsoleSecrets() {
    const art =
      "      ▄▄▄▄▄▄▄      ▄▄▄▄▄▄▄\n" +
      "     █  ███  █    █  ███  █\n" +
      "      ▀▀▀▀▀▀▀      ▀▀▀▀▀▀▀\n" +
      "        [ LOST GIRL OS ]";

    console.log(
      "%c" + art,
      "color:#ffffff; background:#000000; font-family:monospace; font-size:12px; padding:6px 12px; border:1px solid #fff;"
    );
    console.log(
      "%c[SYS]: Detectado intento de depuración externa.\n" +
      "[SYS]: Por favor, aparta la mirada de la consola. Ella sabe que estás buscando en las entrañas del código.",
      "color:#ff3333; background:#000000; font-family:monospace; font-size:12px; font-weight:bold; padding:4px 8px;"
    );
    console.log(
      "%c// comandos ocultos disponibles en consola: findHer(), whoIsThere(), entry17(), wakeUp()",
      "color:#888888; font-family:monospace; font-size:11px;"
    );
  }

  window.findHer = function () {
    triggerReturnFlash();
    console.log(
      "%c[FIND HER]: No está en el código fuente. Calibra FUN = 5 antes de entrar al monitor... o revisa 202X.",
      "color:#ff2244; background:#000; font-family:monospace; font-size:13px; padding:4px 8px;"
    );
    return "Ella está más cerca de lo que crees.";
  };

  window.whoIsThere = function () {
    triggerReturnFlash();
    console.log(
      "%c[PRESENCIA]: Solo tú... y quien está leyendo esto sobre tu hombro.",
      "color:#ffffff; background:#000; font-family:monospace; font-size:13px; padding:4px 8px; border-left:3px solid #ff2244;"
    );
    return "No voltees.";
  };

  window.entry17 = function () {
    console.log(
      "%cENTRY NUMBER SEVENTEEN\nDARK DARKER YET DARKER\nTHE DARKNESS KEEPS GROWING\nTHE SHADOWS CUTTING DEEPER\nPHOTON READINGS NEGATIVE\nTHIS NEXT EXPERIMENT SEEMS VERY VERY INTERESTING...\nWHAT DO YOU TWO THINK?",
      "color:#ffffff; background:#000; font-family:monospace; font-size:12px; padding:8px; border:1px dashed #fff;"
    );
    return "FUN 89-95";
  };

  window.wakeUp = function () {
    playStaticSnap(0.18, 0.08);
    triggerReturnFlash();
    console.log(
      "%c[ERROR]: You cannot wake up. This isn't a dream.",
      "color:#ff0033; background:#000; font-family:monospace; font-size:14px; font-weight:bold; padding:6px 10px;"
    );
    return "You cannot escape reality.";
  };

  // Inicializar al cargar el DOM
  document.addEventListener("DOMContentLoaded", () => {
    printConsoleSecrets();
    resetAfkTimer();
    scheduleGaslight();
  });
})();
