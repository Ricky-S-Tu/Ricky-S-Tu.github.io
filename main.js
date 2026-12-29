(function () {
  const routes = ["home", "about", "publications", "contact"];
  const intro = document.getElementById("intro-overlay");
  const shell = document.getElementById("site-shell");
  const replayTrigger = document.getElementById("intro-replay");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function setDrawerOpen(open) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    mobileMenuBtn.textContent = open ? "CLOSE" : "MENU";
    mobileMenuBtn.classList.toggle("is-active", open);
    mobileDrawer.hidden = !open;
  }

  function showRoute(target, updateHash) {
    const route = routes.includes(target) ? target : "home";
    document.body.dataset.activeView = route;
    document.querySelectorAll(".view").forEach((section) => {
      const active = section.dataset.view === route;
      section.hidden = !active;
      section.classList.toggle("is-active", active);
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

  function dismissIntro() {
    if (!intro || !shell) return;
    intro.classList.add("is-hidden");
    shell.classList.add("is-visible");
  }

  function openIntro() {
    if (!intro || !shell) return;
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

  if (intro) {
    intro.addEventListener("click", dismissIntro);
    intro.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " " || event.key === "Escape") {
        event.preventDefault();
        dismissIntro();
      }
    });
  }

  if (replayTrigger) {
    replayTrigger.addEventListener("click", () => {
      showRoute("home", true);
      openIntro();
    });
  }

  document.querySelectorAll("[data-route]").forEach((el) => {
    el.addEventListener("click", () => {
      dismissIntro();
      showRoute(el.dataset.route || "home", true);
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
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "COPIED";
        btn.classList.add("is-copied");
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          btn.textContent = "COPY";
          btn.classList.remove("is-copied");
        }, 1600);
      } catch (_) {}
    });
  });

  document.querySelectorAll("[data-hero-select]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.heroSelect;
      if (!target) return;
      document.querySelectorAll("[data-hero-plate]").forEach((img) => {
        img.classList.toggle("is-active", img.dataset.heroPlate === target);
      });
      document.querySelectorAll("[data-hero-select]").forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
    });
  });

  const canvas = document.getElementById("ink-field");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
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
    const v00 = hashVal(ix, iy);
    const v10 = hashVal(ix + 1, iy);
    const v01 = hashVal(ix, iy + 1);
    const v11 = hashVal(ix + 1, iy + 1);
    return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fy);
  }

  function fbm(x, y) {
    let sum = 0;
    let amp = 0.54;
    let freq = 1;
    for (let o = 0; o < 4; o += 1) {
      sum += valueNoise(x * freq, y * freq) * amp;
      freq *= 2.04;
      amp *= 0.48;
    }
    return sum;
  }

  const flock = [
    { x0: 0.13, y0: 0.24, speed: 0.016, amp: 0.022, scale: 1.55, phase: 0.3, freq: 2.2 },
    { x0: 0.22, y0: 0.31, speed: 0.0145, amp: 0.018, scale: 1.15, phase: 1.5, freq: 2.5 },
    { x0: 0.07, y0: 0.36, speed: 0.0135, amp: 0.015, scale: 0.92, phase: 2.6, freq: 2.7 },
    { x0: 0.80, y0: 0.22, speed: 0.015, amp: 0.020, scale: 1.45, phase: 0.9, freq: 2.1 },
    { x0: 0.88, y0: 0.29, speed: 0.0135, amp: 0.016, scale: 1.05, phase: 2.2, freq: 2.6 },
    { x0: 0.75, y0: 0.78, speed: 0.0125, amp: 0.014, scale: 1.0, phase: 3.4, freq: 2.4 },
  ];

  const rampLight = " ..,:;-";
  const rampMid = " --==+*";
  const rampDark = " +*#%@@";
  const rampSculpt = ".:-=+*#%@";
  const fontScale = 0.52;
  const baseFontPx = 10;
  const rowStep = 10.6;
  let charStep = 6.0;
  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let densityBuf = new Float32Array(0);
  let sculptBuf = new Float32Array(0);
  let zBuf = new Float32Array(0);
  let phase = 0;
  let pointerX = 0.5;
  let pointerY = 0.5;
  let smoothPointerX = 0.5;
  let smoothPointerY = 0.5;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    ctx.setTransform(dpr * fontScale, 0, 0, dpr * fontScale, 0, 0);
    ctx.font = `${baseFontPx}px "Courier Prime", ui-monospace, monospace`;
    charStep = ctx.measureText("M").width || 6.0;
    const vw = width / fontScale;
    const vh = height / fontScale;
    cols = Math.ceil(vw / charStep) + 1;
    rows = Math.ceil(vh / rowStep) + 1;
    densityBuf = new Float32Array(cols * rows);
    sculptBuf = new Float32Array(cols * rows);
    zBuf = new Float32Array(cols * rows);
    drawFrame(phase);
  }

  function stampBird(bx, by, scale, flap, aspect) {
    const wingSpan = Math.round(16 * scale);
    const bodyLen = Math.round(6 * scale);

    function paintInk(c, r, val, halo) {
      if (c < 0 || c >= cols || r < 0 || r >= rows) return;
      const idx = r * cols + c;
      sculptBuf[idx] = Math.max(sculptBuf[idx], val);
      if (halo) {
        for (let dr = -1; dr <= 1; dr += 1) {
          for (let dc = -2; dc <= 2; dc += 1) {
            const nc = c + dc;
            const nr = r + dr;
            if (nc >= 0 && nc < cols && nr >= 0 && nr < rows) {
              densityBuf[nr * cols + nc] *= 0.25;
            }
          }
        }
      }
    }

    for (let i = -bodyLen; i <= bodyLen + 3; i += 1) {
      const c = Math.round(bx + i);
      const r = Math.round(by + (i < 0 ? 0.1 * i : -0.07 * i));
      const val = i > bodyLen ? 0.78 : 0.99;
      paintInk(c, r, val, true);
      if (Math.abs(i) < bodyLen * 0.65) {
        paintInk(c, r + 1, val * 0.9, false);
      }
    }

    for (let s = 1; s <= wingSpan; s += 1) {
      const u = s / wingSpan;
      const lift = Math.sin(u * Math.PI * 0.84) * flap * 5.6 * scale;
      const arch = Math.sin(u * Math.PI) * 1.65 * scale;
      const sweepX = -u * 4.2 * scale;
      const thickness = u < 0.55 ? 1 : 0;

      const cLeft = Math.round(bx + sweepX - s * 0.62);
      const rLeft = Math.round(by - (lift + arch) * aspect);
      const cRight = Math.round(bx + sweepX + s * 0.45);
      const rRight = Math.round(by - (lift * 0.74 + arch * 0.62) * aspect - 0.8 * scale * aspect);

      const shade = 0.98 - u * 0.24;
      paintInk(cLeft, rLeft, shade, true);
      paintInk(cLeft - 1, rLeft, shade * 0.92, false);
      if (thickness) paintInk(cLeft, rLeft + 1, shade * 0.85, false);

      paintInk(cRight, rRight, shade * 0.92, true);
      if (thickness) paintInk(cRight + 1, rRight, shade * 0.82, false);
    }
  }

  function renderMobius(t, aspect) {
    const cx = cols * 0.5 + (smoothPointerX - 0.5) * 10;
    const cy = rows * 0.51 + (smoothPointerY - 0.5) * 6;
    const scaleX = Math.min(cols * 0.4, (rows / aspect) * 0.6);
    const scaleY = scaleX * aspect;

    const ax = 0.66 + Math.sin(t * 0.31) * 0.16;
    const ay = t * 0.34;
    const az = 0.24 + Math.cos(t * 0.23) * 0.08;

    const cxA = Math.cos(ax);
    const sxA = Math.sin(ax);
    const cyA = Math.cos(ay);
    const syA = Math.sin(ay);
    const czA = Math.cos(az);
    const szA = Math.sin(az);

    const lx = -0.44;
    const ly = -0.58;
    const lz = 0.68;

    const uSteps = 520;
    const vSteps = 56;
    const majorR = 1.04;
    const halfW = 0.33;

    for (let iu = 0; iu < uSteps; iu += 1) {
      const u = (iu / uSteps) * Math.PI * 2;
      const cu = Math.cos(u);
      const su = Math.sin(u);
      const cu2 = Math.cos(u * 0.5);
      const su2 = Math.sin(u * 0.5);

      for (let iv = 0; iv <= vSteps; iv += 1) {
        const vNorm = (iv / vSteps) * 2 - 1;
        const v = vNorm * halfW;
        const r = majorR + v * cu2;

        const x0 = r * cu;
        const y0 = r * su;
        const z0 = v * su2;

        const dxu = -0.5 * v * su2 * cu - r * su;
        const dyu = -0.5 * v * su2 * su + r * cu;
        const dzu = 0.5 * v * cu2;

        const dxv = cu2 * cu;
        const dyv = cu2 * su;
        const dzv = su2;

        let nx = dyu * dzv - dzu * dyv;
        let ny = dzu * dxv - dxu * dzv;
        let nz = dxu * dyv - dyu * dxv;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;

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
        const rim = Math.pow(1 - Math.abs(rnz), 1.65) * 0.44;
        const edgeBand = Math.abs(vNorm) > 0.89 ? 0.28 : 0;
        const depthFade = Math.max(0.36, Math.min(1, (rz + 1.45) / 2.45));
        const ink = Math.min(1, (0.28 + (1 - diff) * 0.56 + rim + edgeBand) * depthFade);

        sculptBuf[idx] = ink;
        if (col + 1 < cols && rz > zBuf[idx + 1]) {
          zBuf[idx + 1] = rz - 0.001;
          sculptBuf[idx + 1] = ink * 0.96;
        }
      }
    }
  }

  function drawFrame(t) {
    const vw = width / fontScale;
    const vh = height / fontScale;
    ctx.clearRect(0, 0, vw, vh);
    ctx.font = `${baseFontPx}px "Courier Prime", ui-monospace, monospace`;

    smoothPointerX += (pointerX - smoothPointerX) * 0.08;
    smoothPointerY += (pointerY - smoothPointerY) * 0.08;

    const total = cols * rows;
    sculptBuf.fill(0);
    zBuf.fill(-1e9);

    const stepC = 2;
    const stepR = 2;
    const coarseCols = Math.ceil(cols / stepC) + 1;
    const coarseRows = Math.ceil(rows / stepR) + 1;
    const coarse = new Float32Array(coarseCols * coarseRows);

    for (let cr = 0; cr < coarseRows; cr += 1) {
      const ny = (cr * stepR) / rows;
      for (let cc = 0; cc < coarseCols; cc += 1) {
        const nx = (cc * stepC) / cols;
        const wx = fbm(nx * 1.7 + t * 0.09, ny * 2.1 - t * 0.05);
        const wy = fbm(nx * 2.0 - t * 0.07 + 4.3, ny * 1.7 + t * 0.04 + 1.6);
        const cloud = fbm(nx * 2.15 + wx * 1.25, ny * 2.45 + wy * 1.1);
        const ridge = 1 - Math.abs(cloud * 2 - 1);
        const layered = cloud * 0.62 + ridge * 0.38;

        const norm = Math.max(0, Math.min(1, (layered - 0.36) / 0.36));
        const smooth = norm * norm * (3 - 2 * norm);
        const mountain = ny > 0.54 ? Math.pow((ny - 0.54) / 0.46, 1.35) * 0.36 : 0;
        const horizonBand = Math.exp(-Math.pow((ny - 0.28) * 3.4, 2)) * 0.14;
        const flank = 0.68 + 0.38 * Math.abs(nx - 0.5) * 2;

        coarse[cr * coarseCols + cc] = Math.max(
          0,
          Math.min(0.95, (smooth * 0.78 + mountain + horizonBand) * flank)
        );
      }
    }

    for (let r = 0; r < rows; r += 1) {
      const fr = r / stepR;
      const r0 = Math.floor(fr);
      const r1 = Math.min(coarseRows - 1, r0 + 1);
      const ty = fr - r0;
      const rowBase = r * cols;
      const cRow0 = r0 * coarseCols;
      const cRow1 = r1 * coarseCols;

      for (let c = 0; c < cols; c += 1) {
        const fc = c / stepC;
        const c0 = Math.floor(fc);
        const c1 = Math.min(coarseCols - 1, c0 + 1);
        const tx = fc - c0;
        const top = lerp(coarse[cRow0 + c0], coarse[cRow0 + c1], tx);
        const bot = lerp(coarse[cRow1 + c0], coarse[cRow1 + c1], tx);
        densityBuf[rowBase + c] = lerp(top, bot, ty);
      }
    }

    const aspect = charStep / rowStep;
    renderMobius(t, aspect);

    for (let i = 0; i < flock.length; i += 1) {
      const b = flock[i];
      const wrappedX = ((b.x0 + t * b.speed) % 1.24) - 0.12;
      const ny = b.y0 + Math.sin(t * 0.55 + b.phase) * b.amp;
      const flap = Math.sin(t * b.freq + b.phase);
      stampBird(wrappedX * cols, ny * rows, b.scale, flap, aspect);
    }

    const lightRows = new Array(rows);
    const midRows = new Array(rows);
    const darkRows = new Array(rows);
    const sculptRows = new Array(rows);

    for (let r = 0; r < rows; r += 1) {
      let lightStr = "";
      let midStr = "";
      let darkStr = "";
      let sculptStr = "";
      const rowBase = r * cols;

      for (let c = 0; c < cols; c += 1) {
        const idx = rowBase + c;
        const sc = sculptBuf[idx];

        if (sc > 0.16) {
          const si = Math.min(
            rampSculpt.length - 1,
            Math.floor(sc * rampSculpt.length)
          );
          sculptStr += rampSculpt[si];
          lightStr += " ";
          midStr += " ";
          darkStr += " ";
          continue;
        }

        sculptStr += " ";
        const d = densityBuf[idx];

        if (d < 0.16) {
          lightStr += " ";
          midStr += " ";
          darkStr += " ";
        } else if (d < 0.46) {
          const li = Math.min(
            rampLight.length - 1,
            Math.floor(((d - 0.16) / 0.3) * rampLight.length)
          );
          lightStr += rampLight[li];
          midStr += " ";
          darkStr += " ";
        } else if (d < 0.74) {
          const mi = Math.min(
            rampMid.length - 1,
            Math.floor(((d - 0.46) / 0.28) * rampMid.length)
          );
          lightStr += " ";
          midStr += rampMid[mi];
          darkStr += " ";
        } else {
          const di = Math.min(
            rampDark.length - 1,
            Math.floor(((d - 0.74) / 0.26) * rampDark.length)
          );
          lightStr += " ";
          midStr += " ";
          darkStr += rampDark[di];
        }
      }

      lightRows[r] = lightStr;
      midRows[r] = midStr;
      darkRows[r] = darkStr;
      sculptRows[r] = sculptStr;
    }

    ctx.fillStyle = "rgba(24, 24, 24, 0.26)";
    for (let r = 0; r < rows; r += 1) {
      ctx.fillText(lightRows[r], 0, r * rowStep + baseFontPx);
    }

    ctx.fillStyle = "rgba(14, 14, 14, 0.46)";
    for (let r = 0; r < rows; r += 1) {
      ctx.fillText(midRows[r], 0, r * rowStep + baseFontPx);
    }

    ctx.fillStyle = "rgba(6, 6, 6, 0.66)";
    for (let r = 0; r < rows; r += 1) {
      ctx.fillText(darkRows[r], 0, r * rowStep + baseFontPx);
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.88)";
    for (let r = 0; r < rows; r += 1) {
      ctx.fillText(sculptRows[r], 0, r * rowStep + baseFontPx);
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX / Math.max(window.innerWidth, 1);
    pointerY = event.clientY / Math.max(window.innerHeight, 1);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(resize);
  }
  resize();

  let lastDraw = 0;
  function tick(now) {
    if (!reducedMotion.matches && !document.hidden && now - lastDraw > 58) {
      lastDraw = now;
      phase += 0.048;
      drawFrame(phase);
    }
    window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);
})();
