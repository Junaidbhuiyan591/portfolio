/* ============================================================
   Junaid Bhuiyan — Portfolio interactions
   live monitor · AI assistant · command palette · animations
   ============================================================ */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const themeToggle = $("#themeToggle");
  const safeGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const storedTheme = safeGet("jb-theme");
  if (storedTheme) root.setAttribute("data-theme", storedTheme);

  function syncThemeMeta() {
    const light = root.getAttribute("data-theme") === "light";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", light ? "#f4f7fc" : "#070b12");
  }
  syncThemeMeta();

  themeToggle?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    safeSet("jb-theme", next);
    syncThemeMeta();
    if (window.__netInit) window.__netInit();
  });

  /* ---------- Navbar ---------- */
  const nav = $("#nav");
  const scrollProgress = $("#scrollProgress");
  const toTop = $("#toTop");
  const hamburger = $("#hamburger");
  const navLinks = $("#navLinks");

  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    nav?.classList.toggle("scrolled", y > 24);
    if (scrollProgress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
    toTop?.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  hamburger?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
  });
  $$(".nav-link").forEach((a) =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
    })
  );

  toTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* active nav highlight */
  const sections = $$("main section[id]");
  const navMap = new Map($$(".nav-link").map((a) => [a.getAttribute("href").slice(1), a]));
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          navMap.forEach((a) => a.classList.remove("active"));
          const link = navMap.get(e.target.id);
          if (link) link.classList.add("active");
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
  );
  sections.forEach((s) => navObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealObserver.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 60 + "ms";
    revealObserver.observe(el);
  });

  /* ---------- Animated counters ---------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count || "0");
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    const dur = 1400;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(tick);
  }
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animateCount(e.target);
          countObserver.unobserve(e.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => countObserver.observe(el));

  /* ---------- Skill bars ---------- */
  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const bar = e.target;
          bar.style.width = (bar.dataset.bar || 0) + "%";
          barObserver.unobserve(bar);
        }
      });
    },
    { threshold: 0.4 }
  );
  $$("[data-bar]").forEach((bar) => barObserver.observe(bar));

  /* ---------- Typing effect ---------- */
  const typedEl = $("#typed");
  const roles = [
    "Network & IT Executive",
    "Network Security Specialist",
    "Surveillance Systems Engineer",
    "Python Automation Builder",
  ];
  if (typedEl && !reduceMotion) {
    let roleIdx = 0, charIdx = 0, deleting = false;
    (function type() {
      const current = roles[roleIdx];
      if (!deleting) {
        typedEl.textContent = current.slice(0, ++charIdx);
        if (charIdx === current.length) {
          deleting = true;
          return setTimeout(type, 1600);
        }
      } else {
        typedEl.textContent = current.slice(0, --charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
        }
      }
      setTimeout(type, deleting ? 45 : 85);
    })();
  } else if (typedEl) {
    typedEl.textContent = roles[0];
  }

  /* ---------- Hero canvas network ---------- */
  (function networkCanvas() {
    const canvas = $("#netCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const hero = canvas.closest(".hero");
    const REACH = 210; // how far the pointer connects to dots
    const mouse = { x: 0, y: 0, on: false, power: 0 };
    let W = 0, H = 0, particles = [], raf = null, visible = true;

    function accent() {
      return root.getAttribute("data-theme") === "light"
        ? "8,145,178"
        : "34,211,238";
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
    }

    function init() {
      const count = Math.min(160, Math.floor((W * H) / 12000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.7,
      }));
      if (reduceMotion) draw();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const col = accent();
      // fade the pointer links in and out smoothly
      mouse.power += ((mouse.on ? 1 : 0) - mouse.power) * 0.12;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
        }
        if (mouse.power > 0.01) {
          const mx = mouse.x - p.x, my = mouse.y - p.y;
          const md = Math.hypot(mx, my);
          if (md < REACH) {
            if (md > 70) { // pull gently, but keep a gap around the pointer
              p.x += (mx / md) * 0.5 * mouse.power;
              p.y += (my / md) * 0.5 * mouse.power;
            }
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${col},${(1 - md / REACH) * 0.85 * mouse.power})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col},0.6)`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${col},${(1 - dist / 130) * 0.3})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      if (mouse.power > 0.01) {
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col},${mouse.power})`;
        ctx.fill();
      }
    }

    function loop() {
      raf = null;
      if (!visible) return;
      draw();
      raf = requestAnimationFrame(loop);
    }

    function start() {
      resize();
      if (!reduceMotion) {
        if (raf) cancelAnimationFrame(raf);
        loop();
      }
    }

    if (hero && !reduceMotion) {
      hero.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
        mouse.on = true;
      });
      hero.addEventListener("pointerleave", () => { mouse.on = false; });
      // pause drawing while the hero is off screen
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([en]) => {
          visible = en.isIntersecting;
          if (!visible) mouse.on = false;
          else if (!raf) loop();
        }).observe(hero);
      }
    }

    window.__netInit = start;
    start();
    let rt;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(start, 200);
    });
  })();

  /* ---------- Hero card tilt ---------- */
  (function heroTilt() {
    const card = $(".hero-card");
    if (!card || reduceMotion) return;
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transition = "opacity 0.7s ease, transform 0.15s ease-out";
      card.style.transform = `perspective(1000px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transition = "";
      card.style.transform = "";
    });
  })();

  /* ---------- Live network monitor ---------- */
  (function monitor() {
    const elUptime = $("#mUptime");
    const elLatency = $("#mLatency");
    const elDevices = $("#mDevices");
    const elThroughput = $("#mThroughput");
    const logEl = $("#monLog");
    const spark = $("#sparkline");
    if (!elUptime || !spark) return;
    const sctx = spark.getContext("2d");

    const history = Array.from({ length: 40 }, () => 150 + Math.random() * 80);
    const logs = [
      { t: "info", m: "Health probe completed — all interfaces reachable" },
      { t: "ok", m: "Config backup saved on RouterOS (versioned)" },
      { t: "ok", m: "GRE tunnel branch-01 → head-office: established" },
      { t: "warn", m: "Camera cluster A throughput above 85% threshold" },
      { t: "ok", m: "VLAN 20 isolation verified — no cross-talk" },
      { t: "info", m: "Scheduled restart window checked — none due" },
      { t: "ok", m: "NVR HDD health 98% — no playback faults" },
      { t: "ok", m: "Firewall rule audit passed" },
      { t: "warn", m: "Latency spike on WAN2 — failover armed" },
      { t: "info", m: "DHCP lease table synced (48 leases)" },
      { t: "ok", m: "Port security: unused ports locked down" },
    ];

    function flash(el) {
      el.classList.add("flash");
      setTimeout(() => el.classList.remove("flash"), 500);
    }

    function drawSpark() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = spark.clientWidth, h = spark.clientHeight;
      spark.width = w * dpr;
      spark.height = h * dpr;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.clearRect(0, 0, w, h);

      const max = Math.max(...history) * 1.15;
      const min = Math.min(...history) * 0.85;
      const pad = 4;
      const stepX = (w - pad * 2) / (history.length - 1);
      const y = (v) => h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2);

      const light = root.getAttribute("data-theme") === "light";
      const c1 = light ? "8,145,178" : "34,211,238";
      const c2 = light ? "79,70,229" : "99,102,241";

      // area
      sctx.beginPath();
      sctx.moveTo(pad, h - pad);
      history.forEach((v, i) => sctx.lineTo(pad + i * stepX, y(v)));
      sctx.lineTo(w - pad, h - pad);
      sctx.closePath();
      const grad = sctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, `rgba(${c1},0.28)`);
      grad.addColorStop(1, `rgba(${c1},0)`);
      sctx.fillStyle = grad;
      sctx.fill();

      // line
      sctx.beginPath();
      history.forEach((v, i) => {
        const px = pad + i * stepX, py = y(v);
        if (i === 0) sctx.moveTo(px, py);
        else sctx.lineTo(px, py);
      });
      const lineGrad = sctx.createLinearGradient(0, 0, w, 0);
      lineGrad.addColorStop(0, `rgb(${c1})`);
      lineGrad.addColorStop(1, `rgb(${c2})`);
      sctx.strokeStyle = lineGrad;
      sctx.lineWidth = 2;
      sctx.lineJoin = "round";
      sctx.stroke();

      // last point
      const lastX = pad + (history.length - 1) * stepX;
      const lastY = y(history[history.length - 1]);
      sctx.beginPath();
      sctx.arc(lastX, lastY, 3, 0, Math.PI * 2);
      sctx.fillStyle = `rgb(${c1})`;
      sctx.shadowColor = `rgba(${c1},0.9)`;
      sctx.shadowBlur = 8;
      sctx.fill();
      sctx.shadowBlur = 0;
    }

    let tick = 0;
    function update() {
      tick++;
      const latency = Math.round(8 + Math.random() * 14);
      const online = 41 + Math.round(Math.random() * 4);
      const tp = Math.round(120 + Math.random() * 160);
      const uptime = (99.9 + Math.random() * 0.09).toFixed(2);

      elLatency.textContent = latency + " ms";
      elDevices.textContent = online + "/45";
      elThroughput.textContent = tp + " Mbps";
      elUptime.textContent = uptime + "%";
      flash(elLatency); flash(elThroughput);

      history.push(tp);
      history.shift();
      drawSpark();

      if (tick % 2 === 0) addLog();
    }

    let logIdx = 0;
    function addLog() {
      const item = logs[logIdx % logs.length];
      logIdx++;
      const now = new Date();
      const time = now.toTimeString().slice(0, 8);
      const line = document.createElement("div");
      line.className = "log-line";
      line.innerHTML = `<span class="log-time">[${time}]</span> <span class="log-${item.t}">${item.m}</span>`;
      logEl.appendChild(line);
      while (logEl.children.length > 6) logEl.removeChild(logEl.firstChild);
    }

    // seed a couple of log lines
    addLog();
    setTimeout(addLog, 500);
    drawSpark();
    update();
    setInterval(update, 2200);
    let srt;
    window.addEventListener("resize", () => {
      clearTimeout(srt);
      srt = setTimeout(drawSpark, 150);
    });
    window.addEventListener("jb-theme", drawSpark);
  })();

  /* ---------- Smart IT operations center ---------- */
  (function opsCenter() {
    const grid = $(".ops-grid");
    const logEl = $("#opsLog");
    if (!grid || !logEl) return;

    const modules = $$("[data-ops]", grid).map((el) => ({
      el,
      key: el.getAttribute("data-ops"),
      title: $(".ops-mod-title h3", el)?.textContent || "Workflow",
      toggle: $(".switch input", el),
      status: $("[data-status]", el),
      runBtn: $("[data-run]", el),
      running: false,
    }));

    const coverageEl = $("#opsCoverage");
    const ringEl = $("#opsRing");
    const tasksEl = $("#opsTasks");
    const hoursEl = $("#opsHours");
    const alertsEl = $("#opsAlerts");
    const runAllBtn = $("#opsRun");
    const CIRC = 2 * Math.PI * 52;

    let tasks = 27;
    let alerts = 5;

    const messages = {
      cctv: [
        "24/24 cameras online — recording verified",
        "Camera cluster A storage healthy at 98%",
        "Playback test passed on NVR-02",
      ],
      network: [
        "All links stable — avg latency 12 ms",
        "Load balancing balanced across WAN1/WAN2",
        "Switch port audit complete — no errors",
      ],
      server: [
        "Server backup verified — 6/6 healthy",
        "ERP service responding in 240 ms",
        "Disk space normal on all volumes",
      ],
      attendance: [
        "Biometric devices synced — 3/3 online",
        "Attendance data reconciled for today",
        "Month-to-date report prepared",
      ],
      stock: [
        "Asset ledger reconciled — 214 items",
        "3 low-stock items flagged for reorder",
        "Issue/receive records balanced",
      ],
      access: [
        "Access audit complete — 128 accounts",
        "2 passwords flagged for rotation",
        "Admin privileges reviewed",
      ],
      report: [
        "Employee workflow data collected",
        "Monthly IT report generated",
        "96% of tasks closed on time",
      ],
      support: [
        "Branch diagnostics complete — 4/4 reachable",
        "Remote session resolved a connectivity issue",
        "1 ticket escalated with logs",
      ],
    };

    function timeNow() {
      return new Date().toTimeString().slice(0, 8);
    }

    function addLog(text, type) {
      const line = document.createElement("div");
      line.className = "ops-log-line " + (type || "ok");
      const stamp = document.createElement("span");
      stamp.className = "ops-log-time";
      stamp.textContent = "[" + timeNow() + "]";
      const msg = document.createElement("span");
      msg.textContent = text;
      line.append(stamp, msg);
      logEl.appendChild(line);
      while (logEl.children.length > 8) logEl.removeChild(logEl.firstChild);
      logEl.scrollTop = logEl.scrollHeight;
    }

    function enabledModules() {
      return modules.filter((m) => m.toggle && m.toggle.checked);
    }

    function updateCoverage() {
      const total = modules.length || 1;
      const pct = Math.round((enabledModules().length / total) * 100);
      if (coverageEl) coverageEl.textContent = pct + "%";
      if (ringEl) ringEl.style.strokeDashoffset = String(CIRC * (1 - pct / 100));
      if (runAllBtn) runAllBtn.disabled = enabledModules().length === 0;
    }

    function bumpStats() {
      tasks++;
      if (tasksEl) tasksEl.textContent = String(tasks);
      if (hoursEl) hoursEl.textContent = (tasks * 0.24).toFixed(1) + "h";
    }

    function bumpAlert() {
      alerts++;
      if (alertsEl) alertsEl.textContent = String(alerts);
    }

    function setStatus(mod, text, cls) {
      if (!mod.status) return;
      mod.status.textContent = text;
      mod.status.className = "ops-status " + cls;
    }

    function runModule(mod, opts) {
      opts = opts || {};
      if (!mod.toggle || !mod.toggle.checked || mod.running) return Promise.resolve();
      mod.running = true;
      mod.el.classList.add("running");
      setStatus(mod, "running…", "run");
      if (mod.runBtn) mod.runBtn.disabled = true;

      const delay = reduceMotion ? 30 : opts.fast ? 450 : 700 + Math.random() * 600;
      return new Promise((resolve) => {
        setTimeout(() => {
          mod.running = false;
          mod.el.classList.remove("running");
          mod.el.classList.add("flash");
          setTimeout(() => mod.el.classList.remove("flash"), 700);
          if (mod.runBtn) mod.runBtn.disabled = false;

          const pool = messages[mod.key] || ["Workflow completed successfully"];
          const msg = pool[Math.floor(Math.random() * pool.length)];
          setStatus(mod, mod.toggle.checked ? "completed just now" : "paused by admin", mod.toggle.checked ? "ok" : "idle");

          if (!opts.silent) {
            addLog(mod.title + ": " + msg, "ok");
            bumpStats();
          }
          resolve();
        }, delay);
      });
    }

    modules.forEach((mod) => {
      if (!mod.toggle) return;
      mod.toggle.addEventListener("change", () => {
        mod.el.classList.toggle("off", !mod.toggle.checked);
        if (mod.toggle.checked) {
          setStatus(mod, "automation resumed", "ok");
          addLog(mod.title + ": automation enabled", "info");
        } else {
          setStatus(mod, "paused by admin", "idle");
          addLog(mod.title + ": automation paused", "warn");
        }
        updateCoverage();
      });
      mod.runBtn?.addEventListener("click", () => runModule(mod));
    });

    let sweeping = false;
    runAllBtn?.addEventListener("click", async () => {
      if (sweeping) return;
      const active = enabledModules();
      if (!active.length) return;

      sweeping = true;
      runAllBtn.disabled = true;
      const original = runAllBtn.innerHTML;
      runAllBtn.innerHTML =
        '<svg class="spin" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.2-8.6"/></svg> Running…';
      addLog("Manual sweep started — " + active.length + " workflows queued", "info");

      for (const mod of active) {
        await runModule(mod, { fast: true });
      }

      if (Math.random() < 0.5) {
        bumpAlert();
        addLog("Early warning: camera cluster load above threshold", "warn");
      } else {
        addLog("Sweep complete — all systems healthy", "ok");
      }

      runAllBtn.innerHTML = original;
      runAllBtn.disabled = false;
      sweeping = false;
    });

    // background automation: one workflow per tick
    let idx = 0;
    if (!reduceMotion) {
      setInterval(() => {
        const active = enabledModules();
        if (!active.length) return;
        const mod = active[idx++ % active.length];
        runModule(mod, { silent: true });

        if (Math.random() < 0.45) {
          const pool = messages[mod.key] || [];
          if (!pool.length) return;
          const isWarn = Math.random() < 0.18;
          addLog(mod.title + ": " + pool[Math.floor(Math.random() * pool.length)], isWarn ? "warn" : "ok");
          if (isWarn) bumpAlert();
          bumpStats();
        }
      }, 7000);
    }

    updateCoverage();
    addLog("Ops center online — " + modules.length + " workflows armed", "info");
    addLog("CCTV & NVR health check passed — 24/24 online", "ok");
    addLog("Network links stable — avg latency 12 ms", "ok");
  })();

  /* ---------- Auto terminal (Python automation demo) ---------- */
  (function autoTerminal() {
    const term = $("#autoTerm");
    const fileEl = $("#autoTermFile");
    if (!term) return;

    const scripts = [
      {
        file: "router_backup.py",
        lines: [
          { t: "$ python router_backup.py", c: "cmd" },
          { t: "[✓] connected to 192.168.88.1 (RouterOS)", c: "info" },
          { t: "[✓] backup saved → backups/2026-12-03.rsc", c: "ok" },
          { t: "[✓] health check: all interfaces up", c: "ok" },
        ],
      },
      {
        file: "health_check.py",
        lines: [
          { t: "$ python health_check.py --all", c: "cmd" },
          { t: "[✓] 4/4 branches reachable", c: "ok" },
          { t: "[✓] avg latency 12ms · loss 0%", c: "ok" },
          { t: "[✓] alerting armed on WAN2", c: "info" },
        ],
      },
      {
        file: "nvr_alert.py",
        lines: [
          { t: "$ python nvr_alert.py --watch", c: "cmd" },
          { t: "[✓] NVR HDD health 98%", c: "ok" },
          { t: "[✓] playback faults: none", c: "ok" },
          { t: "[✓] email report sent", c: "info" },
        ],
      },
    ];

    const cursor = document.createElement("span");
    cursor.className = "term-cursor";
    cursor.setAttribute("aria-hidden", "true");

    if (reduceMotion) {
      if (fileEl) fileEl.textContent = scripts[0].file;
      scripts[0].lines.forEach((ln) => {
        const p = document.createElement("p");
        p.className = "term-line " + ln.c;
        p.textContent = ln.t;
        term.appendChild(p);
      });
      term.appendChild(cursor);
      return;
    }

    let sIdx = 0, lineIdx = 0, charIdx = 0, currentLine = null;

    function nextScript() {
      sIdx = (sIdx + 1) % scripts.length;
      start();
    }

    function start() {
      const script = scripts[sIdx];
      if (fileEl) fileEl.textContent = script.file;
      term.innerHTML = "";
      term.appendChild(cursor);
      lineIdx = 0;
      charIdx = 0;
      typeLine();
    }

    function typeLine() {
      const script = scripts[sIdx];
      if (lineIdx >= script.lines.length) {
        setTimeout(nextScript, 2400);
        return;
      }
      const item = script.lines[lineIdx];
      currentLine = document.createElement("p");
      currentLine.className = "term-line " + item.c;
      term.insertBefore(currentLine, cursor);
      charIdx = 0;
      typeChar(item);
    }

    function typeChar(item) {
      charIdx++;
      currentLine.textContent = item.t.slice(0, charIdx);
      if (charIdx < item.t.length) {
        setTimeout(() => typeChar(item), item.c === "cmd" ? 34 : 9);
      } else {
        lineIdx++;
        setTimeout(typeLine, 260);
      }
    }

    // only start typing when the card is visible (saves CPU)
    let started = false;
    const startObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !started) {
            started = true;
            start();
            startObs.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    const card = term.closest(".visual-card");
    startObs.observe(card || term);
  })();

  /* ---------- Operations hub (tabbed control room) ---------- */
  (function operationsHub() {
    const hub = $("#operations");
    if (!hub) return;
    const tabs = $$("[data-hub-tab]", hub);
    const panels = $$("[data-hub-panel]", hub);
    if (!tabs.length || !panels.length) return;

    const names = tabs.map((t) => t.dataset.hubTab);
    let current = names[0];
    const bar = $(".hub-bar", hub);

    function activate(name, opts) {
      if (!names.includes(name)) name = names[0];
      current = name;
      tabs.forEach((tab) => {
        const on = tab.dataset.hubTab === name;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
      });
      panels.forEach((panel) => {
        const on = panel.dataset.hubPanel === name;
        panel.classList.toggle("is-active", on);
        panel.hidden = !on;
        if (on) {
          $$(".reveal", panel).forEach((el) => {
            if (!el.classList.contains("in")) revealObserver.observe(el);
          });
        }
      });
      // the live monitor sizes its canvas from the visible panel width
      setTimeout(() => window.dispatchEvent(new Event("resize")), 40);
      if (!opts?.silent) {
        try { history.replaceState(null, "", "#" + name); } catch (e) {}
      }
    }

    function scrollToBar() {
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h"), 10) || 72;
      const top = hub.offsetTop + (bar ? bar.offsetTop : 0) - navH - 12;
      const far = Math.abs(window.scrollY - top) > window.innerHeight * 1.2;
      if (reduceMotion || far) {
        // bypass the global smooth-scroll CSS for long jumps
        const docEl = document.documentElement;
        const prev = docEl.style.scrollBehavior;
        docEl.style.scrollBehavior = "auto";
        window.scrollTo(0, top);
        docEl.style.scrollBehavior = prev;
      } else {
        window.scrollTo({ top, behavior: "smooth" });
      }
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => {
        activate(tab.dataset.hubTab);
        scrollToBar();
      });
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const next = e.key === "ArrowRight" ? (i + 1) % tabs.length : (i - 1 + tabs.length) % tabs.length;
        activate(tabs[next].dataset.hubTab);
        tabs[next].focus();
      });
    });

    document.addEventListener("jb-hub", (e) => {
      activate(e.detail);
      scrollToBar();
    });

    function fromHash() {
      const h = location.hash.replace("#", "");
      if (!names.includes(h)) return;
      activate(h, { silent: true });
      setTimeout(scrollToBar, 0);
    }

    activate("automation", { silent: true });
    fromHash();
    window.addEventListener("hashchange", fromHash);
  })();

  /* ---------- Footer shortcuts ---------- */
  $("#footerAssistant")?.addEventListener("click", () => $("#assistantFab")?.click());
  $("#footerPalette")?.addEventListener("click", () =>
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true })));

  /* ---------- AI assistant ---------- */
  (function assistant() {
    const fab = $("#assistantFab");
    const panel = $("#assistant");
    const closeBtn = $("#assistantClose");
    const body = $("#assistantBody");
    const form = $("#assistantForm");
    const input = $("#assistantText");
    const chips = $("#assistantChips");
    if (!panel) return;

    const KB = [
      {
        keys: ["skill", "skills", "good at", "expert", "technolog", "stack", "know"],
        reply:
          "<b>Core skills:</b> MikroTik RouterOS &amp; Cisco routing, VLAN &amp; switching, VPN/GRE tunnels, firewall &amp; network security (Nmap, Wireshark), Windows Server &amp; NAS, Asterisk/FreePBX telephony, IP surveillance (NVR/DVR, PoE, AI analytics), <b>Python automation</b>, plus IT operations — CCTV/NVR, server &amp; ERP support, attendance/biometric systems, stock &amp; asset management, access/password audits and remote branch support. Scroll to <b>Skills</b> for the full breakdown.",
      },
      {
        keys: ["responsib", "duties", "daily", "operations", "operations section", "ops", "ops center", "attendance", "stock", "inventory", "erp", "biometric", "password", "reporting", "asset"],
        reply:
          "In his current role at Fu Infotech he owns 15+ responsibilities: <b>CCTV/NVR &amp; AI surveillance</b>, network/MikroTik/managed-switch monitoring, server/backup/ERP management, IT device &amp; password/access control, remote + onsite branch support, attendance/biometric systems, employee workflow reporting, IT stock &amp; asset management and technical problem solving. Open the <b>Operations</b> section and switch to the <b>IT Ops Center</b> tab to see them as automated workflows.",
      },
      {
        keys: ["experience", "work", "job", "company", "career", "worked", "fu info"],
        reply:
          "He works as a <b>Network &amp; IT Executive at Fu Info Tech Ltd.</b> (Dhaka) — <b>May 2024 to present</b>. He handles VLAN segmentation, IP surveillance &amp; NVR/DVR, MikroTik/Cisco load balancing, Windows Server/RDP/NAS, threat mitigation, ERP reporting, Asterisk/FreePBX telephony, attendance/biometric systems, IT stock &amp; asset management and remote/onsite branch support — across multiple client sites.",
      },
      {
        keys: ["project", "projects", "portfolio", "built", "deployed"],
        reply:
          "Key projects include: <b>Multi-Branch VLAN Segmentation</b>, <b>AI-Powered IP Surveillance</b>, <b>Site-to-Site VPN &amp; GRE Tunnels</b>, <b>Enterprise VoIP on Asterisk/FreePBX</b>, and two <b>automation</b> projects — network health/config backup scripts and NVR HDD/playback alerting. Check the <b>Projects</b> section.",
      },
      {
        keys: ["automation", "automation lab", "automate", "script", "python", "cron", "backup"],
        reply:
          "Automation is a big part of his work: <b>scheduled config backups</b>, <b>scheduled restarts</b>, <b>network health scripts</b>, an <b>open router agent</b>, <b>automated Gmail alerts</b> for NVR HDD/playback issues, plus an <b>IT Ops Center</b> that automates CCTV/NVR health, network links, server/ERP backup, attendance sync, stock alerts, access audits, workflow reports and branch support. Open the <b>Operations</b> section and switch between the <b>Automation Lab</b> and <b>IT Ops Center</b> tabs.",
      },
      {
        keys: ["contact", "email", "phone", "call", "reach", "hire", "available", "hiring"],
        reply:
          "You can reach him at <b>junaidhossain591@gmail.com</b> or <b>+880 1720-470056</b>. He's based in Gazipur, Dhaka and is <b>open to Network Engineering / IT Infrastructure / Security roles</b> and freelance work. Use the <b>Contact</b> section to send a message.",
      },
      {
        keys: ["education", "study", "degree", "diploma", "ssc", "school", "gpa", "university"],
        reply:
          "Education: <b>Diploma in Engineering — Computer</b> from CTT (BTEB), 2023, GPA <b>3.76/4.00</b>; and <b>SSC — Business</b> from Tumilia Boys' High School, 2019, GPA <b>3.61/5.00</b>.",
      },
      {
        keys: ["certification", "certificate", "certified", "ccna", "mikrotik", "cybersecurity", "course"],
        reply:
          "Certifications: <b>MikroTik RouterOS</b> (certified, practical experience), <b>Cisco CCNA</b> (in progress — hands-on labs), and <b>Introduction to Cybersecurity</b>.",
      },
      {
        keys: ["location", "where", "based", "live", "city", "address", "gazipur", "dhaka"],
        reply:
          "He's based in <b>Tumilia, Kaligonj, Gazipur, Dhaka, Bangladesh</b> — and works across client sites in and around Dhaka.",
      },
      {
        keys: ["language", "bengali", "english", "speak"],
        reply:
          "Languages: <b>Bengali</b> (native) and <b>English</b> (intermediate).",
      },
      {
        keys: ["cv", "resume", "download", "pdf"],
        reply:
          'You can download his CV here: <a href="assets/Junaid_Bhuiyan_CV.pdf" download style="color:inherit;text-decoration:underline"><b>Junaid_Bhuiyan_CV.pdf</b></a>. It also opens from the "Download CV" buttons.',
      },
      {
        keys: ["hello", "hi", "hey", "salam", "assalam", "greetings", "yo"],
        reply:
          "Hey there! 👋 I'm Junaid's AI assistant. Ask me about his <b>skills</b>, <b>experience</b>, <b>projects</b>, <b>automation</b> work, <b>education</b>, or how to <b>contact</b> him.",
      },
      {
        keys: ["thanks", "thank", "great", "awesome", "nice", "cool"],
        reply: "You're welcome! 😊 Feel free to explore the portfolio or drop Junaid a message in the Contact section.",
      },
      {
        keys: ["who", "about", "yourself", "junaid", "bio", "introduce"],
        reply:
          "<b>Junaid Bhuiyan</b> is a Network &amp; IT Executive with 2+ years of experience in enterprise networking, network security and IP surveillance. He designs secure, automated infrastructure — MikroTik/Cisco, VLAN/VPN, firewalls, NVR systems and Python automation.",
      },
    ];

    const fallbacks = [
      "I'm not totally sure about that one. Try asking about <b>skills</b>, <b>experience</b>, <b>projects</b>, <b>automation</b>, <b>education</b>, or <b>contact</b>.",
      "Good question! I focus on Junaid's professional profile. You can ask about his <b>skills</b>, <b>experience</b>, <b>certifications</b>, or how to <b>reach him</b>.",
    ];

    function replyFor(text) {
      const q = text.toLowerCase();
      let best = null, bestScore = 0;
      for (const item of KB) {
        let score = 0;
        for (const k of item.keys) if (q.includes(k)) score += k.length;
        if (score > bestScore) {
          bestScore = score;
          best = item;
        }
      }
      if (best && bestScore > 0) return best.reply;
      return fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }

    function scrollBody() {
      body.scrollTop = body.scrollHeight;
    }

    function addMsg(html, who) {
      const wrap = document.createElement("div");
      wrap.className = "msg " + who;
      const p = document.createElement("p");
      if (who === "user") p.textContent = html;
      else p.innerHTML = html;
      wrap.appendChild(p);
      body.appendChild(wrap);
      scrollBody();
      return wrap;
    }

    function showTyping() {
      const wrap = document.createElement("div");
      wrap.className = "msg bot";
      wrap.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';
      body.appendChild(wrap);
      scrollBody();
      return wrap;
    }

    let busy = false;
    function respond(text) {
      if (busy) return;
      busy = true;
      addMsg(text, "user");
      const typing = showTyping();
      const delay = reduceMotion ? 120 : 550 + Math.random() * 500;
      setTimeout(() => {
        typing.remove();
        addMsg(replyFor(text), "bot");
        busy = false;
      }, delay);
    }

    function open() {
      panel.classList.add("open");
      panel.setAttribute("aria-hidden", "false");
      fab.style.opacity = "0";
      fab.style.pointerEvents = "none";
      setTimeout(() => input.focus(), 250);
    }
    function close() {
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
      fab.style.opacity = "";
      fab.style.pointerEvents = "";
    }

    fab?.addEventListener("click", open);
    closeBtn?.addEventListener("click", close);
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      respond(text);
    });
    chips?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-q]");
      if (!btn) return;
      respond(btn.dataset.q);
    });
  })();

  /* ---------- Command palette ---------- */
  (function commandPalette() {
    const palette = $("#palette");
    const input = $("#paletteInput");
    const list = $("#paletteList");
    if (!palette) return;

    const icon = (d) =>
      `<span class="pi-ico"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`;

    const commands = [
      { label: "Go to Home", hint: "section", ico: icon('<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>'), run: () => go("#home") },
      { label: "Go to About", hint: "section", ico: icon('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'), run: () => go("#about") },
      { label: "Go to Skills", hint: "section", ico: icon('<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>'), run: () => go("#skills") },
      { label: "Go to Experience", hint: "section", ico: icon('<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'), run: () => go("#experience") },
      { label: "Go to Projects", hint: "section", ico: icon('<path d="M3 7h18v13H3zM8 7V4h8v3"/>'), run: () => go("#projects") },
      { label: "Go to Credentials", hint: "section", ico: icon('<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>'), run: () => go("#credentials") },
      { label: "Go to Visuals", hint: "section", ico: icon('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), run: () => go("#capabilities") },
      { label: "Open Automation Lab", hint: "demo", ico: icon('<path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/>'), run: () => { document.dispatchEvent(new CustomEvent("jb-hub", { detail: "automation" })); } },
      { label: "Open IT Ops Center", hint: "demo", ico: icon('<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/>'), run: () => { document.dispatchEvent(new CustomEvent("jb-hub", { detail: "ops" })); } },
      { label: "Go to Contact", hint: "section", ico: icon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'), run: () => go("#contact") },
      { label: "Download CV", hint: "action", ico: icon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>'), run: () => window.open("assets/Junaid_Bhuiyan_CV.pdf", "_blank") },
      { label: "Send Email", hint: "action", ico: icon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'), run: () => (window.location.href = "mailto:junaidhossain591@gmail.com") },
      { label: "Open AI Assistant", hint: "action", ico: icon('<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/>'), run: () => $("#assistantFab")?.click() },
      { label: "Toggle Theme", hint: "action", ico: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'), run: () => themeToggle?.click() },
    ];

    let filtered = commands.slice();
    let active = 0;

    function go(hash) {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }

    function render() {
      list.innerHTML = "";
      if (!filtered.length) {
        list.innerHTML = '<li class="palette-empty">No matching commands</li>';
        return;
      }
      filtered.forEach((cmd, i) => {
        const li = document.createElement("li");
        li.className = "palette-item" + (i === active ? " active" : "");
        li.innerHTML = `${cmd.ico}<span class="pi-label">${cmd.label}</span><span class="pi-hint">${cmd.hint}</span>`;
        li.addEventListener("mousemove", () => {
          active = i;
          render();
        });
        li.addEventListener("click", () => execute(cmd));
        list.appendChild(li);
      });
    }

    function execute(cmd) {
      close();
      setTimeout(() => cmd.run(), 60);
    }

    function open() {
      palette.classList.add("open");
      palette.setAttribute("aria-hidden", "false");
      input.value = "";
      filtered = commands.slice();
      active = 0;
      render();
      setTimeout(() => input.focus(), 50);
    }
    function close() {
      palette.classList.remove("open");
      palette.setAttribute("aria-hidden", "true");
    }

    input.addEventListener("input", () => {
      const q = input.value.toLowerCase().trim();
      filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.includes(q));
      active = 0;
      render();
    });

    palette.addEventListener("click", (e) => {
      if (e.target === palette) close();
    });

    document.addEventListener("keydown", (e) => {
      const isOpen = palette.classList.contains("open");
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        isOpen ? close() : open();
        return;
      }
      if (!isOpen) {
        if (e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
          e.preventDefault();
          open();
        }
        return;
      }
      if (e.key === "Escape") close();
      else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!filtered.length) return;
        active = (active + 1) % filtered.length;
        render();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!filtered.length) return;
        active = (active - 1 + filtered.length) % filtered.length;
        render();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filtered[active]) execute(filtered[active]);
      }
    });
  })();

  /* ---------- Contact form → mailto automation ---------- */
  (function contactForm() {
    const form = $("#contactForm");
    const note = $("#formNote");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#cf-name").value.trim();
      const email = $("#cf-email").value.trim();
      const subject = $("#cf-subject").value.trim();
      const message = $("#cf-message").value.trim();

      if (!name || !email || !subject || !message) {
        note.textContent = "Please fill in all fields.";
        note.className = "form-note error";
        return;
      }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        note.textContent = "Please enter a valid email address.";
        note.className = "form-note error";
        return;
      }

      const bodyText = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const url = `mailto:junaidhossain591@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

      note.textContent = "Opening your email app — your message is ready to send ✓";
      note.className = "form-note success";
      window.location.href = url;
      form.reset();
    });
  })();

  /* ---------- theme event for canvas redraw ---------- */
  const themeObserver = new MutationObserver(() => {
    document.dispatchEvent(new Event("jb-theme"));
    window.dispatchEvent(new Event("jb-theme"));
  });
  themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();
