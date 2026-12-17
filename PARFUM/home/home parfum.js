(() => {
  "use strict";

  // INTRO LOGO: keep it visible briefly, then reveal the page.
  const intro = document.getElementById("introScreen");
  const introStartedAt = Date.now();
  let introFinished = false;

  function finishIntro() {
    if (!intro || introFinished) return;
    introFinished = true;

    const minimumVisibleTime = 1700;
    const remaining = Math.max(0, minimumVisibleTime - (Date.now() - introStartedAt));

    window.setTimeout(() => {
      intro.classList.add("is-hidden");
      document.body.classList.remove("intro-active");
      window.setTimeout(() => intro.remove(), 900);
    }, remaining);
  }

  document.body.classList.add("intro-active");
  if (document.readyState === "complete") {
    finishIntro();
  } else {
    window.addEventListener("load", finishIntro, { once: true });
  }
  // Fallback in case the browser delays the load event.
  window.setTimeout(finishIntro, 8000);

  // Navbar becomes solid after leaving the hero area.
  const navbar = document.getElementById("navbar");
  const hero = document.querySelector(".hero");

  function updateNavbar() {
    if (!navbar) return;
    const threshold = hero ? Math.max(30, hero.offsetHeight - 100) : 30;
    navbar.classList.toggle("scrolled", window.scrollY > threshold);
  }

  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();

  // Gallery image swap: hover on desktop; tap/click on touch screens.
  document.querySelectorAll(".gallery-image-button").forEach((button) => {
    button.addEventListener("click", () => {
      const nextState = !button.classList.contains("is-active");
      button.classList.toggle("is-active", nextState);
      button.setAttribute("aria-pressed", String(nextState));
    });
  });

  // Desktop: vertical scroll drives the horizontal gallery from right to left.
  // Mobile: users swipe the gallery horizontally with their finger instead.
  const gallerySection = document.getElementById("fragrance-gallery");
  const galleryStage = document.getElementById("galleryStage");
  const galleryTrack = document.getElementById("galleryTrack");
  const desktopQuery = window.matchMedia("(min-width: 801px) and (hover: hover)");

  let maxTravel = 0;
  let ticking = false;

  function measureGallery() {
    if (!gallerySection || !galleryStage || !galleryTrack) return;

    if (!desktopQuery.matches) {
      gallerySection.style.height = "auto";
      galleryTrack.style.transform = "translate3d(0,0,0)";
      maxTravel = 0;
      return;
    }

    // The gallery moves until its final card is visible with a little right margin.
    maxTravel = Math.max(0, galleryTrack.scrollWidth - galleryStage.clientWidth + 40);
    gallerySection.style.height = `${window.innerHeight + maxTravel}px`;
    updateGalleryPosition();
  }

  function updateGalleryPosition() {
    if (!desktopQuery.matches || !gallerySection || !galleryTrack) return;

    const sectionTop = gallerySection.getBoundingClientRect().top + window.scrollY;
    const scrollRange = Math.max(1, gallerySection.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, (window.scrollY - sectionTop) / scrollRange));
    const translateX = -maxTravel * progress;

    galleryTrack.style.transform = `translate3d(${translateX}px, 0, 0)`;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateGalleryPosition();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", measureGallery);
  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", measureGallery);
  } else {
    desktopQuery.addListener(measureGallery);
  }

  // Wait for images/fonts to settle before measuring widths.
  window.addEventListener("load", measureGallery, { once: true });
  if (document.readyState === "complete") {
    measureGallery();
  } else {
    window.setTimeout(measureGallery, 500);
  }
})();
