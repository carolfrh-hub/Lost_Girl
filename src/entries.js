/* ==========================================================================
   LOST GIRL — APARTADO DE ENTRADAS (3 COLUMNAS) + EDITOR PRIVADO SOLO ADMIN
   ========================================================================== */
(function () {
  "use strict";

  const BLOGGER_URL = "https://lostgirl-wasd.blogspot.com";
  const STORAGE_POSTS_KEY = "lostGirlLocalPosts_v1";
  const STORAGE_CHAT_KEY = "lostGirlGuestbook_v1";
  const STORAGE_ADMIN_KEY = "lostGirlAdminMode";
  const STORAGE_ADMIN_PASS_KEY = "lostGirlAdminPass";
  const STORAGE_VISITS_KEY = "lostGirlPortalVisits";
  const DEFAULT_ADMIN_PASS = "01000011";

  const CATEGORIES = [
    { label: "Todas", value: "" },
    { label: "Carografías", value: "Carografía" },
    { label: "CaroInvocaciones", value: "CaroInvocación" },
    { label: "CaroTeorías", value: "CaroTeoría" },
    { label: "Michgajero", value: "Michgajero" },
    { label: "No soy creativa", value: "Copy" },
    { label: "Fanfic", value: "Fanfic" },
    { label: "Yo merengues", value: "Yo merengues" }
  ];

  const ENTRIES_PER_PAGE = 12;
  let bloggerPosts = [];
  let bloggerLoaded = false;
  let currentCategory = "";
  let currentSearch = "";
  let visibleEntriesCount = ENTRIES_PER_PAGE;
  let editingPostId = null;
  let prevFlashDisplay = null;
  let prevRootDisplay = null;

  /* ---------- UTILIDADES DE DATOS ---------- */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripHtml(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = html || "";
    return (tmp.textContent || tmp.innerText || "").replace(/\s+/g, " ").trim();
  }

  function getLocalPosts() {
    try {
      const raw = localStorage.getItem(STORAGE_POSTS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalPosts(posts) {
    try {
      localStorage.setItem(STORAGE_POSTS_KEY, JSON.stringify(posts));
    } catch (e) {
      alert("No se pudo guardar en localStorage (posible imagen demasiado pesada).");
    }
  }

  function getAdminPass() {
    try {
      return localStorage.getItem(STORAGE_ADMIN_PASS_KEY) || DEFAULT_ADMIN_PASS;
    } catch (e) {
      return DEFAULT_ADMIN_PASS;
    }
  }

  function isAdmin() {
    try {
      return localStorage.getItem(STORAGE_ADMIN_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function syncAdminUI() {
    if (!document.body) return;
    if (isAdmin()) {
      document.body.classList.add("lg-admin-active");
    } else {
      document.body.classList.remove("lg-admin-active");
    }
  }

  function enableAdminMode(pass) {
    const expected = getAdminPass();
    if (String(pass || "").trim() === expected) {
      try { localStorage.setItem(STORAGE_ADMIN_KEY, "1"); } catch (e) {}
      syncAdminUI();
      return true;
    }
    return false;
  }

  function disableAdminMode() {
    try { localStorage.removeItem(STORAGE_ADMIN_KEY); } catch (e) {}
    syncAdminUI();
  }

  // Exponer helpers secretos en consola
  window.enableWasdAdmin = function (pass) {
    if (enableAdminMode(pass)) {
      console.log("%c[ADMIN]: Modo editor activado en este navegador.", "color:#00ff88;background:#000;padding:4px 8px;font-family:monospace;");
      return "Modo admin activado. Ahora verás [ + ESCRIBIR POST ] en Entradas.";
    }
    return "Clave incorrecta.";
  };
  window.disableWasdAdmin = function () {
    disableAdminMode();
    return "Modo admin desactivado.";
  };

  // Detectar ?wasd=01000011 o ?admin=01000011 y limpiar la URL al instante
  function checkSecretUrlParam() {
    try {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("wasd") || params.get("admin");
      if (token && token === getAdminPass()) {
        localStorage.setItem(STORAGE_ADMIN_KEY, "1");
        params.delete("wasd");
        params.delete("admin");
        const cleanQuery = params.toString();
        const cleanUrl = window.location.pathname + (cleanQuery ? "?" + cleanQuery : "") + window.location.hash;
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, document.title, cleanUrl);
        }
      }
    } catch (e) {}
  }

  // Atajo secreto Ctrl + Shift + E para activar/desactivar modo admin
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) {
      e.preventDefault();
      if (isAdmin()) {
        if (confirm("Modo Admin activo. ¿Deseas ocultarlo ahora?")) {
          disableAdminMode();
        }
      } else {
        const input = prompt("Lero lero :b");
        if (input !== null) {
          if (enableAdminMode(input)) {
            alert("Modo Editor activado. Ahora verás el botón [ + ESCRIBIR POST ] en el apartado de Entradas.");
          } else {
            alert("Acceso denegado.");
          }
        }
      }
    }
  });

  /* ---------- CARGA DE POSTS REALES DESDE BLOGGER (JSONP) ---------- */
  function fetchBloggerPosts(callback) {
    if (bloggerLoaded) {
      if (callback) callback();
      return;
    }
    const cbName = "__lgBloggerFeedCb_" + Date.now();
    const timeoutId = setTimeout(() => {
      if (!bloggerLoaded) {
        bloggerLoaded = true;
        delete window[cbName];
        if (callback) callback();
      }
    }, 5500);

    window[cbName] = function (data) {
      clearTimeout(timeoutId);
      bloggerLoaded = true;
      try {
        const entries = (data && data.feed && data.feed.entry) || [];
        bloggerPosts = entries.map((entry, idx) => {
          const title = (entry.title && entry.title.$t) || "Sin título";
          const contentHtml = (entry.content && entry.content.$t) || (entry.summary && entry.summary.$t) || "";
          const published = (entry.published && entry.published.$t) || "";
          const dateStr = published ? published.slice(0, 10) : "";
          const tags = (entry.category || []).map(c => c.term).filter(Boolean);
          const altLinkObj = (entry.link || []).find(l => l.rel === "alternate");
          const url = altLinkObj ? altLinkObj.href : BLOGGER_URL;

          // Buscar miniatura en media$thumbnail o primera <img> del contenido
          let thumb = "";
          if (entry.media$thumbnail && entry.media$thumbnail.url) {
            thumb = entry.media$thumbnail.url.replace(/\/s\d+(-c)?\//, "/s640/");
          } else {
            const m = contentHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
            if (m) thumb = m[1];
          }

          return {
            id: "blogger_" + idx + "_" + dateStr,
            source: "blogger",
            title,
            date: dateStr,
            tags,
            thumb,
            html: contentHtml,
            excerpt: stripHtml(contentHtml).slice(0, 210) + (stripHtml(contentHtml).length > 210 ? "..." : ""),
            url
          };
        });
      } catch (e) {
        bloggerPosts = [];
      }
      delete window[cbName];
      if (callback) callback();
    };

    const script = document.createElement("script");
    script.src = BLOGGER_URL + "/feeds/posts/default?alt=json-in-script&max-results=150&callback=" + cbName;
    script.async = true;
    script.onerror = () => {
      clearTimeout(timeoutId);
      bloggerLoaded = true;
      delete window[cbName];
      if (callback) callback();
    };
    document.head.appendChild(script);
  }

  /* ---------- CONSTRUCCIÓN DEL DOM DEL PORTAL (3 COLUMNAS) ---------- */
  function getVisitorCount() {
    let n = 6801;
    try {
      const saved = parseInt(localStorage.getItem(STORAGE_VISITS_KEY), 10);
      n = (!isNaN(saved) && saved >= 6800) ? saved + 1 : 6801;
      localStorage.setItem(STORAGE_VISITS_KEY, String(n));
    } catch (e) {}
    return String(n).padStart(6, "0");
  }

  function getGuestbook() {
    try {
      const raw = localStorage.getItem(STORAGE_CHAT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (e) {}
    return [
      { name: "WASD", time: "hoy", msg: "bienvenid@ al apartado de entradas. deja una señal si pasaste por aquí." },
      { name: "???", time: "03:33", msg: "no apagues el monitor..." }
    ];
  }

  function saveGuestbook(list) {
    try {
      localStorage.setItem(STORAGE_CHAT_KEY, JSON.stringify(list.slice(-30)));
    } catch (e) {}
  }

  function buildPortal() {
    let portal = document.getElementById("lgEntriesPortal");
    if (portal) return portal;

    const funVal = parseInt(sessionStorage.getItem("lostGirlFunValue"), 10) || window.lostGirlFun || "--";
    const visits = getVisitorCount();

    portal = document.createElement("div");
    portal.id = "lgEntriesPortal";
    portal.setAttribute("role", "region");
    portal.setAttribute("aria-label", "Entradas del blog Lost Girl");

    const catButtonsHtml = CATEGORIES.map(c =>
      '<button type="button" class="lg-side-btn' + (c.value === "" ? " active" : "") + '" data-cat="' + escapeHtml(c.value) + '">' +
        escapeHtml(c.label) +
      '</button>'
    ).join("");

    portal.innerHTML =
      /* BANNER SUPERIOR */
      '<header class="lg-portal-banner">' +
        '<div class="lg-banner-top-actions">' +
          '<button type="button" class="lg-portal-btn" id="lgPortalBackBtn">&lt; Volver al menú</button>' +
          '<div class="lg-admin-bar-group">' +
            '<button type="button" class="lg-portal-btn lg-btn-admin-write" id="lgAdminWriteBtn">[ + ESCRIBIR POST ]</button>' +
            '<button type="button" class="lg-portal-btn" id="lgAdminExportBtn" title="Exportar posts locales">Exportar</button>' +
            '<button type="button" class="lg-portal-btn" id="lgAdminLogoutBtn" title="Ocultar modo editor">Salir Admin</button>' +
          '</div>' +
        '</div>' +
        '<div class="lg-banner-bottom">' +
          '<div class="lg-banner-note">Por favor sé amable conmigo.<br>No apagues el monitor.</div>' +
          '<h1 class="lg-banner-title">LOST GIRL</h1>' +
        '</div>' +
      '</header>' +

      /* BARRA HORIZONTAL DE CATEGORÍAS DEBAJO DEL BANNER */
      '<nav class="lg-portal-catbar" id="lgPortalCatNav" aria-label="Categorías de entradas">' +
        catButtonsHtml +
      '</nav>' +

      /* GRILLA DE 3 COLUMNAS */
      '<div class="lg-portal-grid">' +

        /* ===== COLUMNA IZQUIERDA ===== */
        '<aside class="lg-portal-left">' +
          /* MENÚ DE TEMAS (ARRIBA DE LA SIDEBAR IZQUIERDA) */
          '<div class="lg-pbox lg-theme-switcher-box">' +
            '<div class="lg-pbox-head"><span>temas</span></div>' +
            '<div class="lg-theme-grid" id="lgThemeButtons">' +
              '<button type="button" class="lg-theme-btn active" data-theme="bw">1-Bit B&amp;W</button>' +
              '<button type="button" class="lg-theme-btn" data-theme="blood">Sangre CRT</button>' +
              '<button type="button" class="lg-theme-btn" data-theme="green">Fósforo</button>' +
              '<button type="button" class="lg-theme-btn" data-theme="paper">Papel</button>' +
            '</div>' +
          '</div>' +

          '<div class="lg-pbox">' +
            '<div class="lg-pbox-head"><span>visitor count</span></div>' +
            '<div class="lg-visitor-counter">' +
              '<div class="lg-visitor-digits">' + visits + '</div>' +
              '<div class="lg-visitor-sub">FUN: <span id="lgPortalFunVal">' + escapeHtml(funVal) + '</span> // ONLINE</div>' +
            '</div>' +
          '</div>' +
          '<div id="lgLeftWidgetsHost"></div>' +
        '</aside>' +

        /* ===== COLUMNA CENTRAL ===== */
        '<main class="lg-portal-center">' +
          /* Caja de introducción superior */
          '<section class="lg-pbox">' +
            '<div class="lg-center-intro">' +
              '<img src="Recursos/Menu%20y%20terminal/Jack.png" onerror="this.src=\'Recursos/Jack.png\';" alt="WASD / Jack" class="lg-center-avatar" />' +
              '<p>Hola, soy <strong>WASD</strong>, y bienvenid@ a mi blog. Aquí archivo teorías, fanfics, carografías y anomalías mientras el sistema sigue en remodelación. Si encuentras algo raro en las carpetas o en las entradas... finge que no lo viste.</p>' +
            '</div>' +
          '</section>' +

          /* Fila dividida en 2 subcolumnas (como en la referencia) */
          '<div class="lg-center-split">' +
            '<div class="lg-split-box">' +
              '<p style="margin:0;">Este sitio contiene temas de terror analógico, contenido raro, maldiciones, línea temporal inestable y alerta de screamers. Has sido advertid@...</p>' +
              '<img src="Recursos/Eventos%20especiales/Foto%20undertale.jpg" alt="Registro" class="lg-split-img" />' +
            '</div>' +
            '<div class="lg-split-box">' +
              '<p style="margin:0 0 8px;">psssst, usa los botones de arriba para filtrar por categoría. ¡Hay más escondido en este sitio!</p>' +
              '<div class="lg-pinned-quote">' +
                '✦ WASD · nota fijada<br>' +
                'Las entradas de <strong>lostgirl-wasd.blogspot.com</strong> se sincronizan aquí automáticamente.' +
              '</div>' +
              '<p style="margin:8px 0 0; font-size:13.5px; color:#bdbdbd;">Puedes dejar un mensaje en el chatbox de la derecha o abrir la terminal para explorar comandos ocultos.</p>' +
              '<div class="lg-stamps-row">' +
                '<span class="lg-stamp inv">1-BIT</span>' +
                '<span class="lg-stamp">CRT 15.7kHz</span>' +
                '<span class="lg-stamp">LOST GIRL</span>' +
                '<span class="lg-stamp">NO AI</span>' +
                '<span class="lg-stamp">WASD</span>' +
              '</div>' +
            '</div>' +
          '</div>' +

          /* Feed de entradas del blog */
          '<section class="lg-pbox">' +
            '<div class="lg-pbox-head"><span>entradas del blog</span></div>' +
            '<div class="lg-feed-toolbar">' +
              '<span class="lg-feed-filter-label" id="lgFeedFilterLabel">[ FILTRO: TODAS ]</span>' +
              '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">' +
                '<input type="search" id="lgFeedSearchInput" class="lg-feed-search" placeholder="buscar entrada..." aria-label="Buscar entradas" />' +
                '<button type="button" class="lg-portal-btn lg-btn-admin-write lg-admin-only-action" id="lgFeedWriteBtn">+ Nuevo Post</button>' +
              '</div>' +
            '</div>' +
            '<div class="lg-entries-list" id="lgEntriesList">' +
              '<div class="lg-feed-empty">Cargando entradas desde lostgirl-wasd.blogspot.com...</div>' +
            '</div>' +
            '<div class="lg-entries-pager" id="lgEntriesPager">' +
              '<button type="button" id="lgOlderEntriesBtn" class="lg-portal-btn lg-older-entries-btn">Entradas Antiguas &gt;&gt;</button>' +
            '</div>' +
          '</section>' +
        '</main>' +

        /* ===== COLUMNA DERECHA ===== */
        '<aside class="lg-portal-right">' +
          /* Chatbox / Guestbook */
          '<div class="lg-pbox">' +
            '<div class="lg-pbox-head"><span>chatbox</span></div>' +
            '<div class="lg-pbox-body">' +
              '<div class="lg-chat-messages" id="lgChatMessages"></div>' +
              '<form class="lg-chat-form" id="lgChatForm">' +
                '<input type="text" id="lgChatName" class="lg-chat-input" maxlength="18" placeholder="nombre" required />' +
                '<div style="display:flex; gap:5px;">' +
                  '<input type="text" id="lgChatMsg" class="lg-chat-input" maxlength="120" placeholder="mensaje..." required />' +
                  '<button type="submit" class="lg-portal-btn" style="padding:3px 9px;">&gt;</button>' +
                '</div>' +
              '</form>' +
            '</div>' +
          '</div>' +

          /* Updates */
          '<div class="lg-pbox">' +
            '<div class="lg-pbox-head"><span>updates</span></div>' +
            '<div class="lg-pbox-body">' +
              '<ul class="lg-updates-list">' +
                '<li><span class="lg-updates-date">nov. 20:</span> nuevo diseño de 3 columnas para el apartado de entradas + sincronización con Blogger.</li>' +
                '<li><span class="lg-updates-date">nov. 18:</span> rediseño 1-bit pixel horror aplicado a todo el sitio.</li>' +
                '<li><span class="lg-updates-date">nov. 10:</span> añadido escritorio retro analógico y sistema FUN independiente.</li>' +
              '</ul>' +
            '</div>' +
          '</div>' +

          /* Recently Played / Música */
          '<div class="lg-pbox">' +
            '<div class="lg-pbox-head"><span>recently played</span></div>' +
            '<div class="lg-pbox-body">' +
              '<div class="lg-music-track-list">' +
                '<div class="lg-music-track-row"><span class="lg-track-ico">♪</span><div><span class="lg-track-name">Man (Secret Room)</span><span class="lg-track-artist">Deltarune OST</span></div></div>' +
                '<div class="lg-music-track-row"><span class="lg-track-ico">♪</span><div><span class="lg-track-name">Lost Girl</span><span class="lg-track-artist">Toby Fox</span></div></div>' +
                '<div class="lg-music-track-row"><span class="lg-track-ico">♪</span><div><span class="lg-track-name">15.75 kHz CRT Hum</span><span class="lg-track-artist">Signal Broadcast</span></div></div>' +
              '</div>' +
              '<button type="button" class="lg-side-btn" id="lgPortalMusicToggle">🎧 Abrir / Cerrar Reproductor</button>' +
            '</div>' +
          '</div>' +
        '</aside>' +
      '</div>';

    document.body.appendChild(portal);

    /* Montar los 27 widgets exactos en la sidebar izquierda */
    const leftHost = portal.querySelector("#lgLeftWidgetsHost");
    if (leftHost && typeof window.mountLostGirlLeftWidgets === "function") {
      window.mountLostGirlLeftWidgets(leftHost, function (queryText) {
        const feedSearch = portal.querySelector("#lgFeedSearchInput");
        currentSearch = (queryText || "").toLowerCase();
        if (feedSearch) feedSearch.value = queryText || "";
        renderEntries();
        const feedEl = portal.querySelector("#lgEntriesList");
        if (feedEl) feedEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    /* Montar extras del portal: Neko, Cámara de vigilancia, Marquesina e Inicio */
    if (typeof window.mountLostGirlPortalExtras === "function") {
      window.mountLostGirlPortalExtras(portal);
    }

    /* Menú selector de temas arriba de la sidebar izquierda */
    const THEME_KEY = "lostGirlBlogTheme";
    function applyBlogTheme(themeId) {
      const id = themeId || "bw";
      if (id === "bw") {
        document.documentElement.removeAttribute("data-blog-theme");
      } else {
        document.documentElement.setAttribute("data-blog-theme", id);
      }
      try { localStorage.setItem(THEME_KEY, id); } catch (e) {}
      portal.querySelectorAll("#lgThemeButtons .lg-theme-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.theme === id);
      });
    }
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme) applyBlogTheme(savedTheme);
    } catch (e) {}
    portal.querySelectorAll("#lgThemeButtons .lg-theme-btn").forEach(btn => {
      btn.addEventListener("click", () => applyBlogTheme(btn.dataset.theme));
    });

    /* Modales (Lector y Editor Admin) */
    ensureModals();

    /* Eventos del Portal */
    portal.querySelector("#lgPortalBackBtn").addEventListener("click", closeLostGirlEntries);
    portal.querySelector("#lgPortalMusicToggle").addEventListener("click", () => {
      const btn = document.getElementById("rooMusicToggleBtn");
      if (btn) btn.click();
    });

    // Filtros de categoría
    portal.querySelectorAll("#lgPortalCatNav .lg-side-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        currentCategory = btn.dataset.cat || "";
        visibleEntriesCount = ENTRIES_PER_PAGE;
        portal.querySelectorAll("#lgPortalCatNav .lg-side-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const lbl = document.getElementById("lgFeedFilterLabel");
        if (lbl) lbl.textContent = "[ FILTRO: " + (currentCategory ? currentCategory.toUpperCase() : "TODAS") + " ]";
        renderEntries();
      });
    });

    // Búsqueda
    const searchInput = portal.querySelector("#lgFeedSearchInput");
    searchInput.addEventListener("input", () => {
      currentSearch = (searchInput.value || "").trim().toLowerCase();
      visibleEntriesCount = ENTRIES_PER_PAGE;
      renderEntries();
    });

    // Botón Entradas Antiguas (carga las siguientes 12)
    const olderBtn = portal.querySelector("#lgOlderEntriesBtn");
    if (olderBtn) {
      olderBtn.addEventListener("click", () => {
        visibleEntriesCount += ENTRIES_PER_PAGE;
        renderEntries();
      });
    }

    // Chatbox
    renderGuestbook();
    portal.querySelector("#lgChatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const nameEl = portal.querySelector("#lgChatName");
      const msgEl = portal.querySelector("#lgChatMsg");
      const name = (nameEl.value || "").trim();
      const msg = (msgEl.value || "").trim();
      if (!name || !msg) return;
      const now = new Date();
      const time = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
      const list = getGuestbook();
      list.push({ name, time, msg });
      saveGuestbook(list);
      msgEl.value = "";
      renderGuestbook();
    });

    // Botones Admin
    portal.querySelector("#lgAdminWriteBtn").addEventListener("click", () => openPostEditor(null));
    portal.querySelector("#lgFeedWriteBtn").addEventListener("click", () => openPostEditor(null));
    portal.querySelector("#lgAdminLogoutBtn").addEventListener("click", () => {
      disableAdminMode();
    });
    portal.querySelector("#lgAdminExportBtn").addEventListener("click", exportLocalPostsJson);

    return portal;
  }

  function renderGuestbook() {
    const box = document.getElementById("lgChatMessages");
    if (!box) return;
    const list = getGuestbook();
    box.innerHTML = list.map(item =>
      '<div class="lg-chat-item">' +
        '<div class="lg-chat-item-head"><strong>' + escapeHtml(item.name) + '</strong><span class="lg-chat-item-time">' + escapeHtml(item.time) + '</span></div>' +
        '<div>' + escapeHtml(item.msg) + '</div>' +
      '</div>'
    ).join("");
    box.scrollTop = box.scrollHeight;
  }

  /* ---------- WIDGETS EXACTOS DE LA SIDEBAR DERECHA ---------- */
  function initRightSidebarWidgets(portal) {
    // 1. WIDGET Imagenes_1 (tal cual)
    const imgElement = portal.querySelector("#rooRandomImg1");
    if (imgElement) {
      const widgetImages1 = [
        "https://i.pinimg.com/originals/82/2a/ba/822aba46a059fddb0f1b42d99f77cfd8.gif",
        "https://i.imgur.com/HWltjsj.jpeg",
        "https://i.pinimg.com/originals/fe/7d/35/fe7d35b0dd20e8b6c0ac31d8ea32d9b6.gif",
        "https://i.pinimg.com/originals/8e/0b/8a/8e0b8a0b089c42398c8fd4b92ec92d67.gif",
        "https://i.pinimg.com/originals/93/f3/82/93f382b08a60c67b84ae4cdfb0a80530.gif",
        "https://i.pinimg.com/originals/ba/e3/0e/bae30e0c7acfec296e5a30d0a75af0f1.gif",
        "https://img1.picmix.com/output/stamp/normal/6/7/6/3/2363676_b8259.gif"
      ];
      imgElement.src = widgetImages1[Math.floor(Math.random() * widgetImages1.length)];
      imgElement.onerror = function () { this.style.display = "none"; };
    }

    // 2. WIDGET Visitor Card ID (tal cual)
    (function () {
      var KEY = "envelopeAnswers";
      var PHOTO_KEY = "visitorPhoto";
      var META = "visitorMeta";

      var root = portal.querySelector("#vp-root");
      if (!root) return;

      var MOODS = {
        good: "feeling good",
        okay: "just okay",
        tired: "tired",
        down: "not great",
        mixed: "it's complicated"
      };
      var HEX = /^#[0-9a-fA-F]{6}$/;
      var FIELDS = [
        { k: "blogspot", label: "blogspot", max: 200, ph: "your blogspot link" },
        { k: "song", label: "on repeat", max: 40, ph: "a song or artist" },
        { k: "perfectDay", label: "perfect day", max: 40, ph: "your perfect day" },
        { k: "place", label: "afternoon at", max: 40, ph: "where you'd go" },
        { k: "keeps", label: "holds onto", max: 40, ph: "what you keep" },
        { k: "stories", label: "story taste", max: 40, ph: "stories you love" },
        { k: "smile", label: "little joy", max: 100, ph: "what made you smile" }
      ];

      var editing = false;
      var colorTouched = false;

      function read() {
        try {
          var data = JSON.parse(localStorage.getItem(KEY) || "{}");
          if (data && typeof data === "object") return data;
        } catch (e) {}
        return {};
      }
      function write(data) {
        try {
          var merged = Object.assign({}, read(), data);
          delete merged.photo;
          localStorage.setItem(KEY, JSON.stringify(merged));
        } catch (e) { return false; }
        try { window.dispatchEvent(new CustomEvent("envelope:update")); } catch (e) {}
        return true;
      }
      function readPhoto() {
        try { return localStorage.getItem(PHOTO_KEY) || ""; } catch (e) { return ""; }
      }
      function savePhoto(photoData) {
        try { localStorage.setItem(PHOTO_KEY, photoData); } catch (e) {
          alert("the photo could not be saved. please try a smaller image.");
          return false;
        }
        return true;
      }
      function removePhoto() {
        try { localStorage.removeItem(PHOTO_KEY); } catch (e) {}
        try { window.dispatchEvent(new CustomEvent("envelope:update")); } catch (e) {}
      }
      function meta() {
        var m = {};
        try { m = JSON.parse(localStorage.getItem(META) || "{}") || {}; } catch (e) { m = {}; }
        if (!m.id) {
          m.id = "VIS-" + Math.floor(Math.random() * 65536).toString(16).toUpperCase().padStart(4, "0");
          m.since = new Date().toISOString().slice(0, 10);
          try { localStorage.setItem(META, JSON.stringify(m)); } catch (e) {}
        }
        return m;
      }
      function markComplete() {
        try {
          var visitorMeta = meta();
          visitorMeta.profileComplete = true;
          localStorage.setItem(META, JSON.stringify(visitorMeta));
          window.dispatchEvent(new CustomEvent("visitor:idcard:update"));
        } catch (e) {}
      }
      function resetComplete() {
        try {
          var visitorMeta = meta();
          delete visitorMeta.profileComplete;
          localStorage.setItem(META, JSON.stringify(visitorMeta));
          window.dispatchEvent(new CustomEvent("visitor:idcard:update"));
        } catch (e) {}
      }
      function clean(value) { return String(value || "").replace(/\s+/g, " ").trim(); }
      function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text;
        return node;
      }

      function render() {
        var answers = read();
        var visitorMeta = meta();
        var photoData = readPhoto();
        var name = answers.name || "";
        var mood = MOODS[answers.mood] || "";
        var color = HEX.test(answers.color || "") ? answers.color : "";

        root.innerHTML = "";
        var headTitleEl = portal.querySelector("#vpHeadTitle");
        if (headTitleEl) headTitleEl.textContent = "ID: " + visitorMeta.id;

        var card = el("div", "vp-card" + (editing ? " vp-edit" : ""));
        if (color) card.style.setProperty("--vp-color", color);

        var body = el("div", "vp-body");
        var photo = el("div", "vp-photo");
        if (photoData) {
          photo.classList.add("has-photo");
          var img = document.createElement("img");
          img.src = photoData;
          img.alt = name ? name + "'s photo" : "visitor photo";
          photo.appendChild(img);
        } else {
          photo.textContent = name ? name.charAt(0).toUpperCase() : "?";
        }
        body.appendChild(photo);

        var who = el("div", "");
        who.appendChild(el("div", "vp-name", name || "stranger"));
        who.appendChild(el("div", "vp-mood", mood || "mood: unknown"));
        body.appendChild(who);
        card.appendChild(body);

        var rows = el("div", "vp-rows");
        var inputs = {};

        if (editing) {
          var nameRow = el("div", "vp-row");
          nameRow.appendChild(el("span", "vp-label", "name"));
          var nameInput = el("input", "vp-input");
          nameInput.type = "text"; nameInput.maxLength = 24; nameInput.value = name; nameInput.placeholder = "your name";
          inputs.name = nameInput;
          nameRow.appendChild(nameInput);
          rows.appendChild(nameRow);

          var moodRow = el("div", "vp-row");
          moodRow.appendChild(el("span", "vp-label", "mood"));
          var select = el("select", "vp-input");
          var defaultOption = el("option", "", "- pick one -");
          defaultOption.value = "";
          select.appendChild(defaultOption);
          Object.keys(MOODS).forEach(function (key) {
            var option = el("option", "", MOODS[key]);
            option.value = key;
            select.appendChild(option);
          });
          select.value = answers.mood || "";
          inputs.mood = select;
          moodRow.appendChild(select);
          rows.appendChild(moodRow);

          var photoRow = el("div", "vp-row");
          photoRow.appendChild(el("span", "vp-label", "photo"));
          var photoContainer = el("div", "vp-photo-row");
          var photoInput = el("input", "vp-input");
          photoInput.type = "file"; photoInput.accept = "image/*";
          inputs.photo = photoInput;
          photoContainer.appendChild(photoInput);
          if (photoData) {
            var removeButton = el("button", "vp-btn ghost vp-remove-photo", "remove photo");
            removeButton.type = "button";
            removeButton.onclick = function () { removePhoto(); render(); };
            photoContainer.appendChild(removeButton);
          }
          photoRow.appendChild(photoContainer);
          rows.appendChild(photoRow);
        }

        FIELDS.forEach(function (field) {
          var row = el("div", "vp-row");
          row.appendChild(el("span", "vp-label", field.label));
          if (editing) {
            var input = el("input", "vp-input");
            input.type = "text"; input.maxLength = field.max; input.value = answers[field.k] || ""; input.placeholder = field.ph;
            inputs[field.k] = input;
            row.appendChild(input);
          } else {
            var value = answers[field.k];
            row.appendChild(el("span", "vp-val" + (value ? "" : " empty"), value || "-"));
          }
          rows.appendChild(row);
        });

        var colorRow = el("div", "vp-row");
        colorRow.appendChild(el("span", "vp-label", "fav color"));
        if (editing) {
          var colorInput = el("input", "vp-input vp-color-input");
          colorInput.type = "color"; colorInput.value = color || "#333333";
          colorInput.addEventListener("input", function () { colorTouched = true; });
          inputs.color = colorInput;
          colorRow.appendChild(colorInput);
        } else {
          var colorValue = el("span", "vp-val" + (color ? "" : " empty"));
          if (color) {
            var swatch = el("span", "vp-swatch");
            swatch.style.background = color;
            colorValue.appendChild(swatch);
            colorValue.appendChild(document.createTextNode(color));
          } else {
            colorValue.textContent = "-";
          }
          colorRow.appendChild(colorValue);
        }
        rows.appendChild(colorRow);
        card.appendChild(rows);

        if (!editing && !name) {
          card.appendChild(el("div", "vp-hint", "psst, open the envelope to fill this in <3"));
        }

        var footer = el("div", "vp-foot");
        if (editing) {
          var saveButton = el("button", "vp-btn", "save");
          saveButton.type = "button";
          saveButton.onclick = function () {
            var data = read();
            var keys = ["name", "mood"].concat(FIELDS.map(function (f) { return f.k; }));
            keys.forEach(function (key) {
              var input = inputs[key];
              if (!input) return;
              var value = clean(input.value);
              if (value) data[key] = value; else delete data[key];
            });
            if (colorTouched && inputs.color && HEX.test(inputs.color.value)) {
              data.color = inputs.color.value;
            }
            var file = inputs.photo && inputs.photo.files ? inputs.photo.files[0] : null;
            if (file) {
              if (file.size > 2 * 1024 * 1024) { alert("please choose a photo smaller than 2 MB."); return; }
              var reader = new FileReader();
              reader.onload = function (event) {
                if (!savePhoto(event.target.result)) return;
                if (!write(data)) return;
                markComplete(); editing = false; colorTouched = false; render();
              };
              reader.onerror = function () { alert("the photo could not be read. please try another image."); };
              reader.readAsDataURL(file);
            } else {
              if (!write(data)) return;
              markComplete(); editing = false; colorTouched = false; render();
            }
          };
          var cancelButton = el("button", "vp-btn ghost", "cancel");
          cancelButton.type = "button";
          cancelButton.onclick = function () { editing = false; colorTouched = false; render(); };
          footer.appendChild(saveButton);
          footer.appendChild(cancelButton);
        } else {
          var editButton = el("button", "vp-btn", "edit");
          editButton.type = "button";
          editButton.onclick = function () { editing = true; colorTouched = false; render(); };
          var resetButton = el("button", "vp-btn ghost", "reset");
          resetButton.type = "button";
          resetButton.onclick = function () {
            if (!confirm("clear your visitor profile?")) return;
            resetComplete();
            try { localStorage.removeItem(KEY); } catch (e) {}
            removePhoto(); write({}); editing = false; colorTouched = false; render();
          };
          footer.appendChild(editButton);
          footer.appendChild(resetButton);
        }

        card.appendChild(footer);
        root.appendChild(card);
      }

      function openIDCard() {
        editing = true; colorTouched = false; render();
        setTimeout(function () {
          var currentRoot = document.getElementById("vp-root");
          if (currentRoot) currentRoot.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
      }

      window.kiranalogyOpenIDCard = openIDCard;
      window.openKiranalogyIDCard = openIDCard;
      try { window.dispatchEvent(new CustomEvent("kiranalogy:idcard:ready")); } catch (e) {}
      window.addEventListener("envelope:update", function () { if (!editing) render(); });
      window.addEventListener("visitor:idcard:update", function () { if (!editing) render(); });
      window.addEventListener("storage", function (ev) {
        if ((ev.key === KEY || ev.key === PHOTO_KEY || ev.key === META) && !editing) render();
      });
      render();
    })();

    // 3. WIDGET Barra de búsqueda (sincronizada con el feed de entradas)
    const searchForm = portal.querySelector("#rooSidebarSearchForm");
    if (searchForm) {
      searchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const qInput = searchForm.querySelector(".roo-search-input");
        const feedSearch = portal.querySelector("#lgFeedSearchInput");
        const val = qInput ? qInput.value.trim() : "";
        currentSearch = val.toLowerCase();
        if (feedSearch) feedSearch.value = val;
        renderEntries();
        const feedEl = portal.querySelector("#lgEntriesList");
        if (feedEl) feedEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  /* ---------- RENDERIZADO DE ENTRADAS ---------- */
  function getAllPosts() {
    const local = getLocalPosts().map(p => ({
      ...p,
      source: "local",
      excerpt: stripHtml(p.html).slice(0, 210) + (stripHtml(p.html).length > 210 ? "..." : "")
    }));
    // Posts locales primero (más recientes arriba), luego los de Blogger
    return [...local, ...bloggerPosts];
  }

  function renderEntries() {
    const listEl = document.getElementById("lgEntriesList");
    if (!listEl) return;

    const all = getAllPosts();
    const filtered = all.filter(p => {
      if (currentCategory) {
        const matchCat = (p.tags || []).some(t => t.toLowerCase() === currentCategory.toLowerCase());
        if (!matchCat) return false;
      }
      if (currentSearch) {
        const hay = (p.title + " " + p.excerpt + " " + (p.tags || []).join(" ")).toLowerCase();
        if (!hay.includes(currentSearch)) return false;
      }
      return true;
    });

    const olderBtn = document.getElementById("lgOlderEntriesBtn");

    if (!filtered.length) {
      listEl.innerHTML =
        '<div class="lg-feed-empty">' +
          (bloggerLoaded
            ? 'No se encontraron entradas para este filtro.'
            : 'Conectando con lostgirl-wasd.blogspot.com...') +
        '</div>';
      if (olderBtn) {
        olderBtn.disabled = true;
        olderBtn.textContent = "Entradas Antiguas";
      }
      return;
    }

    const visiblePosts = filtered.slice(0, visibleEntriesCount);
    const remaining = Math.max(0, filtered.length - visiblePosts.length);

    listEl.innerHTML = "";
    visiblePosts.forEach(post => {
      const card = document.createElement("article");
      card.className = "lg-post-card";

      const tagsHtml = (post.tags || []).map(t =>
        '<span class="lg-post-tag" data-tag="' + escapeHtml(t) + '">#' + escapeHtml(t) + '</span>'
      ).join("");

      const localActions = post.source === "local"
        ? '<button type="button" class="lg-portal-btn lg-admin-only-action" data-edit="' + escapeHtml(post.id) + '" style="font-size:12px; padding:2px 7px;">Editar</button>' +
          '<button type="button" class="lg-portal-btn lg-admin-only-action" data-del="' + escapeHtml(post.id) + '" style="font-size:12px; padding:2px 7px;">Borrar</button>'
        : '';

      card.innerHTML =
        '<div class="lg-post-meta">' +
          '<span>📅 ' + escapeHtml(post.date || "Sin fecha") + '</span>' +
          (post.source === "local"
            ? '<span class="lg-post-badge-local">BORRADOR / LOCAL</span>'
            : '<span>BLOGGER.COM</span>') +
        '</div>' +
        '<h2 class="lg-post-title">' + escapeHtml(post.title) + '</h2>' +
        (post.thumb ? '<img src="' + escapeHtml(post.thumb) + '" alt="" class="lg-post-thumb" loading="lazy" />' : '') +
        '<p class="lg-post-excerpt">' + escapeHtml(post.excerpt || "") + '</p>' +
        '<div class="lg-post-footer">' +
          '<div class="lg-post-tags">' + tagsHtml + '</div>' +
          '<div class="lg-post-actions">' +
            localActions +
            '<button type="button" class="lg-portal-btn" data-read="' + escapeHtml(post.id) + '" style="font-size:13px; padding:3px 9px;">Leer entrada &gt;</button>' +
          '</div>' +
        '</div>';

      card.querySelector(".lg-post-title").addEventListener("click", () => openPostReader(post));
      card.querySelector('[data-read]').addEventListener("click", () => openPostReader(post));

      card.querySelectorAll(".lg-post-tag").forEach(tg => {
        tg.addEventListener("click", () => {
          currentCategory = tg.dataset.tag || "";
          const lbl = document.getElementById("lgFeedFilterLabel");
          if (lbl) lbl.textContent = "[ FILTRO: " + currentCategory.toUpperCase() + " ]";
          renderEntries();
        });
      });

      const editBtn = card.querySelector("[data-edit]");
      if (editBtn) editBtn.addEventListener("click", () => openPostEditor(post));
      const delBtn = card.querySelector("[data-del]");
      if (delBtn) delBtn.addEventListener("click", () => {
        if (confirm('¿Eliminar la entrada "' + post.title + '"?')) {
          const next = getLocalPosts().filter(p => p.id !== post.id);
          saveLocalPosts(next);
          renderEntries();
        }
      });

      listEl.appendChild(card);
    });

    if (olderBtn) {
      if (remaining > 0) {
        const nextBatch = Math.min(ENTRIES_PER_PAGE, remaining);
        olderBtn.disabled = false;
        olderBtn.textContent = "Entradas Antiguas (+" + nextBatch + ") >>";
      } else {
        olderBtn.disabled = true;
        olderBtn.textContent = "Entradas Antiguas (fin del archivo)";
      }
    }
  }

  /* ---------- MODALES: LECTOR Y EDITOR ADMIN ---------- */
  function ensureModals() {
    if (!document.getElementById("lgPostReaderModal")) {
      const reader = document.createElement("div");
      reader.id = "lgPostReaderModal";
      reader.className = "lg-portal-modal-overlay";
      reader.innerHTML =
        '<div class="lg-portal-modal">' +
          '<div class="lg-portal-modal-head">' +
            '<span id="lgReaderTitle">[ ENTRADA ]</span>' +
            '<button type="button" class="lg-portal-btn" id="lgReaderCloseBtn">✕</button>' +
          '</div>' +
          '<div class="lg-portal-modal-body">' +
            '<div id="lgReaderMeta" style="font-family:var(--mono); font-size:13px; color:#999; margin-bottom:12px; border-bottom:1px dashed #444; padding-bottom:6px;"></div>' +
            '<div id="lgReaderContent" class="lg-reader-content"></div>' +
            '<div id="lgReaderFooter" style="margin-top:16px; padding-top:10px; border-top:1px dashed #444; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;"></div>' +
          '</div>' +
        '</div>';
      reader.querySelector("#lgReaderCloseBtn").addEventListener("click", () => reader.classList.remove("open"));
      reader.addEventListener("click", (e) => { if (e.target === reader) reader.classList.remove("open"); });
      document.body.appendChild(reader);
    }

    if (!document.getElementById("lgPostEditorModal")) {
      const tagChecks = CATEGORIES.filter(c => c.value).map(c =>
        '<label class="lg-editor-tag-opt"><input type="checkbox" value="' + escapeHtml(c.value) + '" /> ' + escapeHtml(c.label) + '</label>'
      ).join("");

      const editor = document.createElement("div");
      editor.id = "lgPostEditorModal";
      editor.className = "lg-portal-modal-overlay";
      editor.innerHTML =
        '<div class="lg-portal-modal">' +
          '<div class="lg-portal-modal-head">' +
            '<span id="lgEditorHeading">[ ESCRIBIR NUEVO POST // SOLO WASD ]</span>' +
            '<button type="button" class="lg-portal-btn" id="lgEditorCloseBtn">✕</button>' +
          '</div>' +
          '<div class="lg-portal-modal-body">' +
            '<div class="lg-editor-field">' +
              '<label for="lgEdTitle">TÍTULO DEL POST:</label>' +
              '<input type="text" id="lgEdTitle" class="lg-editor-input" placeholder="Ej. Carografía #04 — La señal de medianoche" />' +
            '</div>' +
            '<div class="lg-editor-field">' +
              '<label>ETIQUETAS / CATEGORÍAS:</label>' +
              '<div class="lg-editor-tags-picker" id="lgEdTags">' + tagChecks + '</div>' +
            '</div>' +
            '<div class="lg-editor-field">' +
              '<label for="lgEdThumb">IMAGEN DE PORTADA (URL o subir archivo local):</label>' +
              '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
                '<input type="text" id="lgEdThumb" class="lg-editor-input" style="flex:1;" placeholder="https://... o Recursos/..." />' +
                '<input type="file" id="lgEdThumbFile" accept="image/*" style="display:none;" />' +
                '<button type="button" class="lg-portal-btn" id="lgEdThumbPickBtn">Subir imagen</button>' +
              '</div>' +
            '</div>' +
            '<div class="lg-editor-field">' +
              '<label for="lgEdBody">CONTENIDO (HTML o texto plano):</label>' +
              '<div class="lg-editor-toolbar">' +
                '<button type="button" class="lg-portal-btn" data-fmt="b" style="font-size:12px;">B</button>' +
                '<button type="button" class="lg-portal-btn" data-fmt="i" style="font-size:12px;">I</button>' +
                '<button type="button" class="lg-portal-btn" data-fmt="quote" style="font-size:12px;">Cita</button>' +
                '<button type="button" class="lg-portal-btn" data-fmt="glitch" style="font-size:12px;">Glitch</button>' +
                '<button type="button" class="lg-portal-btn" data-fmt="img" style="font-size:12px;">Imagen</button>' +
                '<button type="button" class="lg-portal-btn" data-fmt="hr" style="font-size:12px;">Separador</button>' +
              '</div>' +
              '<textarea id="lgEdBody" class="lg-editor-textarea" placeholder="Escribe tu entrada aquí..."></textarea>' +
            '</div>' +
            '<div class="lg-editor-actions">' +
              '<button type="button" class="lg-portal-btn" id="lgEdCopyBloggerBtn" title="Copia el HTML listo para pegar en Blogger">Copiar HTML para Blogger</button>' +
              '<button type="button" class="lg-portal-btn lg-btn-admin-write" id="lgEdSaveBtn">[ PUBLICAR ENTRADA ]</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      editor.querySelector("#lgEditorCloseBtn").addEventListener("click", () => editor.classList.remove("open"));
      editor.addEventListener("click", (e) => { if (e.target === editor) editor.classList.remove("open"); });

      // Subir imagen local a base64
      const fileInp = editor.querySelector("#lgEdThumbFile");
      editor.querySelector("#lgEdThumbPickBtn").addEventListener("click", () => fileInp.click());
      fileInp.addEventListener("change", () => {
        const f = fileInp.files && fileInp.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { editor.querySelector("#lgEdThumb").value = r.result; };
        r.readAsDataURL(f);
      });

      // Botones de formato rápido
      editor.querySelectorAll("[data-fmt]").forEach(btn => {
        btn.addEventListener("click", () => {
          const ta = editor.querySelector("#lgEdBody");
          const s = ta.selectionStart;
          const e = ta.selectionEnd;
          const sel = ta.value.slice(s, e) || "texto";
          let ins = sel;
          const fmt = btn.dataset.fmt;
          if (fmt === "b") ins = "<strong>" + sel + "</strong>";
          else if (fmt === "i") ins = "<em>" + sel + "</em>";
          else if (fmt === "quote") ins = "<blockquote>" + sel + "</blockquote>";
          else if (fmt === "glitch") ins = '<span class="lg-gaslight-glitch">' + sel + "</span>";
          else if (fmt === "img") {
            const url = prompt("URL de la imagen:");
            if (!url) return;
            ins = '<img src="' + url + '" alt="" />';
          } else if (fmt === "hr") ins = "\n<hr />\n";
          ta.value = ta.value.slice(0, s) + ins + ta.value.slice(e);
          ta.focus();
        });
      });

      // Copiar HTML para Blogger
      editor.querySelector("#lgEdCopyBloggerBtn").addEventListener("click", () => {
        const html = formatEditorBody(editor.querySelector("#lgEdBody").value);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(html).then(() => {
            alert("HTML copiado. Puedes pegarlo directamente en la vista HTML de tu entrada en Blogger.");
          });
        } else {
          prompt("Copia este HTML para Blogger:", html);
        }
      });

      // Guardar / Publicar
      editor.querySelector("#lgEdSaveBtn").addEventListener("click", () => {
        const title = (editor.querySelector("#lgEdTitle").value || "").trim();
        const rawBody = (editor.querySelector("#lgEdBody").value || "").trim();
        const thumb = (editor.querySelector("#lgEdThumb").value || "").trim();
        const tags = Array.from(editor.querySelectorAll("#lgEdTags input:checked")).map(i => i.value);

        if (!title || !rawBody) {
          alert("Escribe al menos un título y contenido para la entrada.");
          return;
        }

        const html = formatEditorBody(rawBody);
        const today = new Date().toISOString().slice(0, 10);
        const posts = getLocalPosts();

        if (editingPostId) {
          const idx = posts.findIndex(p => p.id === editingPostId);
          if (idx !== -1) {
            posts[idx] = { ...posts[idx], title, tags, thumb, html };
          }
        } else {
          posts.unshift({
            id: "local_" + Date.now(),
            title,
            date: today,
            tags: tags.length ? tags : ["Yo merengues"],
            thumb,
            html
          });
        }

        saveLocalPosts(posts);
        editor.classList.remove("open");
        renderEntries();
      });

      document.body.appendChild(editor);
    }
  }

  function formatEditorBody(raw) {
    // Si ya tiene etiquetas HTML de bloque, respetarlo; si es texto plano, convertir saltos de línea a <p>
    if (/<(p|div|blockquote|h[1-6]|ul|ol|img|br)\b/i.test(raw)) return raw;
    return raw
      .split(/\n{2,}/)
      .map(p => "<p>" + escapeHtml(p).replace(/\n/g, "<br />") + "</p>")
      .join("\n");
  }

  function openPostReader(post) {
    ensureModals();
    const modal = document.getElementById("lgPostReaderModal");
    modal.querySelector("#lgReaderTitle").textContent = "[ " + post.title + " ]";
    modal.querySelector("#lgReaderMeta").textContent =
      "FECHA: " + (post.date || "—") + "  //  ETIQUETAS: " + ((post.tags && post.tags.length) ? post.tags.join(", ") : "General");
    modal.querySelector("#lgReaderContent").innerHTML =
      (post.thumb && post.source === "local" ? '<img src="' + escapeHtml(post.thumb) + '" alt="" />' : "") +
      (post.html || "<p>(Entrada vacía)</p>");

    const foot = modal.querySelector("#lgReaderFooter");
    foot.innerHTML = post.url
      ? '<a href="' + escapeHtml(post.url) + '" target="_blank" rel="noopener" class="lg-portal-btn">Ver en Blogger Oficial ↗</a>'
      : '<span style="font-family:var(--mono);font-size:13px;color:#888;">Entrada guardada localmente</span>';

    modal.classList.add("open");
  }

  function openPostEditor(post) {
    if (!isAdmin()) return;
    ensureModals();
    const modal = document.getElementById("lgPostEditorModal");
    editingPostId = post ? post.id : null;
    modal.querySelector("#lgEditorHeading").textContent = post
      ? "[ EDITAR ENTRADA // SOLO WASD ]"
      : "[ ESCRIBIR NUEVO POST // SOLO WASD ]";
    modal.querySelector("#lgEdTitle").value = post ? post.title : "";
    modal.querySelector("#lgEdThumb").value = post ? (post.thumb || "") : "";
    modal.querySelector("#lgEdBody").value = post ? (post.html || "") : "";
    modal.querySelectorAll("#lgEdTags input").forEach(cb => {
      cb.checked = post ? (post.tags || []).includes(cb.value) : false;
    });
    modal.classList.add("open");
  }

  function exportLocalPostsJson() {
    const data = JSON.stringify(getLocalPosts(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lostgirl-posts-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------- ABRIR / CERRAR APARTADO DE ENTRADAS ---------- */
  function openLostGirlEntries(category) {
    buildPortal();
    syncAdminUI();

    if (typeof category === "string") {
      currentCategory = category;
      const lbl = document.getElementById("lgFeedFilterLabel");
      if (lbl) lbl.textContent = "[ FILTRO: " + (currentCategory ? currentCategory.toUpperCase() : "TODAS") + " ]";
      document.querySelectorAll("#lgPortalCatNav .lg-side-btn").forEach(b => {
        b.classList.toggle("active", (b.dataset.cat || "") === currentCategory);
      });
    }

    // Pausar la linterna de oscuridad en Normal/Difícil para leer el blog cómodamente
    const flash = document.getElementById("lgFlash");
    const introRoot = document.getElementById("lgIntro");
    if (flash) { prevFlashDisplay = flash.style.display; flash.style.display = "none"; }
    if (introRoot) { prevRootDisplay = introRoot.style.display; introRoot.style.display = "none"; }

    document.body.classList.add("lg-entries-mode");

    // Cerrar el menú de Jack manteniendo visible al personaje, y recalcular su posición ligeramente más abajo
    const jackHud = document.getElementById("rooHud");
    const jackTrigger = document.getElementById("rooMainTrigger");
    if (jackHud) jackHud.classList.remove("active");
    if (jackTrigger) jackTrigger.setAttribute("aria-expanded", "false");

    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });

    renderEntries();
    fetchBloggerPosts(() => renderEntries());
  }

  function closeLostGirlEntries() {
    document.body.classList.remove("lg-entries-mode");

    // Restaurar linterna si correspondía
    const flash = document.getElementById("lgFlash");
    const introRoot = document.getElementById("lgIntro");
    if (flash && prevFlashDisplay !== null) flash.style.display = prevFlashDisplay;
    if (introRoot && prevRootDisplay !== null) introRoot.style.display = prevRootDisplay;
    prevFlashDisplay = null;
    prevRootDisplay = null;

    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });
  }

  window.openLostGirlEntries = openLostGirlEntries;
  window.closeLostGirlEntries = closeLostGirlEntries;

  document.addEventListener("DOMContentLoaded", () => {
    checkSecretUrlParam();
    syncAdminUI();
  });
})();
