/* ==========================================================================
   Masetty Sabareesh — Personal Portfolio Script
   Pure Vanilla JavaScript (ES6+) | Zero frameworks or external libraries
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     EASY-TO-EDIT SITE CONFIGURATION
     [EDIT] Update email and typing roles here to personalize your portfolio.
     ------------------------------------------------------------------------ */
  const SITE_CONFIG = {
    // Replace with your real email address (e.g., "sabareesh@example.com")
    // Leave empty string "" while using the placeholder so mailto warns cleanly.
    email: "sabareeshkalyan22@gmail.com",
    typingRoles: [
      "B.Tech CSE Student",
      "Aspiring AI/ML Engineer",
      "Aspiring Software Developer",
      "Python & Web Enthusiast",
      "Continuous Problem Solver",
    ],
    typingSpeed: 72,
    deletingSpeed: 40,
    pauseAfterType: 1700,
    pauseAfterDelete: 420,
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ------------------------------------------------------------------------
     UTILITIES: Toast Notification & Safe Storage
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message, duration = 3600) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, duration);
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* Ignore storage restrictions (e.g., strict file:// privacy settings) */
    }
  }

  /* ------------------------------------------------------------------------
     1. PRELOADER
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const preloader = document.getElementById("preloader");
    if (!preloader) return;

    const hidePreloader = () => {
      preloader.classList.add("hidden");
    };

    if (prefersReducedMotion) {
      hidePreloader();
      return;
    }

    if (document.readyState === "complete") {
      setTimeout(hidePreloader, 280);
    } else {
      window.addEventListener("load", () => setTimeout(hidePreloader, 420), { once: true });
      // Safety fallback so preloader never hangs
      setTimeout(hidePreloader, 1200);
    }
  }

  /* ------------------------------------------------------------------------
     2. THEME TOGGLE (Dark / Light)
     ------------------------------------------------------------------------ */
  let particleThemeCallback = null;

  function initThemeToggle() {
    const toggleBtn = document.getElementById("theme-toggle");
    const root = document.documentElement;
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    const applyTheme = (theme) => {
      root.setAttribute("data-theme", theme);
      if (toggleBtn) {
        toggleBtn.setAttribute(
          "aria-label",
          theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
        );
      }
      if (themeMeta) {
        themeMeta.setAttribute("content", theme === "dark" ? "#060913" : "#f5f7fc");
      }
      if (typeof particleThemeCallback === "function") {
        particleThemeCallback(theme);
      }
    };

    const saved = safeStorageGet("portfolio-theme");
    applyTheme(saved === "light" ? "light" : "dark");

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        safeStorageSet("portfolio-theme", next);
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. NAVIGATION: Mobile Drawer, Sticky State, Scroll Progress & Scrollspy
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const navbar = document.getElementById("navbar");
    const navToggle = document.getElementById("nav-toggle");
    const navMenu = document.getElementById("nav-menu");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const scrollProgress = document.getElementById("scroll-progress");
    const backToTopBtn = document.getElementById("back-to-top");
    const footerTopBtn = document.getElementById("footer-top-btn");
    const sections = Array.from(document.querySelectorAll("main section[id]"));

    const setMenuOpen = (isOpen) => {
      if (!navToggle || !navMenu) return;
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      navMenu.classList.toggle("open", isOpen);
      document.body.classList.toggle("nav-open", isOpen);
    };

    if (navToggle && navMenu) {
      navToggle.addEventListener("click", () => {
        const expanded = navToggle.getAttribute("aria-expanded") === "true";
        setMenuOpen(!expanded);
      });

      navLinks.forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
      });

      // Close mobile menu when pressing Escape
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && navMenu.classList.contains("open")) {
          setMenuOpen(false);
          navToggle.focus();
        }
      });

      // Close mobile menu when clicking outside
      document.addEventListener("click", (event) => {
        if (
          navMenu.classList.contains("open") &&
          !navMenu.contains(event.target) &&
          !navToggle.contains(event.target)
        ) {
          setMenuOpen(false);
        }
      });

      // Reset drawer state when resizing back to desktop
      window.addEventListener("resize", () => {
        if (window.innerWidth > 860 && navMenu.classList.contains("open")) {
          setMenuOpen(false);
        }
      });
    }

    // Smooth scrolling for in-page anchor links
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#" || anchor.hasAttribute("data-placeholder-link")) {
          return;
        }
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;
        event.preventDefault();
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    });

    // Back-to-top actions
    const scrollToTop = () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    };
    if (backToTopBtn) backToTopBtn.addEventListener("click", scrollToTop);
    if (footerTopBtn) footerTopBtn.addEventListener("click", scrollToTop);

    // Throttled scroll listener for sticky navbar, progress bar & back-to-top button
    let ticking = false;
    const updateOnScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

      if (navbar) navbar.classList.toggle("scrolled", scrollY > 24);
      if (scrollProgress) scrollProgress.style.width = `${progress}%`;
      if (backToTopBtn) backToTopBtn.classList.toggle("visible", scrollY > 420);

      // Active navigation link highlighting
      let currentId = sections[0]?.id || "home";
      const offset = 150;
      sections.forEach((section) => {
        const top = section.offsetTop - offset;
        if (scrollY >= top) {
          currentId = section.id;
        }
      });

      // Handle case where user is scrolled to the bottom (highlight Contact)
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
        currentId = sections[sections.length - 1]?.id || currentId;
      }

      navLinks.forEach((link) => {
        const href = link.getAttribute("href");
        const isActive =
          href === `#${currentId}` ||
          (currentId === "learning" && href === "#certifications");
        link.classList.toggle("active", isActive);
      });

      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateOnScroll();
  }

  /* ------------------------------------------------------------------------
     4. TYPING ANIMATION (Hero Roles)
     ------------------------------------------------------------------------ */
  function initTypingEffect() {
    const typingEl = document.getElementById("typing-text");
    if (!typingEl) return;

    const roles = SITE_CONFIG.typingRoles;
    if (!roles.length || prefersReducedMotion) {
      typingEl.textContent = roles[0] || "B.Tech CSE Student";
      return;
    }

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = true;

    function tick() {
      const current = roles[roleIndex];

      if (isDeleting) {
        charIndex -= 1;
        typingEl.textContent = current.substring(0, charIndex);
      } else {
        charIndex += 1;
        typingEl.textContent = current.substring(0, charIndex);
      }

      let nextDelay = isDeleting ? SITE_CONFIG.deletingSpeed : SITE_CONFIG.typingSpeed;

      if (!isDeleting && charIndex === current.length) {
        isDeleting = true;
        nextDelay = SITE_CONFIG.pauseAfterType;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        nextDelay = SITE_CONFIG.pauseAfterDelete;
      }

      setTimeout(tick, nextDelay);
    }

    setTimeout(tick, SITE_CONFIG.pauseAfterType);
  }

  /* ------------------------------------------------------------------------
     5. SCROLL REVEAL & ANIMATED SKILL BARS (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initScrollAnimations() {
    const revealElements = document.querySelectorAll(".reveal");
    const skillItems = document.querySelectorAll(".skill-item");

    const fillSkillBar = (item) => {
      const level = Math.max(0, Math.min(100, Number(item.dataset.level) || 0));
      const fill = item.querySelector(".skill-fill");
      const track = item.querySelector(".skill-track");
      if (fill) fill.style.width = `${level}%`;
      if (track) track.setAttribute("aria-valuenow", String(level));
    };

    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      revealElements.forEach((el) => el.classList.add("is-visible"));
      skillItems.forEach(fillSkillBar);
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));

    const skillObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            fillSkillBar(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    skillItems.forEach((item) => skillObserver.observe(item));
  }

  /* ------------------------------------------------------------------------
     6. PROJECT FILTERING BY TECHNOLOGY
     ------------------------------------------------------------------------ */
  function initProjectFilter() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");
    const statusEl = document.getElementById("filter-status");
    const countAllEl = document.getElementById("count-all");

    if (countAllEl) {
      countAllEl.textContent = String(projectCards.length);
    }

    if (!filterButtons.length || !projectCards.length) return;

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter || "all";

        filterButtons.forEach((btn) => {
          const isSelected = btn === button;
          btn.classList.toggle("active", isSelected);
          btn.setAttribute("aria-pressed", String(isSelected));
        });

        let visibleCount = 0;
        projectCards.forEach((card) => {
          const categories = (card.dataset.categories || "").split(/\s+/);
          const matches = filter === "all" || categories.includes(filter);

          card.classList.remove("is-filtering-in");
          if (matches) {
            card.classList.remove("is-hidden");
            // Force reflow so filter animation replays cleanly
            void card.offsetWidth;
            card.classList.add("is-visible", "is-filtering-in");
            visibleCount += 1;
          } else {
            card.classList.add("is-hidden");
          }
        });

        if (statusEl) {
          const label = button.textContent.trim();
          statusEl.textContent = `Showing ${visibleCount} project${visibleCount === 1 ? "" : "s"} for ${label}.`;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. SAFE PLACEHOLDER HANDLERS (No fake links or broken downloads)
     ------------------------------------------------------------------------ */
  function initPlaceholderLinks() {
    const messages = {
      github: "GitHub URL placeholder — edit index.html to add your real repository or profile link.",
      linkedin: "LinkedIn URL placeholder — edit index.html to add your real LinkedIn profile link.",
      demo: "Live Demo URL placeholder — add your deployed project link in index.html when ready.",
    };

    document.querySelectorAll("[data-placeholder-link]").forEach((el) => {
      el.addEventListener("click", (event) => {
        event.preventDefault();
        const kind = el.getAttribute("data-placeholder-link");
        showToast(messages[kind] || "Editable placeholder link — update it in index.html.");
      });
    });

    const resumeBtn = document.getElementById("download-resume-btn");
    if (resumeBtn) {
      resumeBtn.addEventListener("click", (event) => {
        if (resumeBtn.getAttribute("data-placeholder") === "true") {
          event.preventDefault();
          showToast(
            'Resume placeholder: place your PDF at "assets/resume.pdf" and remove data-placeholder="true" in index.html.',
            4500
          );
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. CONTACT FORM VALIDATION, COPY EMAIL & MAILTO SUBMISSION
     ------------------------------------------------------------------------ */
  function initContact() {
    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("form-feedback");
    const displayEmail = document.getElementById("display-email");
    const copyEmailBtn = document.getElementById("copy-email-btn");
    const directEmailPill = document.getElementById("direct-email-pill");

    const configuredEmail = SITE_CONFIG.email.trim();
    const hasRealEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configuredEmail);

    // Sync real email into UI if user updates SITE_CONFIG.email
    if (hasRealEmail && displayEmail) {
      displayEmail.textContent = configuredEmail;
      displayEmail.removeAttribute("data-placeholder");
      displayEmail.classList.remove("editable-value");
    }

    if (hasRealEmail && directEmailPill) {
      directEmailPill.setAttribute("href", `mailto:${configuredEmail}`);
    }

    if (copyEmailBtn) {
      copyEmailBtn.addEventListener("click", async () => {
        if (!hasRealEmail) {
          showToast('Add your email address in SITE_CONFIG.email inside script.js first.');
          return;
        }
        try {
          await navigator.clipboard.writeText(configuredEmail);
          showToast(`Copied ${configuredEmail} to clipboard.`);
        } catch {
          showToast(`Email: ${configuredEmail}`);
        }
      });
    }

    if (!form) return;

    const fields = {
      name: {
        input: document.getElementById("name"),
        error: document.getElementById("name-error"),
        validate: (val) => {
          if (!val) return "Please enter your name.";
          if (val.length < 2) return "Name must be at least 2 characters.";
          return "";
        },
      },
      email: {
        input: document.getElementById("email"),
        error: document.getElementById("email-error"),
        validate: (val) => {
          if (!val) return "Please enter your email address.";
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
            return "Please enter a valid email address.";
          }
          return "";
        },
      },
      subject: {
        input: document.getElementById("subject"),
        error: document.getElementById("subject-error"),
        validate: (val) => {
          if (!val) return "Please enter a subject.";
          if (val.length < 3) return "Subject should be at least 3 characters.";
          return "";
        },
      },
      message: {
        input: document.getElementById("message"),
        error: document.getElementById("message-error"),
        validate: (val) => {
          if (!val) return "Please write a brief message.";
          if (val.length < 10) return "Message should be at least 10 characters.";
          return "";
        },
      },
    };

    const setFieldError = (key, message) => {
      const field = fields[key];
      if (!field || !field.input || !field.error) return;
      field.error.textContent = message;
      field.input.classList.toggle("invalid", Boolean(message));
      field.input.setAttribute("aria-invalid", String(Boolean(message)));
    };

    const showFeedback = (type, text) => {
      if (!feedback) return;
      feedback.className = `form-feedback show ${type}`;
      feedback.textContent = text;
    };

    // Real-time validation once user starts editing
    Object.entries(fields).forEach(([key, field]) => {
      if (!field.input) return;
      field.input.addEventListener("blur", () => {
        setFieldError(key, field.validate(field.input.value.trim()));
      });
      field.input.addEventListener("input", () => {
        if (field.input.classList.contains("invalid")) {
          setFieldError(key, field.validate(field.input.value.trim()));
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let firstInvalid = null;
      const values = {};

      Object.entries(fields).forEach(([key, field]) => {
        const val = field.input ? field.input.value.trim() : "";
        values[key] = val;
        const msg = field.validate(val);
        setFieldError(key, msg);
        if (msg && !firstInvalid && field.input) {
          firstInvalid = field.input;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        showFeedback("warning", "Please fix the highlighted fields before continuing.");
        return;
      }

      if (!hasRealEmail) {
        showFeedback(
          "warning",
          'Form validated! No recipient email is configured yet — set SITE_CONFIG.email in script.js so "Send Message" opens your email client with this draft.'
        );
        showToast("Update SITE_CONFIG.email in script.js to enable mailto sending.", 4200);
        return;
      }

      const subject = encodeURIComponent(`[Portfolio] ${values.subject}`);
      const body = encodeURIComponent(
        `Hi Sabareesh,\n\n${values.message}\n\n---\nFrom: ${values.name}\nEmail: ${values.email}`
      );
      const mailtoUrl = `mailto:${configuredEmail}?subject=${subject}&body=${body}`;

      showFeedback(
        "success",
        "Opening your default email app with your message pre-filled. Please press Send inside your email client."
      );
      showToast("Draft opened in your email client via mailto.");
      window.location.href = mailtoUrl;
    });
  }

  /* ------------------------------------------------------------------------
     9. DYNAMIC COPYRIGHT YEAR
     ------------------------------------------------------------------------ */
  function initCopyrightYear() {
    const yearEl = document.getElementById("copyright-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ------------------------------------------------------------------------
     10. CUSTOM DESKTOP MOUSE CURSOR
     ------------------------------------------------------------------------ */
  function initCustomCursor() {
    if (!isFinePointer || prefersReducedMotion) return;

    const dot = document.getElementById("cursor-dot");
    const ring = document.getElementById("cursor-ring");
    if (!dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let rafId = null;

    const interactiveSelector =
      "a, button, input, textarea, .project-card, .skill-card, .pillar-card, .learning-card, .cert-card";

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      rafId = window.requestAnimationFrame(animateRing);
    };

    window.addEventListener(
      "mousemove",
      (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;

        if (!document.body.classList.contains("cursor-active")) {
          document.body.classList.add("cursor-active");
          ringX = mouseX;
          ringY = mouseY;
        }
        if (!rafId) {
          rafId = window.requestAnimationFrame(animateRing);
        }
      },
      { passive: true }
    );

    document.addEventListener("mouseover", (event) => {
      if (event.target.closest(interactiveSelector)) {
        document.body.classList.add("cursor-hover");
      }
    });

    document.addEventListener("mouseout", (event) => {
      if (event.target.closest(interactiveSelector)) {
        document.body.classList.remove("cursor-hover");
      }
    });

    document.addEventListener("mouseleave", () => {
      document.body.classList.remove("cursor-active", "cursor-hover");
    });
  }

  /* ------------------------------------------------------------------------
     11. SUBTLE ANIMATED BACKGROUND PARTICLES (HTML5 Canvas)
     ------------------------------------------------------------------------ */
  function initParticles() {
    const canvas = document.getElementById("particles-canvas");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let isDark = document.documentElement.getAttribute("data-theme") !== "light";

    particleThemeCallback = (theme) => {
      isDark = theme !== "light";
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Keep particle count light for smooth 60fps performance
      const count = Math.min(52, Math.max(18, Math.floor((width * height) / 28000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.36,
        vy: (Math.random() - 0.5) * 0.36,
        radius: Math.random() * 1.8 + 0.9,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const dotColor = isDark ? "rgba(165, 180, 252, 0.45)" : "rgba(79, 70, 229, 0.28)";
      const lineBase = isDark ? "124, 92, 255" : "79, 70, 229";
      const maxDist = 135;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isDark ? 0.16 : 0.1);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!rafId) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw();

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    });
    document.addEventListener("visibilitychange", handleVisibility);
  }

  /* ------------------------------------------------------------------------
     INITIALIZE ALL FEATURES
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    initThemeToggle();
    initNavigation();
    initTypingEffect();
    initScrollAnimations();
    initProjectFilter();
    initPlaceholderLinks();
    initContact();
    initCopyrightYear();
    initCustomCursor();
    initParticles();
  });
})();
