/* ==========================================================================
   HARSH TRIPATHI — ANIME / MANGA EDITORIAL PORTFOLIO
   Main JavaScript: Sakura Petal Canvas, Cut-in Loader, Theme Switcher,
   Anime/Real Portrait Switcher, Scroll Katana Bar, Project Dossier Modal,
   GSAP ScrollTrigger Animations, GitHub Live Stats, Contact Form
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     1. DARK ("SHIBUYA NIGHT") / LIGHT ("MANGA PAPER") THEME SWITCHER
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  const savedTheme = localStorage.getItem("harsh-anime-theme") || "dark";
  applyTheme(savedTheme);

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    localStorage.setItem("harsh-anime-theme", theme);
    if (themeIcon) {
      themeIcon.className =
        theme === "dark" ? "fas fa-sun text-sm" : "fas fa-moon text-sm";
    }
    if (themeToggle) {
      themeToggle.title =
        theme === "dark"
          ? "Switch to Manga Paper (Light Mode)"
          : "Switch to Shibuya Night (Dark Mode)";
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = htmlEl.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  /* ------------------------------------------------------------------------
     2. DRIFTING SAKURA PETALS CANVAS (WITH NAVBAR TOGGLE)
     ------------------------------------------------------------------------ */
  const sakuraCanvas = document.getElementById("sakura-canvas");
  const petalToggle = document.getElementById("petalToggle");
  let petalsEnabled = localStorage.getItem("harsh-sakura-petals") !== "off";

  if (petalToggle && sakuraCanvas) {
    if (!petalsEnabled) {
      sakuraCanvas.classList.add("petals-hidden");
      petalToggle.classList.remove("active-petals");
    } else {
      petalToggle.classList.add("active-petals");
    }

    petalToggle.addEventListener("click", () => {
      petalsEnabled = !petalsEnabled;
      localStorage.setItem("harsh-sakura-petals", petalsEnabled ? "on" : "off");
      sakuraCanvas.classList.toggle("petals-hidden", !petalsEnabled);
      petalToggle.classList.toggle("active-petals", petalsEnabled);
      petalToggle.title = petalsEnabled
        ? "Pause Sakura Petals"
        : "Enable Sakura Petals";
    });
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (sakuraCanvas && !prefersReducedMotion) {
    const ctx = sakuraCanvas.getContext("2d");
    let width = (sakuraCanvas.width = window.innerWidth);
    let height = (sakuraCanvas.height = window.innerHeight);
    let mouseDrift = 0;

    window.addEventListener("resize", () => {
      width = sakuraCanvas.width = window.innerWidth;
      height = sakuraCanvas.height = window.innerHeight;
    });

    window.addEventListener("mousemove", (e) => {
      mouseDrift = (e.clientX / width - 0.5) * 0.9;
    });

    const PETAL_COUNT = window.innerWidth < 768 ? 18 : 30;
    const petalPaletteDark = [
      "rgba(255, 110, 155, 0.72)",
      "rgba(255, 165, 195, 0.65)",
      "rgba(255, 51, 102, 0.5)",
      "rgba(0, 229, 255, 0.28)",
    ];
    const petalPaletteLight = [
      "rgba(230, 57, 70, 0.55)",
      "rgba(244, 114, 152, 0.62)",
      "rgba(255, 175, 200, 0.72)",
    ];

    function createPetal(randomY = false) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20 - Math.random() * 60,
        size: 5 + Math.random() * 7,
        speedY: 0.65 + Math.random() * 1.15,
        speedX: -0.5 + Math.random() * 1.1,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.035,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.015 + Math.random() * 0.02,
        colorIndex: Math.floor(Math.random() * 4),
      };
    }

    const petals = Array.from({ length: PETAL_COUNT }, () => createPetal(true));

    function drawPetal(p, isLight) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      const palette = isLight ? petalPaletteLight : petalPaletteDark;
      ctx.fillStyle = palette[p.colorIndex % palette.length];

      // Crisp curved sakura petal silhouette
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        -p.size,
        -p.size * 0.45,
        -p.size * 0.65,
        -p.size * 1.45,
        0,
        -p.size * 1.15
      );
      ctx.bezierCurveTo(
        p.size * 0.65,
        -p.size * 1.45,
        p.size,
        -p.size * 0.45,
        0,
        0
      );
      ctx.fill();
      ctx.restore();
    }

    function animatePetals() {
      ctx.clearRect(0, 0, width, height);
      if (petalsEnabled) {
        const isLight = htmlEl.getAttribute("data-theme") === "light";
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.wobblePhase += p.wobbleSpeed;
          p.x += p.speedX + Math.sin(p.wobblePhase) * 0.55 + mouseDrift;
          p.y += p.speedY;
          p.angle += p.spin;

          if (p.y > height + 30 || p.x > width + 40 || p.x < -40) {
            petals[i] = createPetal(false);
          }
          drawPetal(p, isLight);
        }
      }
      requestAnimationFrame(animatePetals);
    }

    requestAnimationFrame(animatePetals);
  }

  /* ------------------------------------------------------------------------
     3. INTERACTIVE ANIME / REAL PORTRAIT TOGGLE (ABOUT SECTION)
     ------------------------------------------------------------------------ */
  const portraitFrame = document.getElementById("portraitFrame");
  const modeAnimeBtn = document.getElementById("modeAnimeBtn");
  const modeRealBtn = document.getElementById("modeRealBtn");
  const portraitCaptionText = document.getElementById("portraitCaptionText");

  function setPortraitMode(mode) {
    if (!portraitFrame) return;
    const isReal = mode === "real";
    portraitFrame.classList.toggle("show-real", isReal);
    if (modeAnimeBtn) modeAnimeBtn.classList.toggle("active", !isReal);
    if (modeRealBtn) modeRealBtn.classList.toggle("active", isReal);
    if (portraitCaptionText) {
      portraitCaptionText.textContent = isReal
        ? "REAL // ハルシュ・トリパティ"
        : "ANIME // ハルシュ・トリパティ";
    }
  }

  if (modeAnimeBtn) {
    modeAnimeBtn.addEventListener("click", () => setPortraitMode("anime"));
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
     5. RIGHT-SIDE SCROLL KATANA GAUGE & BACK TO TOP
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
     6. ANIME EPISODE CUT-IN LOADER & GSAP SCROLL REVEALS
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
        y: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: "back.out(1.7)",
        onComplete: () => {
          setTimeout(hideLoader, 380);
        },
      });
      // Safety timeout so loader never gets stuck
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
      gsap.utils
        .toArray(".reveal-card")
        .forEach((card, index) => {
          gsap.from(card, {
            opacity: 0,
            y: 36,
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
     7. INTERACTIVE PROJECT DOSSIER MODAL
     ------------------------------------------------------------------------ */
  const projectData = {
    yathartha: {
      arc: "ARC 01 // 位置追跡システム",
      title: "Yathartha Connect",
      subtitle: "Safety-Focused Android Application",
      banner: "assets/project-yathartha.jpg",
      description:
        "A safety-focused Android mobile application engineered in Kotlin with real-time GPS location tracking, one-tap emergency SOS alerts, live route sharing powered by Google Maps API, and synchronized cloud data via Firebase.",
      highlights: [
        "Real-time location tracking with live coordinate broadcasting",
        "Emergency SOS alert flow for instant safety response",
        "Integrated Google Maps API for interactive route mapping",
        "Backed by Firebase for authentication and real-time updates",
      ],
      stack: ["Kotlin", "Android SDK", "Google Maps API", "Firebase"],
      github: "https://github.com/sahilihas",
    },
    qsamriddhi: {
      arc: "ARC 02 // 分散型ガバナンス",
      title: "Q Samriddhi",
      subtitle: "Blockchain Gaming Governance Platform",
      banner: "assets/project-qsamriddhi.jpg",
      description:
        "A decentralized blockchain governance platform designed to transform the gaming industry by addressing centralization, asset transparency, and player-driven control using verifiable smart contracts.",
      highlights: [
        "Solidity smart contracts enabling transparent governance rules",
        "Local testing, compilation, and deployment workflows with Hardhat & Truffle",
        "Tackles centralization bottlenecks with auditable on-chain logic",
        "Empowers players with verifiable ownership and community control",
      ],
      stack: ["Solidity", "Hardhat", "Truffle", "Blockchain"],
      github: "https://github.com/sahilihas",
    },
    sentiment: {
      arc: "ARC 03 // 感情分析研究",
      title: 'Sentiment Analysis of Users on "X"',
      subtitle: "Published AI & NLP Research Paper",
      banner: "assets/project-sentiment.jpg",
      description:
        'A peer-reviewed research paper published in the college academic journal analyzing real-world user emotions and sentiment polarity trends on "X" using Artificial Intelligence and Natural Language Processing.',
      highlights: [
        "Published in the college academic research journal",
        "Applies NLP preprocessing and AI classification to social media text",
        "Maps positive, neutral, and negative emotional polarity trends",
        "Demonstrates practical text analytics for public discourse",
      ],
      stack: ["Python", "AI & NLP", "Sentiment Analysis", "Research Publication"],
      github: "https://github.com/sahilihas",
    },
  };

  const modalBackdrop = document.getElementById("dossierModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalBanner = document.getElementById("modalBanner");
  const modalArc = document.getElementById("modalArc");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalHighlights = document.getElementById("modalHighlights");
  const modalStack = document.getElementById("modalStack");
  const modalGithub = document.getElementById("modalGithub");

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data || !modalBackdrop) return;

    modalBanner.src = data.banner;
    modalBanner.alt = data.title;
    modalArc.textContent = data.arc;
    modalTitle.textContent = data.title;
    modalSubtitle.textContent = data.subtitle;
    modalDesc.textContent = data.description;
    modalGithub.href = data.github;

    modalHighlights.innerHTML = data.highlights
      .map(
        (h) =>
          `<li class="flex items-start gap-2.5 text-sm text-sub"><span class="text-accent font-bold mt-0.5">▸</span><span>${h}</span></li>`
      )
      .join("");

    modalStack.innerHTML = data.stack
      .map((s) => `<span class="skill-chip">${s}</span>`)
      .join("");

    modalBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-dossier]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.getAttribute("data-open-dossier"));
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeProjectModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeProjectModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeProjectModal();
  });

  /* ------------------------------------------------------------------------
     8. LIVE GITHUB STATS FOR @sahilihas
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
      // Keep default values cleanly when offline or rate-limited
    }
  }
  loadGitHubStats();

  /* ------------------------------------------------------------------------
     9. COPY EMAIL HELPER & CONTACT FORM HANDLER
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText("harsh21tripathi@gmail.com").then(() => {
        const original = copyEmailBtn.innerHTML;
        copyEmailBtn.innerHTML =
          '<i class="fas fa-check mr-1.5"></i><span>Copied!</span>';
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
        "Portfolio Inquiry";
      const message =
        document.getElementById("senderMessage")?.value.trim() || "";

      const mailtoLink = `mailto:harsh21tripathi@gmail.com?subject=${encodeURIComponent(
        `${subject} — from ${name}`
      )}&body=${encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
      )}`;
      window.location.href = mailtoLink;
    });
  }
});
