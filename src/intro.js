/* ============================================================
   LOST GIRL — INTRO & SISTEMA DE NIVELES
   ============================================================ */
(function () {
  "use strict";

  const BASE = "Recursos/Bienvenida/";
  const SRC = {
    gente: BASE + "Gente%20hablando.mp3",
    huesosLargo: BASE + "Huesos%20largo.mp3",
    huesosCorto: BASE + "Huesos%20corto.mp3",
    bienvenida: BASE + "Presentaci%C3%B3n.wav",
    nivel: BASE + "Nivel%20de%20dificultad.wav",
    coward: BASE + "Coward.wav",
    cowardPreacher: BASE + "Coward%20preacher.mp3",
    findAudios: [
      BASE + "FIND%20ME.wav",
      BASE + "FIND%20HER.wav",
      BASE + "Please%20find%20me.mp3",
      BASE + "Find%20her%20preacher.mp3"
    ],
    abandonedAudios: [
      BASE + "I%20see%20you%20preacher.mp3",
      BASE + "No%20me%20dejes.mp3",
      BASE + "Tienes%20que%20encontrarme.mp3",
      BASE + "Vuelve.mp3"
    ],
    normalAmbient: "Recursos/Sin%20usar/Revisar/Delta%20Rune%20%5BOST%5D%20-%20Man%20(Secret%20Room%20).mp3",
    ojos: BASE + "Ojos%20sin%20pupila.png",
    sonrisa: BASE + "Sonrisa.png"
  };

  // Tiempos (ms)
  const SILENCE_AFTER_BONES = 3000;
  const SILENCE_AFTER_WELCOME = 5000;
  const HARD_SMILE_DURATION = 5000;
  const REVEAL_DURATION = 2800;

  // Linternas
  const FLASHLIGHT_HARD_R = 150;
  const FLASHLIGHT_NORMAL_R = 290;

  // Ajustes de movimiento brusco
  const SHAKE_SPEED = 2.6;
  const SHAKE_WINDOW = 90;
  const SHAKE_MIN_DIST = 180;

  document.documentElement.classList.add("lg-intro-active");

  const root = document.createElement("div");
  root.id = "lgIntro";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "Introducción");
  root.innerHTML =
    '<div class="lg-backdrop"></div>' +
    '<div class="lg-spirals-wrap" id="lgSpirals"></div>' +
    '<button type="button" class="lg-skip-btn" id="lgSkipBtn" aria-label="Saltar">[ SALTAR ]</button>' +
    '<div class="lg-levels" id="lgLevels">' +
      '<button type="button" class="lg-level-btn" data-level="easy">Easy</button>' +
      '<button type="button" class="lg-level-btn" data-level="normal">Normal</button>' +
      '<button type="button" class="lg-level-btn" data-level="hard">Hard</button>' +
    '</div>' +
    '<div class="lg-flashlight" id="lgFlash"></div>' +
    '<div class="lg-shadow-eyes" id="lgShadowEyes"><img src="' + SRC.ojos + '" alt="" draggable="false" /></div>' +
    '<div class="lg-smile" id="lgSmile"><img src="' + SRC.sonrisa + '" alt="" draggable="false" /></div>' +
    '<div class="lg-eyes" id="lgEyes">' +
      '<img src="' + SRC.ojos + '" alt="" draggable="false" />' +
      '<span class="lg-pupil lg-pupil-l"></span>' +
      '<span class="lg-pupil lg-pupil-r"></span>' +
    '</div>' +
    '<div class="lg-intro-hint" id="lgHint">· · ·   haz clic   · · ·</div>';

  const mount = () => {
    document.body.appendChild(root);
    buildSpirals();
  };
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initHeroModeActions); else initHeroModeActions();

  const q = sel => root.querySelector(sel);
  new Image().src = SRC.ojos;
  new Image().src = SRC.sonrisa;

  const mk = (src, loop) => { const a = new Audio(src); a.preload = "auto"; a.loop = !!loop; return a; };
  const gente = mk(SRC.gente, true);
  const huesosLargo = mk(SRC.huesosLargo);
  const huesosCorto = mk(SRC.huesosCorto);
  const bienvenida = mk(SRC.bienvenida);
  const nivel = mk(SRC.nivel);

  let phase = "dark"; // dark -> eyes -> levels -> done | normal | hard
  let genteStarted = false;
  let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let flashR = FLASHLIGHT_HARD_R;
  let flashOffset = { x: 0, y: 0 };
  let ghostCursorEl = null;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  /* ---------- GENERADOR DE ESPIRALES CON TRAZO TORPE ---------- */
  function buildSpirals() {
    const wrap = q("#lgSpirals");
    if (!wrap) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);

    // Cantidad densa y envolvente de espirales
    const count = Math.max(75, Math.floor((w * h) / 12000));
    for (let i = 0; i < count; i++) {
      const cx = Math.random() * w;
      const cy = Math.random() * h;
      const maxR = 30 + Math.random() * 210;
      const turns = 3.0 + Math.random() * 3.5;
      const totalAngle = turns * 2 * Math.PI;
      const steps = Math.floor(turns * 26);
      const strokeW = (1.0 + Math.random() * 1.8).toFixed(1);
      const opacity = (0.22 + Math.random() * 0.58).toFixed(2);
      const angleOffset = Math.random() * Math.PI * 2;
      const dir = Math.random() < 0.5 ? 1 : -1;

      let d = "";
      for (let s = 0; s <= steps; s++) {
        const theta = (s / steps) * totalAngle;
        const r = (theta / totalAngle) * maxR;
        const a = angleOffset + dir * theta;
        const px = (cx + r * Math.cos(a)).toFixed(1);
        const py = (cy + r * Math.sin(a)).toFixed(1);
        d += (s === 0 ? "M " : " L ") + px + " " + py;
      }

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      path.setAttribute("stroke-width", strokeW);
      path.setAttribute("stroke", "rgba(255, 255, 255, " + opacity + ")");
      svg.appendChild(path);
    }
    wrap.innerHTML = "";
    wrap.appendChild(svg);
  }

  function playThen(audio, done, fallbackMs) {
    let fired = false;
    const fire = () => { if (!fired) { fired = true; done(); } };
    audio.addEventListener("ended", fire, { once: true });
    audio.play().catch(() => setTimeout(fire, 1500));
    const dur = audio.duration;
    later(fire, (isFinite(dur) && dur > 0 ? dur * 1000 : fallbackMs) + 1500);
  }

  /* ---------- 1. PANTALLA NEGRA + MURMULLO ---------- */
  function startGente() {
    if (genteStarted || phase !== "dark") return;
    gente.play().then(() => {
      genteStarted = true;
      q("#lgHint").classList.remove("show");
    }).catch(() => {
      setTimeout(() => { if (!genteStarted) q("#lgHint").classList.add("show"); }, 1800);
    });
  }
  startGente();
  ["pointerdown", "keydown", "touchstart"].forEach(ev =>
    window.addEventListener(ev, () => { if (!genteStarted) startGente(); }, { passive: true })
  );

  /* ---------- DETECCIÓN DE MOVIMIENTO BRUSCO & LINTERNA ---------- */
  const samples = [];
  function onMove(x, y) {
    pointer = { x, y };
    const now = performance.now();
    samples.push({ x, y, t: now });
    while (samples.length && now - samples[0].t > SHAKE_WINDOW) samples.shift();

    if (phase === "dark" && genteStarted && samples.length > 2) {
      let dist = 0;
      for (let i = 1; i < samples.length; i++) {
        dist += Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y);
      }
      const dt = Math.max(1, now - samples[0].t);
      if (dist >= SHAKE_MIN_DIST && dist / dt >= SHAKE_SPEED) showEyes();
    }
    if (phase !== "dark") aimPupils(x, y);
    updateFlash();
  }
  window.addEventListener("mousemove", e => onMove(e.clientX, e.clientY), { passive: true });
  window.addEventListener("touchmove", e => {
    const t = e.touches[0];
    if (t) onMove(t.clientX, t.clientY);
  }, { passive: true });

  function updateFlash() {
    const f = q("#lgFlash");
    if (!f) return;
    f.style.setProperty("--x", (pointer.x + flashOffset.x) + "px");
    f.style.setProperty("--y", (pointer.y + flashOffset.y) + "px");
    f.style.setProperty("--r", Math.max(1, flashR) + "px");
  }

  /* ---------- 2. MOVIMIENTO BRUSCO: CORTE DE GOLPE + PANTALLA NEGRA ---------- */
  function showEyes() {
    phase = "eyes";
    gente.pause();
    gente.currentTime = 0;

    // Los espirales desaparecen DE GOLPE, la pantalla queda puramente negra
    const spirals = q("#lgSpirals");
    if (spirals) spirals.remove();

    const eyes = q("#lgEyes");
    eyes.classList.add("show");
    aimPupils(pointer.x, pointer.y);
    requestAnimationFrame(() => requestAnimationFrame(() => eyes.classList.add("visible")));

    playThen(huesosLargo, () => later(playWelcome, SILENCE_AFTER_BONES), 8000);
  }

  /* ---------- 3. BIENVENIDA + 5 S DE SILENCIO ---------- */
  function playWelcome() {
    if (phase !== "eyes") return;
    playThen(bienvenida, () => later(showLevels, SILENCE_AFTER_WELCOME), 6000);
  }

  function aimPupils(x, y) {
    const eyes = q("#lgEyes");
    if (!eyes || !eyes.classList.contains("show")) return;
    const rect = eyes.getBoundingClientRect();
    const maxR = rect.width * 0.085;
    root.querySelectorAll(".lg-pupil").forEach(p => {
      const isLeft = p.classList.contains("lg-pupil-l");
      const cx = rect.left + rect.width * (isLeft ? 0.2665 : 0.691);
      const cy = rect.top + rect.height * (isLeft ? 0.569 : 0.575);
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy) || 1;
      const r = Math.min(maxR, d * 0.35);
      p.style.transform =
        "translate(-50%, -50%) translate(" + (dx / d * r).toFixed(1) + "px," + (dy / d * r).toFixed(1) + "px)";
    });
  }

  /* ---------- 4. NIVEL + BOTONES + LINTERNA ---------- */
  function showLevels() {
    if (phase !== "eyes" && phase !== "dark" && phase !== "levels") return;
    phase = "levels";
    const skipBtn = q("#lgSkipBtn");
    if (skipBtn) skipBtn.remove();
    nivel.play().catch(() => {});
    q("#lgLevels").classList.add("show");
    updateFlash();
    q("#lgFlash").classList.add("on");
  }

  /* ---------- SALTAR DIRECTO A BOTONES DE DIFICULTAD ---------- */
  function skipToLevels() {
    timers.forEach(clearTimeout);
    timers.length = 0;
    stopIntroAudio();

    const spirals = q("#lgSpirals");
    if (spirals) spirals.remove();

    const hint = q("#lgHint");
    if (hint) hint.remove();

    const eyes = q("#lgEyes");
    if (eyes) {
      eyes.classList.add("show", "visible", "lg-instant");
      aimPupils(pointer.x, pointer.y);
    }

    const levels = q("#lgLevels");
    if (levels) levels.classList.add("lg-instant");

    const flash = q("#lgFlash");
    if (flash) flash.classList.add("lg-instant");

    showLevels();
  }

  /* ---------- 5. SELECCIÓN DE DIFICULTADES ---------- */
  const pick = (a, b) => (Math.random() < 0.5 ? a : b);

  function playCoward() {
    const src = pick(SRC.coward, SRC.cowardPreacher);
    const a = new Audio(src);
    if (src === SRC.coward) {
      a.addEventListener("error", () => { a.src = SRC.cowardPreacher; a.play().catch(() => {}); }, { once: true });
    }
    a.play().catch(() => {});
  }

  function stopIntroAudio() {
    [gente, huesosLargo, bienvenida, nivel].forEach(a => a.pause());
  }

  
  /* ---------- SONIDO & ANIMACIÓN TV CRT ENCENDIÉNDOSE ---------- */
  function playCrtTurnOnSound() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      const bufLen = Math.floor(ctx.sampleRate * 0.14);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.025));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.35, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      noise.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);

      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(3200, now + 0.38);
      oGain.gain.setValueAtTime(0.12, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(oGain);
      oGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.42);
    } catch (e) {}
  }

  function playSpasmClick() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(35, now + 0.05);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {}
  }

  function triggerTvPowerOn() {
    const heroWin = document.getElementById("rooHeroWin") || document.querySelector(".win.hero");
    if (!heroWin) return;
    heroWin.classList.remove("tv-power-on", "tv-power-off");
    void heroWin.offsetWidth;
    heroWin.classList.add("tv-power-on");
    playCrtTurnOnSound();
  }

  function showHeroModePanel(level) {
    const heroWin = document.getElementById("rooHeroWin") || document.querySelector(".win.hero");
    const welcomeContent = document.getElementById("rooHeroWelcomeContent");
    const panel = document.getElementById("rooHeroModePanel");
    const menu = document.getElementById("rooHeroModeMenu");
    const tagsBox = document.getElementById("rooBlogTagsContainer") || (welcomeContent ? welcomeContent.querySelector(".warn") : null);

    if (level === "easy") {
      // En modo fácil: bienvenida visible con las etiquetas
      if (welcomeContent) welcomeContent.style.display = "block";
      if (tagsBox) tagsBox.style.display = "flex";
      if (panel) panel.style.display = "block";
      if (menu) menu.style.display = "flex";
    } else {
      // En modo normal y difícil: bienvenida oculta hasta dar clic en Leer entradas
      if (welcomeContent) welcomeContent.style.display = "none";
      if (tagsBox) tagsBox.style.display = "none";
      if (panel) panel.style.display = "block";
      if (menu) menu.style.display = "flex";
    }
  }

  function hideHeroModePanel() {
    const panel = document.getElementById("rooHeroModePanel");
    if (panel) panel.style.display = "none";
  }

  function getGhostCursor() {
    if (!ghostCursorEl) {
      ghostCursorEl = document.getElementById("lgGhostCursor");
      if (!ghostCursorEl) {
        ghostCursorEl = document.createElement("div");
        ghostCursorEl.id = "lgGhostCursor";
        ghostCursorEl.className = "lg-ghost-cursor";
        ghostCursorEl.innerHTML = '<svg viewBox="0 0 16 16"><path fill="#ff2222" d="M0 0l6 15 3-5 5 5 2-2-5-5 5-3L0 0z"/></svg>';
        document.body.appendChild(ghostCursorEl);
      }
    }
    return ghostCursorEl;
  }

  function triggerBlackout() {
    let black = document.getElementById("lgBlackoutScreen");
    if (!black) {
      black = document.createElement("div");
      black.id = "lgBlackoutScreen";
      black.className = "lg-blackout-screen";
      document.body.appendChild(black);
    }
    requestAnimationFrame(() => {
      black.classList.add("active");
    });
  }

  function regresarToLevels() {
    const heroWin = document.getElementById("rooHeroWin") || document.querySelector(".win.hero");
    if (heroWin) {
      heroWin.classList.remove("tv-power-on");
      heroWin.classList.add("tv-power-off");
    }

    if (normalAmbientAudio) {
      try { normalAmbientAudio.pause(); } catch (e) {}
    }

    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "auto" });
      if (heroWin) heroWin.classList.remove("tv-power-off");
      hideHeroModePanel();

      document.body.classList.remove("lg-hard-blackout", "lg-hide-welcome");
      document.documentElement.classList.add("lg-intro-active");

      if (!document.body.contains(root)) {
        document.body.appendChild(root);
      }
      root.style.display = "block";
      root.classList.remove("lg-normal-mode", "lg-hard-mode", "lg-chosen", "lg-leaving");

      const smile = q("#lgSmile");
      if (smile) smile.classList.remove("show", "visible");

      const eyes = q("#lgEyes");
      if (eyes) {
        eyes.classList.add("show", "visible", "lg-instant");
        aimPupils(pointer.x, pointer.y);
      }

      flashR = FLASHLIGHT_HARD_R;
      phase = "levels";
      showLevels();
    }, 380);
  }

    /* ---------- ANIMACIÓN DE ZOOM INMERSIVO A PANTALLA COMPLETA ---------- */
  function triggerFullscreenDive(onComplete) {
    playCrtTurnOnSound();
    playDiskSeekSound();

    let overlay = document.getElementById("lgFullscreenDiveOverlay");
    if (overlay) overlay.remove();

    let funVal = parseInt(sessionStorage.getItem("lostGirlFunValue"), 10);
    if (!funVal || isNaN(funVal)) {
      funVal = window.lostGirlFun || 66;
    }

    let labelHtml = "";
    if (funVal === 5) {
      labelHtml = '<div class="lg-dive-screen-label lg-dive-find-her">FIND HER</div>';
    }

    overlay = document.createElement("div");
    overlay.id = "lgFullscreenDiveOverlay";
    overlay.className = "lg-fullscreen-dive-overlay";
    overlay.innerHTML =
      '<div class="lg-dive-tunnel-grid"></div>' +
      '<div class="lg-dive-crt-flash"></div>' +
      '<div class="lg-dive-speed-lines"></div>' +
      labelHtml;

    document.body.appendChild(overlay);

    const heroWin = document.getElementById("rooHeroWin") || document.querySelector(".win.hero");
    if (heroWin) {
      heroWin.classList.remove("tv-power-on");
      heroWin.classList.add("screen-zoom-dive");
    }

    document.body.classList.add("lg-screen-diving");

    setTimeout(() => {
      if (overlay) overlay.remove();
      document.body.classList.remove("lg-screen-diving");
      if (heroWin) {
        heroWin.classList.remove("screen-zoom-dive");
      }
      if (typeof onComplete === "function") {
        onComplete();
      }
    }, 920);
  }

  function initHeroModeActions() {
    const menu = document.getElementById("rooHeroModeMenu");
    const btnBack = document.getElementById("rooBtnBack");
    const btnStart = document.getElementById("rooBtnStart");
    const btnRead = document.getElementById("rooBtnRead");

    if (btnBack) {
      btnBack.addEventListener("click", () => {
        regresarToLevels();
      });
    }

    if (btnStart) {
      btnStart.addEventListener("click", () => {
        const curLvl = sessionStorage.getItem("lostGirlDifficulty") || phase;
        if (curLvl === "easy") {
          // Nivel fácil: pantalla en negro con mensaje
          showEasyEscapeScreen();
        } else {
          // Nivel normal y difícil: animación de zoom inmersivo en TODA la pantalla
          triggerFullscreenDive(() => {
            openRetroDesktop();
          });
        }
      });
    }

    if (btnRead) {
      btnRead.addEventListener("click", () => {
        const welcomeContent = document.getElementById("rooHeroWelcomeContent");
        const tagsBox = document.getElementById("rooBlogTagsContainer") || (welcomeContent ? welcomeContent.querySelector(".warn") : null);
        if (welcomeContent) {
          const isCurrentlyHidden = (welcomeContent.style.display === "none" || !welcomeContent.style.display);
          welcomeContent.style.display = isCurrentlyHidden ? "block" : "none";
          if (tagsBox) tagsBox.style.display = isCurrentlyHidden ? "flex" : "none";
          if (isCurrentlyHidden) {
            welcomeContent.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      });
    }

    const btnConfig = document.getElementById("rooBtnConfig");
    const configModal = document.getElementById("rooConfigModal");
    const configClose = document.getElementById("rooConfigClose");

    if (btnConfig && configModal) {
      btnConfig.addEventListener("click", () => {
        configModal.style.display = "flex";
        if (window.Sfx && typeof window.Sfx.beep === "function") window.Sfx.beep(540, 0.05);
      });
    }
    if (configClose && configModal) {
      configClose.addEventListener("click", () => {
        configModal.style.display = "none";
        if (window.Sfx && typeof window.Sfx.click === "function") window.Sfx.click();
      });
      configModal.addEventListener("click", (e) => {
        if (e.target === configModal) {
          configModal.style.display = "none";
          if (window.Sfx && typeof window.Sfx.click === "function") window.Sfx.click();
        }
      });
    }

    if (confirmNo) {
      confirmNo.addEventListener("click", () => {
        if (confirmBox) confirmBox.style.display = "none";
        if (menu) menu.style.display = "flex";
      });
    }

    if (confirmYes) {
      confirmYes.addEventListener("click", () => {
        triggerBlackout();
      });
    }
  }

  
  /* ---------- MOTOR DE AUDIO DE COMPUTADORA VIEJA ---------- */
  let pcHumNode = null;
  let pcAudioCtx = null;

  function startOldPcHum() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      pcAudioCtx = new AC();
      const now = pcAudioCtx.currentTime;

      // Zumbido grave de ventilador / fuente de poder
      const osc = pcAudioCtx.createOscillator();
      const gain = pcAudioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(58, now);

      // Filtro pasa bajas para sonido sordo de gabinete
      const filter = pcAudioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(140, now);

      gain.gain.setValueAtTime(0.08, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(pcAudioCtx.destination);
      osc.start(now);
      pcHumNode = osc;
    } catch (e) {}
  }

  function stopOldPcHum() {
    try {
      if (pcHumNode) {
        pcHumNode.stop();
        pcHumNode = null;
      }
      if (pcAudioCtx && pcAudioCtx.state !== "closed") {
        pcAudioCtx.close();
        pcAudioCtx = null;
      }
    } catch (e) {}
  }

  function playDiskSeekSound() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      // Serie rápida de 4 micro-ticks de lectura de disco
      for (let i = 0; i < 4; i++) {
        const t = now + i * 0.035;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(320 + Math.random() * 180, t);
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.02);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.02);
      }
    } catch (e) {}
  }

  function playFolderOpenSound() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.07);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch (e) {}
  }

  /* ---------- PANTALLA EN NEGRO MODO FÁCIL (YOU CANNOT ESCAPE REALITY) ---------- */
  function showEasyEscapeScreen() {
    let esc = document.getElementById("lgEasyEscapeScreen");
    if (!esc) {
      esc = document.createElement("div");
      esc.id = "lgEasyEscapeScreen";
      esc.className = "lg-easy-escape-screen";
      esc.innerHTML =
        '<div class="lg-escape-content">' +
          '<div class="lg-escape-main-msg">You cannot escape reality.</div>' +
          '<div class="lg-escape-sub-msg">You have to be stronger to be able to find her.</div>' +
          '<button type="button" class="lg-escape-back-btn" id="rooEscapeBackBtn">[ Volver ]</button>' +
        '</div>';
      document.body.appendChild(esc);

      esc.querySelector("#rooEscapeBackBtn").addEventListener("click", () => {
        esc.remove();
        regresarToLevels();
      });
    }
  }

  /* ---------- SIMULADOR DE ESCRITORIO CON CARPETAS (NORMAL Y DIFÍCIL) ---------- */
  function openRetroDesktop() {
    // 1. Ocultar linterna y elementos de la intro
    const flash = q("#lgFlash");
    if (flash) flash.style.display = "none";
    if (root) root.style.display = "none";

    // 2. Ocultar widgets de FUN del blog para que no choquen con el escritorio
    const blogFunWidgets = [
      "roo-bouncing-system",
      "roo-event-captcha",
      "roo-event-neko",
      "roo-event-gaster",
      "roo-event-night",
      "roo-event-decrypt",
      "roo-event-void-messages"
    ];
    blogFunWidgets.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
    const decryptModal = document.getElementById("rooDecryptModal");
    if (decryptModal) decryptModal.style.display = "none";

    // 3. Audio ambiental de computadora vieja y lectura de cabezal
    startOldPcHum();
    playDiskSeekSound();

    // 4. Obtener o inicializar el valor de FUN para esta sesión
    let funVal = parseInt(sessionStorage.getItem("lostGirlFunValue"), 10);
    if (!funVal || isNaN(funVal)) {
      funVal = window.lostGirlFun || Math.floor(Math.random() * 100) + 1;
      try { sessionStorage.setItem("lostGirlFunValue", funVal); } catch (e) {}
    }
    window.lostGirlFun = funVal;

    // 5. Mapear el sector y la anomalía según el valor de FUN
    function getDesktopFunInfo(val) {
      if (val >= 96) {
        return {
          range: "96-100",
          code: "SEC-99-VOID",
          status: "CRÍTICO // FILTRACIÓN_DEL_VACÍO",
          cssClass: "dt-anomaly-void",
          desc: "Brecha del Vacío. El monitor proyecta residuos de la entidad. Las sombras se filtran al sistema de archivos."
        };
      }
      if (val >= 89) {
        return {
          range: "89-95",
          code: "SEC-666-WINGDINGS",
          status: "DESFASADO // EXPERIMENTO_17",
          cssClass: "dt-anomaly-gaster",
          desc: "Frecuencia 666. Fragmentos del hombre que habla con las manos. Los registros están codificados en Wingdings."
        };
      }
      if (val >= 79) {
        return {
          range: "79-88",
          code: "SEC-04-NIGHT",
          status: "VIGILANCIA // MOVIMIENTO_DETECTADO",
          cssClass: "dt-anomaly-night",
          desc: "Transmisión Nocturna. Fósforo ámbar activado. Registros de cámaras de seguridad en tiempo real."
        };
      }
      if (val >= 66) {
        return {
          range: "66-78",
          code: "SEC-77-DECRYPT",
          status: "ENCRIPTADO // CLAVE_REQUERIDA",
          cssClass: "dt-anomaly-decrypt",
          desc: "Sector Criptográfico. Bitácoras confidenciales de WASD protegidas bajo cifrado analógico."
        };
      }
      if (val >= 51) {
        return {
          range: "51-65",
          code: "SEC-55-IDLE",
          status: "EN ESPERA // SIN ANOMALÍAS",
          cssClass: "",
          desc: "Sector inactivo de momento."
        };
      }
      if (val >= 36) {
        return {
          range: "36-50",
          code: "SEC-42-PANIC",
          status: "ALERTA // CORRUPCIÓN_PILA",
          cssClass: "dt-anomaly-panic",
          desc: "Desbordamiento de Memoria. El sistema operativo sufre excepciones críticas y cascadas de error."
        };
      }
      if (val >= 21) {
        return {
          range: "21-35",
          code: "SEC-28-IDLE",
          status: "EN ESPERA // SIN ANOMALÍAS",
          cssClass: "",
          desc: "Sector inactivo de momento."
        };
      }
      return {
        range: "1-20",
        code: "SEC-01-ROOTS",
        status: "ÓPTIMO // FRECUENCIA_LIMPIA",
        cssClass: "dt-anomaly-stable",
        desc: "SEC-01-ROOTS. Estado sereno con archivo de diagnóstico e instrucciones activas."
      };
    }

    const funInfo = getDesktopFunInfo(funVal);

    let dt = document.getElementById("lgRetroDesktop");
    if (dt) dt.remove();

    dt = document.createElement("div");
    dt.id = "lgRetroDesktop";
    dt.className = "lg-retro-desktop " + funInfo.cssClass;
    dt.innerHTML =
      '<div class="retro-top-bar">' +
        '<div class="retro-top-title"><span>[ LOST_GIRL_OS // ' + funInfo.code + ' ]</span></div>' +
        '<button type="button" class="retro-fun-chip" id="rooDesktopFunChip" title="Calibrar frecuencia FUN">[ FUN: ' + funVal + ' // CALIBRAR ]</button>' +
        '<button type="button" class="retro-shutdown-btn" id="rooDesktopShutdownBtn">⏻ CERRAR SESIÓN</button>' +
      '</div>' +
      '<div class="retro-desktop-canvas" id="rooDesktopCanvas">' +
        '<div class="retro-desktop-icon" data-folder="question">' +
          '<img src="Recursos/Game/Folder.png" alt="?" class="retro-folder-img" draggable="false" />' +
          '<span class="retro-folder-label">?</span>' +
        '</div>' +
        '<div class="retro-desktop-icon" data-folder="notes">' +
          '<img src="Recursos/Game/Folder.png" alt="Notes" class="retro-folder-img" draggable="false" />' +
          '<span class="retro-folder-label">Notes</span>' +
        '</div>' +
        '<div class="retro-desktop-icon" data-folder="memories">' +
          '<img src="Recursos/Game/Folder.png" alt="Memories" class="retro-folder-img" draggable="false" />' +
          '<span class="retro-folder-label">Memories</span>' +
        '</div>' +
        '<div class="retro-desktop-icon" data-folder="trash">' +
          '<img src="Recursos/Game/Folder.png" alt="Trash" class="retro-folder-img" draggable="false" />' +
          '<span class="retro-folder-label">Trash</span>' +
        '</div>' +
      '</div>';

    document.body.appendChild(dt);

    const canvas = dt.querySelector("#rooDesktopCanvas");

    // Punto de Guardado (SavePoint.exe) en el escritorio para modo Normal y Difícil
    const savePointIcon = document.createElement("div");
    savePointIcon.className = "retro-desktop-icon";
    savePointIcon.id = "rooDesktopSaveIcon";
    savePointIcon.innerHTML =
      '<div style="font-size:30px;color:#fff;text-shadow:0 0 10px #ffffff;line-height:1;margin-bottom:4px;">✦</div>' +
      '<span class="retro-folder-label" style="color:#fff;">SavePoint.exe</span>';
    savePointIcon.addEventListener("click", () => {
      playDiskSeekSound();
      if (window.Sfx && typeof window.Sfx.saveFanfare === "function") window.Sfx.saveFanfare();
      if (window.SaveEngine && typeof window.SaveEngine.save === "function") {
        const sv = window.SaveEngine.save();
        showDesktopDialog(
          "PUNTO DE GUARDADO // DETERMINACIÓN",
          "✦ [ARCHIVO GUARDADO CON ÉXITO]\n\n" +
          "Nivel (LV): " + sv.lv + "\n" +
          "Guardado #" + sv.saveCount + "\n" +
          "Fecha/Hora: " + sv.timestamp + "\n\n" +
          "* Tu Determinación ha sido grabada en el sistema."
        );
      }
    });
    canvas.appendChild(savePointIcon);

    // Archivo de Instrucciones (siempre en el escritorio)
    const instructionsIcon = document.createElement("div");
    instructionsIcon.className = "retro-desktop-icon" + (funVal <= 20 ? " retro-instructions-blinking" : "");
    instructionsIcon.innerHTML =
      '<img src="Recursos/Game/Folder.png" alt="Instrucciones" class="retro-folder-img" style="filter: drop-shadow(0 0 4px #00ffcc);" draggable="false" />' +
      '<span class="retro-folder-label" style="color:#00ffcc;">Instrucciones.txt</span>';
    instructionsIcon.addEventListener("click", () => {
      playDiskSeekSound();
      showDesktopDialog(
        "INSTRUCCIONES.TXT // LOST GIRL OS",
        "INSTRUCCIONES DE LA ESTACIÓN (LOST GIRL OS):\n\n" +
        "En los valores fun:\n" +
        "1 – 20 SEC-01-ROOTS\n" +
        "El archivo de instrucciones parpadea y también está el archivo de diagnostico donde se muestra un pequeño resumen de lo que pasó antes de llegar a ese punto.\n" +
        "21 – 35 No tiene nada de momento\n" +
        "36 – 50 se queda igual\n" +
        "51 – 65 No tiene nada de moemento\n" +
        "66 – 78 se queda igual\n" +
        "79 – 88 se queda igual\n" +
        "89 – 95 se queda igual\n" +
        "96 – 100 se queda igual pero el mensaje es \"You are straying from the path.\"\n\n" +
        "--------------------------------------------------\n" +
        "Haz clic en el chip [ FUN: " + funVal + " // CALIBRAR ] en la barra superior para cambiar la frecuencia."
      );
    });
    canvas.appendChild(instructionsIcon);

    // Inyectar iconos anómalos según FUN
    if (funVal >= 96) {
      // 96 - 100: Void Breach pero mensaje "You are straying from the path."
      const voidIcon = document.createElement("div");
      voidIcon.className = "retro-desktop-icon void-anomaly-icon";
      voidIcon.innerHTML =
        '<img src="Recursos/Game/Folder.png" alt="Void" class="retro-folder-img" style="filter: invert(1) hue-rotate(180deg);" draggable="false" />' +
        '<span class="retro-folder-label" style="color:#ff2266;">VOID_BREACH.exe</span>';
      voidIcon.addEventListener("click", () => {
        playSpasmClick();
        try {
          if (SRC.abandonedAudios && SRC.abandonedAudios[0]) {
            new Audio(SRC.abandonedAudios[0]).play().catch(() => {});
          }
        } catch (e) {}
        showDesktopDialog(
          "BRECHA CRÍTICA // SECTOR 99",
          "You are straying from the path."
        );
      });
      canvas.appendChild(voidIcon);
    } else if (funVal >= 89) {
      // 89 - 95: se queda igual (Gaster / Entry 17)
      const gasterIcon = document.createElement("div");
      gasterIcon.className = "retro-desktop-icon gaster-anomaly-icon";
      gasterIcon.innerHTML =
        '<img src="Recursos/Game/Folder.png" alt="Gaster" class="retro-folder-img" style="filter: grayscale(1) brightness(1.8);" draggable="false" />' +
        '<span class="retro-folder-label" style="color:#fff;">ENTRY_17.sys</span>';
      gasterIcon.addEventListener("click", () => {
        playDiskSeekSound();
        showGasterDesktopEntry();
      });
      canvas.appendChild(gasterIcon);
    } else if (funVal >= 79) {
      // 79 - 88: se queda igual (Night CCTV)
      const nightIcon = document.createElement("div");
      nightIcon.className = "retro-desktop-icon";
      nightIcon.innerHTML =
        '<img src="Recursos/Game/Folder.png" alt="Cam" class="retro-folder-img" style="filter: sepia(1) hue-rotate(340deg);" draggable="false" />' +
        '<span class="retro-folder-label" style="color:#ffaa44;">CAM_04_NOCHE.rec</span>';
      nightIcon.addEventListener("click", () => {
        playDiskSeekSound();
        showDesktopDialog(
          "CIRCUITO CERRADO // CÁMARA 04",
          "[03:14:02 AM] Sensor infrarrojo activo en pasillo este.\n" +
          "[03:14:18 AM] Distorsión electromagnética de 15.75 kHz.\n" +
          "[03:14:26 AM] Una figura alargada con sonrisa se asoma por el cristal.\n" +
          "[03:14:50 AM] La entidad observa fijamente el lente... ¡APAGA LA PANTALLA!\n" +
          "[03:15:00 AM] SEÑAL PERDIDA."
        );
      });
      canvas.appendChild(nightIcon);
    } else if (funVal >= 66) {
      // 66 - 78: se queda igual (Decrypt)
      const decryptIcon = document.createElement("div");
      decryptIcon.className = "retro-desktop-icon";
      decryptIcon.innerHTML =
        '<img src="Recursos/Game/Folder.png" alt="Lock" class="retro-folder-img" style="filter: drop-shadow(0 0 6px #00ffcc);" draggable="false" />' +
        '<span class="retro-folder-label" style="color:#00ffcc;">EXPEDIENTE.enc</span>';
      decryptIcon.addEventListener("click", () => {
        playDiskSeekSound();
        showDecryptDesktopTool();
      });
      canvas.appendChild(decryptIcon);
    } else if (funVal >= 51) {
      // 51 - 65: No tiene nada de momento
    } else if (funVal >= 36) {
      // 36 - 50: se queda igual (Kernel Panic)
      const panicIcon = document.createElement("div");
      panicIcon.className = "retro-desktop-icon";
      panicIcon.innerHTML =
        '<img src="Recursos/Game/Folder.png" alt="Panic" class="retro-folder-img" style="filter: drop-shadow(0 0 8px #ff2222);" draggable="false" />' +
        '<span class="retro-folder-label" style="color:#ff4444;">KERNEL_PANIC.vbs</span>';
      panicIcon.addEventListener("click", () => {
        playSpasmClick();
        triggerDesktopKernelPanic();
      });
      canvas.appendChild(panicIcon);
    } else if (funVal >= 21) {
      // 21 - 35: No tiene nada de momento
    } else {
      // 1 - 20: SEC-01-ROOTS archivo de diagnóstico con resumen de lo que pasó antes de llegar a este punto
      const diagIcon = document.createElement("div");
      diagIcon.className = "retro-desktop-icon";
      diagIcon.innerHTML =
        '<img src="Recursos/Game/Folder.png" alt="Diag" class="retro-folder-img" draggable="false" />' +
        '<span class="retro-folder-label" style="color:#88ff88;">DIAGNOSTICO.txt</span>';
      diagIcon.addEventListener("click", () => {
        playDiskSeekSound();
        showDesktopDialog(
          "DIAGNÓSTICO DEL SISTEMA // HISTORIAL PREVIO",
          "ESTACIÓN LOST GIRL OS // SEC-01-ROOTS\n\n" +
          "RESUMEN DE SUCESOS ANTES DE LLEGAR A ESTE PUNTO:\n\n" +
          "1. LA SALA A OSCURAS Y EL ENCUENTRO:\n" +
          "   Comenzaste en una oscuridad absoluta. Al mover la linterna, una silueta de ojos sin pupila y una sonrisa acechaba en las sombras.\n\n" +
          "2. EL RUIDO Y LA ADVERTENCIA:\n" +
          "   Se escucharon crujidos de huesos en la penumbra y ecos distorsionados pidiéndote que buscaras una presencia perdida.\n\n" +
          "3. LA BIENVENIDA Y LA DETERMINACIÓN:\n" +
          "   Apareció la ventana de bienvenida de WASD y el punto de guardado de DETERMINACIÓN, ofreciendo la elección de dificultad.\n\n" +
          "4. LA ELECCIÓN Y LOS ESPASMOS DE LA LUZ:\n" +
          "   Al elegir dificultad, la linterna comenzó a sufrir fallas violentas, tirando involuntariamente de tu cursor en un forcejeo contra una entidad.\n\n" +
          "5. EL SALTO INMERSIVO:\n" +
          "   Al pulsar [ INICIAR ], la pantalla CRT colapsó hacia adentro en una sobrecarga electromagnética, absorbiéndote hacia el escritorio de esta computadora vieja.\n\n" +
          "ESTADO ACTUAL:\n" +
          "Sector SEC-01-ROOTS conectado. La señal está estable... de momento."
        );
      });
      canvas.appendChild(diagIcon);
    }

    // Modal de Calibración interactiva de FUN
    dt.querySelector("#rooDesktopFunChip").addEventListener("click", () => {
      openFunCalibratorModal();
    });

    // Botón de salir / cerrar sesión
    dt.querySelector("#rooDesktopShutdownBtn").addEventListener("click", () => {
      stopOldPcHum();
      dt.remove();
      const heroWin = document.getElementById("rooHeroWin") || document.querySelector(".win.hero");
      if (heroWin) {
        heroWin.classList.remove("screen-zoom-dive");
        heroWin.style.opacity = "1";
        triggerTvPowerOn();
      }
      const curLvl = sessionStorage.getItem("lostGirlDifficulty") || phase;
      if (curLvl === "normal" || curLvl === "hard") {
        if (flash) flash.style.display = "block";
        if (root) root.style.display = "block";
      }
    });

    // Carpetas del sistema (?, Notes, Memories, Trash)
    const folderContents = {
      notes: {
        title: "NOTES // ARCHIVOS_WASD",
        files: [
          { name: "bitacora_desarrollo.txt", text: "WASD - NOTA INTERNA:\n'Estaba intentando hacer un blog normal con HTML y CSS retro. Pero los archivos comenzaron a modificarse solos. Hay carpetas en el servidor que no reconozco.'" },
          { name: "recordatorio.txt", text: "NO APAGUES EL MONITOR MIENTRAS LA LUZ BLANCA SIGA PARPADEANDO." },
          { name: "coordenadas.dat", text: "FRECUENCIAS CAPTADAS:\nCH 01: 54 MHz (Realidad)\nCH 02: 88 MHz (Man Room)\nCH 03: 666 MHz (Sin retorno)" }
        ]
      },
      memories: {
        title: "MEMORIES // RECUERDOS_RECUPERADOS",
        files: [
          { name: "Cinta_FindMe.wav", text: "REPRODUCIENDO CINTA DE AUDIO...\n* 'Please find me... I see you.'\n(Voz susurrada en el canal izquierdo)" },
          { name: "Registro_Preacher.mp3", text: "TRANSMISIÓN INTERCEPTADA:\n* 'Coward... You have to be stronger.'" },
          { name: "Foto_Undertale.jpg", text: "REGISTRO EN LA NIEVE:\n'La luz blanca te llena de determinación'" },
          { name: "Friend_Asomandose.png", text: "ARCHIVO GRÁFICO #082\n[ Se observa una entidad de ojos alargados asomándose detrás del marco de la terminal ]" }
        ]
      },
      trash: {
        title: "TRASH // BASURERO",
        files: [
          { name: "Gaster_Fragment.sys", text: "ENTRY NUMBER SEVENTEEN\nDARK DARKER YET DARKER\nTHE DARKNESS KEEPS GROWING\nTHE SHADOWS CUTTING DEEPER\nPHOTON READINGS NEGATIVE" },
          { name: "No_Mires.tmp", text: "ELLA TE ESTÁ BUSCANDO AHORA." }
        ]
      }
    };

    if (funVal >= 96) {
      folderContents.trash.files.push({
        name: "EL_ABISMO_TE_OBSERVA.dat",
        text: "You are straying from the path."
      });
    }

    // Ventana mensaje burla para 200X y 201X
    function showSmirkDialog(timeline) {
      playSpasmClick();
      let prevSmirk = dt.querySelector(".retro-smirk-dialog");
      if (prevSmirk) prevSmirk.remove();

      const smirkWin = document.createElement("div");
      smirkWin.className = "retro-folder-window retro-smirk-dialog";
      smirkWin.style.width = "min(460px, 90vw)";
      smirkWin.style.left = "calc(50% - 230px)";
      smirkWin.style.top = "calc(50% - 90px)";
      smirkWin.style.zIndex = "300";
      smirkWin.innerHTML =
        '<div class="retro-win-titlebar">' +
          '<span>[ ' + timeline + ' // ACCESS DENIED ]</span>' +
          '<button type="button" class="retro-win-close">✕</button>' +
        '</div>' +
        '<div class="retro-win-body">' +
          '<div class="retro-smirk-message">' +
            '"Did you think it was going to be that easy? :)"' +
          '</div>' +
          '<div style="display:flex; justify-content:center; margin-bottom:10px;">' +
            '<button type="button" class="retro-shutdown-btn" id="rooBtnSmirkClose">[ ENTENDIDO ]</button>' +
          '</div>' +
        '</div>';

      smirkWin.querySelectorAll(".retro-win-close, #rooBtnSmirkClose").forEach(b => {
        b.addEventListener("click", () => smirkWin.remove());
      });
      dt.appendChild(smirkWin);
    }

    // Navegador especial para la carpeta "?" con las subcarpetas 200X, 201X, 202X
    function openQuestionBrowser() {
      let prevWin = dt.querySelector(".retro-folder-window");
      if (prevWin) prevWin.remove();

      const win = document.createElement("div");
      win.className = "retro-folder-window";
      win.style.width = "min(560px, 92vw)";
      win.innerHTML =
        '<div class="retro-win-titlebar">' +
          '<span>[ NAVEGADOR // ? // DIRECTORIO TEMPORAL ]</span>' +
          '<button type="button" class="retro-win-close">✕</button>' +
        '</div>' +
        '<div class="retro-browser-pathbar">' +
          '<span>UBICACIÓN:</span> C:\\ROOT\\?\\TIMELINES\\' +
        '</div>' +
        '<div class="retro-win-body">' +
          '<div class="retro-subfolder-grid">' +
            '<div class="retro-subfolder-item" data-timeline="200X">' +
              '<img src="Recursos/Game/Folder.png" alt="200X" class="retro-subfolder-img" draggable="false" />' +
              '<span class="retro-subfolder-label">200X</span>' +
            '</div>' +
            '<div class="retro-subfolder-item" data-timeline="201X">' +
              '<img src="Recursos/Game/Folder.png" alt="201X" class="retro-subfolder-img" draggable="false" />' +
              '<span class="retro-subfolder-label">201X</span>' +
            '</div>' +
            '<div class="retro-subfolder-item" data-timeline="202X">' +
              '<img src="Recursos/Game/Folder.png" alt="202X" class="retro-subfolder-img" draggable="false" />' +
              '<span class="retro-subfolder-label">202X</span>' +
            '</div>' +
          '</div>' +
          '<div id="roo202xView" class="retro-file-content-view" style="display:none; margin:12px; border-color:#00ffcc; color:#00ffcc;"></div>' +
        '</div>';

      // Clics en 200X y 201X
      win.querySelectorAll('.retro-subfolder-item[data-timeline="200X"], .retro-subfolder-item[data-timeline="201X"]').forEach(item => {
        item.addEventListener("click", () => {
          showSmirkDialog(item.dataset.timeline);
        });
      });

      // Clic en 202X
      const item202x = win.querySelector('.retro-subfolder-item[data-timeline="202X"]');
      if (item202x) {
        item202x.addEventListener("click", () => {
          playDiskSeekSound();
          const view = win.querySelector("#roo202xView");
          view.style.display = "block";
          view.textContent =
            "LÍNEA TEMPORAL 202X [ PRESENTE CONECTADO ]:\n\n" +
            "El blog ha sido abierto en el presente.\n" +
            "La pantalla responde a tus clics.\n" +
            "Sientes que cada segundo que pasas aquí, la distancia entre el juego y la realidad se reduce.\n\n" +
            "* 'You have to be stronger to be able to find her.'";
        });
      }

      win.querySelector(".retro-win-close").addEventListener("click", () => win.remove());
      dt.appendChild(win);
    }

    dt.querySelectorAll(".retro-desktop-icon[data-folder]").forEach(icon => {
      icon.addEventListener("click", () => {
        playFolderOpenSound();
        dt.querySelectorAll(".retro-desktop-icon").forEach(i => i.classList.remove("selected"));
        icon.classList.add("selected");

        const fKey = icon.dataset.folder;
        if (fKey === "question") {
          openQuestionBrowser();
          return;
        }

        const data = folderContents[fKey];
        if (!data) return;

        let prevWin = dt.querySelector(".retro-folder-window");
        if (prevWin) prevWin.remove();

        const win = document.createElement("div");
        win.className = "retro-folder-window";
        win.innerHTML =
          '<div class="retro-win-titlebar">' +
            '<span>[ ' + data.title + ' ]</span>' +
            '<button type="button" class="retro-win-close">✕</button>' +
          '</div>' +
          '<div class="retro-win-body">' +
            '<div class="retro-file-list"></div>' +
            '<div class="retro-file-content-view" style="display:none;"></div>' +
          '</div>';

        const list = win.querySelector(".retro-file-list");
        const contentView = win.querySelector(".retro-file-content-view");

        data.files.forEach(file => {
          const item = document.createElement("div");
          item.className = "retro-file-item";
          item.innerHTML = '<span>📄 ' + file.name + '</span>';
          item.addEventListener("click", () => {
            if (file.name.includes("FindMe") || file.name.includes("Preacher")) {
              try {
                const src = file.name.includes("FindMe") ? SRC.findAudios[0] : SRC.cowardPreacher;
                new Audio(src).play().catch(() => {});
              } catch (e) {}
            }
            playDiskSeekSound();
            contentView.style.display = "block";
            contentView.textContent = file.text;
          });
          list.appendChild(item);
        });

        win.querySelector(".retro-win-close").addEventListener("click", () => {
          win.remove();
        });

        dt.appendChild(win);
      });
    });

    // Diálogos y utilidades del escritorio
    function showDesktopDialog(title, text) {
      let prev = dt.querySelector(".retro-folder-window");
      if (prev) prev.remove();

      const win = document.createElement("div");
      win.className = "retro-folder-window";
      win.style.width = "min(500px, 90vw)";
      win.innerHTML =
        '<div class="retro-win-titlebar">' +
          '<span>[ ' + title + ' ]</span>' +
          '<button type="button" class="retro-win-close">✕</button>' +
        '</div>' +
        '<div class="retro-win-body">' +
          '<div class="retro-file-content-view" style="display:block; white-space:pre-wrap;">' + text + '</div>' +
        '</div>';
      win.querySelector(".retro-win-close").addEventListener("click", () => win.remove());
      dt.appendChild(win);
    }

    function showGasterDesktopEntry() {
      let prev = dt.querySelector(".retro-folder-window");
      if (prev) prev.remove();

      const win = document.createElement("div");
      win.className = "retro-folder-window";
      win.style.width = "min(560px, 92vw)";
      win.innerHTML =
        '<div class="retro-win-titlebar">' +
          '<span>[ ENTRY_NUMBER_SEVENTEEN // SECTOR 666 ]</span>' +
          '<button type="button" class="retro-win-close">✕</button>' +
        '</div>' +
        '<div class="retro-win-body">' +
          '<div id="rooGasterContent" class="wingdings-font" style="margin-bottom:12px; font-size:18px; line-height:1.5;">' +
            'ENTRY NUMBER SEVENTEEN\n' +
            'DARK DARKER YET DARKER\n' +
            'THE DARKNESS KEEPS GROWING\n' +
            'THE SHADOWS CUTTING DEEPER\n' +
            'PHOTON READINGS NEGATIVE\n' +
            'THIS NEXT EXPERIMENT SEEMS VERY VERY INTERESTING\n' +
            'WHAT DO YOU TWO THINK?' +
          '</div>' +
          '<button type="button" id="rooBtnTranslateGaster" class="retro-shutdown-btn" style="color:#fff; border-color:#fff;">[ TRADUCIR ENTRADA ]</button>' +
        '</div>';

      const btnTr = win.querySelector("#rooBtnTranslateGaster");
      const txt = win.querySelector("#rooGasterContent");
      btnTr.addEventListener("click", () => {
        playSpasmClick();
        txt.classList.remove("wingdings-font");
        txt.style.fontFamily = "'Courier New', monospace";
        txt.style.color = "#ff4444";
        txt.textContent =
          "ENTRADA NÚMERO DIECISIETE:\n" +
          "OSCURO, MÁS OSCURO, AÚN MÁS OSCURO.\n" +
          "LA OSCURIDAD SIGUE CRECIENDO.\n" +
          "LAS SOMBRAS CORTANDO CADA VEZ MÁS PROFUNDO.\n" +
          "LECTURAS DE FOTONES NEGATIVAS.\n" +
          "ESTE PRÓXIMO EXPERIMENTO PARECE MUY, MUY INTERESANTE...\n" +
          "¿QUÉ OPINAN USTEDES DOS?";
        btnTr.style.display = "none";
      });

      win.querySelector(".retro-win-close").addEventListener("click", () => win.remove());
      dt.appendChild(win);
    }

    function showDecryptDesktopTool() {
      let prev = dt.querySelector(".retro-folder-window");
      if (prev) prev.remove();

      const win = document.createElement("div");
      win.className = "retro-folder-window";
      win.innerHTML =
        '<div class="retro-win-titlebar">' +
          '<span>[ DESENCRIPTADOR ANALÓGICO // WASD ]</span>' +
          '<button type="button" class="retro-win-close">✕</button>' +
        '</div>' +
        '<div class="retro-win-body">' +
          '<p style="color:#00ffcc;">ARCHIVO: expediente_clasificado.enc (BLOQUEADO)</p>' +
          '<button type="button" id="rooBtnRunDecrypt" class="retro-shutdown-btn" style="color:#00ffcc; border-color:#00ffcc; margin:10px 0;">[ EJECUTAR FUERZA BRUTA ]</button>' +
          '<div id="rooDecryptOutput" class="retro-file-content-view" style="display:none; color:#00ffcc; border-color:#00ffcc;"></div>' +
        '</div>';

      const btn = win.querySelector("#rooBtnRunDecrypt");
      const out = win.querySelector("#rooDecryptOutput");

      btn.addEventListener("click", () => {
        btn.disabled = true;
        btn.textContent = "DESENCRIPTANDO...";
        let step = 0;
        const interval = setInterval(() => {
          playDiskSeekSound();
          step++;
          out.style.display = "block";
          out.textContent = "DECODIFICANDO SECTOR: 0x" + Math.random().toString(16).substr(2, 6).toUpperCase() + " ... " + (step * 25) + "%";
          if (step >= 4) {
            clearInterval(interval);
            playSpasmClick();
            btn.style.display = "none";
            out.textContent =
              "DESENCRIPTACIÓN COMPLETADA:\n\n" +
              "CONFIDENCIAL - DIARIO DE WASD #109:\n" +
              "'Creí que los fallos del blog eran errores míos en el CSS. Pero al inspeccionar la consola vi líneas que nunca programé. La linterna no la mueve el código del navegador... la mueve alguien del otro lado de la pantalla.'";
          }
        }, 320);
      });

      win.querySelector(".retro-win-close").addEventListener("click", () => win.remove());
      dt.appendChild(win);
    }

    function triggerDesktopKernelPanic() {
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          playSpasmClick();
          const err = document.createElement("div");
          err.className = "retro-error-dialog";
          err.style.left = (150 + i * 40) + "px";
          err.style.top = (120 + i * 45) + "px";
          err.innerHTML =
            '<div class="retro-error-titlebar">' +
              '<span>ERROR FATAL // EXCEPCIÓN 0x00' + (i + 4) + 'F</span>' +
              '<button type="button" class="retro-win-close" style="width:16px;height:16px;font-size:10px;">✕</button>' +
            '</div>' +
            '<div class="retro-error-body">' +
              '<div class="retro-error-icon">❌</div>' +
              '<div>Falla crítica en módulo KERNEL_WASD.DLL.<br>Se detectó intento de escritura en sector protegido.</div>' +
            '</div>' +
            '<div class="retro-error-actions">' +
              '<button type="button" class="retro-error-btn">Reintentar</button>' +
              '<button type="button" class="retro-error-btn">Ignorar</button>' +
            '</div>';

          err.querySelectorAll(".retro-win-close, .retro-error-btn").forEach(b => {
            b.addEventListener("click", () => err.remove());
          });
          dt.appendChild(err);
        }, i * 200);
      }
    }

    function openFunCalibratorModal() {
      let prevModal = dt.querySelector(".retro-fun-calibrator-modal");
      if (prevModal) prevModal.remove();

      const modal = document.createElement("div");
      modal.className = "retro-fun-calibrator-modal";
      modal.innerHTML =
        '<div class="retro-fun-modal-header">' +
          '<span>[ SINTONIZADOR DE FRECUENCIA FUN - LOST GIRL OS ]</span>' +
          '<button type="button" class="retro-win-close" id="rooCloseFunModal">✕</button>' +
        '</div>' +
        '<div class="retro-fun-modal-body">' +
          '<p>Dentro de esta computadora analógica, el <strong>Valor de FUN</strong> modula la permeabilidad electromagnética y las anomalías activas del sistema.</p>' +
          '<p style="color:#ffaa44;">Frecuencia actual: <strong>' + funVal + '</strong> (' + funInfo.status + ')</p>' +
          '<p style="font-size:14px; color:#aaa;">' + funInfo.desc + '</p>' +
          '<div class="retro-fun-presets-grid">' +
            '<button type="button" class="retro-fun-preset-btn ' + (funVal <= 20 ? 'active' : '') + '" data-val="10">1-20: SEC-01-ROOTS</button>' +
            '<button type="button" class="retro-fun-preset-btn ' + (funVal >= 21 && funVal <= 35 ? 'active' : '') + '" data-val="28">21-35: En espera</button>' +
            '<button type="button" class="retro-fun-preset-btn ' + (funVal >= 36 && funVal <= 50 ? 'active' : '') + '" data-val="42">36-50: Panic</button>' +
            '<button type="button" class="retro-fun-preset-btn ' + (funVal >= 51 && funVal <= 65 ? 'active' : '') + '" data-val="55">51-65: En espera</button>' +
            '<button type="button" class="retro-fun-preset-btn ' + (funVal >= 66 && funVal <= 78 ? 'active' : '') + '" data-val="72">66-78: Decrypt</button>' +
            '<button type="button" class="retro-fun-preset-btn ' + (funVal >= 79 && funVal <= 88 ? 'active' : '') + '" data-val="84">79-88: Noche</button>' +
            '<button type="button" class="retro-fun-preset-btn ' + (funVal >= 89 && funVal <= 95 ? 'active' : '') + '" data-val="92">89-95: Gaster</button>' +
            '<button type="button" class="retro-fun-preset-btn ' + (funVal >= 96 ? 'active' : '') + '" data-val="98">96-100: Straying</button>' +
          '</div>' +
          '<div style="display:flex; gap:10px; align-items:center; margin-top:10px;">' +
            '<span>O ingresar valor manual (1-100) [Prueba FUN=5 para zoom]:</span>' +
            '<input type="number" id="rooInputFunVal" min="1" max="100" value="' + funVal + '" style="width:65px; background:#000; border:1px solid #ff4444; color:#fff; font-family:monospace; padding:3px;" />' +
            '<button type="button" id="rooBtnApplyFunVal" class="retro-shutdown-btn" style="color:#ff4444;">APLICAR</button>' +
          '</div>' +
        '</div>';

      modal.querySelector("#rooCloseFunModal").addEventListener("click", () => modal.remove());

      function applyNewVal(v) {
        v = Math.max(1, Math.min(100, parseInt(v, 10) || 1));
        try { sessionStorage.setItem("lostGirlFunValue", v); } catch (e) {}
        window.lostGirlFun = v;
        playCrtTurnOnSound();
        modal.remove();
        openRetroDesktop();
      }

      modal.querySelectorAll(".retro-fun-preset-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          applyNewVal(btn.dataset.val);
        });
      });

      modal.querySelector("#rooBtnApplyFunVal").addEventListener("click", () => {
        const inp = modal.querySelector("#rooInputFunVal");
        applyNewVal(inp.value);
      });

      dt.appendChild(modal);
    }
  }

  /* --- MODO EASY --- */
  function chooseEasy() {
    phase = "done";
    try { sessionStorage.setItem("lostGirlDifficulty", "easy"); } catch (err) {}
    playCoward();
    showHeroModePanel("easy");
    root.classList.add("lg-chosen", "lg-leaving");
    document.documentElement.classList.remove("lg-intro-active");

    const start = performance.now();
    const from = flashR;
    const to = Math.hypot(window.innerWidth, window.innerHeight) * 1.6;
    const step = now => {
      const t = Math.min(1, (now - start) / REVEAL_DURATION);
      flashR = from + (to - from) * t * t * t;
      updateFlash();
      if (t < 1) requestAnimationFrame(step);
      else {
        root.style.display = "none";
        root.classList.remove("lg-leaving", "lg-normal-mode", "lg-hard-mode");
        window.dispatchEvent(new CustomEvent("lostgirl:intro-done", { detail: { level: "easy" } }));
      }
    };
    requestAnimationFrame(step);
  }

  /* --- CONTROL DINÁMICO DE DIFICULTAD (CLI / TERMINAL) --- */
  window.setLostGirlDifficulty = function(level) {
    try { sessionStorage.setItem("lostGirlDifficulty", level); } catch (e) {}
    if (!document.body.contains(root)) {
      document.body.appendChild(root);
    }
    document.documentElement.classList.remove("lg-intro-active");
    if (level === "easy") {
      document.body.classList.remove("lg-hard-blackout", "lg-hide-welcome");
      showHeroModePanel("easy");
      if (normalAmbientAudio) { normalAmbientAudio.pause(); }
      root.style.display = "none";
      root.classList.remove("lg-normal-mode", "lg-hard-mode");
      window.dispatchEvent(new CustomEvent("lostgirl:intro-done", { detail: { level: "easy" } }));
    } else if (level === "normal") {
      document.body.classList.remove("lg-hard-blackout", "lg-hide-welcome");
      root.style.display = "block";
      root.classList.remove("lg-hard-mode", "lg-leaving");
      root.classList.add("lg-chosen", "lg-normal-mode");
      flashR = FLASHLIGHT_NORMAL_R;
      updateFlash();
      const fl = q("#lgFlash");
      if (fl) fl.classList.add("on");
      try {
        if (!normalAmbientAudio) {
          normalAmbientAudio = new Audio(SRC.normalAmbient);
          normalAmbientAudio.loop = true;
          normalAmbientAudio.volume = 0.32;
        }
        normalAmbientAudio.play().catch(() => {});
      } catch (e) {}
      triggerTvPowerOn();
      showHeroModePanel("normal");
      initShadowEyes();
      initFlashlightFlicker();
      window.dispatchEvent(new CustomEvent("lostgirl:intro-done", { detail: { level: "normal" } }));
    } else if (level === "hard") {
      if (normalAmbientAudio) { normalAmbientAudio.pause(); }
      root.style.display = "block";
      root.classList.remove("lg-normal-mode", "lg-leaving");
      root.classList.add("lg-chosen", "lg-hard-mode");
      flashR = FLASHLIGHT_HARD_R;
      updateFlash();
      const fl = q("#lgFlash");
      if (fl) fl.classList.add("on");

      triggerTvPowerOn();
      showHeroModePanel("hard");

      const chosenAudioSrc = SRC.findAudios[Math.floor(Math.random() * SRC.findAudios.length)];
      new Audio(chosenAudioSrc).play().catch(() => {});
      initShadowEyes();
      initFlashlightFlicker();
      initAbandonedTabWatcher();
      initInactivityWatcher();
      window.dispatchEvent(new CustomEvent("lostgirl:intro-done", { detail: { level: "hard" } }));
    }
  };

  /* --- MODO NORMAL --- */
  let normalAmbientAudio = null;
  function chooseNormal() {
    phase = "normal";
    try { sessionStorage.setItem("lostGirlDifficulty", "normal"); } catch (err) {}
    document.body.classList.remove("lg-hard-blackout", "lg-hide-welcome");
    root.classList.add("lg-chosen", "lg-normal-mode");
    document.documentElement.classList.remove("lg-intro-active");

    flashR = FLASHLIGHT_NORMAL_R;
    updateFlash();

    try {
      normalAmbientAudio = new Audio(SRC.normalAmbient);
      normalAmbientAudio.loop = true;
      normalAmbientAudio.volume = 0.32;
      normalAmbientAudio.play().catch(() => {});
    } catch (e) {}

    triggerTvPowerOn();
    showHeroModePanel("normal");

    initShadowEyes();
    initFlashlightFlicker();

    window.dispatchEvent(new CustomEvent("lostgirl:intro-done", { detail: { level: "normal" } }));
  }

  /* --- MODO HARD --- */
  function chooseHard() {
    phase = "hard";
    try { sessionStorage.setItem("lostGirlDifficulty", "hard"); } catch (err) {}
    root.classList.add("lg-chosen");

    const smile = q("#lgSmile");
    smile.classList.add("show");
    requestAnimationFrame(() => requestAnimationFrame(() => smile.classList.add("visible")));
    huesosCorto.play().catch(() => {});

    later(() => {
      flashR = FLASHLIGHT_HARD_R;
      updateFlash();
      root.classList.add("lg-hard-mode");
      document.documentElement.classList.remove("lg-intro-active");

      triggerTvPowerOn();
      showHeroModePanel("hard");

      const chosenAudioSrc = SRC.findAudios[Math.floor(Math.random() * SRC.findAudios.length)];
      new Audio(chosenAudioSrc).play().catch(() => {});

      initShadowEyes();
      initFlashlightFlicker();
      initAbandonedTabWatcher();
      initInactivityWatcher();

      window.dispatchEvent(new CustomEvent("lostgirl:intro-done", { detail: { level: "hard" } }));
    }, HARD_SMILE_DURATION);
  }

  function showReadyPrompt(onYes) {
    const prev = document.getElementById("lgReadyBox");
    if (prev) prev.remove();

    const box = document.createElement("div");
    box.id = "lgReadyBox";
    box.className = "lg-ready-box";
    box.innerHTML =
      '<div class="lg-ready-title">Ready?</div>' +
      '<div class="lg-ready-form">' +
        '<span class="lg-ready-arrow">&gt;</span>' +
        '<input type="text" id="lgReadyInput" class="lg-ready-input" autofocus autocomplete="off" spellcheck="false" placeholder="..." />' +
      '</div>';
    document.body.appendChild(box);

    const input = box.querySelector("#lgReadyInput");
    setTimeout(() => { if (input) input.focus(); }, 150);

    input.addEventListener("keydown", function(e) {
      if (e.key === "Enter") {
        const val = (input.value || "").trim().toLowerCase();
        if (val === "yes" || val === "si" || val === "y") {
          box.remove();
          onYes();
        } else {
          input.value = "";
          box.classList.remove("denied");
          void box.offsetWidth;
          box.classList.add("denied");
        }
      }
    });
  }
  /* ============================================================
     MEJORA: SOMBRAS QUE HUYEN DE LA LUZ (OJOS EN LA OSCURIDAD)
     ============================================================ */
  function initShadowEyes() {
    const el = q("#lgShadowEyes");
    if (!el) return;

    let shadowPos = { x: -999, y: -999 };
    let isActive = false;
    let fleeTimer = null;

    function spawn() {
      if (isActive) return;
      const minDistance = flashR + 180;
      let x, y, dist;
      let tries = 0;
      do {
        x = 60 + Math.random() * (window.innerWidth - 120);
        y = 60 + Math.random() * (window.innerHeight - 120);
        dist = Math.hypot(x - pointer.x, y - pointer.y);
        tries++;
      } while (dist < minDistance && tries < 20);

      shadowPos = { x, y };
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.classList.remove("flee");
      el.classList.add("visible");
      isActive = true;
    }

    function checkProximity() {
      if (!isActive) return;
      const dist = Math.hypot(shadowPos.x - pointer.x, shadowPos.y - pointer.y);
      if (dist < flashR + 75) {
        isActive = false;
        el.classList.add("flee");
        el.classList.remove("visible");
        clearTimeout(fleeTimer);
        fleeTimer = setTimeout(spawn, 7000 + Math.random() * 8000);
      }
    }

    window.addEventListener("mousemove", checkProximity, { passive: true });
    window.addEventListener("touchmove", checkProximity, { passive: true });

    setTimeout(spawn, 4000);
  }

  /* ============================================================
     MEJORA: FALLO DE LA LINTERNA (FLICKER & SCROLL RÁPIDO)
     ============================================================ */
  function initFlashlightFlicker() {
    const flash = q("#lgFlash");
    if (!flash) return;
    let flickering = false;

    function doFlicker() {
      if (flickering) return;
      flickering = true;

      const curLvl = sessionStorage.getItem("lostGirlDifficulty") || phase;
      const isHard = curLvl === "hard";
      const isNormal = curLvl === "normal";

      // En Normal y Difícil: fallo eléctrico y jalón involuntario del haz y cursor
      if (isNormal || isHard) {
        // En normal 55px-75px, en hard 75px-95px
        const maxDist = isHard ? (75 + Math.random() * 20) : (55 + Math.random() * 20);
        const angle = Math.random() * Math.PI * 2;
        const jx = Math.round(Math.cos(angle) * maxDist);
        const jy = Math.round(Math.sin(angle) * maxDist);

        flashOffset = { x: jx, y: jy };
        updateFlash();
        playSpasmClick();

        const gc = getGhostCursor();
        gc.style.left = (pointer.x + jx) + "px";
        gc.style.top = (pointer.y + jy) + "px";
        gc.classList.add("active");
      }

      flash.classList.add("flicker-dim");

      setTimeout(() => {
        flash.classList.remove("flicker-dim");
        flash.classList.add("flicker-off");

        if (isNormal || isHard) {
          // Tirón secundario opuesto errático
          const jitterMult = isHard ? 0.85 : 0.6;
          flashOffset = {
            x: -Math.round(flashOffset.x * jitterMult) + (isHard ? Math.round((Math.random() - 0.5) * 30) : 0),
            y: -Math.round(flashOffset.y * jitterMult) + (isHard ? Math.round((Math.random() - 0.5) * 30) : 0)
          };
          updateFlash();
          if (ghostCursorEl) {
            ghostCursorEl.style.left = (pointer.x + flashOffset.x) + "px";
            ghostCursorEl.style.top = (pointer.y + flashOffset.y) + "px";
          }
        }

        setTimeout(() => {
          flash.classList.remove("flicker-off");

          if (isNormal || isHard) {
            // Tercer tirón menor antes de estabilizar
            flashOffset = {
              x: Math.round(flashOffset.x * 0.35),
              y: Math.round(flashOffset.y * 0.35)
            };
            updateFlash();
          }

          setTimeout(() => {
            flash.classList.add("flicker-off");
            setTimeout(() => {
              flash.classList.remove("flicker-off");
              flashOffset = { x: 0, y: 0 };
              updateFlash();
              if (ghostCursorEl) {
                ghostCursorEl.classList.remove("active");
              }
              flickering = false;
              scheduleNext();
            }, isHard ? 380 : 280);
          }, 80);
        }, 110);
      }, 90);
    }

    function scheduleNext() {
      const curLvl = sessionStorage.getItem("lostGirlDifficulty") || phase;
      // En modo difícil (Pesadilla) ocurre con mayor frecuencia (12-18s); en normal cada (18-25s)
      const wait = curLvl === "hard" ? (12000 + Math.random() * 6000) : (18000 + Math.random() * 7000);
      setTimeout(doFlicker, wait);
    }
    scheduleNext();

    // Glitch al hacer scroll rápido
    let lastY = window.scrollY;
    let lastT = performance.now();
    window.addEventListener("scroll", () => {
      const now = performance.now();
      const dy = Math.abs(window.scrollY - lastY);
      const dt = Math.max(1, now - lastT);
      if (dy / dt > 3.6 && Math.random() < 0.6) {
        doFlicker();
      }
      lastY = window.scrollY;
      lastT = now;
    }, { passive: true });
  }

  /* ============================================================
     MEJORA (HARD): PESTAÑA ABANDONADA & CHASQUIDO AL VOLVER
     ============================================================ */
  function playReturnSnap() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const bufLen = Math.floor(ctx.sampleRate * 0.16);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.03));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 850;
      filter.Q.value = 2.0;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.75, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch (e) {}
  }

  function initAbandonedTabWatcher() {
    const originalTitle = document.title;
    const creepyTitles = [
      "¿A DÓNDE FUISTE?",
      "NO ME DEJES",
      "TIENES QUE ENCONTRARME",
      "VUELVE...",
      "I SEE YOU..."
    ];
    let titleInterval = null;

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        try {
          const chosen = SRC.abandonedAudios[Math.floor(Math.random() * SRC.abandonedAudios.length)];
          const a = new Audio(chosen);
          a.play().catch(() => {});
        } catch (e) {}

        let idx = 0;
        document.title = creepyTitles[0];
        titleInterval = setInterval(() => {
          idx = (idx + 1) % creepyTitles.length;
          document.title = creepyTitles[idx];
        }, 1800);
      } else {
        if (titleInterval) {
          clearInterval(titleInterval);
          titleInterval = null;
        }
        document.title = originalTitle;
        playReturnSnap();
      }
    });
  }

  /* ============================================================
     MEJORA (HARD): DETECCIÓN DE INACTIVIDAD
     ============================================================ */
  function initInactivityWatcher() {
    let afkTimer = null;
    const AFK_TIME = 22000; // 22 segundos quieto
    let isAfk = false;

    function resetAfk() {
      if (isAfk) {
        isAfk = false;
        root.classList.remove("lg-afk");
        playReturnSnap();
      }
      clearTimeout(afkTimer);
      afkTimer = setTimeout(() => {
        isAfk = true;
        root.classList.add("lg-afk");
      }, AFK_TIME);
    }

    ["mousemove", "mousedown", "keydown", "touchstart", "scroll"].forEach(ev => {
      window.addEventListener(ev, resetAfk, { passive: true });
    });
    resetAfk();
  }

  /* ---------- GESTOR DE CLIC EN DIFICULTADES & SALTAR ---------- */
  root.addEventListener("click", e => {
    const skipBtn = e.target.closest("#lgSkipBtn");
    if (skipBtn && (phase === "dark" || phase === "eyes")) {
      e.stopPropagation();
      skipToLevels();
      return;
    }
    const btn = e.target.closest(".lg-level-btn");
    if (!btn || phase !== "levels") return;
    const level = btn.dataset.level;

    timers.forEach(clearTimeout);
    stopIntroAudio();

    if (level === "easy") chooseEasy();
    else if (level === "normal") chooseNormal();
    else if (level === "hard") chooseHard();
  });
  /* ============================================================
     COMANDO: EVENEASIER (VIRUS POPUPS + SILENCIO + SCREAMER + REDIRECT)
     ============================================================ */
  window.triggerEvenEasier = function() {
    const term = document.getElementById("rooTerminalModal");
    if (term) term.style.display = "none";

    const overlay = document.createElement("div");
    overlay.id = "lgIdiotOverlay";
    overlay.style.cssText = "position:fixed;inset:0;z-index:2147483600;pointer-events:none;overflow:hidden;";
    document.body.appendChild(overlay);

    const masterVideo = document.createElement("video");
    masterVideo.src = "Recursos/Bienvenida/You%20are%20an%20idiot!!.mp4";
    masterVideo.autoplay = true;
    masterVideo.playsInline = true;
    masterVideo.volume = 1.0;
    masterVideo.style.cssText = "position:fixed;width:1px;height:1px;opacity:0.01;pointer-events:none;";
    document.body.appendChild(masterVideo);

    let popupCount = 0;
    let spawnTimer = null;
    let ended = false;

    function spawnPopup() {
      if (ended) return;
      popupCount++;
      const win = document.createElement("div");
      const w = Math.min(290, window.innerWidth * 0.7);
      const h = Math.round(w * 0.75);
      const maxX = Math.max(10, window.innerWidth - w - 20);
      const maxY = Math.max(10, window.innerHeight - h - 20);
      const posX = Math.random() * maxX;
      const posY = Math.random() * maxY;

      win.style.cssText =
        "position:fixed;left:" + Math.round(posX) + "px;top:" + Math.round(posY) + "px;" +
        "width:" + w + "px;height:" + h + "px;z-index:" + (2147483600 + popupCount) + ";" +
        "background:#000;border:2px solid #fff;box-shadow:4px 4px 0 #000, 0 0 16px rgba(255,255,255,0.4);" +
        "display:flex;flex-direction:column;pointer-events:auto;user-select:none;animation:lgPopIn 0.15s ease-out;";

      win.innerHTML =
        '<div style="background:#000080;color:#fff;font-family:monospace;font-size:12px;padding:3px 6px;display:flex;justify-content:space-between;align-items:center;font-weight:bold;border-bottom:1px solid #fff;">' +
          '<span>You are an idiot!!</span>' +
          '<span style="background:#c0c0c0;color:#000;padding:0 5px;font-size:10px;border:1px outset #fff;cursor:pointer;">✕</span>' +
        '</div>' +
        '<video src="Recursos/Bienvenida/You%20are%20an%20idiot!!.mp4" autoplay loop muted playsinline style="width:100%;flex:1;object-fit:cover;background:#000;display:block;"></video>';

      overlay.appendChild(win);
      const vid = win.querySelector("video");
      if (vid) vid.play().catch(() => {});
    }

    spawnPopup();
    masterVideo.play().catch(() => {});

    spawnTimer = setInterval(() => {
      spawnPopup();
      if (Math.random() < 0.5) spawnPopup();
    }, 450);

    function onVideoFinish() {
      if (ended) return;
      ended = true;
      if (spawnTimer) clearInterval(spawnTimer);
      masterVideo.pause();
      masterVideo.remove();
      overlay.remove();

      const black = document.createElement("div");
      black.id = "lgSilenceScreen";
      black.style.cssText = "position:fixed;inset:0;background:#000;z-index:2147483645;display:flex;align-items:center;justify-content:center;cursor:none;";
      document.body.appendChild(black);

      setTimeout(() => {
        const screamers = [
          "Recursos/Bienvenida/Dess%20lago.jpg",
          "Recursos/Bienvenida/Screamer_1.jpg",
          "Recursos/Bienvenida/Screamer_2.jpg"
        ];
        const chosen = screamers[Math.floor(Math.random() * screamers.length)];
        const img = document.createElement("img");
        img.src = chosen;
        img.style.cssText = "max-width:94vw;max-height:94vh;object-fit:contain;filter:contrast(1.3) brightness(1.15);animation:lgShake 0.07s infinite alternate;";
        black.appendChild(img);

        const preacher = new Audio("Recursos/Bienvenida/The%20Preacher%20Sound%20Effect.mp3");
        preacher.play().catch(() => {});

        let finished = false;
        const doRedirect = () => {
          if (finished) return;
          finished = true;
          img.remove();
          black.style.background = "#000";
          setTimeout(() => {
            window.location.href = "https://lostgirl-wasd.blogspot.com";
          }, 1000);
        };

        preacher.addEventListener("ended", doRedirect, { once: true });
        setTimeout(doRedirect, 6000);
      }, 5000);
    }

    masterVideo.addEventListener("ended", onVideoFinish, { once: true });
    setTimeout(() => { if (!ended) onVideoFinish(); }, 20000);
  };
})();
