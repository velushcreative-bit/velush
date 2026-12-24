(() => {
  "use strict";

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Mobile navigation: Escape only affects an open menu, and focus is restored.
  const menuButton = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector("#mobile-nav");

  if (menuButton && mobileNav) {
    const menuIsOpen = () => menuButton.getAttribute("aria-expanded") === "true";

    const closeMenu = (restoreFocus = false) => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      mobileNav.hidden = true;
      if (restoreFocus) menuButton.focus();
    };

    menuButton.addEventListener("click", () => {
      const open = !menuIsOpen();
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      mobileNav.hidden = !open;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMenu());
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuIsOpen()) closeMenu(true);
    });

    document.addEventListener("click", (event) => {
      if (
        menuIsOpen() &&
        !menuButton.contains(event.target) &&
        !mobileNav.contains(event.target)
      ) closeMenu();
    });
  }

  // Keep the footer year current.
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  // Theme: the head script sets the initial mode before first paint.
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeLabel = document.querySelector("[data-theme-label]");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme, persist = false) => {
    const isDark = theme === "dark";
    root.dataset.theme = isDark ? "dark" : "light";

    if (themeToggle) {
      themeToggle.setAttribute("aria-checked", String(isDark));
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
    if (themeLabel) themeLabel.textContent = isDark ? "NIGHT" : "DAY";
    if (themeColor) themeColor.content = isDark ? "#101411" : "#f8f7f3";

    if (persist) {
      try {
        localStorage.setItem("velush-theme", isDark ? "dark" : "light");
      } catch {
        // The selected mode still applies for the current page view.
      }
    }
  };

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }

  if (reducedMotion) return;

  // Reveal sections only when the browser supports the observer API.
  const revealTargets = document.querySelectorAll(
    ".section-heading, .new-arrivals-feature, .collection-card, .about-content, .value-item, .launch-section"
  );

  if ("IntersectionObserver" in window && revealTargets.length) {
    root.classList.add("motion-ready");
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in-view");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    revealTargets.forEach((element) => revealObserver.observe(element));
  }

  // Pause the ticker outside the viewport to avoid unnecessary animation.
  const tickerTrack = document.querySelector(".ticker-track");
  if (tickerTrack && "IntersectionObserver" in window) {
    const tickerObserver = new IntersectionObserver(([entry]) => {
      tickerTrack.classList.toggle("is-paused", !entry.isIntersecting);
    });
    tickerObserver.observe(tickerTrack);
  }

  // Pointer tilt is desktop-only and limited to one update per animation frame.
  if (finePointer && window.innerWidth > 700) {
    document.querySelectorAll(".collection-card, .new-arrivals-feature").forEach((element) => {
      let bounds = null;
      let latestPointer = null;
      let frameId = 0;
      element.dataset.tilt = "true";

      element.addEventListener("pointerenter", () => {
        bounds = element.getBoundingClientRect();
      }, { passive: true });

      element.addEventListener("pointermove", (event) => {
        latestPointer = event;
        if (frameId) return;

        frameId = window.requestAnimationFrame(() => {
          frameId = 0;
          if (!latestPointer) return;
          bounds = bounds || element.getBoundingClientRect();

          const x = Math.max(0, Math.min(1, (latestPointer.clientX - bounds.left) / bounds.width));
          const y = Math.max(0, Math.min(1, (latestPointer.clientY - bounds.top) / bounds.height));
          const rotateY = (x - 0.5) * 4;
          const rotateX = (0.5 - y) * 3;
          element.style.transform =
            "perspective(1100px) rotateX(" + rotateX.toFixed(2) +
            "deg) rotateY(" + rotateY.toFixed(2) + "deg)";
        });
      }, { passive: true });

      element.addEventListener("pointerleave", () => {
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
        latestPointer = null;
        bounds = null;
        element.style.removeProperty("transform");
      });
    });
  }

  // Run parallax only on desktop-like pointers, and only while the hero is visible.
  const banner = document.querySelector(".hero-banner-image");
  const hero = banner?.closest(".hero");

  if (banner && hero && finePointer && window.innerWidth > 700 && "IntersectionObserver" in window) {
    let heroVisible = false;
    let framePending = false;

    const updateBannerDepth = () => {
      if (!heroVisible || framePending) return;
      framePending = true;
      window.requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const viewportHeight = window.innerHeight || root.clientHeight;
        const progress = (viewportHeight - rect.top) / (viewportHeight + rect.height);
        banner.style.setProperty("--velush-parallax", ((progress - 0.5) * 12).toFixed(1) + "px");
        framePending = false;
      });
    };

    const heroObserver = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      if (heroVisible) updateBannerDepth();
    });
    heroObserver.observe(hero);
    window.addEventListener("scroll", updateBannerDepth, { passive: true });
    window.addEventListener("resize", updateBannerDepth, { passive: true });
  }
})();