/* ==========================================================================
   LOST GIRL — WIDGETS GLOBALES:
   1. Scrollbar con Roaring Knight (Scrollbar.txt)
   2. Pantalla de inactividad 12s (Pantalla de inactividad.txt)
   3. Estela de cursor con estrellas, copos y huellas (Estela cursor.txt)
   ========================================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    /* ---------- 1. SCROLLBAR DE PROGRESO CON KNIGHT ---------- */
    if (!document.getElementById("scrollBarWrapper")) {
      const wrapper = document.createElement("div");
      wrapper.id = "scrollBarWrapper";
      wrapper.innerHTML =
        '<div id="scrollBar"></div>' +
        '<img id="scrollCat" src="https://media.tenor.com/7ptXZTWW4IAAAAAj/deltarune-roaring-knight.gif" alt="Knight" />';
      document.body.appendChild(wrapper);

      const scrollBar = document.getElementById("scrollBar");
      const scrollCat = document.getElementById("scrollCat");
      const catIdleImg = "https://media.tenor.com/7ptXZTWW4IAAAAAj/deltarune-roaring-knight.gif";
      const catWalkGif = "https://media.tenor.com/qDZhftALv4oAAAAj/deltarune-roaring-knight.gif";

      let walkTimer = null;
      let lastScrollY = window.scrollY;

      window.addEventListener("scroll", function () {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

        scrollBar.style.width = percent + "%";
        scrollCat.style.left = percent + "%";

        if (window.scrollY < lastScrollY) {
          scrollCat.style.transform = "translateX(-50%) scaleX(1)";
        } else {
          scrollCat.style.transform = "translateX(-50%) scaleX(-1)";
        }
        lastScrollY = window.scrollY;

        if (!scrollCat.src.includes("qDZhftALv4o")) {
          scrollCat.src = catWalkGif;
        }
        if (walkTimer) clearTimeout(walkTimer);
        walkTimer = setTimeout(function () {
          scrollCat.src = catIdleImg;
        }, 200);
      }, { passive: true });
    }

    /* ---------- 2. PANTALLA DE INACTIVIDAD (12 SEGUNDOS) ---------- */
    if (!document.getElementById("idleBox")) {
      const idleBox = document.createElement("div");
      idleBox.id = "idleBox";
      idleBox.innerHTML = '<div id="idleText"></div>';
      document.body.appendChild(idleBox);

      const creature = document.createElement("img");
      creature.id = "peekCreature";
      creature.src = "https://i.imgur.com/k9Ka56h.gif";
      creature.alt = "anomalia";
      creature.onerror = function () {
        if (!this.dataset.fb) {
          this.dataset.fb = "1";
          this.src = "Recursos/Eventos especiales/Friend asomandose.gif";
        }
      };
      document.body.appendChild(creature);

      const idleText = document.getElementById("idleText");
      let idleTimer;
      let retreatTimer;

      const frases = [
        "¿estas por ahi? :c",
        "¿sigues leyendo? nmms",
        "cuidado con el hombre detrás del arbol",
        "hola?",
        "no te duermas todavia",
        "te perdiste?",
        "ya te fuiste? :(",
        "cuidado con el hombre que habla con las manos",
        "disfrutas de la musica?",
        "obtuviste un huevo"
      ];

      function showMessage() {
        if (document.documentElement.classList.contains("lg-intro-active")) return;
        const random = Math.floor(Math.random() * frases.length);
        idleText.textContent = frases[random];

        idleBox.classList.add("show");
        creature.classList.add("show");

        clearTimeout(retreatTimer);
        retreatTimer = setTimeout(function () {
          idleBox.classList.remove("show");
          creature.classList.remove("show");
        }, 200);
      }

      function hideMessage() {
        idleBox.classList.remove("show");
        creature.classList.remove("show");
        clearTimeout(retreatTimer);
      }

      function resetIdleTimer() {
        hideMessage();
        clearTimeout(idleTimer);
        idleTimer = setTimeout(showMessage, 12000);
      }

      ["mousemove", "keydown", "scroll", "touchstart"].forEach(function (ev) {
        document.addEventListener(ev, resetIdleTimer, { passive: true });
      });

      resetIdleTimer();
    }

    /* ---------- 3. ESTELA DE CURSOR (ESTRELLAS, COPOS Y HUELLAS) ---------- */
    if (!document.getElementById("rooCursorCanvas")) {
      const canvas = document.createElement("canvas");
      canvas.id = "rooCursorCanvas";
      document.body.appendChild(canvas);

      const ctx = canvas.getContext("2d");
      let width = window.innerWidth;
      let height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;

      const particles = [];
      const clickVisuals = [];

      class Sparkle {
        constructor(x, y) {
          this.x = x + (Math.random() - 0.5) * 12;
          this.y = y + (Math.random() - 0.5) * 12;
          this.size = Math.random() * 7 + 3;
          this.vx = (Math.random() - 0.5) * 1.0;
          this.vy = (Math.random() - 0.5) * 1.0 - 0.2;
          this.alpha = 1;
          this.decay = Math.random() * 0.025 + 0.015;
          this.rotation = Math.random() * Math.PI;
          this.rotationSpeed = (Math.random() - 0.5) * 0.1;
          this.isSnowFlake = Math.random() < 0.5;
        }
        update() {
          this.x += this.vx;
          this.y += this.vy;
          this.alpha -= this.decay;
          this.rotation += this.rotationSpeed;
          this.size *= 0.95;
        }
        draw() {
          ctx.save();
          ctx.translate(this.x, this.y);
          ctx.rotate(this.rotation);
          ctx.globalAlpha = Math.max(this.alpha, 0);
          ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
          ctx.shadowBlur = 12;

          if (this.isSnowFlake) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
            ctx.beginPath();
            ctx.arc(0, 0, this.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = "rgba(255, 255, 255, 1)";
            ctx.beginPath();
            const s = this.size;
            ctx.moveTo(0, -s);
            ctx.quadraticCurveTo(0, 0, s, 0);
            ctx.quadraticCurveTo(0, 0, 0, s);
            ctx.quadraticCurveTo(0, 0, -s, 0);
            ctx.quadraticCurveTo(0, 0, 0, -s);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      class PopEmoji {
        constructor(x, y) {
          this.x = x;
          this.y = y;
          this.alpha = 1;
          this.size = 24;
          this.vy = -1.8;
          this.scale = 0.5;
        }
        update() {
          this.y += this.vy;
          this.alpha -= 0.025;
          if (this.scale < 1) this.scale += 0.1;
        }
        draw() {
          ctx.save();
          ctx.globalAlpha = Math.max(this.alpha, 0);
          ctx.font = (this.size * this.scale) + "px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("🐾", this.x, this.y);
          ctx.restore();
        }
      }

      window.addEventListener("mousemove", function (e) {
        if (Math.random() < 0.65) {
          particles.push(new Sparkle(e.clientX, e.clientY));
        }
      }, { passive: true });

      window.addEventListener("click", function (e) {
        clickVisuals.push(new PopEmoji(e.clientX, e.clientY));
        for (let i = 0; i < 14; i++) {
          particles.push(new Sparkle(e.clientX, e.clientY));
        }
      });

      function loop() {
        ctx.clearRect(0, 0, width, height);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.update();
          p.draw();
          if (p.alpha <= 0 || p.size <= 0.5) particles.splice(i, 1);
        }
        for (let i = clickVisuals.length - 1; i >= 0; i--) {
          const p = clickVisuals[i];
          p.update();
          p.draw();
          if (p.alpha <= 0) clickVisuals.splice(i, 1);
        }
        requestAnimationFrame(loop);
      }
      loop();

      window.addEventListener("resize", function () {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
      });
    }
  });
})();
