(function () {
  const routes = ["home", "about", "publications", "contact"];
  const heroPlates = ["basalt", "monolith", "spiral"];
  const intro = document.getElementById("intro-overlay");
  const shell = document.getElementById("site-shell");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const toastEl = document.getElementById("site-toast");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  const bibtexCatalog = {
    programbench:
      "@article{hong2026programbench,\n" +
      "  title={ProgramBench Pro: Can Coding Agents Rebuild Real-World GUI Applications?},\n" +
      "  author={Hong, Deyao and Shi, Yixuan and Chen, Yuchun and Jiang, Jiayi and Xie, Chengxing and Tu, Sitian and Ji, Haonian and Zhou, Huichi and Gao, Huan-ang and others},\n" +
      "  journal={arXiv preprint arXiv:2612.33947},\n" +
      "  year={2026}\n" +
      "}",
    cle:
      "@article{zhao2026cle,\n" +
      "  title={Continual Learning Exam: Benchmarking Long-Horizon RSI and Experiential Learning in LLM Agents},\n" +
      "  author={Zhao, Haoyu and Tu, Sitian and Huang, Yuxuan and Zhou, Huichi and Yin, Zhangyue and Huang, Jiahao and Yao, Huaxiu and Fang, Meng and Wang, Jun and others},\n" +
      "  journal={arXiv preprint arXiv:2610.33956},\n" +
      "  year={2026}\n" +
      "}",
  };

  let activeRoute = "home";
  let activeHero = "basalt";
  let activeScene = "bc";
  let toastTimer = 0;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-shown");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-shown");
    }, 1800);
  }

  async function copyText(text, successLabel) {
    if (!text) return false;
    try {
      await navigator.clipboard.writeText(text);
      if (successLabel) showToast(successLabel);
      return true;
    } catch (_) {
      return false;
    }
  }

  const scrambleGlyphs = ".:-+*#";
  function scrambleElement(el) {
    if (!el || reducedMotion.matches) return;
    const target = el.dataset.scrambleText || el.textContent;
    el.dataset.scrambleText = target;
    const len = target.length;
    const start = performance.now();
    const duration = 160;

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const locked = Math.floor(progress * len);
      let out = "";
      for (let i = 0; i < len; i += 1) {
        const ch = target[i];
        if (i < locked || ch === " " || ch === "/" || ch === ":") {
          out += ch;
        } else {
          out += scrambleGlyphs[(i + Math.floor(now / 28)) % scrambleGlyphs.length];
        }
      }
      el.textContent = out;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }
    window.requestAnimationFrame(step);
  }

  document.querySelectorAll("[data-scramble]").forEach((el) => {
    el.addEventListener("pointerenter", () => scrambleElement(el));
  });

  function setDrawerOpen(open) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    mobileMenuBtn.textContent = open ? "CLOSE" : "MENU";
    mobileMenuBtn.classList.toggle("is-active", open);
    mobileDrawer.hidden = !open;
  }

  function showRoute(target, updateHash) {
    const route = routes.includes(target) ? target : "home";
    activeRoute = route;
    document.body.dataset.activeView = route;
    document.querySelectorAll(".view").forEach((section) => {
      const active = section.dataset.view === route;
      section.hidden = !active;
      section.classList.toggle("is-active", active);
      if (active) {
        section.querySelectorAll("[data-scramble-view]").forEach((el) => {
          scrambleElement(el);
        });
      }
    });
    document.querySelectorAll("[data-route]").forEach((el) => {
      if (el.classList.contains("nav-item") || el.classList.contains("drawer-link")) {
        el.classList.toggle("is-active", el.dataset.route === route);
      }
    });
    setDrawerOpen(false);
    if (updateHash) {
      const nextHash = route === "home" ? "" : `#${route}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, "", nextHash || window.location.pathname);
      }
    }
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
  }

  function selectHeroPlate(plateKey, persist) {
    if (!heroPlates.includes(plateKey)) return;
    activeHero = plateKey;
    document.querySelectorAll("[data-hero-plate]").forEach((img) => {
      img.classList.toggle("is-active", img.dataset.heroPlate === plateKey);
    });
    document.querySelectorAll("[data-hero-select]").forEach((item) => {
      const active = item.dataset.heroSelect === plateKey;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    if (persist) {
      try {
        window.localStorage.setItem("st_hero_plate", plateKey);
      } catch (_) {}
    }
  }

  try {
    const savedPlate = window.localStorage.getItem("st_hero_plate");
    if (savedPlate && heroPlates.includes(savedPlate)) {
      selectHeroPlate(savedPlate, false);
    }
  } catch (_) {}

  function dismissIntro() {
    if (!intro || !shell) return;
    intro.classList.add("is-hidden");
    shell.classList.add("is-visible");
  }

  function openIntro() {
    if (!intro || !shell) return;
    setDrawerOpen(false);
    intro.classList.remove("is-hidden");
    shell.classList.remove("is-visible");
    intro.focus();
  }

  const initialHash = window.location.hash.replace(/^#/, "");
  if (routes.includes(initialHash) && initialHash !== "home") {
    showRoute(initialHash, false);
    dismissIntro();
  } else {
    showRoute("home", false);
  }

  const introLabyrinth = document.getElementById("intro-labyrinth-img");
  const introOuterRing = document.getElementById("intro-ascii-ring");
  const introInnerOrbit = document.getElementById("intro-inner-orbit");
  const introEmblem = document.getElementById("intro-emblem");

  let labAngle = 0;
  let outerAngle = 0;
  let innerAngle = 0;
  let labSpinVel = 0;
  let introDragging = false;
  let introMoved = false;
  let introDownX = 0;
  let introDownY = 0;
  let introPrevTheta = 0;
  let introLastTime = performance.now();

  function getIntroAngle(clientX, clientY) {
    const rect = introEmblem
      ? introEmblem.getBoundingClientRect()
      : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    return Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI);
  }

  function wrapAngleDelta(delta) {
    let d = delta;
    while (d > 180) d -= 360;
    while (d < -180) d += 360;
    return d;
  }

  if (intro) {
    intro.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      introDragging = true;
      introMoved = false;
      introDownX = event.clientX;
      introDownY = event.clientY;
      introPrevTheta = getIntroAngle(event.clientX, event.clientY);
      labSpinVel = 0;
      if (intro.setPointerCapture) {
        try {
          intro.setPointerCapture(event.pointerId);
        } catch (_) {}
      }
    });

    intro.addEventListener("pointermove", (event) => {
      if (!introDragging) return;
      const dist = Math.hypot(event.clientX - introDownX, event.clientY - introDownY);
      if (dist > 6) introMoved = true;
      const theta = getIntroAngle(event.clientX, event.clientY);
      const dTheta = wrapAngleDelta(theta - introPrevTheta);
      introPrevTheta = theta;
      labAngle += dTheta;
      outerAngle -= dTheta * 0.68;
      innerAngle -= dTheta * 1.25;
      labSpinVel = labSpinVel * 0.45 + dTheta * 0.55;
    });

    intro.addEventListener("pointerup", (event) => {
      if (!introDragging) return;
      introDragging = false;
      if (intro.releasePointerCapture) {
        try {
          intro.releasePointerCapture(event.pointerId);
        } catch (_) {}
      }
      if (!introMoved) {
        dismissIntro();
      }
    });

    intro.addEventListener("pointercancel", () => {
      introDragging = false;
    });

    intro.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " " || event.key === "Escape") {
        event.preventDefault();
        dismissIntro();
      }
    });
  }

  function stepIntroTurntable(now) {
    const dt = Math.min(0.05, (now - introLastTime) / 1000);
    introLastTime = now;
    if (intro && !intro.classList.contains("is-hidden") && !reducedMotion.matches) {
      if (!introDragging) {
        const idleDeg = 10.0 * dt;
        labAngle += idleDeg + labSpinVel;
        outerAngle -= 7.5 * dt + labSpinVel * 0.68;
        innerAngle -= 15.0 * dt + labSpinVel * 1.25;
        labSpinVel *= 0.94;
        if (Math.abs(labSpinVel) < 0.01) labSpinVel = 0;
      }
      if (introLabyrinth) introLabyrinth.style.transform = `rotate(${labAngle.toFixed(2)}deg)`;
      if (introOuterRing) introOuterRing.style.transform = `rotate(${outerAngle.toFixed(2)}deg)`;
      if (introInnerOrbit) introInnerOrbit.style.transform = `rotate(${innerAngle.toFixed(2)}deg)`;
    }
    window.requestAnimationFrame(stepIntroTurntable);
  }
  window.requestAnimationFrame(stepIntroTurntable);

  document.querySelectorAll("[data-open-intro]").forEach((btn) => {
    btn.addEventListener("click", () => {
      showRoute("home", true);
      openIntro();
    });
  });

  document.querySelectorAll("[data-route]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = el.dataset.route || "home";
      if (
        el.classList.contains("wordmark-btn") &&
        activeRoute === "home" &&
        intro &&
        intro.classList.contains("is-hidden")
      ) {
        openIntro();
        return;
      }
      dismissIntro();
      showRoute(target, true);
    });
  });

  document.querySelectorAll("[data-jump-pub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pubId = btn.dataset.jumpPub;
      dismissIntro();
      showRoute("publications", true);
      if (!pubId) return;
      const targetEl = document.getElementById(pubId);
      if (!targetEl) return;
      window.setTimeout(() => {
        targetEl.scrollIntoView({
          behavior: reducedMotion.matches ? "auto" : "smooth",
          block: "center",
        });
        targetEl.classList.add("is-highlighted");
        window.setTimeout(() => targetEl.classList.remove("is-highlighted"), 1600);
      }, 120);
    });
  });

  window.addEventListener("popstate", () => {
    const hash = window.location.hash.replace(/^#/, "") || "home";
    dismissIntro();
    showRoute(hash, false);
  });

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = mobileMenuBtn.getAttribute("aria-expanded") !== "true";
      setDrawerOpen(open);
    });
  }

  document.querySelectorAll(".inline-toggle[data-short-label]").forEach((btn) => {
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

  document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
    let resetTimer = 0;
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy || "";
      if (await copyText(text, `COPIED ${text}`)) {
        btn.textContent = "COPIED";
        btn.classList.add("is-copied");
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          btn.textContent = "COPY";
          btn.classList.remove("is-copied");
        }, 1600);
      }
    });
  });

  document.querySelectorAll("[data-bibtex]").forEach((btn) => {
    let resetTimer = 0;
    btn.addEventListener("click", async () => {
      const key = btn.dataset.bibtex || "";
      const bib = bibtexCatalog[key];
      if (bib && (await copyText(bib, "BIBTEX COPIED"))) {
        btn.textContent = "COPIED";
        btn.classList.add("is-copied");
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          btn.textContent = "BIBTEX";
          btn.classList.remove("is-copied");
        }, 1600);
      }
    });
  });

  document.querySelectorAll("[data-hero-select]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectHeroPlate(btn.dataset.heroSelect || "basalt", true);
    });
  });

  const londonClock = document.getElementById("london-clock");
  if (londonClock) {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
      hour12: false,
    });
    function updateClock() {
      londonClock.textContent = formatter.format(new Date()).replace("GMT+0", "GMT");
    }
    updateClock();
    window.setInterval(updateClock, 1000);
  }

  const cmdPalette = document.getElementById("cmd-palette");
  const cmdInput = document.getElementById("cmd-input");
  const cmdList = document.getElementById("cmd-list");
  const cmdTrigger = document.getElementById("cmd-trigger");
  const cmdClose = document.getElementById("cmd-close");

  const commands = [
    {
      label: "Go to Home",
      meta: "KEY 1",
      keywords: "home cover plate",
      run: () => {
        dismissIntro();
        showRoute("home", true);
      },
    },
    {
      label: "Go to About",
      meta: "KEY 2",
      keywords: "about profile bio ucl london",
      run: () => {
        dismissIntro();
        showRoute("about", true);
      },
    },
    {
      label: "Go to Publications",
      meta: "KEY 3",
      keywords: "publications papers arxiv programbench cle",
      run: () => {
        dismissIntro();
        showRoute("publications", true);
      },
    },
    {
      label: "Go to Contact",
      meta: "KEY 4",
      keywords: "contact email scholar github",
      run: () => {
        dismissIntro();
        showRoute("contact", true);
      },
    },
    {
      label: "Return to Intro Labyrinth",
      meta: "INTRO",
      keywords: "intro splash labyrinth turntable",
      run: () => {
        showRoute("home", true);
        openIntro();
      },
    },
    {
      label: "Hero Plate 01 / Basalt",
      meta: "HERO",
      keywords: "basalt stone hero 01",
      run: () => {
        dismissIntro();
        showRoute("home", true);
        selectHeroPlate("basalt", true);
        showToast("PLATE 01 / BASALT");
      },
    },
    {
      label: "Hero Plate 02 / Monolith",
      meta: "HERO",
      keywords: "monolith sculpture hero 02",
      run: () => {
        dismissIntro();
        showRoute("home", true);
        selectHeroPlate("monolith", true);
        showToast("PLATE 02 / MONOLITH");
      },
    },
    {
      label: "Hero Plate 03 / Concrete Spiral",
      meta: "HERO",
      keywords: "spiral concrete architecture hero 03",
      run: () => {
        dismissIntro();
        showRoute("home", true);
        selectHeroPlate("spiral", true);
        showToast("PLATE 03 / SPIRAL");
      },
    },
    {
      label: "Copy Academic Email",
      meta: "UCL",
      keywords: "email mail ucl copy",
      run: () => copyText("ricky.tu.24@ucl.ac.uk", "COPIED ricky.tu.24@ucl.ac.uk"),
    },
    {
      label: "Copy General Email",
      meta: "OUTLOOK",
      keywords: "email outlook personal copy",
      run: () => copyText("ricky.s.tu@outlook.com", "COPIED ricky.s.tu@outlook.com"),
    },
    {
      label: "Copy BibTeX / ProgramBench Pro",
      meta: "CITE",
      keywords: "bibtex cite programbench 2612.33947",
      run: () => copyText(bibtexCatalog.programbench, "BIBTEX COPIED / PROGRAMBENCH PRO"),
    },
    {
      label: "Copy BibTeX / Continual Learning Exam",
      meta: "CITE",
      keywords: "bibtex cite cle continual 2610.33956",
      run: () => copyText(bibtexCatalog.cle, "BIBTEX COPIED / CLE"),
    },
    {
      label: "ASCII Engine / Default (Clouds + Cranes + Mobius)",
      meta: "SCENE",
      keywords: "scene default mobius clouds cranes bc",
      run: () => {
        activeScene = "bc";
        showToast("ASCII SCENE / DEFAULT");
      },
    },
    {
      label: "ASCII Engine / 3D Manta Ray",
      meta: "EASTER EGG",
      keywords: "scene manta ray fish shark 3d easter",
      run: () => {
        activeScene = "manta";
        showToast("ASCII SCENE / 3D MANTA RAY");
      },
    },
    {
      label: "ASCII Engine / Song Clouds + Cranes",
      meta: "SCENE",
      keywords: "scene clouds cranes birds ink",
      run: () => {
        activeScene = "clouds";
        showToast("ASCII SCENE / CLOUDS + CRANES");
      },
    },
    {
      label: "ASCII Engine / 3D Mobius Only",
      meta: "SCENE",
      keywords: "scene mobius ribbon 3d pure",
      run: () => {
        activeScene = "mobius";
        showToast("ASCII SCENE / 3D MOBIUS");
      },
    },
    {
      label: "Open Google Scholar",
      meta: "EXTERNAL ↗",
      keywords: "scholar citations google",
      run: () => window.open("https://scholar.google.com/citations?user=s4zBu28AAAAJ", "_blank", "noopener,noreferrer"),
    },
    {
      label: "Open GitHub",
      meta: "EXTERNAL ↗",
      keywords: "github code repos",
      run: () => window.open("https://github.com/Ricky-S-Tu", "_blank", "noopener,noreferrer"),
    },
  ];

  let filteredCmds = commands.slice();
  let selectedIdx = 0;

  function renderCommands() {
    if (!cmdList) return;
    cmdList.innerHTML = "";
    if (filteredCmds.length === 0) {
      const li = document.createElement("li");
      li.className = "cmd-empty";
      li.textContent = "NO MATCHING COMMAND";
      cmdList.appendChild(li);
      return;
    }
    filteredCmds.forEach((cmd, idx) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-option" + (idx === selectedIdx ? " is-selected" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(idx === selectedIdx));

      const title = document.createElement("span");
      title.textContent = cmd.label;
      const meta = document.createElement("span");
      meta.className = "cmd-option-meta";
      meta.textContent = cmd.meta;

      btn.appendChild(title);
      btn.appendChild(meta);
      btn.addEventListener("pointerenter", () => {
        selectedIdx = idx;
        syncCmdSelection();
      });
      btn.addEventListener("click", () => {
        closeCmdPalette();
        cmd.run();
      });
      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }

  function syncCmdSelection() {
    if (!cmdList) return;
    cmdList.querySelectorAll(".cmd-option").forEach((btn, idx) => {
      const active = idx === selectedIdx;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  function openCmdPalette() {
    if (!cmdPalette || !cmdInput) return;
    cmdPalette.hidden = false;
    cmdInput.value = "";
    filteredCmds = commands.slice();
    selectedIdx = 0;
    renderCommands();
    cmdInput.focus();
  }

  function closeCmdPalette() {
    if (!cmdPalette) return;
    cmdPalette.hidden = true;
  }

  if (cmdTrigger) cmdTrigger.addEventListener("click", openCmdPalette);
  if (cmdClose) cmdClose.addEventListener("click", closeCmdPalette);
  if (cmdPalette) {
    cmdPalette.addEventListener("click", (event) => {
      if (event.target === cmdPalette) closeCmdPalette();
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener("input", () => {
      const q = cmdInput.value.trim().toLowerCase();
      filteredCmds = q
        ? commands.filter(
            (c) =>
              c.label.toLowerCase().includes(q) ||
              c.keywords.includes(q) ||
              c.meta.toLowerCase().includes(q)
          )
        : commands.slice();
      selectedIdx = 0;
      renderCommands();
    });
    cmdInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (filteredCmds.length > 0) {
          selectedIdx = (selectedIdx + 1) % filteredCmds.length;
          syncCmdSelection();
        }
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (filteredCmds.length > 0) {
          selectedIdx = (selectedIdx - 1 + filteredCmds.length) % filteredCmds.length;
          syncCmdSelection();
        }
      } else if (event.key === "Enter") {
        event.preventDefault();
        const chosen = filteredCmds[selectedIdx];
        if (chosen) {
          closeCmdPalette();
          chosen.run();
        }
      } else if (event.key === "Escape") {
        event.preventDefault();
        closeCmdPalette();
      }
    });
  }

  window.addEventListener("keydown", (event) => {
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    const inInput = tag === "INPUT" || tag === "TEXTAREA";

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (cmdPalette && cmdPalette.hidden) openCmdPalette();
      else closeCmdPalette();
      return;
    }

    if (inInput) return;

    if (event.key === "/" && cmdPalette && cmdPalette.hidden) {
      event.preventDefault();
      openCmdPalette();
      return;
    }

    if (event.key === "Escape" && cmdPalette && !cmdPalette.hidden) {
      closeCmdPalette();
      return;
    }

    if (cmdPalette && !cmdPalette.hidden) return;

    if (event.key === "1") {
      dismissIntro();
      showRoute("home", true);
    } else if (event.key === "2") {
      dismissIntro();
      showRoute("about", true);
    } else if (event.key === "3") {
      dismissIntro();
      showRoute("publications", true);
    } else if (event.key === "4") {
      dismissIntro();
      showRoute("contact", true);
    } else if (activeRoute === "home" && intro && intro.classList.contains("is-hidden")) {
      if (event.key === "ArrowRight") {
        const idx = (heroPlates.indexOf(activeHero) + 1) % heroPlates.length;
        selectHeroPlate(heroPlates[idx], true);
      } else if (event.key === "ArrowLeft") {
        const idx = (heroPlates.indexOf(activeHero) - 1 + heroPlates.length) % heroPlates.length;
        selectHeroPlate(heroPlates[idx], true);
      }
    }
  });

  const cursorEl = document.getElementById("arch-cursor");
  const interactiveSelector = "a, button, input, [role='button']";
  let isDraggingCanvas = false;

  if (cursorEl && finePointer.matches && !reducedMotion.matches) {
    let cursorActivated = false;

    window.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      if (!cursorActivated) {
        cursorActivated = true;
        document.body.classList.add("has-custom-cursor");
        cursorEl.classList.add("is-visible");
      }
      cursorEl.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;

      if (isDraggingCanvas || introDragging) {
        cursorEl.classList.add("is-dragging");
        cursorEl.classList.remove("is-interactive");
        return;
      }

      cursorEl.classList.remove("is-dragging");
      const target = event.target instanceof Element ? event.target : null;
      const interactive = target ? target.closest(interactiveSelector) : null;
      cursorEl.classList.toggle("is-interactive", Boolean(interactive));
    });

    window.addEventListener("pointerdown", () => {
      cursorEl.classList.add("is-pressed");
    });

    window.addEventListener("pointerup", () => {
      cursorEl.classList.remove("is-pressed");
      cursorEl.classList.remove("is-dragging");
    });

    document.addEventListener("pointerleave", () => {
      cursorEl.classList.remove("is-visible");
    });

    document.addEventListener("pointerenter", () => {
      if (cursorActivated) cursorEl.classList.add("is-visible");
    });
  }

  const canvas = document.getElementById("ink-field");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  const perm = new Uint8Array(512);
  (function buildPermutation() {
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i += 1) p[i] = i;
    let seed = 133742;
    for (let i = 255; i > 0; i -= 1) {
      seed = (seed * 16807) % 2147483647;
      const j = seed % (i + 1);
      const tmp = p[i];
      p[i] = p[j];
      p[j] = tmp;
    }
    for (let i = 0; i < 512; i += 1) perm[i] = p[i & 255];
  })();

  function fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
  function lerp(a, b, t) {
    return a + t * (b - a);
  }
  function hashVal(ix, iy) {
    return perm[(perm[ix & 255] + (iy & 255)) & 255] / 255;
  }
  function valueNoise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = fade(x - ix);
    const fy = fade(y - iy);
    return lerp(
      lerp(hashVal(ix, iy), hashVal(ix + 1, iy), fx),
      lerp(hashVal(ix, iy + 1), hashVal(ix + 1, iy + 1), fx),
      fy
    );
  }
  function fbm(x, y) {
    let sum = 0;
    let amp = 0.54;
    let freq = 1;
    for (let o = 0; o < 3; o += 1) {
      sum += valueNoise(x * freq, y * freq) * amp;
      freq *= 2.04;
      amp *= 0.48;
    }
    return sum;
  }

  const flock = [
    { x0: 0.13, y0: 0.24, speed: 0.014, amp: 0.02, scale: 1.35, phase: 0.3, freq: 2.2, evadeY: 0, vy: 0 },
    { x0: 0.22, y0: 0.31, speed: 0.013, amp: 0.017, scale: 1.05, phase: 1.5, freq: 2.5, evadeY: 0, vy: 0 },
    { x0: 0.07, y0: 0.36, speed: 0.012, amp: 0.014, scale: 0.85, phase: 2.6, freq: 2.7, evadeY: 0, vy: 0 },
    { x0: 0.80, y0: 0.22, speed: 0.0135, amp: 0.018, scale: 1.25, phase: 0.9, freq: 2.1, evadeY: 0, vy: 0 },
    { x0: 0.88, y0: 0.29, speed: 0.0125, amp: 0.015, scale: 0.95, phase: 2.2, freq: 2.6, evadeY: 0, vy: 0 },
    { x0: 0.75, y0: 0.78, speed: 0.0115, amp: 0.013, scale: 0.9, phase: 3.4, freq: 2.4, evadeY: 0, vy: 0 },
  ];

  const ripples = [];
  let dragRotY = 0;
  let dragRotX = 0;
  let velRotY = 0;
  let velRotX = 0;
  let lastDragX = 0;
  let lastDragY = 0;
  let dragMoved = false;

  window.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (intro && !intro.classList.contains("is-hidden")) return;
    if (cmdPalette && !cmdPalette.hidden) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest(interactiveSelector)) return;
    isDraggingCanvas = true;
    dragMoved = false;
    lastDragX = event.clientX;
    lastDragY = event.clientY;
  });

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX / Math.max(window.innerWidth, 1);
    pointerY = event.clientY / Math.max(window.innerHeight, 1);
    if (!isDraggingCanvas) return;
    const dx = event.clientX - lastDragX;
    const dy = event.clientY - lastDragY;
    if (Math.hypot(dx, dy) > 2) dragMoved = true;
    velRotY += dx * 0.0042;
    velRotX += dy * 0.0032;
    lastDragX = event.clientX;
    lastDragY = event.clientY;
  });

  window.addEventListener("pointerup", (event) => {
    if (!isDraggingCanvas) return;
    isDraggingCanvas = false;
    if (!dragMoved && !reducedMotion.matches) {
      ripples.push({
        nx: event.clientX / Math.max(window.innerWidth, 1),
        ny: event.clientY / Math.max(window.innerHeight, 1),
        age: 0,
      });
      if (ripples.length > 4) ripples.shift();
    }
  });

  const tileW = 5;
  const tileH = 8;
  const bgR = 235;
  const bgG = 235;
  const bgB = 239;
  const bgPixel32 = (255 << 24) | (bgB << 16) | (bgG << 8) | bgR;

  const glyphPalette = [
    { ch: ".", alpha: 0.24 },
    { ch: ",", alpha: 0.28 },
    { ch: ":", alpha: 0.34 },
    { ch: ";", alpha: 0.40 },
    { ch: "-", alpha: 0.48 },
    { ch: "=", alpha: 0.56 },
    { ch: "+", alpha: 0.64 },
    { ch: "*", alpha: 0.72 },
    { ch: "#", alpha: 0.80 },
    { ch: "%", alpha: 0.86 },
    { ch: "@", alpha: 0.92 },
  ];

  const glyphTiles = [];

  function buildGlyphAtlas() {
    glyphTiles.length = 0;
    const superScale = 2;
    const sw = tileW * superScale;
    const sh = tileH * superScale;
    const hiCanvas = document.createElement("canvas");
    hiCanvas.width = sw;
    hiCanvas.height = sh;
    const hiCtx = hiCanvas.getContext("2d");

    const loCanvas = document.createElement("canvas");
    loCanvas.width = tileW;
    loCanvas.height = tileH;
    const loCtx = loCanvas.getContext("2d");
    if (!hiCtx || !loCtx) return;

    glyphPalette.forEach((spec) => {
      hiCtx.fillStyle = "#ebebef";
      hiCtx.fillRect(0, 0, sw, sh);
      hiCtx.fillStyle = `rgba(0, 0, 0, ${spec.alpha})`;
      hiCtx.font = `14px "Courier Prime", ui-monospace, monospace`;
      hiCtx.textBaseline = "middle";
      hiCtx.textAlign = "center";
      hiCtx.fillText(spec.ch, sw * 0.5, sh * 0.54);

      loCtx.clearRect(0, 0, tileW, tileH);
      loCtx.drawImage(hiCanvas, 0, 0, tileW, tileH);
      const data = loCtx.getImageData(0, 0, tileW, tileH).data;
      const tile32 = new Uint32Array(tileW * tileH);
      for (let i = 0; i < tile32.length; i += 1) {
        const o = i * 4;
        tile32[i] = (255 << 24) | (data[o + 2] << 16) | (data[o + 1] << 8) | data[o];
      }
      glyphTiles.push(tile32);
    });
  }

  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let canvasW = 0;
  let canvasH = 0;
  let imageData = null;
  let pixels32 = new Uint32Array(0);
  let densityBuf = new Float32Array(0);
  let sculptBuf = new Float32Array(0);
  let zBuf = new Float32Array(0);
  let cloudCache = new Float32Array(0);
  let cloudFrameCounter = 0;
  let phase = 0;
  let pointerX = 0.5;
  let pointerY = 0.5;
  let smoothPointerX = 0.5;
  let smoothPointerY = 0.5;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    cols = Math.max(40, Math.ceil(width / tileW));
    rows = Math.max(24, Math.ceil(height / tileH));
    canvasW = cols * tileW;
    canvasH = rows * tileH;
    canvas.width = canvasW;
    canvas.height = canvasH;
    imageData = ctx.createImageData(canvasW, canvasH);
    pixels32 = new Uint32Array(imageData.data.buffer);
    densityBuf = new Float32Array(cols * rows);
    sculptBuf = new Float32Array(cols * rows);
    zBuf = new Float32Array(cols * rows);
    cloudCache = new Float32Array(cols * rows);
    cloudFrameCounter = 0;
    buildGlyphAtlas();
    drawFrame(phase, true);
  }

  function updateCloudCache(t, intensity) {
    const coarseCols = 52;
    const coarseRows = 30;
    const coarse = new Float32Array(coarseCols * coarseRows);

    for (let cr = 0; cr < coarseRows; cr += 1) {
      const ny = cr / (coarseRows - 1);
      for (let cc = 0; cc < coarseCols; cc += 1) {
        const nx = cc / (coarseCols - 1);
        const wx = fbm(nx * 1.7 + t * 0.08, ny * 2.1 - t * 0.045);
        const wy = fbm(nx * 2.0 - t * 0.06 + 4.3, ny * 1.7 + t * 0.035 + 1.6);
        const cloud = fbm(nx * 2.1 + wx * 1.2, ny * 2.4 + wy * 1.05);
        const ridge = 1 - Math.abs(cloud * 2 - 1);
        const layered = cloud * 0.62 + ridge * 0.38;

        const norm = Math.max(0, Math.min(1, (layered - 0.34) / 0.36));
        const smooth = norm * norm * (3 - 2 * norm);
        const mountain = ny > 0.54 ? (ny - 0.54) * 0.78 : 0;
        const flank = 0.68 + 0.38 * Math.abs(nx - 0.5) * 2;

        coarse[cr * coarseCols + cc] = Math.max(
          0,
          Math.min(0.92, (smooth * 0.78 + mountain) * flank * intensity)
        );
      }
    }

    for (let r = 0; r < rows; r += 1) {
      const fr = (r / Math.max(1, rows - 1)) * (coarseRows - 1);
      const r0 = Math.floor(fr);
      const r1 = Math.min(coarseRows - 1, r0 + 1);
      const ty = fr - r0;
      const rowBase = r * cols;
      const cRow0 = r0 * coarseCols;
      const cRow1 = r1 * coarseCols;

      for (let c = 0; c < cols; c += 1) {
        const fc = (c / Math.max(1, cols - 1)) * (coarseCols - 1);
        const c0 = Math.floor(fc);
        const c1 = Math.min(coarseCols - 1, c0 + 1);
        const tx = fc - c0;
        const top = lerp(coarse[cRow0 + c0], coarse[cRow0 + c1], tx);
        const bot = lerp(coarse[cRow1 + c0], coarse[cRow1 + c1], tx);
        cloudCache[rowBase + c] = lerp(top, bot, ty);
      }
    }
  }

  function applyRipples() {
    if (ripples.length === 0) return;
    const screenRatio = width / Math.max(height, 1);
    for (let k = ripples.length - 1; k >= 0; k -= 1) {
      const rp = ripples[k];
      rp.age += 0.026;
      if (rp.age > 1.3) {
        ripples.splice(k, 1);
        continue;
      }
      const radius = rp.age * 0.66;
      const band = 0.09;
      const strength = (1 - rp.age / 1.3) * 0.58;
      const rMin = Math.max(0, Math.floor((rp.ny - radius - band) * rows));
      const rMax = Math.min(rows - 1, Math.ceil((rp.ny + radius + band) * rows));
      const cMin = Math.max(0, Math.floor((rp.nx - (radius + band) / screenRatio) * cols));
      const cMax = Math.min(cols - 1, Math.ceil((rp.nx + (radius + band) / screenRatio) * cols));

      for (let r = rMin; r <= rMax; r += 1) {
        const dy = r / rows - rp.ny;
        const rowBase = r * cols;
        for (let c = cMin; c <= cMax; c += 1) {
          const dx = (c / cols - rp.nx) * screenRatio;
          const dist = Math.hypot(dx, dy);
          const delta = Math.abs(dist - radius);
          if (delta < band) {
            const wave = Math.cos((delta / band) * Math.PI * 0.5);
            const idx = rowBase + c;
            densityBuf[idx] = Math.min(0.99, densityBuf[idx] + wave * wave * strength);
          }
        }
      }
    }
  }

  function stampBird(bx, by, scale, flap, aspect) {
    const wingSpan = Math.round(11 * scale);
    const bodyLen = Math.round(4 * scale);

    function paintInk(c, r, val, halo) {
      if (c < 0 || c >= cols || r < 0 || r >= rows) return;
      const idx = r * cols + c;
      if (val > sculptBuf[idx]) sculptBuf[idx] = val;
      if (halo) {
        for (let dr = -1; dr <= 1; dr += 1) {
          const nr = r + dr;
          if (nr < 0 || nr >= rows) continue;
          const rb = nr * cols;
          for (let dc = -1; dc <= 1; dc += 1) {
            const nc = c + dc;
            if (nc >= 0 && nc < cols) densityBuf[rb + nc] *= 0.25;
          }
        }
      }
    }

    for (let i = -bodyLen; i <= bodyLen + 2; i += 1) {
      const c = Math.round(bx + i);
      const r = Math.round(by + (i < 0 ? 0.1 * i : -0.07 * i));
      paintInk(c, r, i > bodyLen ? 0.78 : 0.99, true);
    }

    for (let s = 1; s <= wingSpan; s += 1) {
      const u = s / wingSpan;
      const lift = Math.sin(u * Math.PI * 0.84) * flap * 4.2 * scale;
      const arch = Math.sin(u * Math.PI) * 1.25 * scale;
      const sweepX = -u * 3.0 * scale;

      const cLeft = Math.round(bx + sweepX - s * 0.62);
      const rLeft = Math.round(by - (lift + arch) * aspect);
      const cRight = Math.round(bx + sweepX + s * 0.45);
      const rRight = Math.round(by - (lift * 0.74 + arch * 0.62) * aspect - 0.6 * scale * aspect);

      const shade = 0.98 - u * 0.26;
      paintInk(cLeft, rLeft, shade, true);
      if (u < 0.5) paintInk(cLeft, rLeft + 1, shade * 0.84, false);
      paintInk(cRight, rRight, shade * 0.92, true);
    }
  }

  function renderMobius(t, aspect) {
    dragRotY += velRotY;
    dragRotX += velRotX;
    velRotY *= 0.92;
    velRotX *= 0.92;

    const cx = cols * 0.5 + (smoothPointerX - 0.5) * 6;
    const cy = rows * 0.51 + (smoothPointerY - 0.5) * 4;
    const scaleX = Math.min(cols * 0.4, (rows / aspect) * 0.6);
    const scaleY = scaleX * aspect;

    const ax = 0.66 + Math.sin(t * 0.31) * 0.16 + dragRotX + (smoothPointerY - 0.5) * 0.22;
    const ay = t * 0.34 + dragRotY + (smoothPointerX - 0.5) * 0.24;
    const az = 0.24 + Math.cos(t * 0.23) * 0.08;

    const cxA = Math.cos(ax), sxA = Math.sin(ax);
    const cyA = Math.cos(ay), syA = Math.sin(ay);
    const czA = Math.cos(az), szA = Math.sin(az);
    const lx = -0.44, ly = -0.58, lz = 0.68;

    const uSteps = 280;
    const vSteps = 30;
    const majorR = 1.04;
    const halfW = 0.33;

    for (let iu = 0; iu < uSteps; iu += 1) {
      const u = (iu / uSteps) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      const cu2 = Math.cos(u * 0.5), su2 = Math.sin(u * 0.5);

      for (let iv = 0; iv <= vSteps; iv += 1) {
        const vNorm = (iv / vSteps) * 2 - 1;
        const v = vNorm * halfW;
        const r = majorR + v * cu2;
        const x0 = r * cu, y0 = r * su, z0 = v * su2;

        const dxu = -0.5 * v * su2 * cu - r * su;
        const dyu = -0.5 * v * su2 * su + r * cu;
        const dzu = 0.5 * v * cu2;
        const dxv = cu2 * cu, dyv = cu2 * su, dzv = su2;

        let nx = dyu * dzv - dzu * dyv;
        let ny = dzu * dxv - dxu * dzv;
        let nz = dxu * dyv - dyu * dxv;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;

        const x1 = x0 * cyA + z0 * syA;
        const z1 = -x0 * syA + z0 * cyA;
        const y2 = y0 * cxA - z1 * sxA;
        const z2 = y0 * sxA + z1 * cxA;
        const rx = x1 * czA - y2 * szA;
        const ry = x1 * szA + y2 * czA;
        const rz = z2;

        const nx1 = nx * cyA + nz * syA;
        const nz1 = -nx * syA + nz * cyA;
        const ny2 = ny * cxA - nz1 * sxA;
        const nz2 = ny * sxA + nz1 * cxA;
        const rnx = nx1 * czA - ny2 * szA;
        const rny = nx1 * szA + ny2 * czA;
        const rnz = nz2;

        const persp = 3.1 / (3.35 - rz);
        const col = Math.round(cx + rx * persp * scaleX);
        const row = Math.round(cy + ry * persp * scaleY);
        if (col < 0 || col >= cols || row < 0 || row >= rows) continue;
        const idx = row * cols + col;
        if (rz <= zBuf[idx]) continue;
        zBuf[idx] = rz;

        const flip = rnz < 0 ? -1 : 1;
        const diff = Math.max(0, (rnx * lx + rny * ly + rnz * lz) * flip);
        const edgeRim = (1 - Math.abs(rnz)) * (1 - Math.abs(rnz)) * 0.44;
        const edgeBand = Math.abs(vNorm) > 0.88 ? 0.26 : 0;
        const depthFade = Math.max(0.36, Math.min(1, (rz + 1.45) / 2.45));
        const ink = Math.min(1, (0.28 + (1 - diff) * 0.56 + edgeRim + edgeBand) * depthFade);

        sculptBuf[idx] = ink;
        if (col + 1 < cols && rz > zBuf[idx + 1]) {
          zBuf[idx + 1] = rz - 0.001;
          sculptBuf[idx + 1] = ink * 0.96;
        }
      }
    }
  }

  function renderMantaRay(t, aspect, cxNorm, cyNorm, scaleMul, yawOffset, pitchOffset) {
    const cx = cols * cxNorm;
    const cy = rows * cyNorm;
    const scaleX = Math.min(cols * 0.24, (rows / aspect) * 0.36) * scaleMul;
    const scaleY = scaleX * aspect;

    const yaw = yawOffset + Math.sin(t * 0.42) * 0.32 + dragRotY * 0.4;
    const pitch = pitchOffset + Math.cos(t * 0.55) * 0.16 + dragRotX * 0.3;
    const roll = Math.sin(t * 0.48) * 0.26;

    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const cP = Math.cos(pitch), sP = Math.sin(pitch);
    const cR = Math.cos(roll), sR = Math.sin(roll);
    const lx = -0.35, ly = -0.68, lz = 0.64;

    function mantaHalfSpan(u) {
      if (u < -0.92) return 0.14 * Math.max(0, (u + 1.0) / 0.08);
      if (u < -0.1) return 0.18 + Math.pow((u + 0.92) / 0.82, 0.78) * 1.18;
      if (u < 0.55) return 1.36 * Math.pow(1 - (u + 0.1) / 0.65, 1.25) + 0.04;
      return 0.025;
    }

    const uSteps = 84;
    const vSteps = 64;

    for (let iu = 0; iu <= uSteps; iu += 1) {
      const u = -1.0 + (iu / uSteps) * 2.15;
      const halfSpan = mantaHalfSpan(u);
      const isTail = u > 0.55;
      const vMaxSteps = isTail ? 4 : vSteps;

      for (let iv = 0; iv <= vMaxSteps; iv += 1) {
        const vNorm = (iv / vMaxSteps) * 2 - 1;
        const absV = Math.abs(vNorm);
        const ySpan = vNorm * halfSpan;
        const sweepBack = isTail ? 0 : absV * absV * 0.42;
        const x0 = u + sweepBack;
        const y0 = ySpan;

        const wingWave = isTail
          ? Math.sin(t * 2.4 - u * 4.5) * 0.08 * (u - 0.55)
          : Math.pow(absV, 1.35) * 0.38 * Math.sin(t * 2.2 - u * 2.6 - absV * 1.5);
        const spine = isTail ? 0 : Math.exp(-ySpan * ySpan * 6.5) * 0.11 * Math.max(0, 1 - Math.abs(u + 0.15));
        const z0 = wingWave + spine;

        const dzdu = isTail
          ? 0
          : -2.6 * Math.pow(absV, 1.35) * 0.38 * Math.cos(t * 2.2 - u * 2.6 - absV * 1.5);
        const dzdv = isTail
          ? 0
          : Math.sign(vNorm) * (1.35 * Math.pow(absV + 0.01, 0.35) * 0.38 * Math.sin(t * 2.2 - u * 2.6 - absV * 1.5)
            - 1.5 * Math.pow(absV, 1.35) * 0.38 * Math.cos(t * 2.2 - u * 2.6 - absV * 1.5));

        let nx = -dzdu, ny = -dzdv, nz = 1;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;

        const rx1 = x0 * cY + z0 * sY;
        const rz1 = -x0 * sY + z0 * cY;
        const ry2 = y0 * cP - rz1 * sP;
        const rz2 = y0 * sP + rz1 * cP;
        const rx = rx1 * cR - ry2 * sR;
        const ry = rx1 * sR + ry2 * cR;
        const rz = rz2;

        const nx1 = nx * cY + nz * sY;
        const nz1 = -nx * sY + nz * cY;
        const ny2 = ny * cP - nz1 * sP;
        const nz2 = ny * sP + nz1 * cP;
        const rnx = nx1 * cR - ny2 * sR;
        const rny = nx1 * sR + ny2 * cR;
        const rnz = nz2;

        const persp = 3.0 / (3.4 - rz);
        const col = Math.round(cx + rx * persp * scaleX);
        const row = Math.round(cy + ry * persp * scaleY);
        if (col < 0 || col >= cols || row < 0 || row >= rows) continue;
        const idx = row * cols + col;
        if (rz <= zBuf[idx]) continue;
        zBuf[idx] = rz;

        const flip = rnz < 0 ? -1 : 1;
        const diff = Math.max(0, (rnx * lx + rny * ly + rnz * lz) * flip);
        const rim = (1 - Math.abs(rnz)) * (1 - Math.abs(rnz)) * 0.38;
        const ink = Math.min(1, 0.34 + (1 - diff) * 0.52 + rim);
        sculptBuf[idx] = ink;
        if (col + 1 < cols && rz > zBuf[idx + 1]) {
          zBuf[idx + 1] = rz - 0.001;
          sculptBuf[idx + 1] = ink * 0.94;
        }
      }
    }
  }

  function renderBirds(t, aspect) {
    for (let i = 0; i < flock.length; i += 1) {
      const b = flock[i];
      const wrappedX = ((b.x0 + t * b.speed) % 1.24) - 0.12;
      const baseY = b.y0 + Math.sin(t * 0.55 + b.phase) * b.amp;
      const currY = baseY + b.evadeY;
      const dx = wrappedX - smoothPointerX;
      const dy = currY - smoothPointerY;
      const dist = Math.hypot(dx, dy);

      if (dist < 0.16) {
        const strength = (0.16 - dist) * 0.018;
        const pushDir = dy >= 0 ? 1 : -1;
        b.vy += pushDir * strength;
      }
      b.vy -= b.evadeY * 0.035;
      b.vy *= 0.86;
      b.evadeY = Math.max(-0.14, Math.min(0.14, b.evadeY + b.vy));

      const flap = Math.sin(t * b.freq + b.phase);
      stampBird(wrappedX * cols, (baseY + b.evadeY) * rows, b.scale, flap, aspect);
    }
  }

  function blitAsciiBuffer() {
    if (!imageData || glyphTiles.length === 0) return;
    pixels32.fill(bgPixel32);
    const numTiles = glyphTiles.length;

    for (let r = 0; r < rows; r += 1) {
      const rowCellBase = r * cols;
      const pyBase = r * tileH * canvasW;
      for (let c = 0; c < cols; c += 1) {
        const idx = rowCellBase + c;
        const sc = sculptBuf[idx];
        let tileIdx = -1;

        if (sc > 0.16) {
          tileIdx = Math.min(numTiles - 1, Math.max(2, Math.floor(sc * numTiles)));
        } else {
          const d = densityBuf[idx];
          if (d >= 0.16) {
            tileIdx = Math.min(numTiles - 1, Math.floor(((d - 0.16) / 0.84) * (numTiles - 1)));
          }
        }

        if (tileIdx < 0) continue;
        const tile = glyphTiles[tileIdx];
        const pxBase = pyBase + c * tileW;
        for (let ty = 0; ty < tileH; ty += 1) {
          const dst = pxBase + ty * canvasW;
          const src = ty * tileW;
          pixels32[dst] = tile[src];
          pixels32[dst + 1] = tile[src + 1];
          pixels32[dst + 2] = tile[src + 2];
          pixels32[dst + 3] = tile[src + 3];
          pixels32[dst + 4] = tile[src + 4];
        }
      }
    }
    ctx.putImageData(imageData, 0, 0);
  }

  function drawFrame(t, forceCloud) {
    smoothPointerX += (pointerX - smoothPointerX) * 0.08;
    smoothPointerY += (pointerY - smoothPointerY) * 0.08;

    const cloudIntensity =
      activeScene === "manta" ? 0.45 : activeScene === "mobius" ? 0.35 : activeScene === "clouds" ? 1.05 : 0.96;

    if (forceCloud || cloudFrameCounter % 3 === 0) {
      updateCloudCache(t, cloudIntensity);
    }
    cloudFrameCounter += 1;

    densityBuf.set(cloudCache);
    sculptBuf.fill(0);
    zBuf.fill(-1e9);

    const aspect = tileW / tileH;

    if (activeScene === "manta") {
      renderMantaRay(t, aspect, 0.19 + Math.sin(t * 0.26) * 0.06, 0.46 + Math.cos(t * 0.21) * 0.09, 1.05, 0.48, 0.85);
      renderMantaRay(t + 2.2, aspect, 0.81 + Math.cos(t * 0.22) * 0.06, 0.56 + Math.sin(t * 0.19) * 0.09, 0.82, -2.55, 0.95);
    } else if (activeScene === "clouds") {
      renderBirds(t, aspect);
    } else if (activeScene === "mobius") {
      renderMobius(t, aspect);
    } else {
      renderMobius(t, aspect);
      renderBirds(t, aspect);
    }

    applyRipples();
    blitAsciiBuffer();
  }

  window.addEventListener("resize", resize);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      buildGlyphAtlas();
      drawFrame(phase, true);
    });
  }
  resize();

  let lastDraw = 0;
  function tick(now) {
    if (!reducedMotion.matches && !document.hidden) {
      const interval = activeRoute === "home" || (intro && !intro.classList.contains("is-hidden")) ? 33 : 66;
      if (now - lastDraw >= interval) {
        lastDraw = now;
        phase += interval * 0.0008;
        drawFrame(phase, false);
      }
    }
    window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);
})();
