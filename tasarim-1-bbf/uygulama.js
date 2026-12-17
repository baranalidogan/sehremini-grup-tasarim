(function () {
  gsap.registerPlugin(ScrollTrigger);

  // 1. Lenis 60fps smooth scroll synced to GSAP Ticker
  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Smooth anchor links
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        closeDrawer();
        lenis.scrollTo(target, { offset: -40, duration: 1.2 });
      }
    });
  });

  // 2. BBF Header Scroll & Contrast Polarity State Machine
  const header = document.getElementById("bbfHeader");
  const whiteCurtain = document.getElementById("whiteCurtain");
  const manifesto = document.getElementById("manifesto");

  function updateHeaderState() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);

    const curtainRect = whiteCurtain.getBoundingClientRect();
    const portalRect = manifesto.getBoundingClientRect();
    const inPortal = portalRect.top <= 70 && portalRect.bottom >= 70;
    const overWhite = curtainRect.top <= 70 && !inPortal;

    header.classList.toggle("is-light-surface", overWhite);
    header.classList.toggle("is-dark-portal", inPortal);
  }
  window.addEventListener("scroll", updateHeaderState, { passive: true });
  updateHeaderState();

  // 3. Right 610px Slide-Over Menu Drawer + Gliding Colon (:) Indicator
  const menuOpenBtn = document.getElementById("menuOpenBtn");
  const menuCloseBtn = document.getElementById("menuCloseBtn");
  const navDrawer = document.getElementById("navDrawer");
  const drawerScrim = document.getElementById("drawerScrim");
  const glidingColon = document.getElementById("glidingColon");
  const drawerLinks = document.querySelectorAll("#drawerLinks a");

  function openDrawer() {
    navDrawer.classList.add("open");
    drawerScrim.classList.add("open");
  }
  function closeDrawer() {
    navDrawer.classList.remove("open");
    drawerScrim.classList.remove("open");
  }
  menuOpenBtn.addEventListener("click", openDrawer);
  menuCloseBtn.addEventListener("click", closeDrawer);
  drawerScrim.addEventListener("click", closeDrawer);

  drawerLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => {
      const offsetTop = link.offsetTop + link.offsetHeight * 0.34;
      glidingColon.style.transform = `translateY(${offsetTop - 14}px)`;
    });
  });

  // 4. Center Pill CTA -> Full-Screen White Contact Modal
  const contactTrigger = document.getElementById("contactTrigger");
  const contactTriggerLbl = document.getElementById("contactTriggerLbl");
  const contactModal = document.getElementById("contactModal");
  let contactOpen = false;

  contactTrigger.addEventListener("click", () => {
    contactOpen = !contactOpen;
    contactModal.classList.toggle("open", contactOpen);
    contactTriggerLbl.textContent = contactOpen ? "kapat" : "bize ulaşın";
    if (contactOpen) {
      header.classList.add("is-light-surface");
    } else {
      updateHeaderState();
    }
  });

  document.querySelectorAll(".method-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".method-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
    });
  });

  // 5. Draggable Horizontal Staggered Gallery
  const gallery = document.getElementById("staggerGallery");
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  gallery.addEventListener("mousedown", (e) => {
    isDown = true;
    gallery.classList.add("dragging");
    startX = e.pageX - gallery.offsetLeft;
    scrollLeft = gallery.scrollLeft;
  });
  window.addEventListener("mouseup", () => {
    isDown = false;
    gallery.classList.remove("dragging");
  });
  gallery.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - gallery.offsetLeft;
    gallery.scrollLeft = scrollLeft - (x - startX) * 1.4;
  });

  // 6. 2-Dot Right-Edge Media Switcher on Featured Project Cards
  document.querySelectorAll(".dev-card").forEach((card) => {
    const slides = card.querySelectorAll(".dev-slide");
    const dots = card.querySelectorAll(".m-dot");
    dots.forEach((dot, idx) => {
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        slides.forEach((s, si) => s.classList.toggle("active", si === idx));
        dots.forEach((d, di) => d.classList.toggle("active", di === idx));
      });
    });
  });

  // 7. Subtle GSAP Parallax & Staggered Motto Reveal
  document.querySelectorAll("[data-p]").forEach((el) => {
    const amount = parseFloat(el.getAttribute("data-p") || "20");
    gsap.fromTo(
      el,
      { y: -amount },
      {
        y: amount,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  });

  gsap.from(".motto-seg", {
    y: 28,
    opacity: 0,
    duration: 0.8,
    stagger: 0.16,
    ease: "power3.out",
    scrollTrigger: {
      trigger: "#manifesto",
      start: "top 65%",
    },
  });
})();
