(() => {
  "use strict";

  const root = document.documentElement;
  const toastEl = document.getElementById("toast");
  const themeLabelEl = document.getElementById("theme-label");
  const THEME_KEY = "devesh-editorial-theme";
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  // Year
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Theme (defaults to dark)
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeLabelEl) {
      themeLabelEl.textContent = theme === "light" ? "Charcoal" : "Ivory";
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }

  try {
    const saved = localStorage.getItem(THEME_KEY);
    applyTheme(saved === "light" ? "light" : "dark");
  } catch {
    applyTheme("dark");
  }

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
    showToast(next === "light" ? "Switched to Ivory mode" : "Switched to Charcoal mode");
  });

  // Scroll Progress Line
  const progressLine = document.getElementById("progress-line");
  function updateProgress() {
    if (!progressLine) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    progressLine.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Mobile Menu
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  menuToggle?.addEventListener("click", () => {
    if (!mobileMenu) return;
    const open = mobileMenu.hidden;
    mobileMenu.hidden = !open;
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (!mobileMenu || !menuToggle) return;
      mobileMenu.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Clipboard Copy
  async function copyText(text) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied: ${text}`);
    } catch {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      document.body.removeChild(helper);
      showToast(`Copied: ${text}`);
    }
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.getAttribute("data-copy")));
  });

  // Hero Dual-Portrait Switcher
  const heroPortraitImg = document.getElementById("hero-portrait-img");
  const heroPortraitSub = document.getElementById("hero-portrait-sub");
  const portraitDots = document.querySelectorAll(".p-dot");

  portraitDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const src = dot.getAttribute("data-src");
      const sub = dot.getAttribute("data-sub");
      const pos = dot.getAttribute("data-pos");
      if (heroPortraitImg && src) {
        heroPortraitImg.src = src;
        heroPortraitImg.classList.toggle("is-blazer", pos === "blazer");
      }
      if (heroPortraitSub && sub) {
        heroPortraitSub.textContent = sub;
      }
      portraitDots.forEach((d) => d.classList.toggle("is-active", d === dot));
    });
  });

  // Mailto Draft Composer
  const form = document.getElementById("contact-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const subject = String(data.get("subject") || "").trim();
    const message = String(data.get("message") || "").trim();
    const body = `Hi Devesh,\n\n${message}\n\nBest regards,\n${name}`;
    window.location.href = `mailto:mail.deveshsrivastava@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    showToast("Opening email draft...");
  });

  // Subtle 3D Card Tilt
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) {
    document.querySelectorAll(".tilt-3d").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty("--rx", `${(-py * 4.5).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(px * 4.5).toFixed(2)}deg`);
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      });
    });
  }

  // Interactive 3D Perspective Data Lattice & Constellation Background
  const canvas = document.getElementById("bg-3d");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    window.addEventListener(
      "pointermove",
      (e) => {
        targetMouseX = (e.clientX / Math.max(1, width) - 0.5) * 0.7;
        targetMouseY = (e.clientY / Math.max(1, height) - 0.5) * 0.7;
      },
      { passive: true }
    );

    // 3D Geodesic / Data Sphere Lattice + Floating 3D Cloud Nodes
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return { x: (x / len) * 230, y: (y / len) * 230, z: (z / len) * 230 };
    });

    const icosaEdges = [];
    for (let i = 0; i < rawVerts.length; i++) {
      for (let j = i + 1; j < rawVerts.length; j++) {
        const d = Math.hypot(
          rawVerts[i].x - rawVerts[j].x,
          rawVerts[i].y - rawVerts[j].y,
          rawVerts[i].z - rawVerts[j].z
        );
        if (d < 260) icosaEdges.push([i, j]);
      }
    }

    // Outer 3D particle ring / cloud nodes
    const particles = Array.from({ length: 72 }, (_, idx) => {
      const angle = (idx / 72) * Math.PI * 2 * 3;
      const radius = 260 + (idx % 5) * 85;
      const ySpread = ((idx * 37) % 520) - 260;
      return {
        x: Math.cos(angle) * radius,
        y: ySpread,
        z: Math.sin(angle) * radius,
        size: 1.3 + (idx % 3) * 0.65
      };
    });

    function rotatePoint(p, ax, ay) {
      // Rotate Y
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;

      // Rotate X
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      return { x: x1, y: y2, z: z2 };
    }

    function project(p, cx, cy, fov) {
      const depth = fov / Math.max(120, fov + p.z + 320);
      return {
        x: cx + p.x * depth,
        y: cy + p.y * depth,
        scale: depth,
        z: p.z
      };
    }

    let angleY = 0.25;
    let angleX = 0.18;

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      const isLight = root.getAttribute("data-theme") === "light";
      const goldRgb = isLight ? "154, 111, 29" : "217, 181, 108";
      const nodeRgb = isLight ? "30, 41, 59" : "226, 232, 240";

      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      const scrollShift = (window.scrollY || 0) * 0.0007;
      const ax = angleX + mouseY * 0.55 + scrollShift;
      const ay = angleY + mouseX * 0.75;

      const cx = width * 0.74;
      const cy = height * 0.44;
      const fov = 560;

      // Project 3D Icosahedron Lattice
      const projectedVerts = rawVerts.map((v) => project(rotatePoint(v, ax, ay), cx, cy, fov));

      ctx.lineWidth = 1;
      icosaEdges.forEach(([a, b]) => {
        const pa = projectedVerts[a];
        const pb = projectedVerts[b];
        const avgScale = (pa.scale + pb.scale) * 0.5;
        const alpha = Math.max(0.06, Math.min(0.32, avgScale * 0.32));
        ctx.strokeStyle = `rgba(${goldRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      projectedVerts.forEach((pv) => {
        const alpha = Math.max(0.2, Math.min(0.75, pv.scale * 0.75));
        ctx.fillStyle = `rgba(${goldRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pv.x, pv.y, 2.4 * pv.scale + 0.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Project 3D Cloud Particles across full viewport
      const cloudCx = width * 0.52;
      const cloudCy = height * 0.5;
      const projParticles = particles.map((p) => {
        const rp = rotatePoint(p, ax * 0.6, -ay * 0.45);
        return { ...project(rp, cloudCx, cloudCy, 640), size: p.size };
      });

      for (let i = 0; i < projParticles.length; i++) {
        const p1 = projParticles[i];
        const alpha = Math.max(0.08, Math.min(0.45, p1.scale * 0.45));
        ctx.fillStyle = `rgba(${nodeRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, p1.size * p1.scale, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < projParticles.length; j++) {
          const p2 = projParticles[j];
          const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
          if (dist < 115) {
            const lineAlpha = (1 - dist / 115) * 0.12;
            ctx.strokeStyle = `rgba(${goldRgb}, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      if (!reduceMotion) {
        angleY += 0.0022;
        angleX += 0.0008;
        requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();
  }

  // Scroll-spy & Reveal
  const navLinks = Array.from(document.querySelectorAll(".nav-item"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href") || ""))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === id));
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => navObs.observe(sec));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }
})();
