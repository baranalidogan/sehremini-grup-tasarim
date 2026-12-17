(function () {
  gsap.registerPlugin(ScrollTrigger);

  // 1. Lenis Smooth Scroll
  const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (el) {
        e.preventDefault();
        closeMega();
        lenis.scrollTo(el, { offset: -59, duration: 1.15 });
      }
    });
  });

  // 2. SOM 3-Column Hover Mega-Menu + Heavy Backdrop Blur
  const megaTrigger = document.getElementById("megaTrigger");
  const megaPanel = document.getElementById("megaPanel");
  const megaBackdrop = document.getElementById("megaBackdrop");

  function openMega() {
    megaPanel.classList.add("open");
    megaBackdrop.classList.add("open");
  }
  function closeMega() {
    megaPanel.classList.remove("open");
    megaBackdrop.classList.remove("open");
  }
  megaTrigger.addEventListener("mouseenter", openMega);
  megaTrigger.addEventListener("click", () => {
    megaPanel.classList.contains("open") ? closeMega() : openMega();
  });
  megaPanel.addEventListener("mouseleave", closeMega);
  megaBackdrop.addEventListener("mouseenter", closeMega);
  megaBackdrop.addEventListener("click", closeMega);

  // 3. Right Slide-Over Search & Filter Drawer
  const searchOpenBtn = document.getElementById("searchOpenBtn");
  const searchCloseBtn = document.getElementById("searchCloseBtn");
  const searchDrawer = document.getElementById("searchDrawer");

  searchOpenBtn.addEventListener("click", () => {
    closeMega();
    searchDrawer.classList.add("open");
    megaBackdrop.classList.add("open");
  });
  searchCloseBtn.addEventListener("click", () => {
    searchDrawer.classList.remove("open");
    megaBackdrop.classList.remove("open");
  });

  // 4. Pinned 3-Video Hero Slideshow with GSAP Wipe + Scale Settle
  const slides = document.querySelectorAll(".hero-slide");
  const dots = document.querySelectorAll(".h-dot");
  const eyebrowEl = document.getElementById("heroEyebrow");
  const headlineEl = document.getElementById("heroHeadline");
  const playToggle = document.getElementById("heroPlayToggle");
  let current = 0;
  let paused = false;

  function goToSlide(nextIdx) {
    if (nextIdx === current) return;
    const prevSlide = slides[current];
    const nextSlide = slides[nextIdx];
    const nextVid = nextSlide.querySelector("video");

    dots.forEach((d, i) => d.classList.toggle("active", i === nextIdx));

    gsap.set(nextSlide, { opacity: 1, xPercent: 100, zIndex: 3 });
    gsap.set(prevSlide, { zIndex: 2 });
    if (nextVid) {
      gsap.fromTo(nextVid, { scale: 1.2 }, { scale: 1.02, duration: 1.35, ease: "power3.out" });
    }
    gsap.to(nextSlide, {
      xPercent: 0,
      duration: 0.95,
      ease: "power3.inOut",
      onComplete: () => {
        prevSlide.classList.remove("active");
        gsap.set(prevSlide, { opacity: 0, zIndex: 1 });
        nextSlide.classList.add("active");
        gsap.set(nextSlide, { zIndex: 2 });
      },
    });

    // Staggered headline reveal
    gsap.to([eyebrowEl, headlineEl], {
      opacity: 0,
      y: 12,
      duration: 0.25,
      onComplete: () => {
        eyebrowEl.textContent = nextSlide.getAttribute("data-eyebrow") || "";
        headlineEl.textContent = nextSlide.getAttribute("data-headline") || "";
        gsap.to([eyebrowEl, headlineEl], {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
        });
      },
    });

    current = nextIdx;
  }

  dots.forEach((d) => {
    d.addEventListener("click", () => {
      const idx = parseInt(d.getAttribute("data-slide") || "0", 10);
      goToSlide(idx);
    });
  });

  let timer = setInterval(() => {
    if (!paused) {
      goToSlide((current + 1) % slides.length);
    }
  }, 6000);

  playToggle.addEventListener("click", () => {
    paused = !paused;
    playToggle.textContent = paused ? "▶" : "||";
    slides.forEach((s) => {
      const v = s.querySelector("video");
      if (v) paused ? v.pause() : v.play().catch(() => {});
    });
  });

  // 5. Directory Filter Chips (White Polarity Section)
  const chips = document.querySelectorAll(".dir-chip");
  const rows = document.querySelectorAll("#dirRows .dir-row");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const cat = chip.getAttribute("data-cat");
      rows.forEach((r) => {
        const match = cat === "all" || r.getAttribute("data-cat") === cat;
        r.style.display = match ? "grid" : "none";
      });
    });
  });
})();
