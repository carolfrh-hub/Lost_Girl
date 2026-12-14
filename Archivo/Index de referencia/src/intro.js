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
    ojos: BASE + "Ojos%20sin%20pupila.png",
    sonrisa: BASE + "Sonrisa.png",
    regNormalMusic: "Recursos/Game/Entrada/62.%2013am%20(DELTARUNE%20Chapter%203%2B4%20Soundtrack)%20-%20Toby%20Fox.mp3",
    regHardMusic: "Recursos/Game/Entrada/%5BDoctor%20Nowhere%5D%20THE%20BOILED%20ONE%20PHENOMENON%20-%20PHEN-228%20final%20message%20with%20subtitles.mp3",
    regConnectedBg: "Recursos/Game/Entrada/Connected.gif",
    regAlma: "Recursos/Game/Entrada/Alma.png",
    missingHeader: "Recursos/Game/Pistas/Missing.jpg",
    missingRandoms: [
      "Recursos/Game/Pistas/random_1.jpg",
      "Recursos/Game/Pistas/random_2.jpg",
      "Recursos/Game/Pistas/random_3.jpg",
      "Recursos/Game/Pistas/random_4.jpg"
    ],
    folderImg: "Recursos/Game/Folder.png",
    notepadImg: "Recursos/Game/Notepad.png",
    imagenImg: "Recursos/Game/Imagen.png",
    videoImg: "Recursos/Game/Video.png",
    openCloseSound: "Recursos/Game/Open-close.mp3",
    files200X: [
      "Recursos/Game/Signo%20de%20interrogaci%C3%B3n/200X/latest_record.mp4",
      "Recursos/Game/Signo%20de%20interrogaci%C3%B3n/200X/unknown_1.mp4"
    ],
    files201X: [
      "Recursos/Game/Signo%20de%20interrogaci%C3%B3n/201X/first_occurrence.mp4",
      "Recursos/Game/Signo%20de%20interrogaci%C3%B3n/201X/occurrence_1.mp4",
      "Recursos/Game/Signo%20de%20interrogaci%C3%B3n/201X/occurrence_2.mp4"
    ],
    files202X: [
      "Recursos/Game/Signo%20de%20interrogaci%C3%B3n/202X/hallucination_.mp4",
      "Recursos/Game/Signo%20de%20interrogaci%C3%B3n/202X/hallucination_1.mp4",
      "Recursos/Game/Signo%20de%20interrogaci%C3%B3n/202X/hallucination_2.mp4",
      "Recursos/Game/Signo%20de%20interrogaci%C3%B3n/202X/lost.jpg",
      "Recursos/Game/Signo%20de%20interrogaci%C3%B3n/202X/selfperception_1.mp4"
    ],
    memNormalVideo: "Recursos/Game/Memories/Normal/Lost_sideA.mp4",
    memHardVideos: [
      "Recursos/Game/Memories/Dif%C3%ADcil/Her.mov",
      "Recursos/Game/Memories/Dif%C3%ADcil/Lost_sideB.mp4"
    ],
    wasdVideo: "Recursos/Game/Wasd/hideandseek.mov"  };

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
    lgLog("Moviste el cursor de golpe; las voces callaron y aparecieron los ojos en la oscuridad.");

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

    // Mismo diseño de bienvenida en todos los niveles (Fácil, Normal y Difícil)
    if (welcomeContent) welcomeContent.style.display = "none";
    if (tagsBox) tagsBox.style.display = "none";
    if (panel) panel.style.display = "block";
    if (menu) menu.style.display = "flex";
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
            runSoulRegistration(() => {
              openRetroDesktop();
            });
          });
        }
      });
    }

    if (btnRead) {
      btnRead.addEventListener("click", () => {
        if (typeof window.openLostGirlEntries === "function") {
          window.openLostGirlEntries("");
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

  /* ---------- REGISTRO DE HISTORIAL (para Diagnostico.txt) ---------- */
  const LOG_KEY = "lostGirlSessionLog";
  function lgGetLog() {
    try {
      const raw = sessionStorage.getItem(LOG_KEY) || localStorage.getItem(LOG_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [];
  }
  function lgLog(msg) {
    try {
      const list = lgGetLog();
      const now = new Date();
      const t = now.toTimeString().slice(0, 8);
      if (list.length && list[list.length - 1].m === msg) return;
      list.push({ t, m: msg });
      while (list.length > 25) list.shift();
      const s = JSON.stringify(list);
      sessionStorage.setItem(LOG_KEY, s);
      localStorage.setItem(LOG_KEY, s);
    } catch (e) {}
  }

  /* ---------- ESTADO DEL ESCRITORIO (lo que guarda SavePoint.exe) ---------- */
  const DESKTOP_SAVE_KEY = "lostGirlDesktopSave";
  const MAX_DROP_BYTES = 1500000; // ~1.5 MB: archivos más grandes solo guardan su registro
  let desktopState = null;
  let desktopDirty = false;

  function loadDesktopState() {
    if (desktopState) return desktopState;
    desktopState = { notes: "", files: [], memoriesUnlocked: false, opened200X: false, opened201X: false, opened202X: false, unlocked200X: false, unlocked201X: false, unlocked202X: false, viewedTimelineFiles: { "200X": [], "201X": [], "202X": [] }, instructionsOpenedOnce: false, cluesOpenedAfterInstr: false, notesFirstOpenedShown: false, sightingBosque: false, wasdUnlocked: false, windows: {}, openWindows: [], funVal: null, saveCount: 0, savedAt: null };
    try {
      const raw = localStorage.getItem(DESKTOP_SAVE_KEY);
      if (raw) Object.assign(desktopState, JSON.parse(raw));
    } catch (e) {}
    return desktopState;
  }

  function markDesktopDirty() {
    desktopDirty = true;
    const b = document.getElementById("rooSaveDirty");
    if (b) b.classList.add("on");
    const np = document.querySelector("#lgRetroDesktop .np-state");
    if (np) np.textContent = "* Sin guardar — usa SavePoint.exe";
  }

  function persistDesktopState() {
    const st = loadDesktopState();
    st.saveCount = (st.saveCount || 0) + 1;
    st.savedAt = new Date().toLocaleString();
    let res = { ok: true };
    try {
      localStorage.setItem(DESKTOP_SAVE_KEY, JSON.stringify(st));
    } catch (e) {
      // Sin espacio: guardar todo excepto el contenido de los archivos arrastrados
      try {
        const lite = Object.assign({}, st, { files: (st.files || []).map(f => Object.assign({}, f, { data: f.kind === "text" ? f.data : null })) });
        localStorage.setItem(DESKTOP_SAVE_KEY, JSON.stringify(lite));
        res = { ok: false, error: "Sin espacio suficiente: algunas imágenes/archivos se guardaron solo como registro." };
      } catch (e2) {
        res = { ok: false, error: "No se pudo escribir en el almacenamiento del navegador." };
      }
    }
    desktopDirty = false;
    const b = document.getElementById("rooSaveDirty");
    if (b) b.classList.remove("on");
    const np = document.querySelector("#lgRetroDesktop .np-state");
    if (np) np.textContent = "Guardado";
    return res;
  }

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------- SIMULADOR DE ESCRITORIO CON CARPETAS (NORMAL Y DIFÍCIL) ---------- */
  /* ---------- REGISTRO DE USUARIO (CONEXIÓN DE ALMA — SOLO UNA VEZ) ---------- */
  const REG_STORAGE_KEY = "lostGirlUserRegistration";

  function getUserRegistration() {
    try {
      const raw = localStorage.getItem(REG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.name) return parsed;
      }
    } catch (e) {}
    return null;
  }

  function playTypeBlip() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!pcAudioCtx || pcAudioCtx.state === "closed") pcAudioCtx = new AC();
      const now = pcAudioCtx.currentTime;
      const osc = pcAudioCtx.createOscillator();
      const g = pcAudioCtx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(520 + Math.random() * 60, now);
      g.gain.setValueAtTime(0.035, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.035);
      osc.connect(g);
      g.connect(pcAudioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch (e) {}
  }

  function playSoulMoveBeep(freq) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!pcAudioCtx || pcAudioCtx.state === "closed") pcAudioCtx = new AC();
      const now = pcAudioCtx.currentTime;
      const osc = pcAudioCtx.createOscillator();
      const g = pcAudioCtx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq || 660, now);
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(g);
      g.connect(pcAudioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    } catch (e) {}
  }

  function runSoulRegistration(onComplete, forceRun) {
    const existing = getUserRegistration();
    if (existing && !forceRun) {
      window.lostGirlUser = existing;
      if (typeof onComplete === "function") onComplete(existing);
      return;
    }

    // Ocultar linterna e intro mientras corre el registro
    const flash = q("#lgFlash");
    if (flash) flash.style.display = "none";
    if (root) root.style.display = "none";

    // Música de fondo según dificultad
    const curLvl = sessionStorage.getItem("lostGirlDifficulty") || phase || "normal";
    const bgSrc = curLvl === "hard" ? SRC.regHardMusic : SRC.regNormalMusic;
    let bgAudio = null;
    if (bgSrc) {
      try {
        bgAudio = new Audio(bgSrc);
        bgAudio.loop = true;
        bgAudio.volume = 0.65;
        bgAudio.play().catch(() => {});
      } catch (e) {}
    }

    let reg = document.getElementById("lgSoulRegistration");
    if (reg) reg.remove();

    reg = document.createElement("div");
    reg.id = "lgSoulRegistration";
    reg.className = "lg-soul-reg";
    reg.style.backgroundImage = 'url("' + SRC.regConnectedBg + '")';
    reg.innerHTML =
      '<div class="lg-soul-reg-vignette"></div>' +
      '<button type="button" class="lg-soul-skip-btn" id="lgSoulSkipBtn">[ SALTAR INICIO DE SESIÃ“N â­ ]</button>' +
      '<div class="lg-soul-reg-stage">' +
        '<div class="lg-soul-reg-text" id="lgSoulRegText"></div>' +
        '<div class="lg-soul-center-wrap" id="lgSoulCenterWrap">' +
          '<img src="' + SRC.regAlma + '" alt="Alma" class="lg-soul-img" id="lgSoulCenterImg" draggable="false" />' +
        '</div>' +
        '<div class="lg-soul-options" id="lgSoulOptions" style="display:none;"></div>' +
        '<div class="lg-soul-name-wrap" id="lgSoulNameWrap" style="display:none;">' +
          '<div class="lg-soul-name-row">' +
            '<img src="' + SRC.regAlma + '" alt="" class="lg-soul-cursor-img" draggable="false" />' +
            '<input type="text" id="lgSoulNameInput" class="lg-soul-name-input" maxlength="20" autocomplete="off" spellcheck="false" placeholder="..." />' +
          '</div>' +
          '<div class="lg-soul-hint">[ PRESIONA ENTER PARA CONFIRMAR ]</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(reg);

    const textEl = reg.querySelector("#lgSoulRegText");
    const centerWrap = reg.querySelector("#lgSoulCenterWrap");
    const optionsEl = reg.querySelector("#lgSoulOptions");
    const nameWrap = reg.querySelector("#lgSoulNameWrap");
    const nameInput = reg.querySelector("#lgSoulNameInput");

    let active = true;
    let keyHandler = null;

    function typeLine(str, charMs, cb) {
      if (!active) return;
      textEl.textContent = "";
      let i = 0;
      function nextChar() {
        if (!active) return;
        if (i < str.length) {
          const ch = str.charAt(i++);
          textEl.textContent += ch;
          if (ch !== " ") playTypeBlip();
          setTimeout(nextChar, charMs);
        } else if (typeof cb === "function") {
          cb();
        }
      }
      nextChar();
    }

    // Secuencia inicial de mensajes
    const introSequence = [
      { text: "BIENVENIDO", action: null },
      { text: "YA ME PRESENTÉ", action: null },
      { text: "¿SABES QUIEN SOY, NO?", action: null },
      { text: "ES PAN COMIDO", action: null },
      { text: "TIENES QUE HACERLO", action: null },
      {
        text: "TIENES QUE AYUDAR",
        before: () => {
          // La música se detiene de golpe
          if (bgAudio) {
            try { bgAudio.pause(); } catch (e) {}
          }
          reg.classList.add("lg-soul-music-cut");
        }
      },
      { text: "ESTA VEZ TIENES QUE AYUDAR", action: null }
    ];

    let stepIdx = 0;
    function runNextIntroLine() {
      if (!active) return;
      if (stepIdx >= introSequence.length) {
        // La música sigue
        reg.classList.remove("lg-soul-music-cut");
        if (bgAudio) {
          try { bgAudio.play().catch(() => {}); } catch (e) {}
        }
        startQuestions();
        return;
      }
      const item = introSequence[stepIdx++];
      if (typeof item.before === "function") item.before();
      typeLine(item.text, 78, () => {
        setTimeout(runNextIntroLine, 2000);
      });
    }

    // Cuestionario con el Alma como selector
    const questions = [
      {
        key: "bloodType",
        q: "¿TU TIPO DE SANGRE FAVORITO?",
        opts: ["A", "AB", "B", "C", "D"]
      },
      {
        key: "gift",
        q: "POR FAVOR ELIGE UN REGALO.",
        opts: ["BONDAD", "MENTE", "AMBICIÓN", "VALENTÍA", "VOZ"]
      },
      {
        key: "honest",
        q: "¿HAS RESPONDIDO HONESTAMENTE?",
        opts: ["SÍ", "NO"]
      },
      {
        key: "pain",
        q: "USTED RECONOCE LA POSIBILIDAD DE DOLOR Y CONVULSIONES.",
        opts: ["SÍ", "NO"]
      }
    ];

    const answers = {};
    let qIdx = 0;
    let selIdx = 0;
    let canSelect = false;

    function renderOptions(opts) {
      optionsEl.innerHTML = "";
      opts.forEach((opt, idx) => {
        const row = document.createElement("div");
        row.className = "lg-soul-opt" + (idx === selIdx ? " selected" : "");
        row.dataset.idx = idx;
        row.innerHTML =
          '<span class="lg-soul-opt-heart">' +
            '<img src="' + SRC.regAlma + '" alt="" class="lg-soul-cursor-img" draggable="false" />' +
          '</span>' +
          '<span class="lg-soul-opt-label">' + opt + '</span>';
        row.addEventListener("mouseenter", () => {
          if (!canSelect || selIdx === idx) return;
          selIdx = idx;
          updateOptionSelection();
          playSoulMoveBeep(620);
        });
        row.addEventListener("click", () => {
          if (!canSelect) return;
          selIdx = idx;
          updateOptionSelection();
          confirmOption();
        });
        optionsEl.appendChild(row);
      });
      const hint = document.createElement("div");
      hint.className = "lg-soul-hint";
      hint.textContent = "[ ↑/↓ MOVER ALMA · ENTER PARA ELEGIR ]";
      optionsEl.appendChild(hint);
    }

    function updateOptionSelection() {
      optionsEl.querySelectorAll(".lg-soul-opt").forEach((el, i) => {
        if (i === selIdx) el.classList.add("selected");
        else el.classList.remove("selected");
      });
    }

    function confirmOption() {
      if (!canSelect) return;
      canSelect = false;
      playSoulMoveBeep(880);
      const curQ = questions[qIdx];
      answers[curQ.key] = curQ.opts[selIdx];
      qIdx++;
      optionsEl.style.display = "none";
      setTimeout(showCurrentQuestion, 350);
    }

    function showCurrentQuestion() {
      if (!active) return;
      if (qIdx >= questions.length) {
        askUserName();
        return;
      }
      const curQ = questions[qIdx];
      selIdx = 0;
      typeLine(curQ.q, 55, () => {
        if (!active) return;
        renderOptions(curQ.opts);
        optionsEl.style.display = "flex";
        canSelect = true;
      });
    }

    function startQuestions() {
      // Ocultar el alma grande central para que ahora funcione como selector en las respuestas
      centerWrap.style.display = "none";
      keyHandler = e => {
        if (!canSelect) return;
        const curQ = questions[qIdx];
        if (!curQ) return;
        if (e.key === "ArrowDown" || e.key === "Down" || e.key === "s" || e.key === "S" || e.key === "ArrowRight") {
          e.preventDefault();
          selIdx = (selIdx + 1) % curQ.opts.length;
          updateOptionSelection();
          playSoulMoveBeep(620);
        } else if (e.key === "ArrowUp" || e.key === "Up" || e.key === "w" || e.key === "W" || e.key === "ArrowLeft") {
          e.preventDefault();
          selIdx = (selIdx - 1 + curQ.opts.length) % curQ.opts.length;
          updateOptionSelection();
          playSoulMoveBeep(620);
        } else if (e.key === "Enter") {
          e.preventDefault();
          confirmOption();
        }
      };
      window.addEventListener("keydown", keyHandler);
      showCurrentQuestion();
    }

    function askUserName() {
      if (keyHandler) {
        window.removeEventListener("keydown", keyHandler);
        keyHandler = null;
      }
      optionsEl.style.display = "none";
      typeLine("DIME TU NOMBRE", 68, () => {
        if (!active) return;
        nameWrap.style.display = "flex";
        setTimeout(() => nameInput.focus(), 60);
      });

      function submitName() {
        const val = (nameInput.value || "").trim();
        if (!val) {
          playSpasmClick();
          nameInput.focus();
          return;
        }
        finishRegistration(val);
      }

      nameInput.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          submitName();
        } else if (e.key.length === 1) {
          playTypeBlip();
        }
      });
    }

    const skipBtn = reg.querySelector("#lgSoulSkipBtn");
    if (skipBtn) {
      skipBtn.addEventListener("click", () => {
        if (!active) return;
        const prev = getUserRegistration();
        const fallbackName = (prev && prev.name) ? prev.name : "WASD_USER";
        lgLog("Saltaste el inicio de sesiÃ³n.");
        finishRegistration(fallbackName, true);
      });
    }

    function finishRegistration(userName, skipped) {
      active = false;
      if (keyHandler) {
        window.removeEventListener("keydown", keyHandler);
        keyHandler = null;
      }
      playSoulMoveBeep(960);
      if (bgAudio) {
        try {
          bgAudio.pause();
          bgAudio.currentTime = 0;
        } catch (e) {}
      }
      const data = {
        name: userName,
        bloodType: answers.bloodType || "A",
        gift: answers.gift || "VOZ",
        honest: answers.honest || "SÍ",
        pain: answers.pain || "SÍ",
        registeredAt: new Date().toLocaleString()
      };
      try {
        localStorage.setItem(REG_STORAGE_KEY, JSON.stringify(data));
      } catch (e) {}
      window.lostGirlUser = data;
      lgLog('Completaste el registro inicial como "' + userName + '" (Don: ' + data.gift + ', Sangre: ' + data.bloodType + ').');

      reg.classList.add("lg-soul-reg-out");
      setTimeout(() => {
        if (reg) reg.remove();
        if (typeof onComplete === "function") onComplete(data);
      }, 650);
    }

    setTimeout(runNextIntroLine, 600);
  }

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

    // Restaurar FUN guardado en el último Punto de Guardado si esta sesión aún no tiene uno
    const st = loadDesktopState();
    if (!sessionStorage.getItem("lostGirlFunValueTouched") && st.funVal && st.funVal !== funVal) {
      funVal = st.funVal;
      window.lostGirlFun = funVal;
      try { sessionStorage.setItem("lostGirlFunValue", funVal); } catch (e) {}
    }
    try { sessionStorage.setItem("lostGirlFunValueTouched", "1"); } catch (e) {}
    const funInfo = getDesktopFunInfo(funVal);
    const userReg = getUserRegistration();

    let dt = document.getElementById("lgRetroDesktop");
    if (dt) dt.remove();
    lgLog("Entraste a la computadora vieja (LOST_GIRL_OS, FUN " + funVal + ").");

    const FOLDER_IMG = SRC.folderImg || "Recursos/Game/Folder.png";
    const NOTEPAD_IMG = SRC.notepadImg || "Recursos/Game/Notepad.png";
    const IMAGEN_IMG = SRC.imagenImg || "Recursos/Game/Imagen.png";
    const VIDEO_IMG = SRC.videoImg || "Recursos/Game/Video.png";

    const iconHtml = (folder, label, extraStyle, customImg) =>
      '<div class="retro-desktop-icon" data-folder="' + folder + '">' +
        '<img src="' + (customImg || FOLDER_IMG) + '" alt="' + label + '" class="retro-folder-img" draggable="false"' + (extraStyle ? ' style="' + extraStyle + '"' : '') + ' />' +
        '<span class="retro-folder-label">' + label + '</span>' +
      '</div>';

    dt = document.createElement("div");
    dt.id = "lgRetroDesktop";
    dt.className = "lg-retro-desktop " + funInfo.cssClass;
    dt.innerHTML =
      '<div class="retro-top-bar">' +
        '<div class="retro-top-title"><span>[ LOST_GIRL_OS // ' + funInfo.code + (userReg && userReg.name ? ' // USUARIO: ' + escHtml(userReg.name) : '') + ' ]</span></div>' +
        '<button type="button" class="retro-fun-chip" id="rooDesktopFunChip" title="Calibrar frecuencia FUN">[ FUN: ' + funVal + ' // CALIBRAR ]</button>' +
        '<button type="button" class="retro-shutdown-btn" id="rooDesktopReloginBtn" title="Repetir preguntas de inicio de sesión">↻ REPETIR INICIO DE SESIÓN</button>' +
        '<button type="button" class="retro-shutdown-btn" id="rooDesktopShutdownBtn">⏻ CERRAR SESIÓN</button>' +
      '</div>' +
      '<div class="retro-desktop-canvas" id="rooDesktopCanvas">' +
        '<div class="retro-desktop-col" id="rooDesktopCol1">' +
          iconHtml("notes", "Notes") +
          iconHtml("memories", "Memories") +
          iconHtml("question", "?") +
          iconHtml("trash", "Trash") +
        '</div>' +
        '<div class="retro-desktop-col" id="rooDesktopCol2">' +
          iconHtml("pistas", "Clues") +
        '</div>' +
        '<div class="retro-desktop-col" id="rooDesktopCol3"></div>' +
      '</div>';

    document.body.appendChild(dt);
    const canvas = dt.querySelector("#rooDesktopCanvas");
    const col1 = dt.querySelector("#rooDesktopCol1");
    const col2 = dt.querySelector("#rooDesktopCol2");
    const col3 = dt.querySelector("#rooDesktopCol3");

    /* ===== SONIDO DE DESBLOQUEO (Open-close.mp3) ===== */
    function playOpenCloseSound() {
      try {
        if (SRC.openCloseSound) {
          const a = new Audio(SRC.openCloseSound);
          a.volume = 0.85;
          a.play().catch(() => {});
        }
      } catch (e) {}
    }

    /* ===== GESTOR DE VENTANAS (múltiples, arrastrables, recordadas al guardar) ===== */
    let zTop = 300;
    let cascade = 0;
    let restoring = false;
    const WIN_OPENERS = {};
    const isPersistable = key => !!WIN_OPENERS[key] || key.indexOf("drop:") === 0 || key.indexOf("vid:") === 0 || key.indexOf("img:") === 0;

    function trackOpen(key, open) {
      if (!isPersistable(key)) return;
      const list = st.openWindows || (st.openWindows = []);
      const i = list.indexOf(key);
      if (open && i === -1) list.push(key);
      if (!open && i !== -1) list.splice(i, 1);
      if (!restoring) markDesktopDirty();
    }

    function closeWin(key) {
      const w = dt.querySelector('[data-win-key="' + key + '"]');
      if (w) {
        w.querySelectorAll("video, audio").forEach(m => { try { m.pause(); } catch (e) {} });
        w.remove();
      }
      trackOpen(key, false);
    }

    function spawnWin(win, key) {
      const old = dt.querySelector('[data-win-key="' + key + '"]');
      if (old) {
        old.querySelectorAll("video, audio").forEach(m => { try { m.pause(); } catch (e) {} });
        old.remove();
      }
      win.dataset.winKey = key;
      const saved = st.windows && st.windows[key];
      if (saved) {
        win.style.left = saved.x + "px";
        win.style.top = saved.y + "px";
      } else {
        const off = (cascade++ % 7) * 26;
        win.style.left = "calc(24% + " + off + "px)";
        win.style.top = "calc(10% + " + off + "px)";
      }
      win.style.zIndex = ++zTop;
      dt.appendChild(win);
      win.querySelectorAll(".retro-win-close").forEach(b => b.addEventListener("click", () => closeWin(key)));
      trackOpen(key, true);
      return win;
    }

    function makeWin(key, title, bodyHtml, width, extraClass) {
      const win = document.createElement("div");
      win.className = "retro-folder-window" + (extraClass ? " " + extraClass : "");
      if (width) win.style.width = width;
      win.innerHTML =
        '<div class="retro-win-titlebar">' +
          '<span>[ ' + title + ' ]</span>' +
          '<button type="button" class="retro-win-close">✕</button>' +
        '</div>' + bodyHtml;
      return spawnWin(win, key);
    }

    // Reproductor de video dentro de una ventana retro
    function openVideoWin(key, title, src, onEnded) {
      playDiskSeekSound();
      const win = makeWin(
        "vid:" + key,
        title,
        '<div class="retro-video-body">' +
          '<video src="' + src + '" controls autoplay playsinline class="retro-video-player"></video>' +
        '</div>',
        "min(460px, 92vw)"
      );
      if (typeof onEnded === "function") {
        const vidEl = win.querySelector("video");
        if (vidEl) vidEl.addEventListener("ended", onEnded, { once: true });
      }
      return win;
    }

    // Visor de imagen dentro de una ventana retro
    function openImageWin(key, title, src) {
      playDiskSeekSound();
      return makeWin(
        "img:" + key,
        title,
        '<div class="retro-drop-view">' +
          '<img src="' + src + '" alt="' + escHtml(title) + '" />' +
        '</div>',
        "min(460px, 92vw)"
      );
    }

    // Arrastrar cualquier ventana desde su barra de título
    dt.addEventListener("pointerdown", e => {
      const win = e.target.closest(".retro-folder-window, .retro-fun-calibrator-modal, .retro-error-dialog");
      if (!win || win.parentElement !== dt) return;
      win.style.zIndex = ++zTop;
      const handle = e.target.closest(".retro-win-titlebar, .retro-fun-modal-header, .retro-error-titlebar, .retro-browser-pathbar");
      if (!handle || e.target.closest("button, input, textarea, a")) return;
      e.preventDefault();
      const box = dt.getBoundingClientRect();
      const r = win.getBoundingClientRect();
      win.style.animation = "none";
      win.style.transform = "none";
      win.style.right = "auto";
      win.style.bottom = "auto";
      win.style.left = (r.left - box.left) + "px";
      win.style.top = (r.top - box.top) + "px";
      const ox = e.clientX - r.left, oy = e.clientY - r.top;
      win.classList.add("retro-dragging");
      const move = ev => {
        const x = Math.max(60 - r.width, Math.min(box.width - 60, ev.clientX - box.left - ox));
        const y = Math.max(0, Math.min(box.height - 32, ev.clientY - box.top - oy));
        win.style.left = x + "px";
        win.style.top = y + "px";
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        win.classList.remove("retro-dragging");
        const key = win.dataset.winKey;
        if (key) {
          st.windows = st.windows || {};
          st.windows[key] = { x: parseInt(win.style.left, 10) || 0, y: parseInt(win.style.top, 10) || 0 };
          markDesktopDirty();
        }
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });

    // Evitar que soltar archivos fuera de Clues haga que el navegador los abra
    dt.addEventListener("dragover", e => e.preventDefault());
    dt.addEventListener("drop", e => e.preventDefault());

    function showDesktopDialog(title, text, key) {
      return makeWin(key || "dialog", title,
        '<div class="retro-win-body">' +
          '<div class="retro-file-content-view" style="display:block; white-space:pre-wrap;">' + text + '</div>' +
        '</div>', "min(500px, 90vw)");
    }

    /* ===== PUNTO DE GUARDADO Y BOTÓN DE RESET (esquina superior derecha) ===== */
    const saveResetDock = document.createElement("div");
    saveResetDock.className = "retro-save-reset-dock";

    const resetPointIcon = document.createElement("div");
    resetPointIcon.className = "retro-desktop-icon";
    resetPointIcon.id = "rooDesktopResetIcon";
    resetPointIcon.title = "Reiniciar todo el progreso de esta computadora";
    resetPointIcon.innerHTML =
      '<div class="retro-reset-symbol">↺</div>' +
      '<span class="retro-folder-label" style="color:#ff6666;">Reset.exe</span>';
    resetPointIcon.addEventListener("click", () => {
      playSpasmClick();
      const rWin = makeWin(
        "reset-confirm",
        "RESET.EXE // REINICIAR PROGRESO",
        '<div class="retro-win-body" style="text-align:center;">' +
          '<p>¿Deseas reiniciar todo tu progreso en esta computadora?<br><small style="color:#aaa;">(Se borrarán notas, pistas, desbloqueos y archivos guardados)</small></p>' +
          '<div style="display:flex; justify-content:center; gap:14px; margin-top:14px;">' +
            '<button type="button" class="retro-shutdown-btn" id="rooBtnConfirmReset" style="color:#ff4444; border-color:#ff4444;">[ SÍ, REINICIAR ]</button>' +
            '<button type="button" class="retro-shutdown-btn" id="rooBtnCancelReset" style="color:#ccc; border-color:#ccc;">[ CANCELAR ]</button>' +
          '</div>' +
        '</div>',
        "min(420px, 90vw)"
      );
      rWin.querySelector("#rooBtnCancelReset").addEventListener("click", () => closeWin("reset-confirm"));
      rWin.querySelector("#rooBtnConfirmReset").addEventListener("click", () => {
        try {
          localStorage.removeItem(DESKTOP_SAVE_KEY);
          localStorage.removeItem(LOG_KEY);
          sessionStorage.removeItem(LOG_KEY);
        } catch (e) {}
        desktopState = null;
        desktopDirty = false;
        playCrtTurnOnSound();
        openRetroDesktop();
      });
    });

    const savePointIcon = document.createElement("div");
    savePointIcon.className = "retro-desktop-icon";
    savePointIcon.id = "rooDesktopSaveIcon";
    savePointIcon.title = "Guardar todo lo que hiciste en esta pantalla";
    savePointIcon.innerHTML =
      '<div class="retro-save-star">✦</div>' +
      '<span class="retro-folder-label" style="color:#fff;">SavePoint.exe</span>' +
      '<span class="retro-save-dirty' + (desktopDirty ? ' on' : '') + '" id="rooSaveDirty">* cambios sin guardar</span>';
    savePointIcon.addEventListener("click", () => {
      playDiskSeekSound();
      if (window.Sfx && typeof window.Sfx.saveFanfare === "function") window.Sfx.saveFanfare();
      st.funVal = funVal;
      let sv = null;
      if (window.SaveEngine && typeof window.SaveEngine.save === "function") {
        try { sv = window.SaveEngine.save(); } catch (e) {}
      }
      const res = persistDesktopState();
      lgLog("Guardaste tu progreso en el Punto de Guardado (#" + st.saveCount + ").");
      showDesktopDialog(
        "PUNTO DE GUARDADO // DETERMINACIÓN",
        "✦ [" + (res.ok ? "ARCHIVO GUARDADO CON ÉXITO" : "GUARDADO PARCIAL") + "]\n\n" +
        (userReg && userReg.name ? "Usuario: " + escHtml(userReg.name) + "\n" : "") +
        (sv ? "Nivel (LV): " + sv.lv + "\n" : "") +
        "Guardado #" + st.saveCount + "\n" +
        "Fecha/Hora: " + st.savedAt + "\n\n" +
        "Bloc de notas: " + (st.notes || "").length + " caracteres\n" +
        "Archivos en Clues: " + (st.files || []).length + "\n" +
        "Memories: " + (st.memoriesUnlocked ? "DESBLOQUEADA" : "BLOQUEADA") + "\n" +
        "Ventanas abiertas: " + (st.openWindows || []).length + "\n" +
        "Frecuencia FUN: " + funVal + "\n" +
        (res.ok ? "" : "\n⚠ " + res.error + "\n") +
        "\n* Tu Determinación ha sido grabada en el sistema.",
        "save-dialog"
      );
    });

    saveResetDock.appendChild(resetPointIcon);
    saveResetDock.appendChild(savePointIcon);
    canvas.appendChild(saveResetDock);

    /* ===== INSTRUCTIONS (segunda columna, icono Notepad) ===== */
    const instructionsIcon = document.createElement("div");
    instructionsIcon.className = "retro-desktop-icon";
    instructionsIcon.innerHTML =
      '<img src="' + NOTEPAD_IMG + '" alt="Instructions" class="retro-folder-img" draggable="false" />' +
      '<span class="retro-folder-label" data-real="Instructions">Instructions</span>';
    const instrLabel = instructionsIcon.querySelector(".retro-folder-label");
    const whisperTimer = setInterval(() => {
      if (!document.body.contains(instructionsIcon)) { clearInterval(whisperTimer); return; }
      instrLabel.textContent = "Debes encontrarla";
      instrLabel.classList.add("retro-whisper");
      setTimeout(() => {
        instrLabel.textContent = instrLabel.dataset.real;
        instrLabel.classList.remove("retro-whisper");
      }, 160 + Math.random() * 120);
    }, 6500 + Math.random() * 3000);

    const pistasIcon = dt.querySelector('.retro-desktop-icon[data-folder="pistas"]');

    // Control de brillo:
    // 1. Al inicio solo brilla Instructions.
    // 2. Al abrir Instructions por primera vez, solo brilla Clues.
    // 3. Al abrir Clues después, ya no brilla nada.
    function updateDesktopGlowState() {
      instructionsIcon.classList.remove("retro-instructions-blinking");
      if (pistasIcon) pistasIcon.classList.remove("retro-instructions-blinking");
      if (!st.instructionsOpenedOnce) {
        instructionsIcon.classList.add("retro-instructions-blinking");
      } else if (!st.cluesOpenedAfterInstr) {
        if (pistasIcon) pistasIcon.classList.add("retro-instructions-blinking");
      }
    }
    updateDesktopGlowState();

    WIN_OPENERS["instrucciones"] = () => {
      if (!restoring && !st.instructionsOpenedOnce) {
        st.instructionsOpenedOnce = true;
        markDesktopDirty();
        updateDesktopGlowState();
      }
      const curUser = getUserRegistration();
      const uName = (curUser && curUser.name) ? escHtml(curUser.name) : "operador";
      const curLvl = sessionStorage.getItem("lostGirlDifficulty") || phase || "normal";
      const normalClueLine = curLvl === "normal" ? "\nPista: Acompleta el cartel de se busca\n" : "";
      showDesktopDialog(
        "INSTRUCTIONS // LOST GIRL OS",
        "INSTRUCCIONES DE LA ESTACIÓN (LOST GIRL OS):\n" +
        "Bienvenido, " + uName + ".\n" +
        "Computadora encontrada, recopila información relevante antes de desechar el equipo.\n" +
        "Revisa el diagnostico proporcionado. \n" +
        '<span class="retro-hidden-msg" title="">Debes encontrarla. Ella sigue ahí.</span>\n' +
        normalClueLine +
        "--------------------------------------------------\n" +
        "Haz clic en el chip [ FUN: " + funVal + " // CALIBRAR ] en la barra superior para cambiar la frecuencia.",
        "instrucciones"
      );
    };
    instructionsIcon.addEventListener("click", () => { playDiskSeekSound(); WIN_OPENERS["instrucciones"](); });
    col2.appendChild(instructionsIcon);

    /* ===== DIAGNOSIS (segunda columna, icono Notepad, con botón de refrescar) ===== */
    const diagIcon = document.createElement("div");
    diagIcon.className = "retro-desktop-icon";
    diagIcon.innerHTML =
      '<img src="' + NOTEPAD_IMG + '" alt="Diagnosis" class="retro-folder-img" draggable="false" />' +
      '<span class="retro-folder-label">Diagnosis</span>';
    WIN_OPENERS["diagnostico"] = () => {
      function buildDiagText() {
        const log = lgGetLog();
        const curUser = getUserRegistration();
        const lvl = sessionStorage.getItem("lostGirlDifficulty") || "desconocida";
        const lvlName = { easy: "EASY", normal: "NORMAL", hard: "HARD" }[lvl] || lvl.toUpperCase();
        let resumen;
        if (log.length) {
          resumen = log.map(e => "[" + e.t + "] " + e.m).join("\n");
        } else {
          resumen =
            "[--:--:--] Oscuridad absoluta. Voces murmurando alrededor de los espirales.\n" +
            "[--:--:--] Movimiento brusco. Silencio. Dos ojos aparecieron en la negrura.\n" +
            "[--:--:--] Crujido de huesos. Una voz dio la bienvenida.\n" +
            "[--:--:--] Elegiste una dificultad y la linterna empezó a fallar.\n" +
            "[--:--:--] La pantalla te absorbió hasta esta computadora.";
        }
        return (
          "ESTACIÓN LOST GIRL OS // " + funInfo.code + "\n\n" +
          "RESUMEN DE LO QUE PASÓ ANTES DE LLEGAR A ESTE PUNTO:\n\n" +
          escHtml(resumen) + "\n\n" +
          "--------------------------------------------------\n" +
          "ESTADO ACTUAL:\n" +
          (curUser && curUser.name ? "Operador registrado: " + escHtml(curUser.name) + " (Don: " + escHtml(curUser.gift || "-") + ", Sangre: " + escHtml(curUser.bloodType || "-") + ")\n" : "") +
          "Dificultad: " + lvlName + "\n" +
          "Frecuencia FUN: " + funVal + " (" + funInfo.status + ")\n" +
          "Lugar de avistamiento: " + (st.sightingBosque ? "Bosque" : "Desconocido") + "\n" +
          "Guardados: " + (st.saveCount || 0) + (st.savedAt ? " · último: " + st.savedAt : "") + "\n" +
          "Pistas recolectadas: " + (1 + (st.files || []).length) + "\n" +
          "Memories: " + (st.memoriesUnlocked ? "abierta" : "cerrada con contraseña") + "\n\n" +
          "La señal está estable... de momento."
        );
      }

      const win = makeWin(
        "diagnostico",
        "DIAGNOSIS // HISTORIAL PREVIO",
        '<div class="retro-win-body">' +
          '<div style="display:flex; justify-content:flex-end; gap:8px; margin-bottom:8px;">' +
            '<button type="button" class="retro-shutdown-btn" id="rooBtnRefreshDiag" style="color:#88ff88; border-color:#88ff88;">[ ↻ REFRESCAR DIAGNÓSTICO ]</button>' +
          '</div>' +
          '<div class="retro-file-content-view" id="rooDiagContentView" style="display:block; white-space:pre-wrap; margin-top:0;">' +
            buildDiagText() +
          '</div>' +
        '</div>',
        "min(520px, 92vw)"
      );
      const btnRef = win.querySelector("#rooBtnRefreshDiag");
      const viewEl = win.querySelector("#rooDiagContentView");
      if (btnRef && viewEl) {
        btnRef.addEventListener("click", () => {
          playDiskSeekSound();
          viewEl.innerHTML = buildDiagText();
        });
      }
    };
    diagIcon.addEventListener("click", () => { playDiskSeekSound(); WIN_OPENERS["diagnostico"](); });
    col2.appendChild(diagIcon);

    /* ===== ICONOS ANÓMALOS SEGÚN FUN (tercera columna, sin brillo) ===== */
    function addAnomalyIcon(cls, imgStyle, label, labelColor, onClick, useNotepad) {
      const ic = document.createElement("div");
      ic.className = "retro-desktop-icon" + (cls ? " " + cls : "");
      ic.innerHTML =
        '<img src="' + (useNotepad ? NOTEPAD_IMG : FOLDER_IMG) + '" alt="" class="retro-folder-img" style="' + imgStyle + '" draggable="false" />' +
        '<span class="retro-folder-label" style="color:' + labelColor + ';">' + label + '</span>';
      ic.addEventListener("click", onClick);
      col3.appendChild(ic);
    }

    if (funVal >= 96) {
      addAnomalyIcon("void-anomaly-icon", "filter: invert(1) hue-rotate(180deg);", "VOID_BREACH.exe", "#ff2266", () => {
        playSpasmClick();
        try { if (SRC.abandonedAudios && SRC.abandonedAudios[0]) new Audio(SRC.abandonedAudios[0]).play().catch(() => {}); } catch (e) {}
        showDesktopDialog("BRECHA CRÍTICA // SECTOR 99", "You are straying from the path.", "void");
      });
    } else if (funVal >= 89) {
      addAnomalyIcon("gaster-anomaly-icon", "filter: grayscale(1);", "ENTRY_17.sys", "#fff", () => {
        playDiskSeekSound();
        showGasterDesktopEntry();
      }, true);
    } else if (funVal >= 79) {
      addAnomalyIcon("", "filter: sepia(1) hue-rotate(340deg);", "CAM_04_NOCHE.rec", "#ffaa44", () => {
        playDiskSeekSound();
        showDesktopDialog(
          "CIRCUITO CERRADO // CÁMARA 04",
          "[03:14:02 AM] Sensor infrarrojo activo en pasillo este.\n" +
          "[03:14:18 AM] Distorsión electromagnética de 15.75 kHz.\n" +
          "[03:14:26 AM] Una figura alargada con sonrisa se asoma por el cristal.\n" +
          "[03:14:50 AM] La entidad observa fijamente el lente... ¡APAGA LA PANTALLA!\n" +
          "[03:15:00 AM] SEÑAL PERDIDA.",
          "cam04"
        );
      }, true);
    } else if (funVal >= 66) {
      addAnomalyIcon("", "", "EXPEDIENTE.enc", "#00ffcc", () => {
        playDiskSeekSound();
        showDecryptDesktopTool();
      }, true);
    } else if (funVal >= 51) {
      // 51 - 65: No tiene nada de momento
    } else if (funVal >= 36) {
      addAnomalyIcon("", "", "KERNEL_PANIC.vbs", "#ff4444", () => {
        playSpasmClick();
        triggerDesktopKernelPanic();
      });
    }

    // Modal de Calibración interactiva de FUN
    dt.querySelector("#rooDesktopFunChip").addEventListener("click", () => {
      openFunCalibratorModal();
    });

    const reloginBtn = dt.querySelector("#rooDesktopReloginBtn");
    if (reloginBtn) {
      reloginBtn.addEventListener("click", () => {
        stopOldPcHum();
        clearInterval(whisperTimer);
        dt.remove();
        lgLog("Reiniciaste el cuestionario de inicio de sesión.");
        runSoulRegistration(() => {
          openRetroDesktop();
        }, true);
      });
    }

    // Botón de salir / cerrar sesión
    dt.querySelector("#rooDesktopShutdownBtn").addEventListener("click", () => {
      stopOldPcHum();
      clearInterval(whisperTimer);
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

    /* ===== ARCHIVOS DE LAS SUBCARPETAS DE "?" (200X, 201X, 202X) ===== */
    const timelineData = {
      "200X": [
        { name: "latest_record.mp4", video: SRC.files200X && SRC.files200X[0] },
        { name: "unknown_1.mp4", video: SRC.files200X && SRC.files200X[1] }
      ],
      "201X": [
        { name: "first_occurrence.mp4", video: SRC.files201X && SRC.files201X[0] },
        { name: "occurrence_1.mp4", video: SRC.files201X && SRC.files201X[1] },
        { name: "occurrence_2.mp4", video: SRC.files201X && SRC.files201X[2] }
      ],
      "202X": [
        { name: "hallucination_.mp4", video: SRC.files202X && SRC.files202X[0] },
        { name: "hallucination_1.mp4", video: SRC.files202X && SRC.files202X[1] },
        { name: "hallucination_2.mp4", video: SRC.files202X && SRC.files202X[2] },
        { name: "lost.jpg", image: SRC.files202X && SRC.files202X[3] },
        { name: "selfperception_1.mp4", video: SRC.files202X && SRC.files202X[4] }
      ]
    };

    function hasViewedAllInTimeline(tl) {
      const list = timelineData[tl] || [];
      const viewed = (st.viewedTimelineFiles && st.viewedTimelineFiles[tl]) || [];
      return list.length > 0 && list.every(f => viewed.indexOf(f.name) !== -1);
    }

    function markTimelineFileViewed(tl, fileName) {
      st.viewedTimelineFiles = st.viewedTimelineFiles || { "200X": [], "201X": [], "202X": [] };
      const arr = st.viewedTimelineFiles[tl] || (st.viewedTimelineFiles[tl] = []);
      if (arr.indexOf(fileName) === -1) {
        arr.push(fileName);
        markDesktopDirty();
      }
    }

    /* ===== ICONO DE TIPO DE ARCHIVO (Imagen.png, Video.png, Notepad.png) ===== */
    function fileIconHtml(file) {
      if (file.isFolder) return '<img src="' + FOLDER_IMG + '" alt="" class="retro-file-notepad-ico" draggable="false" />';
      if (file.video) return '<img src="' + VIDEO_IMG + '" alt="" class="retro-file-notepad-ico" draggable="false" />';
      if (file.image) return '<img src="' + IMAGEN_IMG + '" alt="" class="retro-file-notepad-ico" draggable="false" />';
      return '<img src="' + NOTEPAD_IMG + '" alt="" class="retro-file-notepad-ico" draggable="false" />';
    }

    /* ===== CARPETA WASD (aparece al abrir Trash teniendo todos los archivos) ===== */
    function ensureWasdDesktopIcon() {
      if (!st.wasdUnlocked) return;
      if (dt.querySelector('.retro-desktop-icon[data-folder="wasd"]')) return;
      const wIcon = document.createElement("div");
      wIcon.className = "retro-desktop-icon";
      wIcon.dataset.folder = "wasd";
      wIcon.innerHTML =
        '<img src="' + FOLDER_IMG + '" alt="WASD" class="retro-folder-img" draggable="false" />' +
        '<span class="retro-folder-label" style="color:#ff4444;">WASD</span>';
      wIcon.addEventListener("click", () => {
        playFolderOpenSound();
        dt.querySelectorAll(".retro-desktop-icon").forEach(i => i.classList.remove("selected"));
        wIcon.classList.add("selected");
        WIN_OPENERS["folder:wasd"]();
      });
      col2.appendChild(wIcon);
    }

    WIN_OPENERS["folder:wasd"] = () => {
      const files = [
        { name: "hideandseek.mov", video: SRC.wasdVideo }
      ];
      const win = makeWin(
        "folder:wasd",
        "WASD // DIRECTORIO OCULTO",
        '<div class="retro-browser-pathbar"><span>UBICACIÓN:</span> C:\\ROOT\\WASD\\</div>' +
        '<div class="retro-win-body">' +
          '<div class="retro-file-list"></div>' +
        '</div>',
        "min(500px, 92vw)"
      );
      const list = win.querySelector(".retro-file-list");
      files.forEach(file => {
        const it = document.createElement("div");
        it.className = "retro-file-item";
        it.innerHTML = '<span class="retro-file-row">' + fileIconHtml(file) + '<span>' + escHtml(file.name) + '</span></span>';
        it.addEventListener("click", () => {
          openVideoWin(file.name, "WASD // " + file.name, file.video);
        });
        list.appendChild(it);
      });
    };

    ensureWasdDesktopIcon();

    /* ===== CARPETAS DEL SISTEMA (Notes, Memories, Trash) ===== */
    const curDifficulty = sessionStorage.getItem("lostGirlDifficulty") || phase || "normal";
    const memoriesVideoFiles = curDifficulty === "hard"
      ? [
          { name: "Her.mov", video: SRC.memHardVideos && SRC.memHardVideos[0] },
          { name: "Lost_sideB.mp4", video: SRC.memHardVideos && SRC.memHardVideos[1], unlocksSighting: true }
        ]
      : [
          { name: "Lost_sideA.mp4", video: SRC.memNormalVideo, unlocksSighting: true }
        ];

    function buildTrashFiles() {
      const files = [
        {
          name: "Personas.txt",
          isDoc: true,
          text: "Personas : Todos se fueron"
        }
      ];
      if (st.opened200X) {
        files.push({
          name: "Lenny.txt",
          isDoc: true,
          text: 'Lenny: "Mi hermano, solía ser comprensivo, el sabía que nunca existió. Solo me podía comunicar conél mediante hojas, escuchaba su voz pero no entendía mis respuestas ni por voz ni por mi cabeza, mi único método de comunicación era por escrito. Se despidió y no lo volví a ver."'
        });
      }
      if (st.opened201X) {
        files.push({
          name: "Luz.txt",
          isDoc: true,
          text: 'Luz: "Llegó poco después de Lenny, dando consuelo. Durante todo el tiempo siempre fue buena, un día solo se fue y no regresó."'
        });
        files.push({
          name: "Marina.txt",
          isDoc: true,
          text: 'Marina: "Solia ser la dualidad de Luz, después de su partida cambió, siguió siendo burlona pero en momentos intentaba hacerme entrar en razón. Duró demasiado tiempo conmigo. Es la  única que puede manejar a otras alucinaciones, un día solo se fue y no regresó."'
        });
      }
      if (st.opened202X) {
        files.push({
          name: "???.txt",
          isDoc: true,
          text: '???: "Identidad no reconocida. Solo habló una vez"'
        });
        files.push({
          name: "Sin_nombre.txt",
          isDoc: true,
          text: 'Sin nombre: "Comenzó siendo excesivamente comprensiva, actualmente es la más agresiva."'
        });
      }
      if (funVal >= 96) {
        files.push({
          name: "EL_ABISMO_TE_OBSERVA.dat",
          isDoc: true,
          text: "You are straying from the path."
        });
      }
      if (st.wasdUnlocked) {
        files.push({
          name: "WASD",
          isFolder: true,
          openFolderFn: WIN_OPENERS["folder:wasd"]
        });
      }
      return files;
    }

    const folderContents = {
      notes: {
        title: "NOTES // ARCHIVOS_WASD",
        files: [
          {
            name: "Recordatorio.txt",
            isDoc: true,
            text: '"Quédate viendo a las alucinaciones, si son demasiado raras no son reales."'
          },
          {
            name: "Coordenadas.txt",
            isDoc: true,
            text: "Ya ni si quiera puedo recordar los lugares que  antes solía conocer. Todo comienza a perder sentido."
          },
          {
            name: "Nota_1.txt",
            isDoc: true,
            noteKey: "nota1",
            text:
              '"Después de todo lo ocurrido no quiero llamar mucho la atención, comencé a ver esto, sé que no es real porque al parecer nadie más puede ver lo raro que es.\n' +
              'Mientras lo pueda manejar supongo que está bien."'
          },
          {
            name: "Nota_2.txt",
            isDoc: true,
            noteKey: "nota2",
            text:
              '"Aprendí que no son reales pero sigue dando miedo de todas formas. \n' +
              '¿Miedo de qué? No  puedo temer a algo que ni siquiera puedo describir.\n' +
              '¿Si no tiene forma puede existir o existe porque yo misma le doy forma?\n' +
              'La  gente solo lidia conmigo.\n"'
          },
          {
            name: "Nota_3.txt",
            isDoc: true,
            noteKey: "nota3",
            text: '"A este punto  ya todo es normal, pero esa cosa sigue ahí, cada vez la realidad se distorciona más."'
          }
        ]
      },
      memories: {
        title: "MEMORIES // RECUERDOS_RECUPERADOS",
        files: memoriesVideoFiles
      },
      trash: {
        title: "TRASH // BASURERO",
        getFiles: buildTrashFiles
      }
    };

    function openFolder(fKey) {
      const data = folderContents[fKey];
      if (!data) return;

      // Al abrir Trash: si ya se tienen todos los archivos (opened200X, opened201X y opened202X),
      // suena el sonido de desbloqueo y aparece la carpeta llamada WASD
      if (fKey === "trash" && st.opened200X && st.opened201X && st.opened202X && !st.wasdUnlocked) {
        st.wasdUnlocked = true;
        markDesktopDirty();
        if (!restoring) playOpenCloseSound();
        lgLog("Reuniste todos los registros en Trash y se desbloqueó la carpeta WASD.");
        ensureWasdDesktopIcon();
      }

      const filesList = typeof data.getFiles === "function" ? data.getFiles() : (data.files || []);

      const win = makeWin("folder:" + fKey, data.title,
        '<div class="retro-win-body">' +
          '<div class="retro-file-list"></div>' +
          '<div class="retro-file-content-view" style="display:none;"></div>' +
        '</div>');
      const list = win.querySelector(".retro-file-list");
      const contentView = win.querySelector(".retro-file-content-view");

      // En el nivel normal cuando se abre Notes por primera vez, mostrar aviso
      if (fKey === "notes" && !restoring && !st.notesFirstOpenedShown) {
        st.notesFirstOpenedShown = true;
        markDesktopDirty();
        const curLvl = sessionStorage.getItem("lostGirlDifficulty") || phase || "normal";
        if (curLvl === "normal") {
          showDesktopDialog(
            "NOTES // AVISO DEL SISTEMA",
            "Estas notas fueron lo último que escribió, revisa  los documentos para poder responder la pregunta ¿Dónde fue vista por última vez?",
            "notes-first-msg"
          );
        }
      }

      filesList.forEach(file => {
        const item = document.createElement("div");
        item.className = "retro-file-item";
        item.innerHTML = '<span class="retro-file-row">' + fileIconHtml(file) + '<span>' + escHtml(file.name) + '</span></span>';
        item.addEventListener("click", () => {
          if (file.isFolder && typeof file.openFolderFn === "function") {
            playFolderOpenSound();
            file.openFolderFn();
            return;
          }
          if (file.video) {
            openVideoWin(file.name, file.name, file.video, () => {
              if (file.unlocksSighting && !st.sightingBosque) {
                st.sightingBosque = true;
                markDesktopDirty();
                playOpenCloseSound();
                lgLog("Terminaste de ver " + file.name + "; el lugar de avistamiento en el cartel cambió a Bosque.");
                const openPosterLoc = dt.querySelector("#rooWantedLocationVal");
                if (openPosterLoc) openPosterLoc.textContent = "Bosque";
              }
            });
            return;
          }
          if (file.image) {
            openImageWin(file.name, file.name, file.image);
            return;
          }

          // Reglas de desbloqueo y bloqueo de Nota_1, Nota_2 y Nota_3
          if (file.noteKey === "nota2") {
            if (!st.unlocked200X || !hasViewedAllInTimeline("200X")) {
              playSpasmClick();
              contentView.style.display = "block";
              contentView.textContent = "[ ARCHIVO BLOQUEADO ]\nDebes desbloquear la carpeta 200X (leyendo Nota_1) y observar todo lo que hay dentro de 200X antes de poder abrir Nota_2.";
              return;
            }
          }
          if (file.noteKey === "nota3") {
            if (!st.unlocked201X || !hasViewedAllInTimeline("201X")) {
              playSpasmClick();
              contentView.style.display = "block";
              contentView.textContent = "[ ARCHIVO BLOQUEADO ]\nDebes desbloquear la carpeta 201X (leyendo Nota_2) y observar todo lo que hay dentro de 201X antes de poder abrir Nota_3.";
              return;
            }
          }

          playDiskSeekSound();
          let extraNotice = "";
          if (file.noteKey === "nota1") {
            if (!st.unlocked200X) {
              st.unlocked200X = true;
              markDesktopDirty();
              playOpenCloseSound();
              lgLog("Leíste Nota_1 y se desbloqueó la carpeta 200X.");
              extraNotice = "\n\n[ SISTEMA: Se ha desbloqueado la carpeta 200X en '?' ]";
            }
          } else if (file.noteKey === "nota2") {
            if (!st.unlocked201X) {
              st.unlocked201X = true;
              markDesktopDirty();
              playOpenCloseSound();
              lgLog("Leíste Nota_2 y se desbloqueó la carpeta 201X.");
              extraNotice = "\n\n[ SISTEMA: Se ha desbloqueado la carpeta 201X en '?' ]";
            }
          } else if (file.noteKey === "nota3") {
            if (!st.unlocked202X) {
              st.unlocked202X = true;
              markDesktopDirty();
              playOpenCloseSound();
              lgLog("Leíste Nota_3 y se desbloqueó la carpeta 202X.");
              extraNotice = "\n\n[ SISTEMA: Se ha desbloqueado la carpeta 202X en '?' ]";
            }
          }

          contentView.style.display = "block";
          contentView.textContent = file.text + extraNotice;
        });
        list.appendChild(item);
      });
    }
    WIN_OPENERS["folder:notes"] = () => openFolder("notes");
    WIN_OPENERS["folder:trash"] = () => openFolder("trash");
    WIN_OPENERS["folder:memories"] = () => { if (st.memoriesUnlocked) openFolder("memories"); };

    /* ===== MEMORIES: CONTRASEÑA (Bunny) — Pista: Lost.jpg y 202X ===== */
    function openMemoriesLock() {
      const hint = "Lost.jpg y 202X";
      const win = makeWin("memories-lock", "MEMORIES // ACCESO RESTRINGIDO",
        '<div class="retro-win-body retro-lock-body">' +
          '<div class="retro-lock-icon">🔒</div>' +
          '<p>Esta carpeta está protegida. Introduce la contraseña:</p>' +
          '<form class="retro-lock-form" autocomplete="off">' +
            '<input type="password" class="retro-lock-input" maxlength="32" spellcheck="false" />' +
            '<button type="submit" class="retro-shutdown-btn">[ ABRIR ]</button>' +
          '</form>' +
          '<div class="retro-lock-error"></div>' +
          '<div class="retro-lock-hint">PISTA: "' + hint + '"</div>' +
        '</div>', "min(420px, 90vw)");
      const input = win.querySelector(".retro-lock-input");
      const err = win.querySelector(".retro-lock-error");
      setTimeout(() => input.focus(), 50);
      win.querySelector(".retro-lock-form").addEventListener("submit", ev => {
        ev.preventDefault();
        if (input.value.trim().toLowerCase() === "bunny") {
          if (!st.memoriesUnlocked) {
            st.memoriesUnlocked = true;
            playOpenCloseSound();
          }
          markDesktopDirty();
          lgLog("Descifraste la contraseña de Memories.");
          closeWin("memories-lock");
          openFolder("memories");
        } else {
          playSpasmClick();
          err.textContent = "CONTRASEÑA INCORRECTA";
          win.classList.remove("retro-shake");
          void win.offsetWidth;
          win.classList.add("retro-shake");
          input.value = "";
          input.focus();
        }
      });
    }

    /* ===== CLUES: CARTEL, BLOC DE NOTAS Y ARCHIVOS DEL USUARIO ===== */
    function fmtSize(b) {
      if (b < 1024) return b + " B";
      if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
      return (b / 1048576).toFixed(1) + " MB";
    }

    WIN_OPENERS["cartel"] = () => {
      const pool = SRC.missingRandoms || [];
      const chosenImg = pool.length ? pool[Math.floor(Math.random() * pool.length)] : "";
      const locText = st.sightingBosque ? "Bosque" : "Desconocido";
      makeWin("cartel", "SE_BUSCA_Sujeto05.png",
        '<div class="retro-wanted-wrap">' +
          '<div class="retro-missing-flyer">' +
            '<div class="mf-header">' +
              '<img src="' + SRC.missingHeader + '" alt="MISSING" class="mf-header-img" draggable="false" />' +
            '</div>' +
            '<div class="mf-divider"></div>' +
            '<div class="mf-photo-frame">' +
              '<img src="' + chosenImg + '" alt="Sujeto 05: WASD" class="mf-photo-img" draggable="false" />' +
            '</div>' +
            '<div class="mf-subject">Sujeto 05: WASD</div>' +
            '<div class="mf-subtitle">Se busca</div>' +
            '<div class="mf-question">¿La has visto?</div>' +
            '<div class="mf-details">' +
              '<div>Ultima vez vista: <strong>XX/03/20XX</strong></div>' +
              '<div>Lugar de avistamiento : <strong id="rooWantedLocationVal">' + locText + '</strong></div>' +
            '</div>' +
          '</div>' +
        '</div>', "min(380px, 92vw)", "retro-wanted-window");
    };

    WIN_OPENERS["notas"] = () => {
      const win = makeWin("notas", "MIS_NOTAS.txt // BLOC DE NOTAS",
        '<div class="retro-notepad">' +
          '<textarea class="retro-notepad-area" spellcheck="false" placeholder="Escribe aquí lo que vayas descubriendo..."></textarea>' +
          '<div class="retro-notepad-status"><span class="np-count"></span><span class="np-state"></span></div>' +
        '</div>', "min(520px, 92vw)");
      const area = win.querySelector(".retro-notepad-area");
      const count = win.querySelector(".np-count");
      const state = win.querySelector(".np-state");
      area.value = st.notes || "";
      const refresh = () => {
        count.textContent = area.value.length + " caracteres";
        state.textContent = desktopDirty ? "* Sin guardar — usa SavePoint.exe" : "Guardado";
      };
      area.addEventListener("input", () => {
        st.notes = area.value;
        markDesktopDirty();
        refresh();
      });
      refresh();
    };

    function openDroppedFile(id) {
      const f = (st.files || []).find(x => x.id === id);
      if (!f) { trackOpen("drop:" + id, false); return; }
      let body;
      if (f.kind === "image" && f.data) {
        body = '<div class="retro-drop-view"><img src="' + f.data + '" alt="" /></div>';
      } else if (f.kind === "visited-video" && f.data) {
        body = '<div class="retro-video-body"><video src="' + f.data + '" controls autoplay playsinline class="retro-video-player"></video></div>';
      } else if (f.kind === "text" && f.data != null) {
        body = '<div class="retro-win-body"><div class="retro-file-content-view" style="display:block;">' + escHtml(f.data) + '</div></div>';
      } else {
        body = '<div class="retro-win-body"><div class="retro-file-content-view" style="display:block;">' +
          "ARCHIVO: " + escHtml(f.name) + "\nTIPO: " + escHtml(f.type || "desconocido") + "\nTAMAÑO: " + fmtSize(f.size) +
          (f.data ? '\n\n<a class="retro-drop-dl" href="' + f.data + '" download="' + escHtml(f.name) + '">[ DESCARGAR ]</a>'
                  : "\n\n(Archivo demasiado grande: solo se guardó su registro.)") +
          '</div></div>';
      }
      makeWin("drop:" + id, escHtml(f.name), body, "min(520px, 92vw)");
    }

    function addFiles(fileList, onDone) {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      st.files = st.files || [];
      let pending = files.length;
      const finish = () => { if (--pending === 0) { markDesktopDirty(); playDiskSeekSound(); if (onDone) onDone(); } };
      files.forEach(file => {
        const isImg = /^image\//.test(file.type) || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(file.name);
        const isVid = /^video\//.test(file.type) || /\.(mp4|mov|webm|ogg|avi|mkv)$/i.test(file.name);
        const isTxt = /^text\//.test(file.type) || /\.(txt|md|json|csv|log|html?|css|js)$/i.test(file.name);
        const entry = {
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name: file.name, type: file.type, size: file.size,
          kind: isImg ? "image" : (isVid ? "visited-video" : (isTxt ? "text" : "other")),
          data: null, addedAt: new Date().toLocaleString()
        };
        st.files.push(entry);
        lgLog("Añadiste \"" + file.name + "\" a la carpeta Clues.");
        if (file.size > MAX_DROP_BYTES) { finish(); return; }
        const rd = new FileReader();
        rd.onload = () => { entry.data = rd.result; finish(); };
        rd.onerror = finish;
        if (entry.kind === "text") rd.readAsText(file); else rd.readAsDataURL(file);
      });
    }

    WIN_OPENERS["pistas"] = () => {
      if (!restoring && st.instructionsOpenedOnce && !st.cluesOpenedAfterInstr) {
        st.cluesOpenedAfterInstr = true;
        markDesktopDirty();
        updateDesktopGlowState();
      }
      const win = makeWin("pistas", "CLUES // EVIDENCIA_RECOPILADA",
        '<div class="retro-browser-pathbar"><span>UBICACIÓN:</span> C:\\ROOT\\CLUES\\</div>' +
        '<div class="retro-win-body">' +
          '<div class="retro-file-list retro-pistas-list"></div>' +
          '<div class="retro-dropzone">⇩ Arrastra aquí archivos de tu computadora para guardarlos como pistas<br>' +
            '<label class="retro-drop-pick">[ o selecciónalos ]<input type="file" multiple hidden /></label>' +
          '</div>' +
        '</div>', "min(520px, 92vw)");
      const list = win.querySelector(".retro-pistas-list");
      const zone = win.querySelector(".retro-dropzone");

      function render() {
        list.innerHTML = "";
        const fixed = [
          { label: '<span class="retro-file-row"><img src="' + IMAGEN_IMG + '" alt="" class="retro-file-notepad-ico" draggable="false" /><span>SE_BUSCA_Sujeto05.png</span></span>', open: WIN_OPENERS["cartel"] },
          { label: '<span class="retro-file-row"><img src="' + NOTEPAD_IMG + '" alt="" class="retro-file-notepad-ico" draggable="false" /><span>Mis_notas.txt</span></span>', open: WIN_OPENERS["notas"] }
        ];
        fixed.forEach(fx => {
          const it = document.createElement("div");
          it.className = "retro-file-item";
          it.innerHTML = fx.label;
          it.addEventListener("click", () => { playDiskSeekSound(); fx.open(); });
          list.appendChild(it);
        });
        (st.files || []).forEach(f => {
          const it = document.createElement("div");
          it.className = "retro-file-item";
          const ico = f.kind === "image"
            ? '<img src="' + IMAGEN_IMG + '" alt="" class="retro-file-notepad-ico" draggable="false" />'
            : (f.kind === "visited-video"
                ? '<img src="' + VIDEO_IMG + '" alt="" class="retro-file-notepad-ico" draggable="false" />'
                : '<img src="' + NOTEPAD_IMG + '" alt="" class="retro-file-notepad-ico" draggable="false" />');
          it.innerHTML = '<span class="retro-file-row">' + ico + '<span>' + escHtml(f.name) + ' <small style="opacity:.55">(' + fmtSize(f.size) + ')</small></span></span>' +
            '<button type="button" class="retro-file-del" title="Eliminar">✕</button>';
          it.addEventListener("click", ev => {
            if (ev.target.closest(".retro-file-del")) return;
            playDiskSeekSound();
            openDroppedFile(f.id);
          });
          it.querySelector(".retro-file-del").addEventListener("click", () => {
            st.files = st.files.filter(x => x.id !== f.id);
            closeWin("drop:" + f.id);
            markDesktopDirty();
            render();
          });
          list.appendChild(it);
        });
      }
      render();

      ["dragenter", "dragover"].forEach(evn => zone.addEventListener(evn, e => { e.preventDefault(); zone.classList.add("over"); }));
      ["dragleave", "drop"].forEach(evn => zone.addEventListener(evn, () => zone.classList.remove("over")));
      win.addEventListener("drop", e => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.remove("over");
        addFiles(e.dataTransfer && e.dataTransfer.files, render);
      });
      win.querySelector('input[type="file"]').addEventListener("change", e => {
        addFiles(e.target.files, render);
        e.target.value = "";
      });
    };

    // Soltar archivos directamente sobre el icono de Clues
    pistasIcon.addEventListener("dragover", e => { e.preventDefault(); pistasIcon.classList.add("selected"); });
    pistasIcon.addEventListener("dragleave", () => pistasIcon.classList.remove("selected"));
    pistasIcon.addEventListener("drop", e => {
      e.preventDefault();
      e.stopPropagation();
      addFiles(e.dataTransfer && e.dataTransfer.files, () => WIN_OPENERS["pistas"]());
    });

    /* ===== NAVEGADOR DE "?" (200X, 201X y 202X) ===== */
    function openTimelineFolder(tl) {
      playFolderOpenSound();
      if (tl === "200X") {
        if (!st.opened200X) {
          st.opened200X = true;
          markDesktopDirty();
          if (!restoring) playOpenCloseSound();
          lgLog("Abriste 200X por primera vez; apareció Lenny en Trash.");
        }
      }
      if (tl === "201X") {
        if (!st.opened201X) {
          st.opened201X = true;
          markDesktopDirty();
          if (!restoring) playOpenCloseSound();
          lgLog("Abriste 201X por primera vez; aparecieron Luz y Marina en Trash.");
        }
      }
      if (tl === "202X") {
        if (!st.opened202X) {
          st.opened202X = true;
          markDesktopDirty();
          if (!restoring) playOpenCloseSound();
          lgLog("Abriste 202X por primera vez; aparecieron ??? y Sin nombre en Trash.");
        }
      }

      const files = timelineData[tl] || [];
      const win = makeWin(
        "timeline:" + tl,
        "DIRECTORIO TEMPORAL // " + tl,
        '<div class="retro-browser-pathbar"><span>UBICACIÓN:</span> C:\\ROOT\\?\\TIMELINES\\' + tl + '\\</div>' +
        '<div class="retro-win-body">' +
          '<div class="retro-file-list"></div>' +
          '<div class="retro-file-content-view" style="display:none;"></div>' +
        '</div>',
        "min(520px, 92vw)"
      );
      const list = win.querySelector(".retro-file-list");
      const contentView = win.querySelector(".retro-file-content-view");
      files.forEach(file => {
        const it = document.createElement("div");
        it.className = "retro-file-item";
        const viewed = ((st.viewedTimelineFiles && st.viewedTimelineFiles[tl]) || []).indexOf(file.name) !== -1;
        it.innerHTML = '<span class="retro-file-row">' + fileIconHtml(file) + '<span>' + escHtml(file.name) + '</span></span>' +
          '<span class="retro-file-seen" style="font-size:14px;color:#88ff88;opacity:' + (viewed ? '0.9' : '0') + ';">✓ visto</span>';
        it.addEventListener("click", () => {
          markTimelineFileViewed(tl, file.name);
          const badge = it.querySelector(".retro-file-seen");
          if (badge) badge.style.opacity = "0.9";
          if (file.video) {
            openVideoWin(file.name, tl + " // " + file.name, file.video);
          } else if (file.image) {
            openImageWin(file.name, tl + " // " + file.name, file.image);
          } else {
            playDiskSeekSound();
            contentView.style.display = "block";
            contentView.textContent = file.text || "";
          }
        });
        list.appendChild(it);
      });
    }
    WIN_OPENERS["timeline:200X"] = () => { if (st.unlocked200X) openTimelineFolder("200X"); };
    WIN_OPENERS["timeline:201X"] = () => { if (st.unlocked201X) openTimelineFolder("201X"); };
    WIN_OPENERS["timeline:202X"] = () => { if (st.unlocked202X && st.opened200X && st.opened201X) openTimelineFolder("202X"); };

    const timelineInsistCount = {};

    function triggerAnalogBlackout(onDone) {
      playSpasmClick();
      let bo = document.getElementById("lgAnalogBlackout");
      if (bo) bo.remove();
      bo = document.createElement("div");
      bo.id = "lgAnalogBlackout";
      bo.className = "lg-analog-blackout";
      bo.innerHTML = '<div class="lg-analog-blackout-text">NO SIGNAL</div>';
      dt.appendChild(bo);
      setTimeout(() => {
        if (bo && bo.parentNode) bo.remove();
        if (typeof onDone === "function") onDone();
      }, 1150);
    }

    function showTimelineLockedDialog(tl, reason) {
      playSpasmClick();

      // Reacciones escalonadas por insistencia al forzar 200X o 201X
      if (tl === "200X" || tl === "201X") {
        timelineInsistCount[tl] = (timelineInsistCount[tl] || 0) + 1;
        const count = timelineInsistCount[tl];

        if (count === 1) {
          const lockWin = makeWin(
            "smirk",
            tl + " // ACCESS DENIED",
            '<div class="retro-win-body">' +
              '<div class="retro-smirk-message" style="font-size:22px;">' +
                '"Did you think it was going to be that easy? :)"<br><br>' +
                '<span style="color:#aaaaaa; font-size:15px;">' + reason + '</span>' +
              '</div>' +
              '<div style="display:flex; justify-content:center; margin-bottom:10px;">' +
                '<button type="button" class="retro-shutdown-btn" id="rooBtnSmirkClose">[ ENTENDIDO ]</button>' +
              '</div>' +
            '</div>',
            "min(460px, 90vw)",
            "retro-smirk-dialog"
          );
          lockWin.querySelector("#rooBtnSmirkClose").addEventListener("click", () => closeWin("smirk"));
          return;
        }

        if (count === 2) {
          const lockWin = makeWin(
            "smirk",
            tl + " // WARNING",
            '<div class="retro-win-body">' +
              '<div class="retro-smirk-message" style="font-size:22px; color:#ff4444;">' +
                '"Stop clicking. There is nothing left here."<br><br>' +
                '<span style="color:#888888; font-size:14px;">' + reason + '</span>' +
              '</div>' +
              '<div style="display:flex; justify-content:center; margin-bottom:10px;">' +
                '<button type="button" class="retro-shutdown-btn" id="rooBtnSmirkClose">[ ... ]</button>' +
              '</div>' +
            '</div>',
            "min(460px, 90vw)",
            "retro-smirk-dialog"
          );
          lockWin.querySelector("#rooBtnSmirkClose").addEventListener("click", () => closeWin("smirk"));
          return;
        }

        if (count === 3) {
          dt.classList.remove("retro-screen-shake");
          void dt.offsetWidth;
          dt.classList.add("retro-screen-shake");
          dt.classList.add("retro-icons-vanish");
          setTimeout(() => dt.classList.remove("retro-screen-shake"), 750);
          setTimeout(() => dt.classList.remove("retro-icons-vanish"), 2600);

          const lockWin = makeWin(
            "smirk",
            "...",
            '<div class="retro-win-body">' +
              '<div class="retro-smirk-message" style="font-size:30px; color:#ff0022; letter-spacing:3px;">' +
                'I said stop.' +
              '</div>' +
              '<div style="display:flex; justify-content:center; margin-bottom:10px;">' +
                '<button type="button" class="retro-shutdown-btn" id="rooBtnSmirkClose">[ ... ]</button>' +
              '</div>' +
            '</div>',
            "min(420px, 88vw)",
            "retro-smirk-dialog"
          );
          lockWin.querySelector("#rooBtnSmirkClose").addEventListener("click", () => closeWin("smirk"));
          return;
        }

        // 4to clic o más: apagón analógico momentáneo
        timelineInsistCount[tl] = 0;
        closeWin("smirk");
        triggerAnalogBlackout(() => {
          const lockWin = makeWin(
            "smirk",
            "SIGNAL LOST",
            '<div class="retro-win-body">' +
              '<div class="retro-smirk-message" style="font-size:24px; color:#ff0022;">' +
                'You never listen.<br><br>' +
                '<span style="color:#888888; font-size:14px;">' + reason + '</span>' +
              '</div>' +
              '<div style="display:flex; justify-content:center; margin-bottom:10px;">' +
                '<button type="button" class="retro-shutdown-btn" id="rooBtnSmirkClose">[ CERRAR ]</button>' +
              '</div>' +
            '</div>',
            "min(440px, 88vw)",
            "retro-smirk-dialog"
          );
          lockWin.querySelector("#rooBtnSmirkClose").addEventListener("click", () => closeWin("smirk"));
        });
        return;
      }

      const lockWin = makeWin(
        "smirk",
        tl + " // CARPETA BLOQUEADA",
        '<div class="retro-win-body">' +
          '<div class="retro-smirk-message" style="font-size:20px;">' +
            'ACCESO DENEGADO A LA CARPETA ' + tl + '.<br><br>' +
            '<span style="color:#ffcc44; font-size:18px;">' + reason + '</span>' +
          '</div>' +
          '<div style="display:flex; justify-content:center; margin-bottom:10px;">' +
            '<button type="button" class="retro-shutdown-btn" id="rooBtnSmirkClose">[ ENTENDIDO ]</button>' +
          '</div>' +
        '</div>',
        "min(460px, 90vw)",
        "retro-smirk-dialog"
      );
      lockWin.querySelector("#rooBtnSmirkClose").addEventListener("click", () => closeWin("smirk"));
    }

    WIN_OPENERS["question"] = () => {
      const sub = (t, unlocked) =>
        '<div class="retro-subfolder-item" data-timeline="' + t + '" style="opacity:' + (unlocked ? '1' : '0.55') + ';">' +
          '<img src="' + FOLDER_IMG + '" alt="' + t + '" class="retro-subfolder-img" draggable="false" />' +
          '<span class="retro-subfolder-label">' + (unlocked ? t : '🔒 ' + t) + '</span>' +
        '</div>';
      const win = makeWin("question", "NAVEGADOR // ? // DIRECTORIO TEMPORAL",
        '<div class="retro-browser-pathbar"><span>UBICACIÓN:</span> C:\\ROOT\\?\\TIMELINES\\</div>' +
        '<div class="retro-win-body">' +
          '<div class="retro-subfolder-grid">' +
            sub("200X", !!st.unlocked200X) +
            sub("201X", !!st.unlocked201X) +
            sub("202X", !!(st.unlocked202X && st.opened200X && st.opened201X)) +
          '</div>' +
        '</div>', "min(560px, 92vw)");

      win.querySelector('.retro-subfolder-item[data-timeline="200X"]').addEventListener("click", () => {
        if (st.unlocked200X) openTimelineFolder("200X");
        else showTimelineLockedDialog("200X", "Lee Nota_1 en la carpeta Notes para desbloquear 200X.");
      });
      win.querySelector('.retro-subfolder-item[data-timeline="201X"]').addEventListener("click", () => {
        if (st.unlocked201X) openTimelineFolder("201X");
        else showTimelineLockedDialog("201X", "Observa todo lo que hay en 200X y lee Nota_2 en Notes para desbloquear 201X.");
      });
      win.querySelector('.retro-subfolder-item[data-timeline="202X"]').addEventListener("click", () => {
        if (!st.unlocked202X) {
          showTimelineLockedDialog("202X", "Observa todo lo que hay en 201X y lee Nota_3 en Notes para desbloquear 202X.");
        } else if (!st.opened200X || !st.opened201X) {
          showTimelineLockedDialog("202X", "Debes haber abierto al menos una vez 200X y 201X.");
        } else {
          openTimelineFolder("202X");
        }
      });
    };

    dt.querySelectorAll(".retro-desktop-icon[data-folder]").forEach(icon => {
      icon.addEventListener("click", () => {
        playFolderOpenSound();
        dt.querySelectorAll(".retro-desktop-icon").forEach(i => i.classList.remove("selected"));
        icon.classList.add("selected");
        const fKey = icon.dataset.folder;
        if (fKey === "question") WIN_OPENERS["question"]();
        else if (fKey === "pistas") WIN_OPENERS["pistas"]();
        else if (fKey === "wasd") WIN_OPENERS["folder:wasd"]();
        else if (fKey === "memories") { if (st.memoriesUnlocked) openFolder("memories"); else openMemoriesLock(); }
        else openFolder(fKey);
      });
    });

    function showGasterDesktopEntry() {
      const win = makeWin("gaster", "ENTRY_NUMBER_SEVENTEEN // SECTOR 666",
        '<div class="retro-win-body">' +
          '<div class="rooGasterContent wingdings-font" style="margin-bottom:12px; font-size:18px; line-height:1.5;">' +
            'ENTRY NUMBER SEVENTEEN\n' +
            'DARK DARKER YET DARKER\n' +
            'THE DARKNESS KEEPS GROWING\n' +
            'THE SHADOWS CUTTING DEEPER\n' +
            'PHOTON READINGS NEGATIVE\n' +
            'THIS NEXT EXPERIMENT SEEMS VERY VERY INTERESTING\n' +
            'WHAT DO YOU TWO THINK?' +
          '</div>' +
          '<button type="button" class="retro-shutdown-btn rooBtnTranslateGaster" style="color:#fff; border-color:#fff;">[ TRADUCIR ENTRADA ]</button>' +
        '</div>', "min(560px, 92vw)");

      const btnTr = win.querySelector(".rooBtnTranslateGaster");
      const txt = win.querySelector(".rooGasterContent");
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
    }

    function showDecryptDesktopTool() {
      const win = makeWin("decrypt", "DESENCRIPTADOR ANALÓGICO // WASD",
        '<div class="retro-win-body">' +
          '<p style="color:#00ffcc;">ARCHIVO: expediente_clasificado.enc (BLOQUEADO)</p>' +
          '<button type="button" class="retro-shutdown-btn rooBtnRunDecrypt" style="color:#00ffcc; border-color:#00ffcc; margin:10px 0;">[ EJECUTAR FUERZA BRUTA ]</button>' +
          '<div class="rooDecryptOutput retro-file-content-view" style="display:none; color:#00ffcc; border-color:#00ffcc;"></div>' +
        '</div>');

      const btn = win.querySelector(".rooBtnRunDecrypt");
      const out = win.querySelector(".rooDecryptOutput");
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
    }

    function triggerDesktopKernelPanic() {
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          playSpasmClick();
          const err = document.createElement("div");
          err.className = "retro-error-dialog";
          err.style.left = (150 + i * 40) + "px";
          err.style.top = (120 + i * 45) + "px";
          err.style.zIndex = ++zTop;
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

    /* ===== RESTAURAR VENTANAS ABIERTAS DEL ÚLTIMO ESTADO ===== */
    restoring = true;
    (st.openWindows || []).slice().forEach(key => {
      try {
        if (key.indexOf("drop:") === 0) openDroppedFile(key.slice(5));
        else if (WIN_OPENERS[key]) WIN_OPENERS[key]();
      } catch (e) {}
    });
    restoring = false;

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
        if (v !== funVal) { lgLog("Calibraste la frecuencia FUN de " + funVal + " a " + v + "."); markDesktopDirty(); }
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

      modal.style.zIndex = ++zTop;
      dt.appendChild(modal);
    }
  }

  /* --- MODO EASY --- */
  function chooseEasy() {
    phase = "done";
    try { sessionStorage.setItem("lostGirlDifficulty", "easy"); } catch (err) {} lgLog("Elegiste la dificultad EASY.");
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
      triggerTvPowerOn();
      showHeroModePanel("normal");
      initShadowEyes();
      initFlashlightFlicker();
      window.dispatchEvent(new CustomEvent("lostgirl:intro-done", { detail: { level: "normal" } }));
    } else if (level === "hard") {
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
  function chooseNormal() {
    phase = "normal";
    try { sessionStorage.setItem("lostGirlDifficulty", "normal"); } catch (err) {} lgLog("Elegiste la dificultad NORMAL. La linterna quedó a medio brillo y los ojos comenzaron a huir de la luz.");
    document.body.classList.remove("lg-hard-blackout", "lg-hide-welcome");
    root.classList.add("lg-chosen", "lg-normal-mode");
    document.documentElement.classList.remove("lg-intro-active");

    flashR = FLASHLIGHT_NORMAL_R;
    updateFlash();

    triggerTvPowerOn();
    showHeroModePanel("normal");

    initShadowEyes();
    initFlashlightFlicker();

    window.dispatchEvent(new CustomEvent("lostgirl:intro-done", { detail: { level: "normal" } }));
  }

  /* --- MODO HARD --- */
  function chooseHard() {
    phase = "hard";
    try { sessionStorage.setItem("lostGirlDifficulty", "hard"); } catch (err) {} lgLog("Elegiste la dificultad HARD. La sonrisa apareció debajo de los ojos.");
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
