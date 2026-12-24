// TibaHub marketing site — shared interactions & scroll choreography.
// Vanilla JS, no framework. Idempotent across Astro View Transitions.

const REVEAL_SELECTOR = ".reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-blur";
let globalScrollBound = false;
let scrollTicking = false;
let themeSwitchTimer = 0;

function updateScrollEffects() {
  scrollTicking = false;
  const scrollY = window.scrollY || document.documentElement.scrollTop || 0;

  // Header shrink & glass shadow
  const header = document.getElementById("site-header");
  if (header) {
    header.classList.toggle("is-scrolled", scrollY > 12);
  }

  // Top scroll progress bar
  const progressBar = document.getElementById("scroll-progress");
  if (progressBar) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(Math.max((scrollY / docHeight) * 100, 0), 100) : 0;
    progressBar.style.width = pct.toFixed(2) + "%";
  }

  // Subtle scroll-linked parallax (respects reduced motion)
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("[data-parallax]").forEach((el) => {
      const speed = parseFloat(el.dataset.parallax || "0.12");
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  }
}

function onWindowScroll() {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(updateScrollEffects);
  }
}

function syncThemeButton() {
  const isDark = document.documentElement.classList.contains("dark");
  const btn = document.getElementById("theme-toggle");
  if (btn) {
    btn.setAttribute("aria-pressed", String(isDark));
    btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }
}

function initSite() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  // Ensure stored theme is applied consistently after any transition
  if (typeof window.__applyTibaTheme === "function") {
    window.__applyTibaTheme(document);
  } else {
    syncThemeButton();
  }

  // ---------- Global scroll listener (bound once) ----------
  if (!globalScrollBound) {
    globalScrollBound = true;
    window.addEventListener("scroll", onWindowScroll, { passive: true });
    window.addEventListener("resize", onWindowScroll, { passive: true });
  }
  updateScrollEffects();

  // ---------- Mobile menu ----------
  const menuBtn = document.getElementById("mobile-menu-btn");
  const menu = document.getElementById("mobile-menu");
  if (menuBtn && menu && !menuBtn.dataset.bound) {
    menuBtn.dataset.bound = "1";
    const closeMenu = () => {
      menu.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    };
    menuBtn.addEventListener("click", () => {
      const isOpen = menu.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") closeMenu();
    });
  }

  // ---------- Theme toggle with smooth crossfade ----------
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn && !themeBtn.dataset.bound) {
    themeBtn.dataset.bound = "1";
    themeBtn.addEventListener("click", () => {
      document.documentElement.classList.add("theme-switching");
      const isDark = document.documentElement.classList.toggle("dark");
      document.documentElement.dataset.theme = isDark ? "dark" : "light";
      try {
        localStorage.setItem("tibahub-site-theme", isDark ? "dark" : "light");
      } catch {}
      syncThemeButton();
      window.clearTimeout(themeSwitchTimer);
      themeSwitchTimer = window.setTimeout(() => {
        document.documentElement.classList.remove("theme-switching");
      }, 420);
    });
  }

  // ---------- Scroll reveal (all variants) ----------
  const revealEls = document.querySelectorAll(
    `${REVEAL_SELECTOR}`.split(", ").map((s) => `${s}:not(.is-visible)`).join(", ")
  );
  if (revealEls.length) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );
      revealEls.forEach((el) => io.observe(el));
    }
  }

  // ---------- Count-up numbers ----------
  const counters = document.querySelectorAll("[data-count-to]:not([data-counted])");
  if (counters.length) {
    const animateCount = (el) => {
      el.dataset.counted = "1";
      const to = parseFloat(el.dataset.countTo || "0");
      const prefix = el.dataset.countPrefix || "";
      const suffix = el.dataset.countSuffix || "";
      const decimals = el.dataset.countDecimals ? parseInt(el.dataset.countDecimals, 10) : 0;
      if (prefersReduced) {
        el.textContent = prefix + to.toLocaleString("en-KE", { maximumFractionDigits: decimals }) + suffix;
        return;
      }
      const duration = 1150;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = to * eased;
        el.textContent =
          prefix + current.toLocaleString("en-KE", { maximumFractionDigits: decimals }) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ("IntersectionObserver" in window) {
      const io2 = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              io2.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.55 }
      );
      counters.forEach((el) => io2.observe(el));
    } else {
      counters.forEach(animateCount);
    }
  }

  // ---------- Subtle 3D tilt on desktop pointer hover ----------
  if (isFinePointer && !prefersReduced) {
    document.querySelectorAll("[data-tilt]:not([data-tilt-bound])").forEach((card) => {
      card.dataset.tiltBound = "1";
      card.addEventListener("pointermove", (ev) => {
        const rect = card.getBoundingClientRect();
        const x = (ev.clientX - rect.left) / rect.width - 0.5;
        const y = (ev.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });

    // ---------- Soft magnetic hover pull on primary CTAs ----------
    document.querySelectorAll("[data-magnetic]:not([data-mag-bound])").forEach((btn) => {
      btn.dataset.magBound = "1";
      btn.addEventListener("pointermove", (ev) => {
        const rect = btn.getBoundingClientRect();
        const x = (ev.clientX - (rect.left + rect.width / 2)) * 0.14;
        const y = (ev.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // ---------- FAQ accordion ----------
  document.querySelectorAll(".faq-trigger:not([data-bound])").forEach((btn) => {
    btn.dataset.bound = "1";
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      const open = item.getAttribute("data-open") === "true";
      item.setAttribute("data-open", String(!open));
      btn.setAttribute("aria-expanded", String(!open));
    });
  });
}

document.addEventListener("DOMContentLoaded", initSite);
document.addEventListener("astro:page-load", initSite);
