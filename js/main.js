/* ==========================================================================
   HARSH TRIPATHI — ATTACK ON TITAN (進撃の巨人) SCOUT REGIMENT PORTFOLIO
   Main JavaScript: Rising Embers & Ash Canvas, Titan-Lightning Loader,
   Night Recon / Paradis Parchment Theme Switcher, Scout/Real Portrait Toggle,
   ODM Scroll Gauge, Operation Dossier Modal, GSAP ScrollTrigger, Live GitHub
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     1. DARK ("NIGHT RECON") / LIGHT ("PARADIS PARCHMENT") THEME SWITCHER
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  const savedTheme = localStorage.getItem("harsh-aot-theme") || "dark";
  applyTheme(savedTheme);

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    localStorage.setItem("harsh-aot-theme", theme);
    if (themeIcon) {
      themeIcon.className =
        theme === "dark" ? "fas fa-sun text-sm" : "fas fa-moon text-sm";
    }
    if (themeToggle) {
      themeToggle.title =
        theme === "dark"
          ? "Switch to Paradis Parchment (Light Mode)"
          : "Switch to Night Recon (Dark Mode)";
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = htmlEl.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  /* ------------------------------------------------------------------------
     2. RISING EMBERS & ASH CANVAS (WITH NAVBAR TOGGLE)
     ------------------------------------------------------------------------ */
  const embersCanvas = document.getElementById("embers-canvas");
  const emberToggle = document.getElementById("emberToggle");
  let embersEnabled = localStorage.getItem("harsh-aot-embers") !== "off";

  if (emberToggle && embersCanvas) {
    embersCanvas.classList.toggle("embers-hidden", !embersEnabled);
    emberToggle.classList.toggle("active-embers", embersEnabled);

    emberToggle.addEventListener("click", () => {
      embersEnabled = !embersEnabled;
      localStorage.setItem("harsh-aot-embers", embersEnabled ? "on" : "off");
      embersCanvas.classList.toggle("embers-hidden", !embersEnabled);
      emberToggle.classList.toggle("active-embers", embersEnabled);
      emberToggle.title = embersEnabled
        ? "Pause Floating Embers"
        : "Enable Floating Embers";
    });
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (embersCanvas && !prefersReducedMotion) {
    const ctx = embersCanvas.getContext("2d");
    let width = (embersCanvas.width = window.innerWidth);
    let height = (embersCanvas.height = window.innerHeight);
    let windOffset = 0;

    window.addEventListener("resize", () => {
      width = embersCanvas.width = window.innerWidth;
      height = embersCanvas.height = window.innerHeight;
    });

    window.addEventListener("mousemove", (e) => {
      windOffset = (e.clientX / width - 0.5) * 0.85;
    });

    const PARTICLE_COUNT = window.innerWidth < 768 ? 22 : 40;
    const emberPaletteDark = [
      "rgba(232, 176, 89, 0.82)",  // Titan Lightning Gold
      "rgba(214, 64, 69, 0.72)",   // Red Signal Flare Ember
      "rgba(255, 224, 150, 0.75)", // Bright Spark
      "rgba(140, 224, 181, 0.35)", // Faint Green Flare Ash
    ];
    const emberPaletteLight = [
      "rgba(156, 107, 31, 0.52)",  // Brass Dust
      "rgba(158, 42, 43, 0.45)",   // Crimson Ash
      "rgba(31, 78, 61, 0.38)",    // Scout Green Fleck
    ];

    function createEmber(randomY = false) {
      const isSpark = Math.random() > 0.38;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 15 + Math.random() * 60,
        radius: isSpark ? 1.4 + Math.random() * 2.4 : 2.5 + Math.random() * 2.2,
        speedY: 0.55 + Math.random() * 1.45,
        speedX: -0.4 + Math.random() * 0.9,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.015 + Math.random() * 0.025,
        alpha: 0.4 + Math.random() * 0.6,
        colorIndex: Math.floor(Math.random() * 4),
        isSpark,
      };
    }

    const embers = Array.from({ length: PARTICLE_COUNT }, () =>
      createEmber(true)
    );

    function animateEmbers() {
      ctx.clearRect(0, 0, width, height);
      if (embersEnabled) {
        const isLight = htmlEl.getAttribute("data-theme") === "light";
        const palette = isLight ? emberPaletteLight : emberPaletteDark;

        for (let i = 0; i < embers.length; i++) {
          const p = embers[i];
          p.swayPhase += p.swaySpeed;
          p.y -= p.speedY;
          p.x += p.speedX + Math.sin(p.swayPhase) * 0.5 + windOffset;

          if (p.y < -25 || p.x < -30 || p.x > width + 30) {
            embers[i] = createEmber(false);
            continue;
          }

          ctx.save();
          ctx.fillStyle = palette[p.colorIndex % palette.length];
          if (p.isSpark && !isLight) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = "rgba(232, 176, 89, 0.7)";
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      requestAnimationFrame(animateEmbers);
    }

    requestAnimationFrame(animateEmbers);
  }

  /* ------------------------------------------------------------------------
     3. INTERACTIVE SCOUT / REAL PORTRAIT SWITCH (ABOUT SECTION)
     ------------------------------------------------------------------------ */
  const portraitFrame = document.getElementById("portraitFrame");
  const modeScoutBtn = document.getElementById("modeScoutBtn");
  const modeRealBtn = document.getElementById("modeRealBtn");
  const portraitCaptionText = document.getElementById("portraitCaptionText");

  function setPortraitMode(mode) {
    if (!portraitFrame) return;
    const isReal = mode === "real";
    portraitFrame.classList.toggle("show-real", isReal);
    if (modeScoutBtn) modeScoutBtn.classList.toggle("active", !isReal);
    if (modeRealBtn) modeRealBtn.classList.toggle("active", isReal);
    if (portraitCaptionText) {
      portraitCaptionText.textContent = isReal
        ? "REAL // ハルシュ・トリパティ"
        : "SCOUT // 調査兵団・ハルシュ";
    }
  }

  if (modeScoutBtn) {
    modeScoutBtn.addEventListener("click", () => setPortraitMode("scout"));
  }
  if (modeRealBtn) {
    modeRealBtn.addEventListener("click", () => setPortraitMode("real"));
  }

  /* ------------------------------------------------------------------------
     4. MOBILE MENU & ACTIVE NAV HIGHLIGHTING
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => mobileMenu.classList.add("hidden"));
    });
  }

  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".site-navbar .nav-link");

  function highlightActiveNav() {
    const scrollPos = window.scrollY + 150;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute("id");
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${id}`
          );
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. RIGHT-SIDE ODM GAS GAUGE & BACK TO TOP FLARE BUTTON
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scroll-indicator");
  const scrollBar = document.getElementById("scroll-bar");
  const backToTopButton = document.getElementById("backToTop");
  let ticking = false;

  function onScrollUpdate() {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) {
      progressBar.style.height = `${Math.min(100, Math.max(0, scrollPercent))}%`;
    }
    if (backToTopButton) {
      backToTopButton.classList.toggle("show", scrollTop > 320);
    }

    highlightActiveNav();
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(onScrollUpdate);
      ticking = true;
    }
  });
  onScrollUpdate();

  if (scrollBar) {
    scrollBar.addEventListener("click", (e) => {
      const rect = scrollBar.getBoundingClientRect();
      const percent = (e.clientY - rect.top) / rect.height;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({
        top: percent * docHeight,
        behavior: "smooth",
      });
    });
  }

  if (backToTopButton) {
    backToTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     6. TITAN-LIGHTNING LOADER & GSAP SCROLL REVEALS
     ------------------------------------------------------------------------ */
  const loadingOverlay = document.getElementById("loading");
  const letters = document.querySelectorAll(".loading-text span");

  function hideLoader() {
    if (!loadingOverlay) return;
    loadingOverlay.style.opacity = "0";
    setTimeout(() => {
      loadingOverlay.style.display = "none";
    }, 550);
  }

  if (typeof gsap !== "undefined" && !prefersReducedMotion) {
    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (letters.length > 0 && loadingOverlay) {
      gsap.to(letters, {
        opacity: 1,
        duration: 0.45,
        stagger: 0.08,
        ease: "power3.out",
        onComplete: () => {
          setTimeout(hideLoader, 420);
        },
      });
      setTimeout(hideLoader, 2400);
    }

    gsap.from(".hero-left > *", {
      opacity: 0,
      x: -36,
      duration: 0.85,
      stagger: 0.1,
      delay: 0.9,
      ease: "power3.out",
      clearProps: "transform",
    });

    gsap.from(".hero-right", {
      opacity: 0,
      x: 36,
      duration: 0.95,
      delay: 1.05,
      ease: "power3.out",
      clearProps: "transform",
    });

    if (typeof ScrollTrigger !== "undefined") {
      gsap.utils.toArray(".reveal-card").forEach((card, index) => {
        gsap.from(card, {
          opacity: 0,
          y: 34,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: card,
            start: "top 90%",
            once: true,
          },
          delay: (index % 3) * 0.07,
        });
      });
    }
  } else {
    setTimeout(hideLoader, 450);
  }

  /* ------------------------------------------------------------------------
     7. INTERACTIVE OPERATION DOSSIER MODAL
     ------------------------------------------------------------------------ */
  const operationData = {
    yathartha: {
      op: "OP 01 // 位置追跡作戦",
      title: "Yathartha Connect",
      subtitle: "Safety-Focused Android Reconnaissance App",
      banner: "assets/aot-project-yathartha.jpg",
      description:
        "A safety-focused Android mobile application engineered in Kotlin with real-time GPS location tracking, one-tap emergency SOS alerts, live route sharing via Google Maps API, and synchronized cloud telemetry powered by Firebase.",
      highlights: [
        "Real-time location tracking with live coordinate broadcasting",
        "Emergency SOS flare alert flow for instant safety response",
        "Integrated Google Maps API for interactive route mapping",
        "Backed by Firebase for authentication and real-time updates",
      ],
      stack: ["Kotlin", "Android SDK", "Google Maps API", "Firebase"],
      github: "https://github.com/sahilihas",
    },
    qsamriddhi: {
      op: "OP 02 // 座標分散計画",
      title: "Q Samriddhi",
      subtitle: "Decentralized Blockchain Gaming Governance",
      banner: "assets/aot-project-qsamriddhi.jpg",
      description:
        "A decentralized blockchain governance platform designed to transform the gaming industry by addressing centralization, asset transparency, and player-driven control through verifiable smart contracts.",
      highlights: [
        "Solidity smart contracts enabling transparent governance rules",
        "Compilation, testing, and deployment workflows with Hardhat & Truffle",
        "Tackles centralization bottlenecks with auditable on-chain logic",
        "Empowers players with verifiable ownership and community control",
      ],
      stack: ["Solidity", "Hardhat", "Truffle", "Blockchain"],
      github: "https://github.com/sahilihas",
    },
    sentiment: {
      op: "OP 03 // 感情信号解析",
      title: 'Sentiment Analysis of Users on "X"',
      subtitle: "Published AI & NLP Research Paper",
      banner: "assets/project-sentiment.jpg",
      bannerClass: "aot-sentiment-grade",
      description:
        'A peer-reviewed research paper published in the college academic journal analyzing real-world user emotions and sentiment polarity trends on "X" using Artificial Intelligence and Natural Language Processing.',
      highlights: [
        "Published in the college academic research journal",
        "Applies NLP preprocessing and AI classification to social media text",
        "Maps positive, neutral, and negative emotional polarity trends",
        "Demonstrates practical text analytics for public discourse",
      ],
      stack: ["Python", "AI & NLP", "Sentiment Analysis", "Journal Paper"],
      github: "https://github.com/sahilihas",
    },
  };

  const modalBackdrop = document.getElementById("dossierModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalBanner = document.getElementById("modalBanner");
  const modalOp = document.getElementById("modalOp");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalHighlights = document.getElementById("modalHighlights");
  const modalStack = document.getElementById("modalStack");
  const modalGithub = document.getElementById("modalGithub");

  function openOperationModal(key) {
    const data = operationData[key];
    if (!data || !modalBackdrop) return;

    modalBanner.src = data.banner;
    modalBanner.alt = data.title;
    modalBanner.className = `w-full h-full object-cover ${data.bannerClass || ""}`;
    modalOp.textContent = data.op;
    modalTitle.textContent = data.title;
    modalSubtitle.textContent = data.subtitle;
    modalDesc.textContent = data.description;
    modalGithub.href = data.github;

    modalHighlights.innerHTML = data.highlights
      .map(
        (h) =>
          `<li class="flex items-start gap-2.5 text-sm text-sub"><span class="text-gold font-bold mt-0.5">◆</span><span>${h}</span></li>`
      )
      .join("");

    modalStack.innerHTML = data.stack
      .map((s) => `<span class="skill-chip">${s}</span>`)
      .join("");

    modalBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeOperationModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-dossier]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openOperationModal(btn.getAttribute("data-open-dossier"));
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeOperationModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeOperationModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeOperationModal();
  });

  /* ------------------------------------------------------------------------
     8. LIVE GITHUB RECON STATS (@sahilihas)
     ------------------------------------------------------------------------ */
  async function loadGitHubStats() {
    try {
      const [userRes, reposRes] = await Promise.all([
        fetch("https://api.github.com/users/sahilihas"),
        fetch("https://api.github.com/users/sahilihas/repos?per_page=100"),
      ]);
      if (userRes.ok && reposRes.ok) {
        const user = await userRes.json();
        const repos = await reposRes.json();
        const stars = Array.isArray(repos)
          ? repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0)
          : 0;

        const reposEl = document.getElementById("githubRepos");
        const starsEl = document.getElementById("githubStars");
        const followersEl = document.getElementById("githubFollowers");

        if (reposEl && user.public_repos !== undefined)
          reposEl.textContent = user.public_repos;
        if (starsEl) starsEl.textContent = stars;
        if (followersEl && user.followers !== undefined)
          followersEl.textContent = user.followers;
      }
    } catch (_) {
      // Retain clean default values when offline
    }
  }
  loadGitHubStats();

  /* ------------------------------------------------------------------------
     9. ONE-CLICK EMAIL COPY & SIGNAL DISPATCH FORM
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText("harsh21tripathi@gmail.com").then(() => {
        const original = copyEmailBtn.innerHTML;
        copyEmailBtn.innerHTML =
          '<i class="fas fa-check mr-1"></i><span>Copied!</span>';
        setTimeout(() => {
          copyEmailBtn.innerHTML = original;
        }, 1800);
      });
    });
  }

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName")?.value.trim() || "";
      const email = document.getElementById("senderEmail")?.value.trim() || "";
      const subject =
        document.getElementById("senderSubject")?.value.trim() ||
        "Survey Corps Dispatch";
      const message =
        document.getElementById("senderMessage")?.value.trim() || "";

      const mailtoLink = `mailto:harsh21tripathi@gmail.com?subject=${encodeURIComponent(
        `${subject} — from ${name}`
      )}&body=${encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\nDispatch:\n${message}`
      )}`;
      window.location.href = mailtoLink;
    });
  }
});
