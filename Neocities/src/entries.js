/* ==========================================================================
   LOST GIRL — APARTADO DE ENTRADAS (PUENTE CON entradas.html / Lost Girl blog.xml)
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_ADMIN_KEY = "lostGirlAdminMode";
  const STORAGE_ADMIN_PASS_KEY = "lostGirlAdminPass";
  const DEFAULT_ADMIN_PASS = "01000011";

  let prevFlashDisplay = null;
  let prevRootDisplay = null;
  let frameLoaded = false;
  let pendingCategory = null;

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
    document.body.classList.toggle("lg-admin-active", isAdmin());
  }

  function enableAdminMode(pass) {
    if (String(pass || "").trim() === getAdminPass()) {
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

  window.enableWasdAdmin = function (pass) {
    if (enableAdminMode(pass)) {
      return "Modo admin activado.";
    }
    return "Clave incorrecta.";
  };
  window.disableWasdAdmin = function () {
    disableAdminMode();
    return "Modo admin desactivado.";
  };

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
            alert("Modo Editor activado.");
          } else {
            alert("Acceso denegado.");
          }
        }
      }
    }
  });

  function sendToFrame(payload) {
    const frame = document.getElementById("lgEntriesFrame");
    if (!frame || !frame.contentWindow) return;
    try {
      frame.contentWindow.postMessage(payload, "*");
    } catch (e) {}
  }

  function buildPortal(initialCategory) {
    let portal = document.getElementById("lgEntriesPortal");
    if (portal) return portal;

    portal = document.createElement("div");
    portal.id = "lgEntriesPortal";
    portal.setAttribute("role", "region");
    portal.setAttribute("aria-label", "Entradas del blog Lost Girl");

    const iframe = document.createElement("iframe");
    iframe.id = "lgEntriesFrame";
    iframe.title = "Lost Girl Blog — Entradas";
    iframe.setAttribute("allow", "autoplay; clipboard-write; fullscreen");
    const catHash = (typeof initialCategory === "string" && initialCategory)
      ? ("#cat=" + encodeURIComponent(initialCategory))
      : "";
    iframe.src = "entradas.html" + catHash;

    iframe.addEventListener("load", () => {
      frameLoaded = true;
      if (pendingCategory !== null) {
        sendToFrame({ type: "lg-set-category", category: pendingCategory });
        pendingCategory = null;
      }
    });

    portal.appendChild(iframe);
    document.body.appendChild(portal);
    return portal;
  }

  function openLostGirlEntries(category) {
    const catStr = typeof category === "string" ? category : "";
    const existed = !!document.getElementById("lgEntriesPortal");
    buildPortal(catStr);
    syncAdminUI();

    if (existed && typeof category === "string") {
      if (frameLoaded) {
        sendToFrame({ type: "lg-set-category", category: catStr });
      } else {
        pendingCategory = catStr;
      }
    }

    // Pausar la linterna de oscuridad en Normal/Difícil para leer el blog cómodamente
    const flash = document.getElementById("lgFlash");
    const introRoot = document.getElementById("lgIntro");
    if (flash) { prevFlashDisplay = flash.style.display; flash.style.display = "none"; }
    if (introRoot) { prevRootDisplay = introRoot.style.display; introRoot.style.display = "none"; }

    // Pausar música previa en index.html si existe gestor de audio
    try {
      const musicEl = document.getElementById("music");
      if (musicEl && !musicEl.paused) musicEl.pause();
    } catch (e) {}

    document.body.classList.add("lg-entries-mode");

    const jackHud = document.getElementById("rooHud");
    const jackTrigger = document.getElementById("rooMainTrigger");
    if (jackHud) jackHud.classList.remove("active");
    if (jackTrigger) jackTrigger.setAttribute("aria-expanded", "false");

    window.scrollTo({ top: 0, behavior: "auto" });
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });
  }

  function closeLostGirlEntries() {
    sendToFrame({ type: "lg-stop-audio" });
    document.body.classList.remove("lg-entries-mode");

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

  // Escuchar mensajes desde entradas.html (< Volver al menú)
  window.addEventListener("message", (ev) => {
    const d = ev && ev.data;
    if (!d || typeof d !== "object") return;
    if (d.type === "lg-close-entries") {
      closeLostGirlEntries();
    }
  });

  // Interceptar clics en las etiquetas de bienvenida (#rooBlogTagsContainer) para abrir el portal
  function bindWelcomeTagLinks() {
    const box = document.getElementById("rooBlogTagsContainer");
    if (!box || box.dataset.lgEntriesBound === "1") return;
    box.dataset.lgEntriesBound = "1";
    box.addEventListener("click", (ev) => {
      const link = ev.target && ev.target.closest ? ev.target.closest("a.roo-blog-tag") : null;
      if (!link) return;
      ev.preventDefault();
      const href = link.getAttribute("href") || "";
      const m = href.match(/\/search\/label\/([^/?#]+)/i);
      const cat = m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
      openLostGirlEntries(cat);
    });
  }

  window.openLostGirlEntries = openLostGirlEntries;
  window.closeLostGirlEntries = closeLostGirlEntries;

  document.addEventListener("DOMContentLoaded", () => {
    checkSecretUrlParam();
    syncAdminUI();
    bindWelcomeTagLinks();
  });
})();
