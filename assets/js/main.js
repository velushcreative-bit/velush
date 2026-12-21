(() => {
  "use strict";

  const menuButton = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector("#mobile-nav");

  if (menuButton && mobileNav) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      mobileNav.hidden = true;
    };

    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      mobileNav.hidden = isOpen;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuButton.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        menuButton.getAttribute("aria-expanded") === "true" &&
        !menuButton.contains(event.target) &&
        !mobileNav.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());


  // Accessible day/night theme switch with a persistent local preference.
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeLabel = document.querySelector("[data-theme-label]");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme, persist) => {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";

    if (themeToggle) {
      themeToggle.setAttribute("aria-checked", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }

    if (themeLabel) themeLabel.textContent = isDark ? "NIGHT" : "DAY";
    if (themeColor) themeColor.setAttribute("content", isDark ? "#101411" : "#f8f7f3");

    if (persist) {
      try {
        localStorage.setItem("velush-theme", isDark ? "dark" : "light");
      } catch (error) {
        // The theme still works for this visit when storage is unavailable.
      }
    }
  };

  const initialTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  applyTheme(initialTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme, true);
    });
  }


  // Progressive scroll reveals and restrained 3D interactions.
  // Content remains visible if IntersectionObserver is unavailable.
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealTargets = document.querySelectorAll(
    ".section-heading, .new-arrivals-feature, .collection-card, .about-content, .value-item, .launch-section"
  );

  if (!motionQuery.matches && "IntersectionObserver" in window) {
    document.documentElement.classList.add("motion-ready");

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in-view");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.14,
      rootMargin: "0px 0px -45px 0px"
    });

    revealTargets.forEach((element) => revealObserver.observe(element));
  }

  // Mouse tilt is enabled only for precise pointer devices. Touch users
  // get the same content without pointer-dependent movement.
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!motionQuery.matches && finePointer.matches) {
    const tiltTargets = document.querySelectorAll(".collection-card, .new-arrivals-feature");

    tiltTargets.forEach((element) => {
      element.dataset.tilt = "true";

      element.addEventListener("pointermove", (event) => {
        const bounds = element.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        const rotateY = (x - 0.5) * 5;
        const rotateX = (0.5 - y) * 4;

        element.style.transform =
          "perspective(1100px) rotateX(" + rotateX.toFixed(2) +
          "deg) rotateY(" + rotateY.toFixed(2) + "deg)";
      });

      element.addEventListener("pointerleave", () => {
        element.style.transform = "";
      });
    });
  }

  // Small banner parallax, throttled to one update per animation frame.
  const banner = document.querySelector(".hero-banner-image");
  if (banner && !motionQuery.matches) {
    let framePending = false;

    const updateBannerDepth = () => {
      if (framePending) return;
      framePending = true;

      window.requestAnimationFrame(() => {
        const rect = banner.getBoundingClientRect();
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        const progress = (viewportHeight - rect.top) / (viewportHeight + rect.height);
        const shift = (progress - 0.5) * 18;
        banner.style.setProperty("--velush-parallax", shift.toFixed(1) + "px");
        framePending = false;
      });
    };

    window.addEventListener("scroll", updateBannerDepth, { passive: true });
    window.addEventListener("resize", updateBannerDepth, { passive: true });
    updateBannerDepth();
  }

})();