/* ============================================================
   LOST GIRL — INTRO
   1. Pantalla negra + "Gente hablando" en bucle.
   2. Movimiento brusco -> corte de golpe; aparecen lentamente los ojos mientras suena "Huesos largo".
   3. Al terminar: 3 s de silencio -> "Bienvenida" (Presentación.wav) -> 5 s de silencio.
   4. "Nivel de dificultad" + botones (fade). El cursor funciona como linterna.
   5. Easy -> Coward / Coward preacher (50/50) y la linterna crece hasta mostrar el blog.
      Hard -> Sonrisa + "Huesos corto" 5 s; luego el blog con la linterna fija + FIND ME / FIND HER (50/50).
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
    ojos: BASE + "Ojos%20sin%20pupila.png",
    sonrisa: BASE + "Sonrisa.png"
  };

  // Tiempos (ms)
  const SILENCE_AFTER_BONES = 3000;
  const SILENCE_AFTER_WELCOME = 5000;
  const HARD_SMILE_DURATION = 5000;
  const REVEAL_DURATION = 2800; // linterna creciendo al elegir Easy

  // Linterna
  const FLASHLIGHT_RADIUS = 150; // px

  // Ajustes de "movimiento brusco"
  const SHAKE_SPEED = 2.6;    // px por ms
  const SHAKE_WINDOW = 90;    // ms
  const SHAKE_MIN_DIST = 180; // px recorridos dentro de la ventana

  document.documentElement.classList.add("lg-intro-active");

  const root = document.createElement("div");
  root.id = "lgIntro";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "Introducción");
  root.innerHTML =
    '<div class="lg-backdrop"></div>' +
    '<div class="lg-levels" id="lgLevels">' +
      '<button type="button" class="lg-level-btn" data-level="easy">Easy</button>' +
      '<button type="button" class="lg-level-btn" data-level="normal">Normal</button>' +
      '<button type="button" class="lg-level-btn" data-level="hard">Hard</button>' +
    '</div>' +
    '<div class="lg-flashlight" id="lgFlash"></div>' +
    '<div class="lg-smile" id="lgSmile"><img src="' + SRC.sonrisa + '" alt="" draggable="false" /></div>' +
    '<div class="lg-eyes" id="lgEyes">' +
      '<img src="' + SRC.ojos + '" alt="" draggable="false" />' +
      '<span class="lg-pupil lg-pupil-l"></span>' +
      '<span class="lg-pupil lg-pupil-r"></span>' +
    '</div>' +
    '<div class="lg-intro-hint" id="lgHint">· · ·   haz clic   · · ·</div>';

  const mount = () => document.body.appendChild(root);
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);

  const q = sel => root.querySelector(sel);
  new Image().src = SRC.ojos;
  new Image().src = SRC.sonrisa;

  const mk = (src, loop) => { const a = new Audio(src); a.preload = "auto"; a.loop = !!loop; return a; };
  const gente = mk(SRC.gente, true);
  const huesosLargo = mk(SRC.huesosLargo);
  const huesosCorto = mk(SRC.huesosCorto);
  const bienvenida = mk(SRC.bienvenida);
  const nivel = mk(SRC.nivel);

  let phase = "dark"; // dark -> eyes -> levels -> done | hard
  let genteStarted = false;
  let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let flashR = FLASHLIGHT_RADIUS;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  // Reproduce un audio y llama a "done" una sola vez al terminar (con respaldo si falla)
  function playThen(audio, done, fallbackMs) {
    let fired = false;
    const fire = () => { if (!fired) { fired = true; done(); } };
    audio.addEventListener("ended", fire, { once: true });
    audio.play().catch(() => setTimeout(fire, 1500));
    const dur = audio.duration;
    later(fire, (isFinite(dur) && dur > 0 ? dur * 1000 : fallbackMs) + 1500);
  }

  /* ---------- 1. Pantalla negra + murmullo ---------- */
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

  /* ---------- Movimiento: brusco / pupilas / linterna ---------- */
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
    f.style.setProperty("--x", pointer.x + "px");
    f.style.setProperty("--y", pointer.y + "px");
    f.style.setProperty("--r", Math.max(1, flashR) + "px");
  }

  /* ---------- 2. Ojos apareciendo + Huesos largo ---------- */
  function showEyes() {
    phase = "eyes";
    gente.pause();
    gente.currentTime = 0;

    const eyes = q("#lgEyes");
    eyes.classList.add("show");
    aimPupils(pointer.x, pointer.y);
    requestAnimationFrame(() => requestAnimationFrame(() => eyes.classList.add("visible")));

    playThen(huesosLargo, () => later(playWelcome, SILENCE_AFTER_BONES), 8000);
  }

  /* ---------- 3. Bienvenida + 5 s de silencio ---------- */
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

  /* ---------- 4. Nivel + botones + linterna ---------- */
  function showLevels() {
    if (phase !== "eyes") return;
    phase = "levels";
    nivel.play().catch(() => {});
    q("#lgLevels").classList.add("show");
    updateFlash();
    q("#lgFlash").classList.add("on");
  }

  /* ---------- 5. Selección de dificultad ---------- */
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

  function chooseEasy() {
    phase = "done";
    try { sessionStorage.setItem("lostGirlDifficulty", "easy"); } catch (err) {}
    playCoward();
    root.classList.add("lg-chosen", "lg-leaving");
    document.documentElement.classList.remove("lg-intro-active");

    const start = performance.now();
    const from = flashR;
    const to = Math.hypot(window.innerWidth, window.innerHeight) * 1.6;
    const step = now => {
      const t = Math.min(1, (now - start) / REVEAL_DURATION);
      flashR = from + (to - from) * t * t * t; // ease-in: lento y luego se abre de golpe
      updateFlash();
      if (t < 1) requestAnimationFrame(step);
      else {
        root.remove();
        window.dispatchEvent(new CustomEvent("lostgirl:intro-done", { detail: { level: "easy" } }));
      }
    };
    requestAnimationFrame(step);
  }

  function chooseHard() {
    phase = "hard";
    try { sessionStorage.setItem("lostGirlDifficulty", "hard"); } catch (err) {}
    root.classList.add("lg-chosen");

    const smile = q("#lgSmile");
    smile.classList.add("show");
    requestAnimationFrame(() => requestAnimationFrame(() => smile.classList.add("visible")));
    huesosCorto.play().catch(() => {});

    later(() => {
      // Blog visible, la linterna se queda del mismo tamaño
      flashR = FLASHLIGHT_RADIUS;
      updateFlash();
      root.classList.add("lg-hard-mode");
      document.documentElement.classList.remove("lg-intro-active");
      const chosenAudioSrc = SRC.findAudios[Math.floor(Math.random() * SRC.findAudios.length)];
      new Audio(chosenAudioSrc).play().catch(() => {});
      window.dispatchEvent(new CustomEvent("lostgirl:intro-done", { detail: { level: "hard" } }));
    }, HARD_SMILE_DURATION);
  }

  root.addEventListener("click", e => {
    const btn = e.target.closest(".lg-level-btn");
    if (!btn || phase !== "levels") return;
    const level = btn.dataset.level;

    if (level === "easy" || level === "hard") {
      timers.forEach(clearTimeout);
      stopIntroAudio();
      if (level === "easy") chooseEasy(); else chooseHard();
    } else {
      // Normal: aún sin contenido
      btn.classList.remove("denied");
      void btn.offsetWidth;
      btn.classList.add("denied");
    }
  });
})();
