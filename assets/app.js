(() => {
  const STORAGE_KEY = "consilya-site-theme";
  const root = document.documentElement;
  const cfg = window.CONSILY_CONFIG || {};

  /* 1. Solstice Theme Toggle (Obsidian Dark <-> Alabaster Light) */
  function resolveInitialTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {}
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    document.querySelectorAll("[data-brand-logo]").forEach((img) => {
      img.src = theme === "light" ? "assets/logo-light.svg?v=1.8.0-r2" : "assets/logo-dark.svg?v=1.8.0-r2";
    });
    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      const next = theme === "dark" ? "light" : "dark";
      toggleBtn.setAttribute("aria-label", `Switch to ${next} theme`);
      toggleBtn.setAttribute("title", `Switch to ${next === "light" ? "Alabaster Light" : "Obsidian Dark"}`);
      const sun = toggleBtn.querySelector("[data-icon-sun]");
      const moon = toggleBtn.querySelector("[data-icon-moon]");
      if (sun && moon) {
        sun.style.display = theme === "dark" ? "block" : "none";
        moon.style.display = theme === "light" ? "block" : "none";
      }
    }
    document.querySelectorAll("[data-prof-theme]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.getAttribute("data-prof-theme") === theme);
    });
  }

  applyTheme(resolveInitialTheme());

  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (_) {}
      applyTheme(next);
    });
  }

  /* 2. Toast Feedback */
  const toastEl = document.getElementById("site-toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
  }

  async function copyText(text, successMessage) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMessage);
    } catch (_) {
      const tmp = document.createElement("textarea");
      tmp.value = text;
      tmp.setAttribute("readonly", "");
      tmp.style.position = "absolute";
      tmp.style.left = "-9999px";
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand("copy");
      document.body.removeChild(tmp);
      showToast(successMessage);
    }
  }

  /* 3. Hydrate Release Metadata & Links from config.js */
  const version = cfg.version || "1.8.0";
  const versionCode = cfg.versionCode || 10;
  const repo = (cfg.githubRepo || "").trim();
  const isRepoConfigured = Boolean(repo) && !repo.includes("YOUR_GITHUB_USERNAME");
  const repoUrl = isRepoConfigured ? `https://github.com/${repo}` : "";
  const releasePageUrl = isRepoConfigured ? `${repoUrl}/releases/tag/v${version}` : "#download";
  const downloadUrl =
    (cfg.apkDownloadUrlOverride || "").trim() ||
    (isRepoConfigured
      ? `${repoUrl}/releases/download/v${version}/${cfg.apkFileName || `Consilya-v${version}.apk`}`
      : "#download");

  document.querySelectorAll("[data-cfg-version]").forEach((el) => {
    el.textContent = `v${version}`;
  });
  document.querySelectorAll("[data-cfg-build]").forEach((el) => {
    el.textContent = `Build ${versionCode}`;
  });
  document.querySelectorAll("[data-cfg-size]").forEach((el) => {
    el.textContent = cfg.apkSizeLabel || "3.15 MB";
  });
  document.querySelectorAll("[data-cfg-date]").forEach((el) => {
    el.textContent = cfg.releaseDate || "December 8, 2026";
  });
  document.querySelectorAll("[data-cfg-sha256]").forEach((el) => {
    el.textContent = cfg.sha256 || "";
  });

  document.querySelectorAll("[data-download-apk]").forEach((el) => {
    el.setAttribute("href", downloadUrl);
    if (!isRepoConfigured && !(cfg.apkDownloadUrlOverride || "").trim()) {
      el.addEventListener("click", (ev) => {
        ev.preventDefault();
        const dl = document.getElementById("download");
        if (dl) dl.scrollIntoView({ behavior: "smooth" });
        showToast("Set githubRepo in site/config.js to activate live APK downloads.");
      });
    }
  });

  document.querySelectorAll("[data-github-release]").forEach((el) => {
    if (isRepoConfigured) {
      el.setAttribute("href", releasePageUrl);
    } else {
      el.style.display = "none";
    }
  });

  const configNotice = document.getElementById("config-notice");
  if (configNotice && !isRepoConfigured && !(cfg.apkDownloadUrlOverride || "").trim()) {
    configNotice.classList.add("is-visible");
  }

  /* Optional Community / Support / Contact Links */
  const feedbackBtn = document.getElementById("feedback-link");
  if (feedbackBtn) {
    if (cfg.feedbackFormUrl) {
      feedbackBtn.setAttribute("href", cfg.feedbackFormUrl);
    } else if (isRepoConfigured) {
      feedbackBtn.setAttribute("href", `${repoUrl}/issues/new`);
    } else {
      feedbackBtn.style.display = "none";
    }
  }

  const supportBtn = document.getElementById("support-link");
  if (supportBtn) {
    if (cfg.supportUrl) {
      supportBtn.setAttribute("href", cfg.supportUrl);
    } else {
      supportBtn.style.display = "none";
    }
  }

  const contactLink = document.getElementById("contact-email-link");
  if (contactLink && cfg.contactEmail) {
    contactLink.setAttribute("href", `mailto:${cfg.contactEmail}`);
    contactLink.textContent = cfg.contactEmail;
  }

  /* Copy Buttons */
  const copyShaBtn = document.getElementById("copy-sha-btn");
  if (copyShaBtn && cfg.sha256) {
    copyShaBtn.addEventListener("click", () => {
      copyText(cfg.sha256, "SHA-256 checksum copied");
    });
  }

  const copyObtainiumBtn = document.getElementById("copy-obtainium-btn");
  if (copyObtainiumBtn) {
    copyObtainiumBtn.addEventListener("click", () => {
      if (!isRepoConfigured) {
        showToast("Set githubRepo in site/config.js first.");
        return;
      }
      copyText(repoUrl, "GitHub Releases URL copied for Obtainium");
    });
  }

  /* 4. Interactive Hero Phone Mockup Tabs (Split Floating Dock + Switcher Pills) */
  const phoneTabs = document.querySelectorAll("[data-phone-tab]");
  const phoneScreens = document.querySelectorAll("[data-phone-screen]");
  function activatePhoneScreen(target) {
    phoneTabs.forEach((t) => {
      const active = t.getAttribute("data-phone-tab") === target;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    phoneScreens.forEach((screen) => {
      screen.classList.toggle("is-active", screen.getAttribute("data-phone-screen") === target);
    });
  }
  phoneTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activatePhoneScreen(tab.getAttribute("data-phone-tab"));
    });
  });
  document.querySelectorAll("[data-phone-tab-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activatePhoneScreen(btn.getAttribute("data-phone-tab-trigger"));
    });
  });
  const demoFab = document.getElementById("demo-fab-btn");
  if (demoFab) {
    demoFab.addEventListener("click", () => {
      showToast("In Consilya, + creates Binary, Count, Timer, or Limit habits in under 6 seconds.");
    });
  }

  /* 5. Interactive Faithful HomeScreen Controls (Binary Toggle, Limit Stepper, Filter Chips, Completed Drawer) */
  const binaryCard = document.getElementById("demo-binary-card");
  const binaryToggle = document.getElementById("demo-binary-toggle");
  const binaryUndo = document.getElementById("demo-binary-undo");
  const binarySub = document.getElementById("demo-binary-sub");
  const limitCard = document.getElementById("demo-limit-card");
  const limitRing = document.getElementById("demo-limit-ring");
  const limitRingVal = document.getElementById("demo-limit-ring-val");
  const limitFill = document.getElementById("demo-limit-fill");
  const limitStat = document.getElementById("demo-limit-stat");
  const limitDec = document.getElementById("demo-limit-dec");
  const limitInc = document.getElementById("demo-limit-inc");
  const completedToggle = document.getElementById("demo-completed-toggle");
  const completedList = document.getElementById("demo-completed-list");
  const completedDrawerCount = document.getElementById("demo-completed-drawer-count");
  const demoProgressFill = document.getElementById("demo-progress-fill");
  const demoProgressPill = document.getElementById("demo-progress-pill");
  const filterButtons = document.querySelectorAll("[data-demo-filter]");

  if (binaryCard && binaryToggle && demoProgressFill && demoProgressPill) {
    let readDone = false;
    let coffeeCount = 1;
    const coffeeMax = 2;
    let activeFilter = "all";
    let completedExpanded = false;

    function syncHomePreview() {
      const limitClean = coffeeCount <= coffeeMax;
      const doneTotal = 1 + (limitClean ? 1 : 0) + (readDone ? 1 : 0);
      const openCount = (readDone ? 0 : 1) + 1 + 1; // Read (if open) + Evening Walk + Limit Coffee (always stays in open feed)
      const pct = Math.round((doneTotal / 4) * 100);

      demoProgressFill.style.width = `${pct}%`;
      demoProgressPill.textContent = `${doneTotal} of 4 completed`;
      document.querySelectorAll("[data-count-open]").forEach((el) => (el.textContent = String(openCount)));
      document.querySelectorAll("[data-count-done]").forEach((el) => (el.textContent = String(doneTotal)));
      if (completedDrawerCount) completedDrawerCount.textContent = String(1 + (readDone ? 1 : 0));

      // Binary habit visual state
      binaryCard.classList.toggle("sol-habit-card--done", readDone);
      const circle = binaryToggle.querySelector(".sol-check-circle");
      if (circle) {
        circle.innerHTML = readDone
          ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
          : "";
      }
      if (binaryUndo) binaryUndo.style.display = readDone ? "grid" : "none";
      if (binarySub) binarySub.textContent = readDone ? "Completed · Daily · Learning" : "Incomplete · Daily · Learning";

      // Limit Coffee visual state
      if (limitCard && limitRing && limitRingVal && limitFill && limitStat) {
        const over = coffeeCount > coffeeMax;
        const ringPct = Math.min(100, Math.round((coffeeCount / coffeeMax) * 100));
        limitCard.classList.toggle("sol-habit-card--done-info", !over);
        limitCard.classList.toggle("sol-habit-card--over", over);
        limitRingVal.textContent = String(coffeeCount);
        limitRing.style.setProperty("--ring-pct", `${ringPct}%`);
        limitRing.style.setProperty("--ring-color", over ? "var(--coral)" : "var(--info)");
        limitFill.style.width = `${ringPct}%`;
        limitFill.classList.toggle("sol-footer-fill--info", !over);
        limitFill.classList.toggle("sol-footer-fill--over", over);
        limitStat.classList.toggle("sol-footer-stat--info", !over);
        limitStat.classList.toggle("sol-footer-stat--over", over);
        limitStat.innerHTML = `<strong>${coffeeCount} / ${coffeeMax} cups · ${over ? "Over limit" : "Within limit"}</strong>`;
      }

      // Filter chips visibility
      filterButtons.forEach((btn) => {
        btn.classList.toggle("is-selected", btn.getAttribute("data-demo-filter") === activeFilter);
      });
      document.querySelectorAll('[data-habit-group="open"]').forEach((card) => {
        const isBinaryDone = card === binaryCard && readDone;
        const isLimit = card === limitCard;
        if (activeFilter === "done") {
          card.style.display = isBinaryDone || (isLimit && limitClean) ? "flex" : "none";
        } else if (activeFilter === "open") {
          card.style.display = isBinaryDone ? "none" : "flex";
        } else {
          card.style.display = "flex";
        }
      });
      if (completedToggle && completedList) {
        completedToggle.style.display = activeFilter === "all" ? "flex" : "none";
        completedToggle.setAttribute("aria-expanded", completedExpanded ? "true" : "false");
        completedList.hidden = activeFilter === "done" ? false : activeFilter === "open" ? true : !completedExpanded;
      }
    }

    binaryToggle.addEventListener("click", () => {
      readDone = !readDone;
      syncHomePreview();
    });
    if (binaryUndo) {
      binaryUndo.addEventListener("click", () => {
        readDone = false;
        syncHomePreview();
      });
    }
    if (limitDec) {
      limitDec.addEventListener("click", () => {
        if (coffeeCount > 0) {
          coffeeCount -= 1;
          syncHomePreview();
        }
      });
    }
    if (limitInc) {
      limitInc.addEventListener("click", () => {
        if (coffeeCount < 5) {
          coffeeCount += 1;
          syncHomePreview();
        }
      });
    }
    if (completedToggle) {
      completedToggle.addEventListener("click", () => {
        completedExpanded = !completedExpanded;
        syncHomePreview();
      });
    }
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-demo-filter") || "all";
        syncHomePreview();
      });
    });

    syncHomePreview();
  }

  /* 6. Interactive Insights Sub-Tabs (Summary / Habits / Patterns) & Timeframe Strip */
  const insTabs = document.querySelectorAll("[data-ins-tab]");
  const insPanes = document.querySelectorAll("[data-ins-pane]");
  insTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-ins-tab");
      insTabs.forEach((t) => t.classList.toggle("is-selected", t === tab));
      insPanes.forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-ins-pane") === target));
    });
  });

  const insRangeStats = {
    "7d": { pct: "91%", delta: "+4%", perfect: "5" },
    "30d": { pct: "86%", delta: "+6%", perfect: "18" },
    "90d": { pct: "82%", delta: "+9%", perfect: "51" },
    all: { pct: "84%", delta: "+11%", perfect: "64" },
  };
  const insRangeBtns = document.querySelectorAll("[data-ins-range]");
  const insPct = document.getElementById("ins-pct");
  const insDelta = document.getElementById("ins-delta");
  const insPerfect = document.getElementById("ins-perfect");
  insRangeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-ins-range");
      insRangeBtns.forEach((b) => b.classList.toggle("is-selected", b === btn));
      const data = insRangeStats[key];
      if (data && insPct && insDelta && insPerfect) {
        insPct.textContent = data.pct;
        insDelta.textContent = data.delta;
        insPerfect.textContent = data.perfect;
      }
    });
  });

  /* 7. Interactive Profile Appearance Toggle synced with live site theme */
  document.querySelectorAll("[data-prof-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-prof-theme");
      if (next === "dark" || next === "light") {
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch (_) {}
        applyTheme(next);
      }
    });
  });

  // Also support ?tab=<today|insights|history|growth> for visual inspection
  const urlTab = new URLSearchParams(window.location.search).get("tab");
  if (urlTab) {
    activatePhoneScreen(urlTab);
  }
})();
