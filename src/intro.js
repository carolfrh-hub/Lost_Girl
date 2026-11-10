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

    if (level === "easy") {
      // En modo fácil: se conserva la bienvenida de WASD intacta
      if (welcomeContent) welcomeContent.style.display = "block";
      if (panel) panel.style.display = "block";
      if (menu) menu.style.display = "flex";
    } else {
      // En modo normal y difícil: no hay bienvenida en el contenedor principal
      if (welcomeContent) welcomeContent.style.display = "none";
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
          // Nivel normal y difícil: animación de zoom hacia dentro de la pantalla y simular escritorio
          const heroWin = document.getElementById("rooHeroWin") || document.querySelector(".win.hero");
          if (heroWin) {
            heroWin.classList.remove("tv-power-on");
            heroWin.classList.add("screen-zoom-dive");
          }
          playCrtTurnOnSound();
          playDiskSeekSound();

          setTimeout(() => {
            openRetroDesktop();
          }, 850);
        }
      });
    }

    if (btnRead) {
      btnRead.addEventListener("click", () => {
        const target = document.querySelector(".columns") || document.getElementById("main");
        if (target) {
          const y = target.getBoundingClientRect().top + window.scrollY + 120;
          window.scrollTo({ top: y, behavior: "smooth" });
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
    // 1. Ocultar linterna (ya sin linterna en esta pantalla)
    const flash = q("#lgFlash");
    if (flash) flash.style.display = "none";
    if (root) root.style.display = "none";

    // 2. Iniciar zumbido ambiental de computadora vieja y sonido de lectura de disco
    startOldPcHum();
    playDiskSeekSound();

    let dt = document.getElementById("lgRetroDesktop");
    if (dt) dt.remove();

    dt = document.createElement("div");
    dt.id = "lgRetroDesktop";
    dt.className = "lg-retro-desktop";
    dt.innerHTML =
      '<div class="retro-top-bar">' +
        '<div class="retro-top-title"><span>[ LOST_GIRL_OS // ESTACIÓN DE TRABAJO ]</span></div>' +
        '<button type="button" class="retro-shutdown-btn" id="rooDesktopShutdownBtn">⏻ CERRAR SESIÓN</button>' +
      '</div>' +
      '<div class="retro-desktop-canvas" id="rooDesktopCanvas">' +
        '<div class="retro-desktop-icon" data-folder="expedientes">' +
          '<img src="Recursos/Game/Folder.png" alt="Carpeta" class="retro-folder-img" draggable="false" />' +
          '<span class="retro-folder-label">Expedientes</span>' +
        '</div>' +
        '<div class="retro-desktop-icon" data-folder="cintas">' +
          '<img src="Recursos/Game/Folder.png" alt="Carpeta" class="retro-folder-img" draggable="false" />' +
          '<span class="retro-folder-label">Cintas_Audio</span>' +
        '</div>' +
        '<div class="retro-desktop-icon" data-folder="notas">' +
          '<img src="Recursos/Game/Folder.png" alt="Carpeta" class="retro-folder-img" draggable="false" />' +
          '<span class="retro-folder-label">Notas_WASD</span>' +
        '</div>' +
        '<div class="retro-desktop-icon" data-folder="imagenes">' +
          '<img src="Recursos/Game/Folder.png" alt="Carpeta" class="retro-folder-img" draggable="false" />' +
          '<span class="retro-folder-label">Imágenes</span>' +
        '</div>' +
        '<div class="retro-desktop-icon" data-folder="void">' +
          '<img src="Recursos/Game/Folder.png" alt="Carpeta" class="retro-folder-img" draggable="false" />' +
          '<span class="retro-folder-label">Basurero_Void</span>' +
        '</div>' +
      '</div>';

    document.body.appendChild(dt);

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
      // Restaurar linterna si corresponde
      const curLvl = sessionStorage.getItem("lostGirlDifficulty") || phase;
      if (curLvl === "normal" || curLvl === "hard") {
        if (flash) flash.style.display = "block";
        if (root) root.style.display = "block";
      }
    });

    // Gestión de clics en las carpetas
    const folderContents = {
      expedientes: {
        title: "EXPEDIENTES_DEL_ABISMO",
        files: [
          { name: "informe_01.txt", text: "INFORME #01:\nEl monitor CRT no se apaga completamente. Se detectan pulsos en 15.7 kHz incluso con la antena desconectada. Quien lo mira por más de 3 minutos afirma ver siluetas reflejadas." },
          { name: "sujeto_04.log", text: "SUJETO #04:\nRelató haber escuchado crujidos de huesos cerca de la medianoche. Cuando encendió la linterna, las sombras huyeron hacia el marco de la ventana." },
          { name: "coordenadas.dat", text: "FRECUENCIAS CAPTADAS:\nCH 01: 54 MHz (Realidad)\nCH 02: 88 MHz (Man Room)\nCH 03: 666 MHz (Sin retorno)" }
        ]
      },
      cintas: {
        title: "CINTAS_RECUPERADAS",
        files: [
          { name: "Cinta_FindMe.wav", text: "REPRODUCIENDO CINTA DE AUDIO...\n* 'Please find me... I see you.'\n(Voz susurrada en el canal izquierdo)" },
          { name: "Registro_Preacher.mp3", text: "TRANSMISIÓN INTERCEPTADA:\n* 'Coward... You have to be stronger.'" }
        ]
      },
      notas: {
        title: "NOTAS_DE_WASD",
        files: [
          { name: "bitacora_desarrollo.txt", text: "WASD - NOTA INTERNA:\n'Estaba intentando hacer un blog normal con HTML y CSS retro. Pero los archivos comenzaron a modificarse solos. Hay carpetas en el servidor que no reconozco.'" },
          { name: "recordatorio.txt", text: "NO APAGUES EL MONITOR MIENTRAS LA LUZ BLANCA SIGA PARPADEANDO." }
        ]
      },
      imagenes: {
        title: "IMÁGENES_INTERCEPTADAS",
        files: [
          { name: "Friend_Asomandose.png", text: "ARCHIVO GRÁFICO #082\n[ Se observa una entidad de ojos alargados asomándose detrás del marco de la terminal ]" },
          { name: "Foto_Undertale.jpg", text: "ARCHIVO GRÁFICO #104\n[ Registro en la nieve: 'La luz blanca te llena de determinación' ]" }
        ]
      },
      void: {
        title: "BASURERO // ARCHIVOS_ELIMINADOS",
        files: [
          { name: "Gaster_Fragment.sys", text: "ENTRY NUMBER SEVENTEEN\nDARK DARKER YET DARKER\nTHE DARKNESS KEEPS GROWING\nTHE SHADOWS CUTTING DEEPER\nPHOTON READINGS NEGATIVE" },
          { name: "No_Mires.tmp", text: "ELLA TE ESTÁ BUSCANDO AHORA." }
        ]
      }
    };

    dt.querySelectorAll(".retro-desktop-icon").forEach(icon => {
      icon.addEventListener("click", () => {
        playFolderOpenSound();
        dt.querySelectorAll(".retro-desktop-icon").forEach(i => i.classList.remove("selected"));
        icon.classList.add("selected");

        const fKey = icon.dataset.folder;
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
