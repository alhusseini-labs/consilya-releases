(() => {
  const STORAGE_KEY = "consilya-site-theme";
  const LANG_STORAGE_KEY = "consilya-site-lang";
  const root = document.documentElement;
  const cfg = window.CONSILY_CONFIG || {};

  let currentLang = "en";
  let currentTheme = "dark";
  let activeTourTab = "today";

  /* 1. Theme Switcher (Obsidian Dark <-> Alabaster Light) */
  function resolveInitialTheme() {
    const urlTheme = new URLSearchParams(window.location.search).get("theme");
    if (urlTheme === "dark" || urlTheme === "light") return urlTheme;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {}
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  function syncScreenImages() {
    const isAr = currentLang === "ar";
    const prefix = isAr ? "ar" : "en";

    document.querySelectorAll("[data-hero-screen]").forEach((img) => {
      const kind = img.getAttribute("data-hero-screen");
      if (kind === "today") img.src = `assets/screens/${prefix}_dark_today.jpg`;
      if (kind === "insights") img.src = `assets/screens/${prefix}_dark_insights.jpg`;
    });

    const tourImg = document.getElementById("tour-img");
    const tourViewport = document.getElementById("tour-viewport");
    if (tourImg) {
      const map = {
        today: !isAr && currentTheme === "light" ? "en_light_today" : `${prefix}_dark_today`,
        create: `${prefix}_dark_create_habit`,
        routines: `${prefix}_dark_routines`,
        insights: `${prefix}_dark_insights`,
        privacy: `${prefix}_dark_privacy_sheet`,
      };
      const file = map[activeTourTab] || `${prefix}_dark_today`;
      tourImg.src = `assets/screens/${file}.jpg`;
      if (tourViewport) {
        tourViewport.classList.toggle("phone-viewport--light", file === "en_light_today");
      }
    }
  }

  function applyTheme(theme) {
    currentTheme = theme;
    root.setAttribute("data-theme", theme);
    document.querySelectorAll("[data-brand-logo]").forEach((img) => {
      img.src = theme === "light" ? "assets/logo-light.svg?v=1.15.0" : "assets/logo-dark.svg?v=1.15.0";
    });
    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      const sun = toggleBtn.querySelector("[data-icon-sun]");
      const moon = toggleBtn.querySelector("[data-icon-moon]");
      if (sun && moon) {
        sun.style.display = theme === "dark" ? "block" : "none";
        moon.style.display = theme === "light" ? "block" : "none";
      }
    }
    syncScreenImages();
  }

  applyTheme(resolveInitialTheme());

  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = currentTheme === "dark" ? "light" : "dark";
      try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
      applyTheme(next);
    });
  }

  /* 2. Toast & Clipboard */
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

  /* 3. Hydrate Config Metadata */
  const version = cfg.version || "1.15.0";
  const versionCode = cfg.versionCode || 17;
  const apkFileName = cfg.apkFileName || `Consilya-v${version}.apk`;
  const repo = (cfg.githubRepo || "").trim();
  const isRepoConfigured = Boolean(repo) && !repo.includes("YOUR_GITHUB_USERNAME");
  const repoUrl = isRepoConfigured ? `https://github.com/${repo}` : "";
  const releasePageUrl = isRepoConfigured ? `${repoUrl}/releases/tag/v${version}` : "#download";
  const downloadUrl =
    (cfg.apkDownloadUrlOverride || "").trim() ||
    (isRepoConfigured ? `${repoUrl}/releases/download/v${version}/${apkFileName}` : "#download");

  function hydrateDynamicReleaseLabels() {
    document.querySelectorAll("[data-cfg-version]").forEach((el) => { el.textContent = `v${version}`; });
    document.querySelectorAll("[data-cfg-build]").forEach((el) => { el.textContent = `Build ${versionCode}`; });
    document.querySelectorAll("[data-cfg-size]").forEach((el) => { el.textContent = cfg.apkSizeLabel || "4.26 MB"; });
    document.querySelectorAll("[data-cfg-date]").forEach((el) => { el.textContent = cfg.releaseDate || "December 17, 2026"; });
    document.querySelectorAll("[data-cfg-sha256]").forEach((el) => { el.textContent = cfg.sha256 || ""; });
    document.querySelectorAll("[data-cfg-apk-filename]").forEach((el) => { el.textContent = apkFileName; });
    document.querySelectorAll("[data-cfg-pro-price]").forEach((el) => { el.textContent = cfg.proPriceLabel || "$9.99"; });
    document.querySelectorAll("[data-cfg-pro-regular]").forEach((el) => { el.textContent = cfg.proRegularPriceLabel || "$12.99"; });
  }
  hydrateDynamicReleaseLabels();

  document.querySelectorAll("[data-download-apk]").forEach((el) => { el.setAttribute("href", downloadUrl); });
  document.querySelectorAll("[data-github-release]").forEach((el) => {
    if (isRepoConfigured) el.setAttribute("href", releasePageUrl);
    else el.style.display = "none";
  });

  const feedbackBtn = document.getElementById("feedback-link");
  if (feedbackBtn) {
    if (cfg.feedbackFormUrl) feedbackBtn.setAttribute("href", cfg.feedbackFormUrl);
    else if (isRepoConfigured) feedbackBtn.setAttribute("href", `${repoUrl}/issues/new`);
    else feedbackBtn.style.display = "none";
  }

  const proCheckoutBtn = document.getElementById("pro-checkout-btn");
  if (proCheckoutBtn) {
    const checkoutUrl = (cfg.proCheckoutUrl || "").trim();
    if (checkoutUrl) {
      proCheckoutBtn.setAttribute("href", checkoutUrl);
      proCheckoutBtn.setAttribute("target", "_blank");
      proCheckoutBtn.setAttribute("rel", "noopener noreferrer");
    } else {
      proCheckoutBtn.removeAttribute("target");
      proCheckoutBtn.removeAttribute("rel");
      proCheckoutBtn.setAttribute("href", "#how-to-get-pro");
      proCheckoutBtn.addEventListener("click", () => {
        showToast(
          currentLang === "ar"
            ? "بوابة الدفع قيد التجهيز — راجع خطوات التفعيل أدناه."
            : "Pro checkout launching shortly — see the 3-step guide below."
        );
      });
    }
  }

  const contactLink = document.getElementById("contact-email-link");
  if (contactLink && cfg.contactEmail) {
    contactLink.setAttribute("href", `mailto:${cfg.contactEmail}`);
    contactLink.textContent = cfg.contactEmail;
  }
  if (cfg.contactEmail) {
    document.querySelectorAll("[data-contact-email]").forEach((el) => {
      el.setAttribute("href", `mailto:${cfg.contactEmail}`);
      el.textContent = cfg.contactEmail;
    });
    document.querySelectorAll("[data-contact-email-href]").forEach((el) => {
      el.setAttribute("href", `mailto:${cfg.contactEmail}`);
    });
  }

  const copyShaBtn = document.getElementById("copy-sha-btn");
  if (copyShaBtn && cfg.sha256) {
    copyShaBtn.addEventListener("click", () => {
      copyText(cfg.sha256, currentLang === "ar" ? "تم نسخ بصمة SHA-256" : "SHA-256 checksum copied");
    });
  }

  const copyObtainiumBtn = document.getElementById("copy-obtainium-btn");
  if (copyObtainiumBtn && isRepoConfigured) {
    copyObtainiumBtn.addEventListener("click", () => {
      copyText(repoUrl, currentLang === "ar" ? "تم نسخ رابط Obtainium" : "Releases URL copied for Obtainium");
    });
  }

  /* 4. Interactive Product Tour Tabs */
  const tourTabs = document.querySelectorAll("[data-tour-tab]");
  tourTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTourTab = btn.getAttribute("data-tour-tab") || "today";
      tourTabs.forEach((t) => {
        const active = t === btn;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      syncScreenImages();
    });
  });

  /* 5. Bilingual EN / Arabic (RTL) Switcher */
  const AR_COPY = {
    brandName: "كونسيليا",
    navFeatures: "المميزات",
    navStory: "قصتنا",
    navScience: "دليل العادات",
    navPricing: "كونسيليا برو",
    navDownload: "التحميل",
    navActivate: "تفعيل مفتاح",
    navDownloadBtn: "حمّل التطبيق",
    navPrivacyPolicy: "سياسة الخصوصية",
    navTerms: "الشروط والاسترداد",
    navSupport: "الدعم",
    eyebrowOffline: "بدون صلاحية إنترنت نهائياً",
    heroSubtitle: "كونسيليا تطبيق عادات هادئ يعمل 100% دون إنترنت، مبني على فلسفة التعافي أهم من الكمال — بأربعة أنماط تتبع، وروتين يومي، وتحليلات صادقة، ودعم عربي كامل RTL.",
    heroDownloadCta: "حمّل التطبيق مجاناً",
    heroProCta: "تعرّف على كونسيليا برو (9.99$)",
    trustNoAccount: "بلا حساب · بلا إعلانات",
    trustLanguages: "6 لغات مع عربي RTL أصيل",
    trustLightweight: "ملف APK خفيف وأوفلاين",
    tourKicker: "من داخل تصميم Solstice v2.5",
    tourTitle: "كل ما تحتاجه لاستمرارية يومية هادئة.",
    tourLead: "اضغط على أي قسم أدناه لاستعراض شاشات التطبيق الحقيقية — بوضعي Obsidian الداكن و Alabaster الفاتح وخطوط مدمجة بالكامل دون إنترنت.",
    tour1Title: "لوحة اليوم و 4 أنماط تتبع مرنة",
    tour1Desc: "إنجاز يومي، عدّاد، مدة مع مؤقت تركيز حي على شاشة القفل، وأهداف التوقف أو الحد — مع نافذة استدراك 7 أيام والوضع السهل وويدجت متكيفة.",
    tour2Title: "استوديو إنشاء العادات والجدول المرن",
    tour2Desc: "أنشئ عادتك في ثوانٍ مع بطاقة معاينة حية، وجداول يومية أو أيام العمل أو حصص أسبوعية، وخطوة بديلة للوضع السهل وتذكيرات ذكية.",
    tour3Title: "روتين الصباح والمساء بلمسة واحدة",
    tour3Desc: "اربط عاداتك في تسلسل هادئ تنفّذه خطوة بخطوة، مع قياس صادق للزخم وملاحظات يومية خاصة بك.",
    tour4Title: "تحليلات صادقة ومراجعة أسبوعية محلية",
    tour4Desc: "استعرض استمراريتك بأربع حالات عبر 7 و 30 و 90 يوماً وكل الوقت، وخريطة الإيقاع لـ 12 أسبوعاً، واقتراحات تحسين ذكية بالكامل على جهازك.",
    tour5Title: "خزنة الخصوصية والتشفير AES-256",
    tour5Desc: "احمِ عاداتك بقفل البصمة وحماية الشاشة وإخفاء الإشعارات والويدجت، وصدّر خزنة مشفّرة AES-256-GCM أو JSON أو CSV وقتما تشاء.",
    tourCaption: "يمكنك التبديل بين EN والعربية في الأعلى لمعاينة شاشات اللغتين.",
    outCardTitle: "تتبّع صادق من 4 حالات",
    outCardLead: "يوم مزدحم لا يمحو أسابيع من الالتزام — كونسيليا يفصل بين الحضور والكمال.",
    out1Title: "مكتمل",
    out1Short: "تحقيق الهدف اليومي بالكامل",
    out2Title: "جزئي / الوضع السهل",
    out2Short: "خطوة دقيقتين تحافظ على الزخم",
    out3Title: "تخطّي",
    out3Short: "راحة بلا ذنب مع تسجيل السبب",
    out4Title: "فائت",
    out4Short: "دعوة هادئة للعودة دون عقاب",
    privCardTitle: "خصوصية في صميم البنية",
    privCardLead: "كونسيليا يحذف صلاحية INTERNET نهائياً من ملف AndroidManifest — لا يمكنه الاتصال بأي خادم.",
    permNotReq: "غير مطلوبة نهائياً",
    permOptNotif: "اختيارية · التذكيرات",
    permOptAlarm: "اختيارية · دقة الموعد",
    privPolicyLink: "اقرأ سياسة الخصوصية كاملة ←",
    storyKicker: "قصة العلامة والرمزية",
    storyTitle: "المعنى وراء اسم كونسيليا وشعار قوس الإيقاع (Rhythm Arc).",
    storyLead: "كل منحنى في شعارنا وكل حرف في اسمنا صُمّم ليرفض قلق السلاسل ويحتفي بالعودة الهادئة المستدامة.",
    logoArc1Title: "حرف C المفتوح وقوس الزخم الزمردي (190°)",
    logoArc1Body: "القوس الزمردي يرمز للاستمرارية اليومية الهادئة — وقد تُرك مفتوحاً عمداً ليمنح إيقاعك مساحة للتنفس بدلاً من حلقة مغلقة خانقة.",
    logoArc2Title: "فجوة التنفس وقوس التعافي المرجاني (58°)",
    logoArc2Body: "يفصله فراغ هادئ ليجسّد فلسفة التعافي أهم من الكمال: يوم راحة أو خطوة سهلة لا تكسر دائرتك — بل العودة جزء أصيل من الشعار نفسه.",
    logoArc3Title: "النواة الهادئة في المنتصف",
    logoArc3Body: "تستقر النقطة المركزية في فراغ هادئ لترمز إلى الخصوصية الافتراضية — ملاذ محلي خاص تنتمي فيه عاداتك لجهازك وحدك.",
    nameKicker: "من أين جاء الاسم؟",
    nameTitle: "لماذا سمّيناه كونسيليا (Consilya)؟",
    nameBody: "معظم تطبيقات الإنتاجية تحمل أسماءً صارمة أو صاخبة. أردنا اسماً يشبه رفيقاً هادئاً يجمع ثلاث قيم جوهرية في بناء العادات:",
    root1Word: "الاستمرارية (Consistency)",
    root1Desc: "إيقاع يومي لطيف وقابل للتكرار يتفوّق على الحماس المؤقت.",
    root2Word: "الحكمة والمشورة (Consilium)",
    root2Desc: "كلمة لاتينية تعني المشورة الحكيمة والتأمل الهادئ — إرشاد بلا لوم.",
    root3Word: "المرونة والتعافي (Resilience)",
    root3Desc: "القوة الهادئة للعودة بعد يوم صعب دون البدء من الصفر.",
    storyQuote: "«لا تُبنى الحياة بعدم تفويت أي يوم أبداً؛ بل تُبنى بجعل العودة إلى إيقاعك هادئة، صادقة، وسهلة.»",
    storyCraftNote: "مبني باستقلالية كاملة بلا إعلانات ولا تتبع سحابي — إتقان حقيقي لأندرويد بست لغات مع عناية أصيلة بالخط العربي RTL.",
    sciKicker: "دليل علم العادات",
    sciTitle: "لماذا تفشل السلاسل القاسية — وما الذي يبني العادات فعلاً؟",
    sciLead: "أربعة مبادئ سلوكية مدمجة مباشرة في تجربة كونسيليا اليومية لتصمد استمراريتك أمام ظروف الحياة الواقعية.",
    sci1Num: "01 · علم النفس السلوكي",
    sci1Title: "تجاوز فخّ تصفير السلسلة (أثر الاستسلام)",
    sci1Body: "عندما يُصفّر التطبيق سلسلة 40 يوماً بسبب يوم مرض أو سفر، يشعر العقل بالهزيمة ويتوقف لأسابيع. تتبّع 4 حالات صادقة والاحتفاء بالعودة يكسر هذه الحلقة المحبطة.",
    sci2Num: "02 · الحد الأدنى الفعّال",
    sci2Title: "احمِ هويتك عبر خطوة الوضع السهل",
    sci2Body: "في الأيام المرهقة تبدو قراءة 30 دقيقة مستحيلة فيتوقف الشخص تماماً. خطوة بديلة بدقيقتين (قراءة صفحتين) تحافظ على المسار العصبي للعادة بصدق كإنجاز جزئي.",
    sci3Num: "03 · تكديس العادات",
    sci3Title: "اربط العادات بلحظات ثابتة لا بقوة الإرادة",
    sci3Body: "الاعتماد على الذاكرة يفشل مع ازدحام اليوم. تجميع 2–3 عادات صغيرة في روتين صباحي أو مسائي واحد يزيل إرهاق القرار ويحوّل الالتزام إلى تدفّق بلمسة واحدة.",
    sci4Num: "04 · التأمل الصادق",
    sci4Title: "شخّص العوائق بخصوصية — لا باللوم",
    sci4Body: "تسجيل سبب التخطي (طاقة منخفضة، انشغال، سفر) يكشف الاحتكاك الحقيقي في جدولك. المراجعة الأسبوعية المحلية تقترح تعديلات ذكية بلمسة واحدة دون أي خادم.",
    pricingKicker: "امتلاك بسيط وصادق",
    pricingTitle: "إصدار مجاني دائم. وكونسيليا برو لمرة واحدة.",
    pricingLead: "بلا اشتراكات شهرية، بلا إعلانات، وبلا حجب لبياناتك. ادفع مرة واحدة وامتلك كونسيليا برو للأبد.",
    tierFreeName: "كونسيليا مجاني",
    tierFreeBadge: "للأبد",
    tierFreePriceNote: "بلا حساب · بلا إعلانات",
    tierFreeDesc: "كل ما تحتاجه لبناء إيقاع يومي هادئ والاحتفاظ بملكية كاملة لبياناتك.",
    freeFeat1: "حتى 5 عادات نشطة وجميع أنماط التتبع الأربعة",
    freeFeat2: "مؤقت التركيز، الوضع السهل، وفلسفة التعافي فوق الكمال",
    freeFeat3: "روتين بداية واحد وتذكير يومي لكل عادة",
    freeFeat4: "ملخص تحليلات 7 و 30 يوماً + ويدجت الشاشة الرئيسية",
    freeFeat5: "وضع ليلي ونهاري، 6 لغات (عربي كامل) ونسخ واستعادة JSON",
    tierFreeCta: "حمّل الإصدار المجاني",
    tierProName: "كونسيليا برو",
    tierProBadge: "عرض الإطلاق الدائم",
    tierProPriceNote: "دفع لمرة واحدة · ملكك للأبد",
    tierProDesc: "عادات غير محدودة، تحليلات عميقة، وخزنة خصوصية مشفّرة — تُفعّل دون اتصال وبلا اشتراكات.",
    proFeat1: "عادات نشطة غير محدودة وتواريخ انتهاء مرنة",
    proFeat2: "روتين صباحي ومسائي غير محدود ومراجعة أسبوعية ذكية",
    proFeat3: "تحليلات 90 يوماً وكل الوقت، خريطة 12 أسبوعاً وبطاقة الملخص",
    proFeat4: "قفل بالبصمة، حماية الشاشة، خزنة AES-256 وتصدير CSV",
    proFeat5: "حتى 5 تذكيرات يومياً، ساعات هدوء، جميع الألوان الخمسة وسباقات التركيز",
    tierProCta: "احصل على كونسيليا برو",
    howProTitle: "كيف تحصل على كونسيليا برو وتفعّله؟ (3 خطوات بسيطة)",
    howProSub: "بلا حسابات ولا تعقيد — العملية كلها تستغرق أقل من دقيقة واحدة.",
    howProPortalBtn: "اشتريت بالفعل؟ فعّل المفتاح ←",
    howStep1Title: "ثبّت كونسيليا مجاناً",
    howStep1Desc: "حمّل التطبيق وافتحه على هاتفك الأندرويد أولاً لتجرّب الإيقاع اليومي الهادئ مجاناً للأبد.",
    howStep2Title: "ادفع مرة واحدة واستلم مفتاحك بالبريد",
    howStep2Desc: "اضغط «احصل على كونسيليا برو» أعلاه لإتمام الدفع لمرة واحدة. سيصلك مفتاح الشراء فوراً في رسالة الإيصال.",
    howStep3Title: "تفعيل محلي بلمسة واحدة على هاتفك",
    howStep3Desc: "افتح داخل التطبيق: الملف ← كونسيليا برو ← «تحويل مفتاح الشراء»، الصق مفتاح الإيصال، ثم اضغط «فتح في كونسيليا» ليُفتح برو دائماً!",
    cmpColFeature: "ما يهمّك فعلاً",
    cmpColConsilya: "كونسيليا (Consilya)",
    cmpColOthers: "تطبيقات العادات السحابية المعتادة",
    cmpRow1Label: "الشبكة والخصوصية",
    cmpRow1Us: "بلا صلاحية INTERNET · 100% محلي",
    cmpRow1Them: "حساب إجباري + تتبع سحابي",
    cmpRow2Label: "التسعير",
    cmpRow2Us: "مجاني للأبد · 9.99$ مرة واحدة لبرو",
    cmpRow2Them: "35$–60$ اشتراك سنوي متكرر",
    cmpRow3Label: "الأيام الفائتة",
    cmpRow3Us: "4 حالات + الوضع السهل + عودة هادئة",
    cmpRow3Them: "تصفير للصفر أو دفع لتجميد السلسلة",
    cmpRow4Label: "دعم العربية RTL",
    cmpRow4Us: "واجهة RTL أصيلة + خط عربي مدمج",
    cmpRow4Them: "واجهات معكوسة أو إنجليزية فقط",
    faq1Q: "ماذا يحدث عند إعادة تثبيت التطبيق أو شراء هاتف جديد؟",
    faq1A: "على نفس الهاتف لا يتغير رمز جهازك عند التحديث أو إعادة التثبيت — لصق مفتاح CSLY المحفوظ يفتح برو فوراً. وعند شراء هاتف جديد يشمل مفتاح الشراء رصيد تفعيل إضافي لهاتفك الجديد.",
    faq2Q: "هل يمكنني التفعيل من الكمبيوتر أو اللابتوب؟",
    faq2A: "نعم! أدخل رمز هاتفك المكوّن من 8 أحرف ومفتاح الشراء في صفحة التفعيل، وانسخ المفتاح المحلي CSLY وأرسله لهاتفك ثم الصقه داخل التطبيق.",
    faq3Q: "لماذا يعرض كروم تحذيراً عند تحميل ملف APK مباشر؟",
    faq3A: "يعرض أندرويد هذه الرسالة التلقائية لأي ملف APK خارج Google Play. كونسيليا موقّع رقمياً بمفتاحنا الرسمي مع بصمة SHA-256 ولا يطلب صلاحية INTERNET أصلاً.",
    faq4Q: "كيف أضمن وصول التذكيرات في وقتها على سامسونج أو شاومي أو هواوي؟",
    faq4A: "افتح داخل كونسيليا: الملف ← جاهزية الجهاز للتحقق من الإشعارات والمنبهات والبطارية بلمسة واحدة، واجعل البطارية «غير مقيد».",
    dlKicker: "إصدار أندرويد مجاني",
    dlTitle: "حمّل كونسيليا لهاتفك الأندرويد.",
    dlLead: "ملف APK موقّع رقمياً — بلا حساب Google Play، بلا صلاحية إنترنت، وبداية فورية على جهازك.",
    dlSignedLabel: "ملف APK موقّع",
    dlDirectBadge: "APK مباشر",
    metaSize: "حجم الملف",
    metaOs: "نظام التشغيل",
    metaNetwork: "الوصول للإنترنت",
    metaOffline: "لا يوجد (أوفلاين)",
    dlSignedBtn: "تحميل ملف APK الموقّع",
    dlGithubBtn: "صفحة الإصدار على GitHub",
    storeDirect: "APK مباشر · متاح الآن",
    storeSamsung: "Samsung Galaxy Store · قريباً",
    storeHuawei: "Huawei AppGallery · قريباً",
    storeXiaomi: "Xiaomi GetApps · قريباً",
    powerUserSummary: "التحقق من SHA-256 والتحديث التلقائي (Obtainium)",
    shaHeading: "بصمة SHA-256",
    copyShaBtn: "نسخ SHA-256",
    obtainiumTitle: "تحديثات تلقائية عبر Obtainium",
    copyObtainiumBtn: "نسخ رابط الإصدارات لـ Obtainium",
    installTitle: "تثبيت خلال 30 ثانية",
    installLead: "يعمل على سامسونج وشاومي وهواوي وبيكسل وكل هواتف أندرويد 7.0+.",
    commFeedbackBtn: "ملاحظاتك",
    footerTagline: "· عادات هادئة وخاصة على جهازك",
    footerReleases: "إصدارات GitHub",
  };

  const AR_HTML = {
    heroTitle: 'عادات هادئة.<br /><span class="accent-text">بلا أي تتبع.</span>',
    howProWhy: "<strong>لماذا هذه الخطوة السريعة (10 ثوانٍ)؟</strong> كونسيليا لا يملك صلاحية <code>INTERNET</code> أصلاً، لذا لا يمكنه الاتصال بأي خادم للتحقق من إيصالك — مما يُبقي عاداتك خاصة 100% للأبد.",
    obtainiumBody: 'تستخدم <a href="https://obtainium.imranr.dev/" target="_blank" rel="noopener noreferrer" style="color:var(--primary);text-decoration:underline;">Obtainium</a>؟ الصق رابط إصدارات GitHub لتصلك التحديثات الموقّعة تلقائياً.',
    installStep1: `اضغط <strong>تحميل ملف APK الموقّع</strong> ثم افتح <code data-cfg-apk-filename>${apkFileName}</code> من الإشعارات أو تطبيق الملفات.`,
    installStep2: "اسمح بخيار <strong>تثبيت التطبيقات غير المعروفة</strong> لمتصفحك مرة واحدة عند الطلب، ثم اضغط <strong>تثبيت</strong>.",
    installStep3: "افتح كونسيليا، اختر اللغة العربية وابدأ التتبع فوراً — بدون أي تسجيل دخول.",
    installReassurance: "<strong>هل ظهرت رسالة كروم &laquo;قد يكون الملف ضاراً&raquo;؟</strong> يعرض أندرويد هذه الرسالة التلقائية لكل ملف APK خارج Google Play. كونسيليا موقّع رقمياً ولا يطلب صلاحية <code>INTERNET</code>.",
  };

  const EN_SNAPSHOT = {};
  const EN_HTML_SNAPSHOT = {};
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (k && !(k in EN_SNAPSHOT)) EN_SNAPSHOT[k] = el.textContent;
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const k = el.getAttribute("data-i18n-html");
    if (k && !(k in EN_HTML_SNAPSHOT)) EN_HTML_SNAPSHOT[k] = el.innerHTML;
  });

  function applyLanguage(lang) {
    currentLang = lang === "ar" ? "ar" : "en";
    const isAr = currentLang === "ar";
    root.setAttribute("lang", currentLang);
    root.setAttribute("dir", isAr ? "rtl" : "ltr");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      const val = isAr ? AR_COPY[k] : EN_SNAPSHOT[k];
      if (val !== undefined) el.textContent = val;
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const k = el.getAttribute("data-i18n-html");
      const val = isAr ? AR_HTML[k] : EN_HTML_SNAPSHOT[k];
      if (val !== undefined) el.innerHTML = val;
    });

    hydrateDynamicReleaseLabels();
    syncScreenImages();

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.textContent = isAr ? "EN" : "العربية";
      langBtn.setAttribute("aria-label", isAr ? "Switch language to English" : "Switch language to Arabic");
    }
  }

  let initialLang = "en";
  try {
    const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
    if (savedLang === "ar" || savedLang === "en") initialLang = savedLang;
  } catch (_) {}
  const urlLang = new URLSearchParams(window.location.search).get("lang");
  if (urlLang === "ar" || urlLang === "en") initialLang = urlLang;
  if (initialLang === "ar") applyLanguage("ar");

  const langToggle = document.getElementById("lang-toggle");
  if (langToggle) {
    langToggle.addEventListener("click", () => {
      const next = currentLang === "ar" ? "en" : "ar";
      try { localStorage.setItem(LANG_STORAGE_KEY, next); } catch (_) {}
      applyLanguage(next);
    });
  }
})();
