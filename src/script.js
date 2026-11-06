/* ===================== 2. LEVE EFECTO DE ESTÁTICA CRT / TV NOISE (ULTRA OPTIMIZADO) ===================== */
(function() {
  document.addEventListener("DOMContentLoaded", function() {
    const canvas = document.getElementById("rooStaticCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 160, H = 100;
    const NUM_FRAMES = 8;
    const frames = [];

    // Pre-generamos fotogramas de ruido una sola vez en el arranque (~1ms)
    // eliminando 600,000 cálculos por segundo del hilo principal
    for (let f = 0; f < NUM_FRAMES; f++) {
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const offCtx = off.getContext("2d");
      const imgData = offCtx.createImageData(W, H);
      const data = new Uint32Array(imgData.data.buffer);

      const barY = Math.floor((f / NUM_FRAMES) * H);

      for (let y = 0; y < H; y++) {
        const inBar = Math.abs(y - barY) < 6;
        const isScan = (y % 2 === 0);
        for (let x = 0; x < W; x++) {
          const idx = y * W + x;
          const r = Math.random();
          if (r > 0.86 || (inBar && r > 0.6)) {
            const v = Math.floor(Math.random() * 100 + 155);
            data[idx] = (255 << 24) | (v << 16) | (v << 8) | v;
          } else if (isScan && r > 0.45) {
            data[idx] = 0x14ffffff;
          } else {
            data[idx] = 0x00000000;
          }
        }
      }
      offCtx.putImageData(imgData, 0, 0);
      frames.push(off);
    }

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    let isVisible = true;
    document.addEventListener("visibilitychange", function() {
      isVisible = !document.hidden;
      if (isVisible) requestAnimationFrame(loop);
    });

    let frameIndex = 0;
    let lastTime = 0;
    const FPS = 18;
    const interval = 1000 / FPS;

    function loop(now) {
      if (!isVisible) return;
      requestAnimationFrame(loop);

      if (now - lastTime < interval) return;
      lastTime = now;

      frameIndex = (frameIndex + 1) % NUM_FRAMES;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(frames[frameIndex], 0, 0, canvas.width, canvas.height);
    }

    requestAnimationFrame(loop);
  });
})();

/* ===================== 3. EVENTOS ESPECIALES Y ROTATIVOS (SISTEMA FUN VALUE) ===================== */
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const $ = id => document.getElementById(id);
    const rand = (min, max) => Math.floor(Math.random() * (Math.max(min, max) - min + 1)) + min;
    const shuffle = grid => Array.from(grid.children).sort(() => Math.random() - 0.5).forEach(t => grid.appendChild(t));

    function placeRandomCorner(el) {
      if (!el) return;
      el.style.right = "auto"; el.style.bottom = "auto";
      el.style.left = rand(15, window.innerWidth - (el.offsetWidth || 180) - 15) + "px";
      el.style.top = rand(45, window.innerHeight - (el.offsetHeight || 120) - 15) + "px";
    }

    // Lista de eventos rotativos gobernados por el Valor de Fun
    const eventIds = [
      "roo-bouncing-system",
      "roo-event-captcha",
      "roo-event-neko",
      "roo-event-gaster",
      "roo-event-night",
      "roo-event-decrypt",
      "roo-event-void-messages"
    ];

    function hideAllEvents() {
      eventIds.forEach(id => {
        const el = $(id);
        if (el) el.style.display = "none";
      });
      const modal = $("rooDecryptModal");
      if (modal) modal.style.display = "none";
    }

    // Generar o recuperar el Valor de Fun (1 a 100) para esta sesión
    let funValue = parseInt(sessionStorage.getItem("lostGirlFunValue"), 10);
    if (!funValue || isNaN(funValue)) {
      funValue = rand(1, 100);
      try { sessionStorage.setItem("lostGirlFunValue", funValue); } catch (e) {}
    }
    function syncFunBadge(val) {
      const el = document.getElementById("rooFunBadgeVal");
      if (el) el.textContent = val;
    }
    window.lostGirlFun = funValue;
    syncFunBadge(funValue);
    window.setFunValue = function (val) {
      funValue = parseInt(val, 10) || 1;
      window.lostGirlFun = funValue;
      syncFunBadge(funValue);
      try { sessionStorage.setItem("lostGirlFunValue", funValue); } catch (e) {}
      triggerFunEvent();
      return "Fun establecido a: " + funValue;
    };
    console.log("%c[ LOST GIRL ] FUN VALUE ASIGNADO: " + funValue, "color: #ffffff; font-weight: bold; font-family: monospace;");

    function triggerFunEvent() {
      hideAllEvents();

      // Mapeo temático de eventos según el Valor de FUN:
      // FUN 1-20: Estado sereno / Normal (ninguna anomalía invasiva)
      // FUN 21-35: Mike Bailando rebotante (Screensaver)
      // FUN 36-50: Captcha Troll en esquina
      // FUN 51-65: Gatito caminante Neko
      // FUN 66-78: Archivo secreto / Captcha desencriptador
      // FUN 79-88: Night Log (día / noche)
      // FUN 89-95: Anomalía Gaster
      // FUN 96-100: Anomalía del Vacío (Void Messages ultra raro)
      let chosenId = null;
      if (funValue >= 21 && funValue <= 35) chosenId = "roo-bouncing-system";
      else if (funValue >= 36 && funValue <= 50) chosenId = "roo-event-captcha";
      else if (funValue >= 51 && funValue <= 65) chosenId = "roo-event-neko";
      else if (funValue >= 66 && funValue <= 78) chosenId = "roo-event-decrypt";
      else if (funValue >= 79 && funValue <= 88) chosenId = "roo-event-night";
      else if (funValue >= 89 && funValue <= 95) chosenId = "roo-event-gaster";
      else if (funValue >= 96 && funValue <= 100) chosenId = "roo-event-void-messages";

      if (!chosenId) return;

      const ev = $(chosenId);
      if (!ev) return;

      ev.style.display = "block";

      if (chosenId === "roo-bouncing-system") {
        initBouncer(ev);
      } else if (chosenId === "roo-event-neko") {
        // Neko ya se renderiza en su caja
      } else {
        const wrap = ev.querySelector(".roo-floating-corner-widget") || ev.querySelector(".roo-captcha-overlay") || ev.querySelector(".roo-mobile-glitch-container");
        if (wrap) placeRandomCorner(wrap);

        ev.querySelectorAll(".roo-close-x").forEach(b => b.onclick = () => ev.style.display = "none");

        if (chosenId === "roo-event-captcha") initCaptcha(ev);
        if (chosenId === "roo-event-gaster") initGaster(ev);
        if (chosenId === "roo-event-night") initNight(ev);
        if (chosenId === "roo-event-decrypt") initDecrypt(ev);
        if (chosenId === "roo-event-void-messages") initVoidMessages(ev);
      }
    }

    function initBouncer(box) {
      const link = $("rooBouncerLink");
      const sprite = $("rooBouncerSprite");
      const bubbleText = $("rooBouncerText");
      if (!link || !sprite || !bubbleText) return;

      let speedX = 1.1; 
      let speedY = 0.9;
      let isMoving = true;
      let hasBeenClicked = false;

      let posX = rand(10, window.innerWidth - 130);
      let posY = rand(45, window.innerHeight - 160);
      let boxWidth = 115;
      let boxHeight = 150;

      function updatePhysics() {
        if (!isMoving || box.style.display === "none") return;
        posX += speedX;
        posY += speedY;

        const limitX = window.innerWidth - boxWidth;
        const limitY = window.innerHeight - boxHeight;

        if (posX >= limitX) { posX = limitX; speedX = -speedX; }
        else if (posX <= 0) { posX = 0; speedX = -speedX; }

        if (posY >= limitY) { posY = limitY; speedY = -speedY; }
        else if (posY <= 40) { posY = 40; speedY = -speedY; }

        box.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
        requestAnimationFrame(updatePhysics);
      }

      link.onclick = function() {
        if (hasBeenClicked) return;
        hasBeenClicked = true;
        sprite.src = "Recursos/Principal/Eventos especiales/Mike bailando 2.gif";
        sprite.onerror = function() { this.src = "https://i.imgur.com/rxbIYsB.gif"; };
        bubbleText.textContent = "[ DETECTADO ]";
        bubbleText.classList.add("roo-captured");
        setTimeout(() => { box.style.display = "none"; isMoving = false; }, 3000);
      };

      requestAnimationFrame(updatePhysics);
    }

    function initCaptcha(ev) {
      const overlay = $("roo-troll-captcha"), mobileGlitch = $("roo-mobile-glitch-box"), checkbox = $("roo-captcha-check");
      let isClickable = false;
      if (window.innerWidth <= 768 && mobileGlitch) {
        mobileGlitch.style.display = "block";
        setTimeout(() => { mobileGlitch.style.display = "none"; }, 4000);
      } else if (overlay) {
        setTimeout(() => { isClickable = true; if (checkbox) checkbox.classList.add("clickable"); }, 8000);
        overlay.onmouseenter = () => {
          if (!isClickable) {
            overlay.style.left = rand(15, window.innerWidth - 280) + "px";
            overlay.style.top = rand(45, window.innerHeight - 80) + "px";
          }
        };
        if (checkbox) checkbox.onclick = () => {
          if (isClickable) { checkbox.classList.add("checked"); setTimeout(() => { ev.style.display = "none"; }, 400); }
        };
      }
    }

    function initGaster(ev) {
      const gasterFill = $("gasterFill"), gasterImg = $("gasterImage"), gasterTxt = $("gasterText");
      if (gasterTxt) {
        const prob = rand(0, 100);
        const msg = prob <= 30 ? "Sombras formándose." : (prob <= 85 ? "Photon readings: negative." : "⚠ ENTRY 17 ⚠");
        if (prob > 85 && gasterImg) {
          gasterImg.src = "Recursos/Principal/Eventos especiales/Gaster.gif";
          gasterImg.onerror = function() { this.src = "https://i.imgur.com/HCtteSh.gif"; };
          gasterImg.classList.add("glitchAlert");
        }
        gasterTxt.innerHTML = `PROB: ${prob}%<br>${msg}`;
        setTimeout(() => { if (gasterFill) gasterFill.style.width = prob + "%"; }, 100);
      }
    }

    function initNight(ev) {
      const nightImg = $("nightImage"), nightTxt = $("nightText");
      if (nightImg && nightTxt) {
        const h = new Date().getHours();
        if (h >= 6 && h < 20) {
          nightImg.src = "Recursos/Principal/Eventos especiales/Foto undertale.jpg";
          nightImg.onerror = function() { this.src = "https://i.imgur.com/D4qn3aw.jpeg"; };
          nightTxt.innerHTML = "☀ DAYTIME";
        } else {
          nightImg.src = "Recursos/Principal/Eventos especiales/Nocturno.gif";
          nightImg.onerror = function() { this.src = "https://i.imgur.com/kkPsFPk.gif"; };
          nightTxt.innerHTML = "🌙 NIGHTTIME";
        }
      }
    }

    function initVoidMessages(ev) {
      const container = $("voidMessageContainer");
      if (!container) return;

      // Lista de los 6 mensajes ultra raros proporcionados
      const voidBank = [
        `Where...\nWhere am I?\nHello...? Anyone...?\nIs... is anybody out there...?\nSomeone!? Anyone!? Can anyone hear me!?\n...\nIt's dark.\nIt's so dark here.\nSomeone, anyone, if you can hear me...\nSay something... please...`,
        
        `No one can hear me, can they...?\n...\nI guess not.\nTo be honest, I'm not even sure if I can hear myself.\nIt's so quiet here...\n... and yet, sometimes,\nI swear I hear something...\nSomething like... scratching?`,
        
        `What is this place, anyway...?\nHow did I get here?\n... as if I haven't asked that question a billion times already.\nI...\nI always did have that nightmare.\nWalking into the darkness,\nWith the light shining from the doorway...\nThen the door slams behind me.\nAnd everything goes black.\n... is this that nightmare?\n... or was everything else a dream?`,
        
        `I'm starting to lose track of the time.\nHas it been days? Hours?\nIf someone told me it's been years, I might believe them...\nBefore, the sun came up,\nAnd so many wonderful things happened that made time meaningful.\nThings like breakfast, or late night TV...\nIn this place,\nI don't eat or drink anymore.\nI can't tell if I'm awake or dreaming.\nI can't even tell if I'm dead or alive.\nIt's just nothing but pitch black silence.\n... except for the noise.\nThe scratching noise I sometimes hear...\nThis sounds crazy, but even though no one can hear me,\nWhen I hear that noise, I feel like someone's listening.\nAnyone, if you're there... thank you.`,
        
        `I do have one thing, though.\nAnd that's memories.\nMemories of my life...\nMaybe that's all I am at this point.\nA collection of memory...\n...\nThen all I can do is... not forget, right?\n"Don't forget."\nI just have to keep telling myself that...`,
        
        `ENTRY NUMBER SEVENTEEN\nDARK DARKER YET DARKER\nTHE DARKNESS KEEPS GROWING\nTHE SHADOWS CUTTING DEEPER\nPHOTON READINGS NEGATIVE\nTHIS NEXT EXPERIMENT\nSEEMS\nVERY\nVERY\nINTERESTING\n…\nWHAT DO YOU TWO THINK?\n\n--- [ WINGDINGS ] ---\n☜︎☠︎❄︎☼︎✡︎ ☠︎🕆︎💣︎👌︎☜︎☼︎ 📂︎🖮︎📪︎ 👎︎✌︎☼︎😐︎📪︎ 👎︎✌︎☼︎😐︎☜︎☼︎📪︎ ✡︎☜︎❄︎ 👎︎✌︎☼︎😐︎☜︎☼︎📪︎ ❄︎☟︎☜︎ 👎︎✌︎☼︎😐︎☠︎☜︎💧︎💧︎ 😐︎☜︎☜︎🏱︎💧︎ ☝︎☼︎⚐︎🕈︎✋︎☠︎☝︎📪︎ ❄︎☟︎☜︎ 💧︎☟︎✌︎👎︎⚐︎🕈︎💧︎ 👍︎🕆︎❄︎❄︎✋︎☠︎☝︎ 👎︎☜︎☜︎🏱︎☜︎☼︎📪︎ 🏱︎☟︎⚐︎❄︎⚐︎☠︎ ☼︎☜︎✌︎👎︎✋︎☠︎☝︎💧︎📬︎📬︎📬︎ ☠︎☜︎☝︎✌︎❄︎✋︎✞︎☜︎ ❄︎☟︎✋︎💧︎ ☠︎☜︎✠︎❄︎ ☜︎✠︎🏱︎☜︎☼︎✋︎💣︎☜︎☠︎❄︎📪︎ 💧︎☜︎☜︎💣︎💧︎ ✞︎☜︎☼︎✡︎📪︎ ✞︎☜︎☼︎✡︎ ✋︎☠︎❄︎☜︎☼︎☜︎💧︎❄︎✋︎☠︎☝︎📬︎📬︎📬︎ 🕈︎☟︎✌︎❄︎ 👎︎⚐︎ ✡︎⚐︎🕆︎ ❄︎🕈︎⚐︎ ❄︎☟︎✋︎☠︎😐︎✍︎`
      ];

      const selectedMsg = voidBank[Math.floor(Math.random() * voidBank.length)];
      container.textContent = "";
      
      // Efecto de tipeo automático
      let i = 0;
      function typeWriter() {
        if (i < selectedMsg.length && ev.style.display === "block") {
          container.textContent += selectedMsg.charAt(i);
          container.scrollTop = container.scrollHeight;
          i++;
          setTimeout(typeWriter, rand(15, 45));
        }
      }
      typeWriter();
    }

    function initDecrypt(ev) {
      const decGrid = $("rooDecGrid"), decBtn = $("rooDecVerify"), decModal = $("rooDecryptModal"), decClose = $("rooCloseDecryptBtn");
      if (decGrid && decBtn) {
        shuffle(decGrid);
        decGrid.querySelectorAll(".roo-rc-tile").forEach(t => t.onclick = () => t.classList.toggle("roo-sel"));
        decBtn.onclick = () => {
          let ok = true, count = 0;
          decGrid.querySelectorAll(".roo-rc-tile").forEach(t => {
            const sel = t.classList.contains("roo-sel"), corr = t.dataset.correct === "true";
            if (sel) count++;
            if (sel !== corr) ok = false;
          });
          if (count === 0) ok = false;
          ev.style.display = "none";
          if (ok && decModal) {
            decModal.style.display = "block";
          }
        };
      }
      if (decClose && decModal) decClose.onclick = () => { decModal.style.display = "none"; };
    }

    triggerFunEvent();
  });
})();

/* ===================== 4. CÁMARA DE VIGILANCIA ===================== */
(function() {
  document.addEventListener("DOMContentLoaded", function() {
    const camLink = document.getElementById("rooSurveillanceCam");
    if (!camLink) return;

    const youtubeLinks = [
      "https://youtu.be/HPIoiYMnBXQ?si=nI9zhEtua0oJwV5n",
      "https://youtu.be/5om2F-SG0Ic?si=v81wEbCNWlXxxiRP"
    ];

    camLink.addEventListener("click", function(e) {
      e.preventDefault();
      const randomLink = youtubeLinks[Math.random() < 0.5 ? 0 : 1];
      window.open(randomLink, "_blank");
    });
  });
})();

/* ===================== 5. MENÚ JACK: HUD + PERSONAJE + REPRODUCTOR ===================== */
(function () {
  document.addEventListener("DOMContentLoaded", function () {

    /* ===== AJUSTES FÁCILES ===== */
    const CFG = {
      HIDE_X: 56,                 // px del personaje escondidos detrás del marco del contenedor
      HIDE_Y: 0,
      NAV_ALWAYS_VISIBLE: false
    };

    const $ = id => document.getElementById(id);
    const hud = $("rooHud"), trigger = $("rooMainTrigger");
    const scrollTopBtn = $("rooScrollTopBtn"), latestBtn = $("rooLatestBtn"), musicToggleBtn = $("rooMusicToggleBtn");
    const musicWidget = $("rooMusicWidgetContainer");
    const modal = $("rooHudModal"), modalContent = $("rooHudContent"), closeBtn = $("rooHudClose");

    /* ---------- 1. Posicionar a Jack justo donde comienza el contenedor ---------- */
    if (hud && trigger) {
      const content = document.querySelector(".content") || document.querySelector(".content-outer");
      if (content && content.parentNode) content.parentNode.insertBefore(hud, content);
      else document.body.insertBefore(hud, document.body.firstChild);
      if (CFG.NAV_ALWAYS_VISIBLE) hud.classList.add("roo-nav-pinned");

      const scatterCircleBtns = function () {
        const btns = hud.querySelectorAll(".roo-hud-btn");
        const presets = [
          { tx: -26 + Math.floor(Math.random() * 10 - 5), ty: -32 + Math.floor(Math.random() * 8 - 4), rot: -22 + Math.floor(Math.random() * 10 - 5) },
          { tx: -4 + Math.floor(Math.random() * 8 - 4),   ty: -2 + Math.floor(Math.random() * 8 - 4),  rot: 18 + Math.floor(Math.random() * 12 - 6) },
          { tx: -38 + Math.floor(Math.random() * 10 - 5), ty: 14 + Math.floor(Math.random() * 8 - 4),  rot: -15 + Math.floor(Math.random() * 10 - 5) }
        ];
        // Orden aleatorio de caída
        const delays = [0, 45, 90].sort(() => Math.random() - 0.5);
        btns.forEach(function (btn, idx) {
          const p = presets[idx] || presets[0];
          btn.style.setProperty("--tx", p.tx + "px");
          btn.style.setProperty("--ty", p.ty + "px");
          btn.style.setProperty("--rot", p.rot + "deg");
          btn.style.animationDelay = delays[idx] + "ms";
        });
      };
      scatterCircleBtns();
      hud.addEventListener("mouseenter", scatterCircleBtns);

      let queued = false;
      const place = function () {
        queued = false;
        const frameEl = document.querySelector(".frame") || document.getElementById("sidebar-left-1");
        const clipWrap = hud.querySelector(".roo-trigger-clip") || trigger;
        const tx = clipWrap.offsetLeft || 36, tw = trigger.offsetWidth || 152;
        let left, top;
        if (frameEl && frameEl.getBoundingClientRect().width > 0) {
          const fr = frameEl.getBoundingClientRect();
          left = fr.left + CFG.HIDE_X - tw - tx;
          // Por default empieza justo donde comienza el contenedor (.frame)
          top = Math.max(12, Math.round(fr.top));
        } else {
          left = window.innerWidth / 2 - 440 - tx;
          top = 160;
        }
        left = Math.max(4, left);
        hud.style.left = left + "px";
        hud.style.top = top + "px";
        hud.classList.add("roo-ready");
      };
      const queue = function () { if (!queued) { queued = true; requestAnimationFrame(place); } };

      place();
      window.addEventListener("load", queue);
      window.addEventListener("resize", queue);
      window.addEventListener("scroll", queue, { passive: true });
      const charImg = trigger.querySelector("img");
      if (charImg) charImg.addEventListener("load", queue);

      /* ---------- 2. Abrir / cerrar (Abierto por default, solo se esconde al clickear a Jack) ---------- */
      hud.classList.add("active");
      trigger.setAttribute("aria-expanded", "true");

      const toggle = function (e) {
        if (e) e.stopPropagation();
        const on = hud.classList.toggle("active");
        trigger.setAttribute("aria-expanded", on ? "true" : "false");
      };
      trigger.addEventListener("click", toggle);
      trigger.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
      hud.addEventListener("click", function (e) { e.stopPropagation(); });

      if (scrollTopBtn) scrollTopBtn.addEventListener("click", function (e) {
        e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" });
      });
      if (musicToggleBtn && musicWidget) musicToggleBtn.addEventListener("click", function (e) {
        e.preventDefault(); musicWidget.classList.toggle("roo-music-hidden");
      });
    }

    /* ---------- 3. Última entrada ---------- */
    if (latestBtn) latestBtn.addEventListener("click", function (e) {
      e.preventDefault();
      modalContent.textContent = "Buscando registro reciente en los servidores...";
      modal.style.display = "block";
      if (hud) hud.classList.remove("active");

      const renderEntry = function (data) {
        const entry = data && data.feed && data.feed.entry && data.feed.entry[0];
        if (!entry) { modalContent.textContent = "No se encontraron registros recientes en el sistema."; return; }

        const raw = (entry.content && entry.content.$t) || (entry.summary && entry.summary.$t) || "";
        const tmp = document.createElement("div");
        tmp.innerHTML = raw;
        let snippet = tmp.textContent || "";
        if (snippet.length > 140) snippet = snippet.substring(0, 140) + "...";

        let postUrl = "#";
        for (let i = 0; i < entry.link.length; i++) {
          if (entry.link[i].rel === "alternate") { postUrl = entry.link[i].href; break; }
        }

        modalContent.textContent = "";
        const t = document.createElement("span"); t.className = "roo-preview-title"; t.textContent = "\u201C" + entry.title.$t + "\u201D";
        const s = document.createElement("div"); s.className = "roo-preview-snippet"; s.textContent = snippet || "Sin descripción disponible para este archivo.";
        const a = document.createElement("a"); a.className = "roo-preview-btn"; a.href = postUrl; a.target = "_blank"; a.rel = "noopener"; a.textContent = "[ LEER ENTRADA COMPLETA ]";
        modalContent.appendChild(t); modalContent.appendChild(s); modalContent.appendChild(a);
      };

      fetch("https://lostgirl-wasd.blogspot.com/feeds/posts/default?alt=json&max-results=1")
        .then(function (r) { return r.json(); })
        .then(renderEntry)
        .catch(function () {
          if (typeof Blog !== "undefined" && Blog.feed) {
            Blog.feed({ max: 1 }, renderEntry, function () {
              modalContent.textContent = "Error al conectar con los servidores del abismo.";
            });
          } else {
            modalContent.textContent = "Error al conectar con los servidores del abismo.";
          }
        });
    });
    if (closeBtn) closeBtn.addEventListener("click", function () { modal.style.display = "none"; });
    if (modal) modal.addEventListener("click", function (e) { if (e.target === modal) modal.style.display = "none"; });

    /* ---------- 4. Icono de la sección actual ---------- */
    const labelOf = function (url) { const m = url.match(/\/search\/label\/([^\/?#]+)/); return m ? decodeURIComponent(m[1]) : null; };
    const current = labelOf(location.pathname);
    const isHome = location.pathname.replace(/\/+$/, "") === "";
    document.querySelectorAll("#rooNavbar a").forEach(function (a, i) {
      if (a.id === "rooFunBadge") return;
      const on = current ? labelOf(a.getAttribute("href")) === current : (isHome && i === 0);
      if (on) { a.classList.add("roo-active"); a.setAttribute("aria-current", "page"); }
    });

    const funBadgeValEl = document.getElementById("rooFunBadgeVal");
    if (funBadgeValEl) {
      const fv = window.lostGirlFun || sessionStorage.getItem("lostGirlFunValue") || "66";
      funBadgeValEl.textContent = String(fv).padStart(2, "0");
    }

    const track_name = document.querySelector(".songtitle");
    const playpause_btn = document.querySelector(".playpause-track");
    const seek_slider = document.querySelector(".seek_slider");
    const curr_time = document.querySelector(".current-time");
    const total_duration = document.querySelector(".total-duration");
    const volume_slider = document.querySelector(".volume_slider");
    const curr_track = $("music");

    let track_index = 0, isPlaying = false, updateTimer;
    const track_list = [{ name: "Lost Girl", path: "https://files.catbox.moe/vkpd5s.mp3" }];

    if (curr_track) { curr_track.volume = 0.1; if (volume_slider) volume_slider.value = 10; }

    window.setVolume = function () { curr_track.volume = volume_slider.value / 100; };

    function resetValues() {
      if (curr_time) curr_time.textContent = "0:00";
      if (total_duration) total_duration.textContent = "0:00";
      if (seek_slider) seek_slider.value = 0;
    }
    function loadTrack(index) {
      clearInterval(updateTimer);
      resetValues();
      curr_track.src = track_list[index].path;
      curr_track.load();
      if (track_name) track_name.textContent = "[TRANSMISIÓN]: " + track_list[index].name + " (LOOP ACTIVE)";
      updateTimer = setInterval(seekUpdate, 1000);
    }
    function playTrack() {
      curr_track.play().then(function () {
        isPlaying = true;
        if (playpause_btn) playpause_btn.innerHTML = "<img class='ctrlimg' src='https://file.garden/Zztv0a9yEhr5pmEq/pause.png' alt='pause' />";
      }).catch(function (e) { console.log("Autoplay bloqueado:", e); });
    }
    function pauseTrack() {
      curr_track.pause();
      isPlaying = false;
      if (playpause_btn) playpause_btn.innerHTML = "<img class='ctrlimg' src='https://file.garden/Zztv0a9yEhr5pmEq/play.png' alt='play' />";
    }
    window.playpauseTrack = function () { if (!isPlaying) playTrack(); else pauseTrack(); };
    window.nextTrack = function () { track_index = track_index < track_list.length - 1 ? track_index + 1 : 0; loadTrack(track_index); playTrack(); };
    window.prevTrack = function () { track_index = track_index > 0 ? track_index - 1 : track_list.length - 1; loadTrack(track_index); playTrack(); };
    window.seekTo = function () { curr_track.currentTime = curr_track.duration * (seek_slider.value / 100); };

    function seekUpdate() {
      if (isNaN(curr_track.duration)) return;
      if (seek_slider) seek_slider.value = curr_track.currentTime * (100 / curr_track.duration);
      const fmt = function (t) { const m = Math.floor(t / 60), s = Math.floor(t - m * 60); return m + ":" + (s < 10 ? "0" + s : s); };
      if (curr_time) curr_time.textContent = fmt(curr_track.currentTime);
      if (total_duration) total_duration.textContent = fmt(curr_track.duration);
    }

    loadTrack(track_index);
  });
})();

/* ===================== FEED DE BLOGGER (JSONP, funciona en local) ===================== */
const Blog = {
  base: "https://lostgirl-wasd.blogspot.com",
  n: 0,
  feed(opts, ok, fail) {
    const cb = "__blogcb" + (this.n++);
    const s = document.createElement("script");
    const timer = setTimeout(() => { fail && fail(); }, 12000);
    window[cb] = d => { clearTimeout(timer); delete window[cb]; s.remove(); ok(d); };
    s.onerror = () => { clearTimeout(timer); fail && fail(); };
    s.src = this.base + "/feeds/posts/default?alt=json-in-script&callback=" + cb +
            "&max-results=" + (opts.max || 5) + "&start-index=" + (opts.start || 1);
    document.body.appendChild(s);
  },
  url(e) { const l = e.link.find(x => x.rel === "alternate"); return l ? l.href : this.base; },
  text(e) { const d = document.createElement("div"); d.innerHTML = (e.content || e.summary || {}).$t || ""; return (d.textContent || "").trim(); },
  html(e) {
    const d = document.createElement("div"); d.innerHTML = (e.content || e.summary || {}).$t || "";
    d.querySelectorAll("script,style,iframe[src^='javascript']").forEach(x => x.remove());
    return d.innerHTML;
  }
};

/* ===================== ENTRADAS (1 ENTRADA EN EL CENTRO) ===================== */
const PER_PAGE = 1; let start = 1;
function esc(s) { const d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
const STAMP_TAGS = ["[ RECUPERADO ]", "[ CLASIFICADO ]", "[ DARK_FOUNTAIN ]", "[ ANOMALÍA_ACTIVA ]", "[ 💧︎☜︎👍︎☼︎☜︎❄︎ ]"];


function renderPosts() {
  const box = document.getElementById("posts");
  if (!box) return;
  Blog.feed({ max: PER_PAGE, start }, data => {
    const entries = (data.feed && data.feed.entry) || [];
    if (!entries.length) { box.innerHTML = '<section class="win post"><div class="win-bar"><span class="ico">✕</span><span class="title">vacío.log</span></div><div class="win-body mono" style="text-align:center">No hay más registros por aquí.</div></section>';  return; }
    box.innerHTML = entries.map((e, i) => {
      const date = new Date(e.published.$t).toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" });
      const labels = (e.category || []).map(c => '<a href="' + Blog.base + '/search/label/' + encodeURIComponent(c.term) + '">' + esc(c.term) + '</a>').join(" ");
      const comments = (e.thr$total && e.thr$total.$t) || 0;
      const stamp = STAMP_TAGS[(start + i + Math.floor(Math.random() * STAMP_TAGS.length)) % STAMP_TAGS.length];
      return '<article class="win post">' +
        '<div class="win-bar"><span class="ico">✉</span><span class="title">entrada_' + String(start + i).padStart(3, "0") + '.txt</span><span class="btns"><b>_</b><b>□</b><b>x</b></span></div>' +
        '<div class="win-body">' +
          '<div class="post-file-stamp"><span>EXPEDIENTE #' + String(660 + start + i) + ' // SECTOR_ABISMO</span><span class="stamp-tag">' + stamp + '</span></div>' +
          '<h2><a href="' + Blog.url(e) + '">' + esc(e.title.$t) + '</a></h2>' +
          '<div class="meta">✦ ' + date + ' ✦</div>' +
          '<div class="body">' + Blog.html(e) + '</div>' +
          '<div class="foot"><span class="labels">' + labels + '</span><a href="' + Blog.url(e) + '#comments">💬 ' + comments + ' comentarios</a></div>' +
        '</div></article>';
    }).join("");
    bindWindows(box);
    
    
    
  }, () => {
    box.innerHTML = '<section class="win post"><div class="win-bar"><span class="ico">⚠</span><span class="title">error.log</span></div><div class="win-body mono" style="text-align:center">Error al conectar con los servidores del abismo.<br /><a class="btnx" href="' + Blog.base + '">ir al blog</a></div></section>';
    
  });
}
const nextBtnEl = document.getElementById("nextPage");
if (nextBtnEl) nextBtnEl.onclick = e => { e.preventDefault(); start += PER_PAGE; renderPosts(); document.getElementById("main").scrollIntoView({ behavior: "smooth" }); };
const prevBtnEl = document.getElementById("prevPage");
if (prevBtnEl) prevBtnEl.onclick = e => { e.preventDefault(); if (start > 1) { start = Math.max(1, start - PER_PAGE); renderPosts(); document.getElementById("main").scrollIntoView({ behavior: "smooth" }); } };
const luckyEl = document.getElementById("lucky");
if (luckyEl) luckyEl.onclick = e => {
  e.preventDefault();
  Blog.feed({ max: 1 }, d => {
    const total = +d.feed.openSearch$totalResults.$t || 1;
    Blog.feed({ max: 1, start: 1 + Math.floor(Math.random() * total) }, d2 => { const en = d2.feed.entry && d2.feed.entry[0]; if (en) location.href = Blog.url(en); });
  });
};

/* ===================== VENTANAS: minimizar / cerrar (con anomalía de probabilidad) ===================== */
function bindWindows(root) {
  root.querySelectorAll(".win").forEach(w => {
    w.querySelectorAll(".win-bar .btns b").forEach(b => {
      b.onclick = () => {
        const t = b.textContent;
        if (t === "_") w.classList.toggle("min");
        else if (t === "x") {
          // 25% de probabilidad de que la ventana se niegue a cerrarse (anomalía de terror)
          if (Math.random() < 0.25 && !w.dataset.forcedClose) {
            w.dataset.forcedClose = "1";
            const titleEl = w.querySelector(".win-bar .title");
            const oldTitle = titleEl ? titleEl.textContent : "";
            w.style.borderColor = "#ffffff";
            w.style.boxShadow = "0 0 25px rgba(255,255,255,0.8)";
            w.style.transform = "translateX(-4px) rotate(-0.5deg)";
            if (titleEl) {
              titleEl.textContent = "[ ACCESO DENEGADO: NO PUEDES BORRAR ESTO ]";
              titleEl.style.color = "#ffffff";
            }
            setTimeout(() => {
              w.style.transform = "translateX(4px) rotate(0.5deg)";
              setTimeout(() => {
                w.style.transform = "";
                if (titleEl) {
                  titleEl.textContent = oldTitle;
                  titleEl.style.color = "";
                }
              }, 150);
            }, 150);
            return;
          }
          w.style.transition = ".25s"; w.style.opacity = 0; w.style.transform = "scale(.95)";
          setTimeout(() => w.remove(), 250);
        }
        else if (t === "□") w.classList.remove("min");
      };
    });
  });
}

/* ===================== WIDGETS ===================== */
document.addEventListener("DOMContentLoaded", () => {
  bindWindows(document);
  renderPosts();
  const yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // reloj
  const clk = document.getElementById("clock");
  if (clk) {
    const tick = () => { clk.textContent = new Date().toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "America/Mexico_City" }).toUpperCase(); };
    tick(); setInterval(tick, 10000);
  }

  // contador (local, decorativo)
  let v = +(localStorage.getItem("lg_visits") || 19029) + 1; localStorage.setItem("lg_visits", v);
  const cnt = document.getElementById("counter");
  if (cnt) cnt.innerHTML = String(v).padStart(7, "0").split("").map(n => "<span>" + n + "</span>").join("");

  // fallback si el contador externo de websiteout está bloqueado o sin red
  const logCnt = document.getElementById("rooLogCounterBox");
  if (logCnt && logCnt.textContent.trim() === "" && !logCnt.querySelector("img,span,div")) {
    const fb = document.createElement("span");
    fb.style.cssText = "color:#ffffff;font-weight:bold;font-size:15px;letter-spacing:2px;";
    fb.textContent = String(v).padStart(6, "0");
    logCnt.appendChild(fb);
  }

  // moods
  const out = document.getElementById("moodOut");
  if (out) {
    document.querySelectorAll("#moods button").forEach(b => b.onclick = () => {
      document.querySelectorAll("#moods button").forEach(x => x.classList.remove("on"));
      b.classList.add("on"); out.textContent = "hoy te sientes: " + b.title;
    });
  }

  // garabato
  const cv = document.getElementById("doodle");
  if (cv) {
    const cx = cv.getContext("2d"); let draw = false;
    cx.strokeStyle = "#ffffff"; cx.lineWidth = 4; cx.lineCap = "round";
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.onpointerdown = e => { draw = true; cx.beginPath(); cx.moveTo(...pos(e)); };
    cv.onpointermove = e => { if (draw) { cx.lineTo(...pos(e)); cx.stroke(); } };
    window.addEventListener("pointerup", () => draw = false);
    const clr = document.getElementById("doodleClear");
    if (clr) clr.onclick = () => cx.clearRect(0, 0, cv.width, cv.height);
  }

  // libro de firmas (local)
  const gb = document.getElementById("gb");
  if (gb) {
    gb.onsubmit = e => {
      e.preventDefault();
      const [n, m] = e.target.querySelectorAll("input,textarea");
      const d = document.createElement("div"); d.className = "status-bubble"; d.style.marginTop = "6px";
      d.innerHTML = '<span class="who"></span> <span class="mono" style="color:var(--muted)">justo ahora</span><br /><span></span>';
      d.querySelector(".who").textContent = n.value; d.lastChild.textContent = m.value;
      e.target.before(d); e.target.reset();
    };
  }
});
