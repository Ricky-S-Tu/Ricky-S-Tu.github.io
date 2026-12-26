(function () {
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  const authorButtons = document.querySelectorAll(".authors-toggle");
  authorButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const block = button.closest("[data-author-block]");
      if (!block) return;
      const shortSpan = block.querySelector(".authors-short");
      const fullSpan = block.querySelector(".authors-full");
      if (!shortSpan || !fullSpan) return;
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      shortSpan.hidden = !expanded;
      fullSpan.hidden = expanded;
      button.textContent = expanded
        ? button.dataset.shortLabel || "All authors"
        : button.dataset.fullLabel || "Collapse";
    });
  });

  const searchInput = document.getElementById("pub-search");
  const filterButtons = document.querySelectorAll(".filter-pill");
  const pubCards = Array.from(document.querySelectorAll(".pub-card"));
  const pubCount = document.getElementById("pub-count");
  const pubEmpty = document.getElementById("pub-empty");
  let activeTopic = "all";

  function applyPublicationFilter() {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    let visibleCount = 0;

    pubCards.forEach((card) => {
      const topicMatch =
        activeTopic === "all" || card.dataset.topic === activeTopic;
      const textMatch =
        query === "" || (card.dataset.search || "").includes(query);
      const visible = topicMatch && textMatch;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (pubCount) {
      pubCount.textContent = `${visibleCount} ${
        visibleCount === 1 ? "publication" : "publications"
      }`;
    }
    if (pubEmpty) {
      pubEmpty.hidden = visibleCount > 0;
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyPublicationFilter);
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeTopic = button.dataset.filter || "all";
      filterButtons.forEach((item) => {
        item.classList.toggle("is-active", item === button);
      });
      applyPublicationFilter();
    });
  });

  const asciiCanvas = document.getElementById("ascii-canvas");
  const asciiToggle = document.getElementById("ascii-toggle");

  if (asciiCanvas) {
    const cols = 44;
    const rows = 20;
    const ramp = " .:-=+*#%@";
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let paused = reducedMotion.matches;
    let phase = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let rafId = 0;

    function syncToggleLabel() {
      if (!asciiToggle) return;
      asciiToggle.textContent = paused ? "PLAY" : "PAUSE";
      asciiToggle.setAttribute("aria-pressed", String(paused));
    }

    function renderFrame(t) {
      const lines = [];
      for (let y = 0; y < rows; y += 1) {
        const ny = (y / (rows - 1) - 0.5) * 2;
        let row = "";
        for (let x = 0; x < cols; x += 1) {
          const nx = (x / (cols - 1) - 0.5) * 2.2;
          const dx = nx - (pointerX - 0.5) * 1.4;
          const dy = ny - (pointerY - 0.5) * 1.4;
          const dist = Math.hypot(dx, dy);
          const radial = Math.hypot(nx, ny * 1.15);
          const wave =
            Math.sin(radial * 4.8 - t) * 0.45 +
            Math.cos(nx * 2.6 + ny * 2.1 + t * 0.65) * 0.35 +
            Math.cos(dist * 5.2 - t * 1.2) * 0.2;
          const mask = Math.max(0, 1 - radial * 0.58);
          const normalized = Math.max(
            0,
            Math.min(0.999, (wave * 0.5 + 0.5) * mask)
          );
          const idx = Math.floor(normalized * ramp.length);
          row += ramp[idx];
        }
        lines.push(row);
      }
      asciiCanvas.textContent = lines.join("\n");
    }

    function loop() {
      if (!paused && !document.hidden) {
        phase += 0.025;
        renderFrame(phase);
      }
      rafId = window.requestAnimationFrame(loop);
    }

    asciiCanvas.addEventListener("pointermove", (event) => {
      const rect = asciiCanvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerX = (event.clientX - rect.left) / rect.width;
        pointerY = (event.clientY - rect.top) / rect.height;
      }
    });

    if (asciiToggle) {
      asciiToggle.addEventListener("click", () => {
        paused = !paused;
        syncToggleLabel();
      });
    }

    syncToggleLabel();
    renderFrame(phase);
    rafId = window.requestAnimationFrame(loop);

    window.addEventListener("beforeunload", () => {
      window.cancelAnimationFrame(rafId);
    });
  }
})();
