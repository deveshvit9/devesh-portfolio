(() => {
  "use strict";

  const PIPELINE_STAGES = {
    ingest: {
      tag: "INGESTION LAYER",
      tools: "Pub/Sub · Cloud Storage · Python",
      text: "Delivering multi-carrier telecom telemetry for Bharti, MBNL, DIGI, DNB, and DTAC across distributed GCP projects with resilient event and file ingestion."
    },
    process: {
      tag: "PROCESSING & ORCHESTRATION",
      tools: "Dataflow / Apache Beam · Cloud Composer (Airflow)",
      text: "Operating 500+ production batch and streaming pipelines, automating high-frequency manual workflows across Connection Factory, PMGCP, and Datalake."
    },
    curate: {
      tag: "CURATED WAREHOUSE & QUALITY",
      tools: "BigQuery · Great Expectations · SQL",
      text: "Validating schema drift, null anomalies, and data freshness in collaboration with data scientists and analysts to guarantee end-to-end data integrity."
    },
    recover: {
      tag: "OBSERVABILITY & AUTO-RECOVERY",
      tools: "Cloud Monitoring · Automated Re-ingestion",
      text: "Designing self-healing re-ingestion and re-aggregation recovery systems and resolving complex GCP incidents to sustain multi-carrier SLAs."
    }
  };

  const root = document.documentElement;
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  // Footer year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Theme management
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem("portfolio-theme");
    } catch {
      saved = null;
    }
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
    } else {
      const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
      applyTheme(prefersLight ? "light" : "dark");
    }
  }

  function toggleTheme() {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
    showToast(`Switched to ${next} mode`);
  }

  initTheme();
  document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);

  // Mobile menu
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  function closeMobileDrawer() {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.hidden = true;
    mobileToggle.setAttribute("aria-expanded", "false");
  }

  mobileToggle?.addEventListener("click", () => {
    if (!mobileDrawer) return;
    const isOpen = !mobileDrawer.hidden;
    mobileDrawer.hidden = isOpen;
    mobileToggle.setAttribute("aria-expanded", String(!isOpen));
  });

  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", closeMobileDrawer);
  });

  // Hero interactive pipeline stage inspector
  const stageButtons = document.querySelectorAll(".stage-node");
  const stageTagEl = document.getElementById("stage-detail-tag");
  const stageToolsEl = document.getElementById("stage-detail-tools");
  const stageTextEl = document.getElementById("stage-detail-text");

  stageButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-stage");
      const info = key ? PIPELINE_STAGES[key] : null;
      if (!info) return;

      stageButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      if (stageTagEl) stageTagEl.textContent = info.tag;
      if (stageToolsEl) stageToolsEl.textContent = info.tools;
      if (stageTextEl) stageTextEl.textContent = info.text;
    });
  });

  // Skills filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const skillGroups = document.querySelectorAll(".skill-group");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      skillGroups.forEach((group) => {
        const category = group.getAttribute("data-category");
        const visible = filter === "all" || category === filter;
        group.classList.toggle("is-hidden", !visible);
      });
    });
  });

  // Copy to clipboard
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
    btn.addEventListener("click", () => {
      copyText(btn.getAttribute("data-copy"));
    });
  });

  // Contact form mailto composer
  const contactForm = document.getElementById("contact-form");
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();

    const body = `Hi Devesh,\n\n${message}\n\nBest regards,\n${name}`;
    const mailtoUrl = `mailto:mail.deveshsrivastava@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoUrl;
    showToast("Opening email draft...");
  });

  // Command palette
  const cmdModal = document.getElementById("cmd-modal");
  const cmdInput = document.getElementById("cmd-input");
  const cmdItems = Array.from(document.querySelectorAll("#cmd-list li"));

  function openCmd() {
    if (!cmdModal) return;
    cmdModal.hidden = false;
    if (cmdInput) {
      cmdInput.value = "";
      filterCmdItems("");
      setTimeout(() => cmdInput.focus(), 10);
    }
  }

  function closeCmd() {
    if (!cmdModal) return;
    cmdModal.hidden = true;
  }

  function filterCmdItems(query) {
    const q = query.trim().toLowerCase();
    cmdItems.forEach((li) => {
      const text = (li.textContent || "").toLowerCase();
      li.hidden = q.length > 0 && !text.includes(q);
    });
  }

  document.getElementById("open-cmd-btn")?.addEventListener("click", openCmd);
  document.getElementById("close-cmd-btn")?.addEventListener("click", closeCmd);
  document.getElementById("cmd-backdrop")?.addEventListener("click", closeCmd);

  cmdInput?.addEventListener("input", (e) => {
    filterCmdItems(e.target.value);
  });

  cmdItems.forEach((li) => {
    const btn = li.querySelector("button");
    btn?.addEventListener("click", () => {
      const action = btn.getAttribute("data-action") || "";
      closeCmd();
      if (action.startsWith("scroll:")) {
        const target = document.querySelector(action.slice(7));
        target?.scrollIntoView({ behavior: "smooth" });
      } else if (action.startsWith("copy:")) {
        copyText(action.slice(5));
      } else if (action === "theme") {
        toggleTheme();
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (cmdModal?.hidden) {
        openCmd();
      } else {
        closeCmd();
      }
    } else if (event.key === "Escape" && cmdModal && !cmdModal.hidden) {
      closeCmd();
    }
  });

  // Scroll-spy for top nav
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const revealEls = document.querySelectorAll(".reveal");
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }
})();
