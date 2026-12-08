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
      img.src = theme === "light" ? "assets/logo-light.svg" : "assets/logo-dark.svg";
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

  /* 4. Interactive Hero Phone Mockup Tabs */
  const phoneTabs = document.querySelectorAll("[data-phone-tab]");
  const phoneScreens = document.querySelectorAll("[data-phone-screen]");
  phoneTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-phone-tab");
      phoneTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      phoneScreens.forEach((screen) => {
        screen.classList.toggle("is-active", screen.getAttribute("data-phone-screen") === target);
      });
    });
  });

  /* 5. Interactive Habit Check-in Inside Hero Phone Preview */
  const toggleHabitCard = document.getElementById("demo-toggle-habit");
  const demoProgressFill = document.getElementById("demo-progress-fill");
  const demoProgressPill = document.getElementById("demo-progress-pill");
  if (toggleHabitCard && demoProgressFill && demoProgressPill) {
    let completed = false;
    toggleHabitCard.addEventListener("click", () => {
      completed = !completed;
      toggleHabitCard.classList.toggle("mock-card--done", completed);
      const badge = toggleHabitCard.querySelector("[data-demo-badge]");
      const meta = toggleHabitCard.querySelector("[data-demo-meta]");
      if (badge) {
        badge.textContent = completed ? "Done ✓" : "Tap ✓";
        badge.className = completed ? "mock-badge mock-badge--done" : "mock-badge mock-badge--action";
      }
      if (meta) {
        meta.textContent = completed ? "20 / 20 min · Logged today" : "Duration · 20 min focus goal";
      }
      demoProgressFill.style.width = completed ? "100%" : "75%";
      demoProgressPill.textContent = completed ? "4 / 4" : "3 / 4";
    });
  }
})();
