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
      intro.classList.add("intro-hidden");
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

  // GALERI HORIZONTAL: scroll ke bawah = foto bergeser dari kanan ke kiri.
  const galeri = document.getElementById("fragrance-gallery");
  const pin = galeri && galeri.querySelector(".lando-pin");
  const track = galeri && galeri.querySelector(".lando-track");

  if (galeri && pin && track) {
    const tanpaAnimasi = window.matchMedia("(prefers-reduced-motion: reduce)");
    let jarak = 0, target = 0, posisi = 0, frame = null;

    const batas = (n) => Math.min(1, Math.max(0, n));

    function gambar() {
      track.style.transform = `translate3d(${-posisi * jarak}px, 0, 0)`;
      const terang = batas((posisi - 0.12) / 0.55);
      galeri.style.setProperty("--p", posisi.toFixed(4));
      galeri.style.setProperty("--terang", terang.toFixed(3));
      galeri.classList.toggle("is-terang", terang > 0.5);
    }

    function jalan() {
      posisi += (target - posisi) * (tanpaAnimasi.matches ? 1 : 0.12);
      if (Math.abs(target - posisi) < 0.0005) posisi = target;
      gambar();
      frame = posisi === target ? null : requestAnimationFrame(jalan);
    }

    function hitung() {
      target = jarak ? batas(-galeri.getBoundingClientRect().top / jarak) : 0;
      if (frame === null) frame = requestAnimationFrame(jalan);
    }

    // Panjang galeri dihitung otomatis dari elemen yang paling kanan,
    // jadi kalau kamu menambah foto/tulisan tidak perlu mengubah JS.
    function ukur() {
      let lebar = 0;
      for (const el of track.children) lebar = Math.max(lebar, el.offsetLeft + el.offsetWidth);
      lebar += track.clientHeight * 0.18;
      jarak = Math.max(0, lebar - pin.clientWidth);
      galeri.style.height = `${pin.offsetHeight + jarak}px`;
      hitung();
    }

    window.addEventListener("scroll", hitung, { passive: true });
    window.addEventListener("resize", ukur);
    window.addEventListener("load", ukur);
    if (document.fonts) document.fonts.ready.then(ukur);
    ukur();

    // Tulisan muncul saat masuk layar.
    if ("IntersectionObserver" in window) {
      galeri.classList.add("js-anim");
      const pengamat = new IntersectionObserver((daftar) => {
        daftar.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("tampil");
          pengamat.unobserve(e.target);
        });
      }, { threshold: 0.15 });
      track.querySelectorAll(".foto, .tulisan").forEach((el) => pengamat.observe(el));
    }

    // Kalau file foto hover tidak ditemukan, foto utama tetap tampil.
    track.querySelectorAll("img.hover").forEach((img) => {
      if (img.complete && img.naturalWidth === 0) img.remove();
      else img.addEventListener("error", () => img.remove(), { once: true });
    });

    // Di HP tidak ada kursor: ketuk foto untuk mengganti gambar.
    if (window.matchMedia("(hover: none)").matches) {
      track.querySelectorAll(".foto").forEach((foto) => {
        foto.addEventListener("click", () => foto.classList.toggle("aktif"));
      });
    }
  }
})();
