(() => {
  "use strict";

  const TOPOLOGY_DATA = {
    prod: {
      nodes: {
        ingest: { title: "Multi-Carrier Sources", sub: "Pub/Sub · GCS" },
        process: { title: "Dataflow & Composer", sub: "Beam · Airflow" },
        warehouse: { title: "BigQuery Warehouse", sub: "SQL · Integrity" },
        quality: { title: "Cloud Monitoring", sub: "Great Expectations" },
        recovery: { title: "Auto-Recovery Engine", sub: "Re-ingestion · SLA" }
      },
      details: {
        ingest: {
          badge: "STAGE 01 · INGESTION",
          stack: "Pub/Sub · Cloud Storage · Python",
          desc: "Ingesting production telecom feeds across distributed GCP projects for Bharti, MBNL, DIGI, DNB, and DTAC with deterministic pipeline triggers.",
          kpi: "5 Global Carriers"
        },
        process: {
          badge: "STAGE 02 · PROCESSING & ORCHESTRATION",
          stack: "Dataflow / Beam · Cloud Composer (Airflow)",
          desc: "Operating 500+ production pipelines and automating high-frequency operational workflows across Connection Factory, PMGCP, and Datalake.",
          kpi: "500+ Production Pipelines"
        },
        warehouse: {
          badge: "STAGE 03 · CURATED LAKEHOUSE",
          stack: "BigQuery · SQL · Analytics Alignment",
          desc: "Delivering curated, analytics-ready tables in collaboration with data scientists and analysts to guarantee end-to-end data integrity.",
          kpi: "End-to-End Integrity"
        },
        quality: {
          badge: "STAGE 04 · OBSERVABILITY",
          stack: "Great Expectations · Cloud Monitoring",
          desc: "Surfacing pipeline health metrics, schema drift, null anomalies, and freshness checks with proactive alerting before downstream impact.",
          kpi: "Proactive SLA Alerting"
        },
        recovery: {
          badge: "STAGE 05 · SELF-HEALING RECOVERY",
          stack: "Automated Re-ingestion · Re-aggregation",
          desc: "Restoring lost production data automatically through re-ingestion and re-aggregation, removing recurring manual intervention.",
          kpi: "Zero-Touch Recovery"
        }
      }
    },
    stream: {
      nodes: {
        ingest: { title: "Event Stream Ingest", sub: "Cloud Pub/Sub" },
        process: { title: "Real-Time Beam", sub: "Dataflow · Python" },
        warehouse: { title: "Curated BigQuery", sub: "Low-Latency Sink" },
        quality: { title: "Composer + Terraform", sub: "Airflow · IaC" },
        recovery: { title: "Quality & Recovery", sub: "Great Expectations" }
      },
      details: {
        ingest: {
          badge: "STREAM 01 · EVENT INGESTION",
          stack: "Cloud Pub/Sub · Python",
          desc: "Ingesting high-volume event streams into Pub/Sub topics designed for resilient, high-throughput streaming pipelines.",
          kpi: "High Event Throughput"
        },
        process: {
          badge: "STREAM 02 · REAL-TIME TRANSFORM",
          stack: "Dataflow / Apache Beam · Python",
          desc: "Processing streaming events in real time with Apache Beam on Dataflow, targeting sub-second end-to-end processing latency.",
          kpi: "Sub-Second Latency Target"
        },
        warehouse: {
          badge: "STREAM 03 · ANALYTICAL LANDING",
          stack: "BigQuery · SQL",
          desc: "Landing curated streaming records directly into BigQuery tables ready for real-time querying and validation.",
          kpi: "Curated BigQuery Sink"
        },
        quality: {
          badge: "STREAM 04 · ORCHESTRATION & IAC",
          stack: "Cloud Composer (Airflow) · Terraform",
          desc: "Orchestrating workflows via Cloud Composer (Airflow) while provisioning underlying GCP resources reproducibly with Terraform.",
          kpi: "Infrastructure as Code"
        },
        recovery: {
          badge: "STREAM 05 · OBSERVABILITY GATE",
          stack: "Great Expectations · Cloud Monitoring",
          desc: "Generalizing production recovery patterns into a reusable observability layer that validates data quality and triggers recovery.",
          kpi: "Automated Remediation"
        }
      }
    }
  };

  const root = document.documentElement;
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  let currentMode = "prod";
  let currentNode = "ingest";

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  // Year
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Theme (default to dark obsidian unless user saved light)
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("portfolio-theme-v2", theme);
    } catch {
      // Ignore storage failures
    }
  }

  try {
    const savedTheme = localStorage.getItem("portfolio-theme-v2");
    applyTheme(savedTheme === "light" ? "light" : "dark");
  } catch {
    applyTheme("dark");
  }

  function toggleTheme() {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
    showToast(`Switched to ${next} theme`);
  }

  document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);

  // Scroll Progress Bar
  const progressBar = document.getElementById("scroll-progress");
  function updateProgress() {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    progressBar.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Spotlight cursor tracking
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // Mobile Menu
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  mobileToggle?.addEventListener("click", () => {
    if (!mobileDrawer) return;
    const open = mobileDrawer.hidden;
    mobileDrawer.hidden = !open;
    mobileToggle.setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (!mobileDrawer || !mobileToggle) return;
      mobileDrawer.hidden = true;
      mobileToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Interactive Topology Console
  const modeButtons = document.querySelectorAll(".mode-btn");
  const topoNodes = document.querySelectorAll(".topo-node");
  const inspBadge = document.getElementById("insp-badge");
  const inspStack = document.getElementById("insp-stack");
  const inspDesc = document.getElementById("insp-desc");
  const inspKpi = document.getElementById("insp-kpi");

  function renderTopology() {
    const modeData = TOPOLOGY_DATA[currentMode];
    if (!modeData) return;

    const nodeOrder = ["ingest", "process", "warehouse", "quality", "recovery"];
    nodeOrder.forEach((key, idx) => {
      const tEl = document.getElementById(`node-${idx + 1}-title`);
      const sEl = document.getElementById(`node-${idx + 1}-sub`);
      if (tEl) tEl.textContent = modeData.nodes[key].title;
      if (sEl) sEl.textContent = modeData.nodes[key].sub;
    });

    topoNodes.forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-node") === currentNode);
    });

    const detail = modeData.details[currentNode];
    if (detail) {
      if (inspBadge) inspBadge.textContent = detail.badge;
      if (inspStack) inspStack.textContent = detail.stack;
      if (inspDesc) inspDesc.textContent = detail.desc;
      if (inspKpi) inspKpi.textContent = detail.kpi;
    }
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-mode");
      if (!mode || !TOPOLOGY_DATA[mode]) return;
      currentMode = mode;
      modeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderTopology();
    });
  });

  topoNodes.forEach((nodeBtn) => {
    nodeBtn.addEventListener("click", () => {
      const key = nodeBtn.getAttribute("data-node");
      if (!key) return;
      currentNode = key;
      renderTopology();
    });
  });

  renderTopology();

  // Experience Role Tabs
  const expTabs = document.querySelectorAll(".exp-tab");
  const panelDe = document.getElementById("exp-panel-de");
  const panelIntern = document.getElementById("exp-panel-intern");

  expTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const role = tab.getAttribute("data-role");
      expTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (panelDe && panelIntern) {
        panelDe.hidden = role !== "de";
        panelIntern.hidden = role !== "intern";
      }
    });
  });

  // Project View Tabs
  document.querySelectorAll(".project-card").forEach((card) => {
    const tabs = card.querySelectorAll(".proj-tab");
    const panels = card.querySelectorAll(".proj-panel");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const targetId = tab.getAttribute("data-target");
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        panels.forEach((p) => {
          p.hidden = p.id !== targetId;
        });
      });
    });
  });

  // Interactive Skill Filters + Inspector Note
  const filterPills = document.querySelectorAll(".filter-pill");
  const stackCards = document.querySelectorAll(".stack-card");
  const skillNoteEl = document.getElementById("skill-note");
  const techChips = document.querySelectorAll(".tech-chip");

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.getAttribute("data-filter") || "all";
      filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-selected", String(active));
      });
      stackCards.forEach((card) => {
        const cat = card.getAttribute("data-cat");
        card.classList.toggle("is-hidden", filter !== "all" && cat !== filter);
      });
    });
  });

  techChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      techChips.forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      const note = chip.getAttribute("data-note");
      if (skillNoteEl && note) skillNoteEl.textContent = note;
    });
  });

  // Copy to Clipboard
  async function copyText(text) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied: ${text}`);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      showToast(`Copied: ${text}`);
    }
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.getAttribute("data-copy")));
  });

  // Contact Form
  const contactForm = document.getElementById("contact-form");
  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const subject = String(data.get("subject") || "").trim();
    const message = String(data.get("message") || "").trim();
    const body = `Hi Devesh,\n\n${message}\n\nBest regards,\n${name}`;
    window.location.href = `mailto:mail.deveshsrivastava@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    showToast("Opening email draft...");
  });

  // Command Palette
  const cmdModal = document.getElementById("cmd-modal");
  const cmdInput = document.getElementById("cmd-input");
  const cmdItems = Array.from(document.querySelectorAll("#cmd-list li"));

  function filterCmd(q) {
    const query = q.trim().toLowerCase();
    cmdItems.forEach((li) => {
      li.hidden = query.length > 0 && !(li.textContent || "").toLowerCase().includes(query);
    });
  }

  function openCmd() {
    if (!cmdModal) return;
    cmdModal.hidden = false;
    if (cmdInput) {
      cmdInput.value = "";
      filterCmd("");
      setTimeout(() => cmdInput.focus(), 10);
    }
  }

  function closeCmd() {
    if (cmdModal) cmdModal.hidden = true;
  }

  document.getElementById("open-cmd-btn")?.addEventListener("click", openCmd);
  document.getElementById("close-cmd-btn")?.addEventListener("click", closeCmd);
  document.getElementById("cmd-backdrop")?.addEventListener("click", closeCmd);
  cmdInput?.addEventListener("input", (e) => filterCmd(e.target.value));

  cmdItems.forEach((li) => {
    li.querySelector("button")?.addEventListener("click", () => {
      const action = li.querySelector("button")?.getAttribute("data-action") || "";
      closeCmd();
      if (action.startsWith("scroll:")) {
        document.querySelector(action.slice(7))?.scrollIntoView({ behavior: "smooth" });
      } else if (action.startsWith("copy:")) {
        copyText(action.slice(5));
      } else if (action === "theme") {
        toggleTheme();
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cmdModal?.hidden ? openCmd() : closeCmd();
    } else if (e.key === "Escape" && cmdModal && !cmdModal.hidden) {
      closeCmd();
    }
  });

  // Scroll-spy & Reveal
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks.map((l) => document.querySelector(l.getAttribute("href") || "")).filter(Boolean);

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
      { threshold: 0.1 }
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
