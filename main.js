(function () {
  const routes = ["home", "about", "publications", "research", "links"];
  const splash = document.getElementById("oa-splash");
  const shell = document.getElementById("oa-shell");
  const replayBtn = document.getElementById("replay-intro");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function closeMobileDrawer() {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", "false");
    mobileDrawer.hidden = true;
  }

  function showRoute(target, updateHash) {
    const route = routes.includes(target) ? target : "home";
    document.querySelectorAll(".oa-view").forEach((section) => {
      const match = section.dataset.view === route;
      section.hidden = !match;
      section.classList.toggle("is-active", match);
    });
    document.querySelectorAll("[data-route]").forEach((btn) => {
      if (btn.classList.contains("oa-nav-chip") || btn.classList.contains("oa-drawer-link")) {
        btn.classList.toggle("is-active", btn.dataset.route === route);
      }
    });
    closeMobileDrawer();
    if (updateHash) {
      const nextHash = route === "home" ? "#home" : `#${route}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, "", nextHash);
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function dismissSplash() {
    if (!splash || !shell) return;
    splash.classList.add("is-hidden");
    shell.classList.add("is-visible");
  }

  function openSplash() {
    if (!splash || !shell) return;
    splash.classList.remove("is-hidden");
    shell.classList.remove("is-visible");
    splash.focus();
  }

  const initialHash = window.location.hash.replace(/^#/, "");
  if (routes.includes(initialHash) && initialHash !== "home") {
    showRoute(initialHash, false);
    dismissSplash();
  } else {
    showRoute("home", false);
  }

  if (splash) {
    splash.addEventListener("click", dismissSplash);
    splash.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        dismissSplash();
      }
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      showRoute("home", true);
      openSplash();
    });
  }

  document.querySelectorAll("[data-route]").forEach((el) => {
    el.addEventListener("click", () => {
      dismissSplash();
      showRoute(el.dataset.route || "home", true);
    });
  });

  window.addEventListener("popstate", () => {
    const hash = window.location.hash.replace(/^#/, "") || "home";
    dismissSplash();
    showRoute(hash, false);
  });

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const expanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      mobileMenuBtn.setAttribute("aria-expanded", String(!expanded));
      mobileDrawer.hidden = expanded;
    });
  }

  document.querySelectorAll(".oa-inline-btn[data-short-label]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const block = btn.closest("[data-author-block]");
      if (!block) return;
      const shortSpan = block.querySelector(".authors-short");
      const fullSpan = block.querySelector(".authors-full");
      if (!shortSpan || !fullSpan) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      shortSpan.hidden = !expanded;
      fullSpan.hidden = expanded;
      btn.textContent = expanded
        ? btn.dataset.shortLabel || "ALL AUTHORS"
        : btn.dataset.fullLabel || "COLLAPSE";
    });
  });

  const searchInput = document.getElementById("pub-search");
  const filterButtons = document.querySelectorAll(".oa-strip-btn[data-filter]");
  const pubCards = Array.from(document.querySelectorAll(".oa-pub-card"));
  const pubEmpty = document.getElementById("pub-empty");
  let activeTopic = "all";

  function filterPublications() {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    let count = 0;
    pubCards.forEach((card) => {
      const topicOk = activeTopic === "all" || card.dataset.topic === activeTopic;
      const textOk = query === "" || (card.dataset.search || "").includes(query);
      const visible = topicOk && textOk;
      card.hidden = !visible;
      if (visible) count += 1;
    });
    if (pubEmpty) pubEmpty.hidden = count > 0;
  }

  if (searchInput) {
    searchInput.addEventListener("input", filterPublications);
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTopic = btn.dataset.filter || "all";
      filterButtons.forEach((item) => {
        item.classList.toggle("is-active", item === btn);
      });
      filterPublications();
    });
  });

  const lightbox = document.getElementById("oa-lightbox");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxTag = document.getElementById("lightbox-tag");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxAuthors = document.getElementById("lightbox-authors");
  const lightboxAbstract = document.getElementById("lightbox-abstract");
  const lightboxLinks = document.getElementById("lightbox-links");

  const paperCatalog = {
    programbench: {
      tag: "PREPRINT · arXiv:2612.33947 · DEC 2026",
      title:
        "ProgramBench Pro: Can Coding Agents Rebuild Real-World GUI Applications?",
      authors:
        "Deyao Hong, Yixuan Shi, Yuchun Chen, ..., Sitian Tu, Haonian Ji, Huichi Zhou, ..., Huan-ang Gao (33 authors)",
      abstract:
        "Introduces 37 mature real-world applications spanning full-stack web, browser front-ends, desktop documents, desktop media, and terminal TUIs. Coding agents explore each reference application solely through a black-box interface over an 8-hour offline window and rebuild an independent working implementation without source code or hidden tests.",
      links: [
        { label: "ARXIV PAPER ↗", href: "https://arxiv.org/abs/2612.33947" },
        {
          label: "HF DATASET ↗",
          href: "https://huggingface.co/datasets/Einsia/ProgramBench-Pro",
        },
        {
          label: "GOOGLE SCHOLAR ↗",
          href: "https://scholar.google.com/citations?user=s4zBu28AAAAJ",
        },
      ],
    },
    cle: {
      tag: "PREPRINT · arXiv:2610.33956 · OCT 2026",
      title:
        "Continual Learning Exam: Benchmarking Long-Horizon RSI and Experiential Learning in LLM Agents",
      authors:
        "Haoyu Zhao, Sitian Tu, Yuxuan Huang, Huichi Zhou, Zhangyue Yin, ..., Huaxiu Yao, Meng Fang, Jun Wang (19 authors)",
      abstract:
        "A benchmark of 120 tasks structured into 600 progressive five-level ladders across 12 domains, testing whether LLM agents can extract reusable experience and improve across long-horizon recursive self-improvement episodes.",
      links: [
        { label: "ARXIV PAPER ↗", href: "https://arxiv.org/abs/2610.33956" },
        {
          label: "HUGGING FACE ↗",
          href: "https://huggingface.co/Continual-Learning-Exam",
        },
        {
          label: "GOOGLE SCHOLAR ↗",
          href: "https://scholar.google.com/citations?user=s4zBu28AAAAJ",
        },
      ],
    },
  };

  function openLightbox(key) {
    const item = paperCatalog[key];
    if (!item || !lightbox) return;
    if (lightboxTag) lightboxTag.textContent = item.tag;
    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxAuthors) lightboxAuthors.textContent = item.authors;
    if (lightboxAbstract) lightboxAbstract.textContent = item.abstract;
    if (lightboxLinks) {
      lightboxLinks.innerHTML = "";
      item.links.forEach((entry) => {
        const a = document.createElement("a");
        a.className = "oa-action-chip";
        a.href = entry.href;
        a.target = "_blank";
        a.rel = "noreferrer";
        a.textContent = entry.label;
        lightboxLinks.appendChild(a);
      });
    }
    lightbox.hidden = false;
  }

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }

  document.querySelectorAll("[data-lightbox]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openLightbox(trigger.dataset.lightbox || "");
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });

  const spiralCanvas = document.getElementById("splash-spiral");
  if (spiralCanvas) {
    const ctx = spiralCanvas.getContext("2d");
    let angle = 0;
    function resizeSpiral() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      spiralCanvas.width = window.innerWidth * ratio;
      spiralCanvas.height = window.innerHeight * ratio;
      if (ctx) ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    resizeSpiral();
    window.addEventListener("resize", resizeSpiral);

    function drawSpiral() {
      if (ctx && splash && !splash.classList.contains("is-hidden")) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        const maxR = Math.min(w, h) * 0.34;
        if (!reducedMotion.matches) angle += 0.004;
        for (let i = 0; i < 420; i += 1) {
          const t = i / 420;
          const theta = i * 0.34 + angle;
          const r = maxR * Math.pow(t, 0.85);
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          const alpha = 0.14 + (1 - t) * 0.42;
          ctx.fillStyle = `rgba(18, 18, 18, ${alpha.toFixed(3)})`;
          ctx.fillRect(x, y, 2, 2);
        }
      }
      window.requestAnimationFrame(drawSpiral);
    }
    drawSpiral();
  }

  const asciiCanvas = document.getElementById("ascii-backdrop");
  const asciiToggle = document.getElementById("ascii-toggle");
  let asciiPaused = reducedMotion.matches;

  if (asciiCanvas) {
    const ctx = asciiCanvas.getContext("2d");
    const glyphs = " .:-=+*#%@";
    let phase = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;

    function resizeAscii() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      asciiCanvas.width = window.innerWidth * ratio;
      asciiCanvas.height = window.innerHeight * ratio;
      if (ctx) ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    resizeAscii();
    window.addEventListener("resize", resizeAscii);
    window.addEventListener("pointermove", (event) => {
      pointerX = event.clientX / Math.max(window.innerWidth, 1);
      pointerY = event.clientY / Math.max(window.innerHeight, 1);
    });

    function drawAscii(t) {
      if (!ctx) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.font = '11px "Courier Prime", monospace';
      ctx.fillStyle = "rgba(18, 18, 18, 0.28)";
      const charW = ctx.measureText("M").width || 6.6;
      const cellH = 13;
      const cols = Math.ceil(w / charW) + 2;
      const rows = Math.ceil(h / cellH) + 1;

      for (let r = 0; r < rows; r += 1) {
        const ny = (r / rows - 0.5) * 2;
        let line = "";
        for (let c = 0; c < cols; c += 1) {
          const nx = (c / cols - 0.5) * 2.2;
          const distCenter = Math.hypot(nx * 0.65, ny * 0.9);
          const distCursor = Math.hypot(
            c / cols - pointerX,
            (r / rows - pointerY) * 0.8
          );
          const field =
            Math.sin(distCenter * 5.2 - t) * 0.36 +
            Math.cos(nx * 2.4 - ny * 1.9 + t * 0.45) * 0.28 +
            Math.cos(distCursor * 8.5 - t * 0.9) * 0.16;
          const contour = Math.max(0.18, 0.88 - distCenter * 0.34);
          const v = Math.max(0, Math.min(0.999, (field * 0.5 + 0.5) * contour));
          line += glyphs[Math.floor(v * glyphs.length)];
        }
        ctx.fillText(line, 0, r * cellH + 11);
      }
    }

    function syncAsciiToggle() {
      if (!asciiToggle) return;
      asciiToggle.textContent = asciiPaused ? "PLAY ASCII" : "PAUSE ASCII";
      asciiToggle.setAttribute("aria-pressed", String(asciiPaused));
    }

    if (asciiToggle) {
      asciiToggle.addEventListener("click", () => {
        asciiPaused = !asciiPaused;
        syncAsciiToggle();
      });
    }

    syncAsciiToggle();
    drawAscii(phase);
    let lastTick = 0;
    function asciiLoop(now) {
      if (!asciiPaused && !document.hidden && now - lastTick > 70) {
        lastTick = now;
        phase += 0.035;
        drawAscii(phase);
      }
      window.requestAnimationFrame(asciiLoop);
    }
    window.requestAnimationFrame(asciiLoop);
  }

  const heroCanvas = document.getElementById("hero-artwork");
  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    let tick = 0;
    let hoverX = 0;
    let hoverY = 0;

    function resizeHero() {
      const rect = heroCanvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      heroCanvas.width = rect.width * ratio;
      heroCanvas.height = rect.height * ratio;
      if (ctx) ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    const observer = new ResizeObserver(resizeHero);
    observer.observe(heroCanvas);

    heroCanvas.addEventListener("pointermove", (event) => {
      const rect = heroCanvas.getBoundingClientRect();
      hoverX = (event.clientX - rect.left) / rect.width - 0.5;
      hoverY = (event.clientY - rect.top) / rect.height - 0.5;
    });

    heroCanvas.addEventListener("pointerleave", () => {
      hoverX = 0;
      hoverY = 0;
    });

    function drawHero() {
      const rect = heroCanvas.getBoundingClientRect();
      if (ctx && rect.width > 0 && rect.height > 0) {
        const w = rect.width;
        const h = rect.height;
        if (!reducedMotion.matches && !document.hidden) tick += 0.008;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#f5f4ef";
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.5 + hoverX * 14;
        const cy = h * 0.48 + hoverY * 14;

        ctx.strokeStyle = "rgba(18, 18, 18, 0.14)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, 28);
        ctx.lineTo(cx, h - 28);
        ctx.moveTo(28, cy);
        ctx.lineTo(w - 28, cy);
        ctx.stroke();

        const rings = [0.22, 0.31, 0.39];
        rings.forEach((factor, idx) => {
          const rx = w * factor;
          const ry = rx * (0.48 + idx * 0.14);
          ctx.beginPath();
          ctx.ellipse(
            cx,
            cy,
            rx,
            ry,
            tick * (idx % 2 === 0 ? 0.25 : -0.18) + idx * 0.55,
            0,
            Math.PI * 2
          );
          ctx.strokeStyle =
            idx === 1 ? "rgba(18, 18, 18, 0.55)" : "rgba(18, 18, 18, 0.22)";
          ctx.stroke();
        });

        for (let i = 0; i < 360; i += 1) {
          const phi = Math.acos(1 - (2 * (i + 0.5)) / 360);
          const theta = Math.PI * (1 + Math.sqrt(5)) * i + tick;
          const sx = Math.sin(phi) * Math.cos(theta);
          const sy = Math.cos(phi);
          const sz = Math.sin(phi) * Math.sin(theta);
          const radius = Math.min(w, h) * 0.27;
          const px = cx + sx * radius;
          const py = cy + sy * radius;
          const alpha = 0.18 + (sz + 1) * 0.34;
          const size = sz > 0.35 ? 2.2 : 1.3;
          ctx.fillStyle = `rgba(18, 18, 18, ${alpha.toFixed(3)})`;
          ctx.fillRect(px, py, size, size);
        }

        const baseX = w * 0.22;
        const baseY = h * 0.78;
        const stepW = w * 0.11;
        for (let lvl = 0; lvl < 5; lvl += 1) {
          const x = baseX + lvl * stepW;
          const barH = 14 + lvl * 14;
          ctx.fillStyle = lvl === 4 ? "#121212" : "rgba(18, 18, 18, 0.14)";
          ctx.strokeStyle = "#121212";
          ctx.fillRect(x, baseY - barH, stepW * 0.74, barH);
          ctx.strokeRect(x, baseY - barH, stepW * 0.74, barH);
        }

        ctx.fillStyle = "#121212";
        ctx.font = '10px "Courier Prime", monospace';
        ctx.fillText("SITIAN TU / RESEARCH ARCHIVE", 26, h - 22);
        ctx.fillText("01 — 05", w - 68, h - 22);
      }
      window.requestAnimationFrame(drawHero);
    }

    resizeHero();
    drawHero();
  }
})();
