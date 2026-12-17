(function () {
  gsap.registerPlugin(ScrollTrigger);

  // 1. Lenis 60fps Smooth Scroll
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
        lenis.scrollTo(el, { offset: -72, duration: 1.15 });
      }
    });
  });

  // 2. ZHA Dual-State Header (Inline at y=0 -> Compact Frosted-Glass on scroll)
  const header = document.getElementById("zhaHeader");
  const mega = document.getElementById("zhaMega");
  const searchBar = document.getElementById("zhaSearchBar");

  window.addEventListener("scroll", () => {
    header.classList.toggle("compact", window.scrollY > 45);
  }, { passive: true });

  function closeMega() {
    mega.classList.remove("open");
    header.classList.remove("menu-open");
  }
  document.querySelectorAll(".mega-open-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      searchBar.classList.remove("open");
      const opening = !mega.classList.contains("open");
      mega.classList.toggle("open", opening);
      header.classList.toggle("menu-open", opening);
    });
  });

  // Dynamic photo preview inside rounded white mega-menu
  const previewImg = document.getElementById("megaPreviewImg");
  const previewCap = document.getElementById("megaPreviewCap");
  document.querySelectorAll(".zha-mega-item").forEach((item) => {
    item.addEventListener("mouseenter", () => {
      document.querySelectorAll(".zha-mega-item").forEach((i) => i.classList.remove("active"));
      item.classList.add("active");
      const src = item.getAttribute("data-img");
      const cap = item.getAttribute("data-cap");
      if (src) previewImg.src = src;
      if (cap) previewCap.textContent = cap;
    });
  });

  document.getElementById("zhaSearchToggle").addEventListener("click", () => {
    closeMega();
    searchBar.classList.toggle("open");
  });

  // 3. WEBGL PARAMETRIC OPTICAL LENS REFRACTION & CHROMATIC RIPPLE SHADER HERO
  const canvas = document.getElementById("zhaWebglHero");
  const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
  const imagePaths = [
    "../ortak/medya/img-proje-hastane.svg",
    "../ortak/medya/img-kurucesme-otel.svg",
    "../ortak/medya/img-enerji-ges.svg",
    "../ortak/medya/img-aybu-kampus.svg",
  ];
  const pills = document.querySelectorAll(".zha-slide-pill");

  if (gl) {
    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        vUv.y = 1.0 - vUv.y;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;
    // ZHA Optical Glass Edge Refraction + Radial Chromatic Aberration Warp Shader
    const fsSrc = `
      precision mediump float;
      varying vec2 vUv;
      uniform sampler2D uTexA;
      uniform sampler2D uTexB;
      uniform float uMix;
      uniform float uTime;
      uniform vec2 uMouse;

      void main() {
        vec2 uv = vUv;

        // Curved parametric vertical lens bands near left & right viewport edges
        float edgeDist = abs(uv.x - 0.5) * 2.0;
        float glassBand = smoothstep(0.68, 1.0, edgeDist);
        uv.x += sin(uv.y * 14.0 + uTime * 1.4) * 0.014 * glassBand;

        // Subtle fluid mouse ripple
        float mDist = distance(uv, uMouse);
        uv += normalize(uv - uMouse + 0.0001) * sin(mDist * 20.0 - uTime * 2.5) * 0.006 * exp(-mDist * 4.5);

        // Diagonal optical wave during slide transition
        float wave = sin((uv.x * 5.0 + uv.y * 3.0) + uMix * 6.2831) * 0.055 * sin(uMix * 3.14159);
        float shift = sin(uMix * 3.14159) * 0.018;

        vec4 colA = vec4(
          texture2D(uTexA, uv + vec2(wave + shift, 0.0)).r,
          texture2D(uTexA, uv + vec2(wave, 0.0)).g,
          texture2D(uTexA, uv + vec2(wave - shift, 0.0)).b,
          1.0
        );
        vec4 colB = vec4(
          texture2D(uTexB, uv - vec2(wave - shift, 0.0)).r,
          texture2D(uTexB, uv - vec2(wave, 0.0)).g,
          texture2D(uTexB, uv - vec2(wave + shift, 0.0)).b,
          1.0
        );

        gl_FragColor = mix(colA, colB, smoothstep(0.0, 1.0, uMix));
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTexA = gl.getUniformLocation(prog, "uTexA");
    const uTexB = gl.getUniformLocation(prog, "uTexB");
    const uMix = gl.getUniformLocation(prog, "uMix");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");

    const textures = imagePaths.map((src) => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([14, 24, 36, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const img = new Image();
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      };
      img.src = src;
      return tex;
    });

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    window.addEventListener("resize", resize);
    resize();

    let mouse = [0.5, 0.5];
    window.addEventListener("mousemove", (e) => {
      mouse = [e.clientX / window.innerWidth, e.clientY / window.innerHeight];
    }, { passive: true });

    let idxA = 0;
    let idxB = 1;
    const state = { mix: 0 };
    let transitioning = false;

    function warpTo(targetIdx) {
      if (transitioning || targetIdx === idxA) return;
      transitioning = true;
      idxB = targetIdx;
      pills.forEach((p, i) => p.classList.toggle("active", i === targetIdx));
      gsap.to(state, {
        mix: 1,
        duration: 1.35,
        ease: "power2.inOut",
        onComplete: () => {
          idxA = idxB;
          state.mix = 0;
          transitioning = false;
        },
      });
    }

    pills.forEach((p) => {
      p.addEventListener("click", () => {
        warpTo(parseInt(p.getAttribute("data-idx") || "0", 10));
      });
    });

    setInterval(() => {
      if (!transitioning) {
        warpTo((idxA + 1) % textures.length);
      }
    }, 5500);

    const t0 = performance.now();
    function renderLoop(now) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[idxA]);
      gl.uniform1i(uTexA, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, textures[idxB]);
      gl.uniform1i(uTexB, 1);

      gl.uniform1f(uMix, state.mix);
      gl.uniform1f(uTime, (now - t0) * 0.001);
      gl.uniform2f(uMouse, mouse[0], mouse[1]);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      requestAnimationFrame(renderLoop);
    }
    requestAnimationFrame(renderLoop);
  }

  // 4. Parametric Dark-Teal (#1d565b) -> Crisp White (#ffffff) Scroll-Illuminated Manifesto
  const clipEl = document.getElementById("zhaClipText");
  const words = clipEl.textContent.trim().split(/\s+/);
  clipEl.innerHTML = words.map((w) => `<span class="zha-word">${w}</span>`).join(" ");
  const wordSpans = clipEl.querySelectorAll(".zha-word");

  gsap.to(wordSpans, {
    color: "#ffffff",
    stagger: 0.04,
    ease: "none",
    scrollTrigger: {
      trigger: "#manifestoSec",
      start: "top 75%",
      end: "bottom 52%",
      scrub: 0.4,
    },
  });

  // 5. Horizontal Peek Focus-Carousel
  const peekTrack = document.getElementById("peekTrack");
  const peekSlides = peekTrack.querySelectorAll(".peek-slide");
  let peekIdx = 0;

  function updatePeek() {
    const slideW = peekSlides[0].getBoundingClientRect().width + 24;
    peekTrack.style.transform = `translate3d(${-peekIdx * slideW}px, 0, 0)`;
  }
  document.getElementById("peekNext").addEventListener("click", () => {
    peekIdx = (peekIdx + 1) % peekSlides.length;
    updatePeek();
  });
  document.getElementById("peekPrev").addEventListener("click", () => {
    peekIdx = (peekIdx - 1 + peekSlides.length) % peekSlides.length;
    updatePeek();
  });
  window.addEventListener("resize", updatePeek);

  // 6. Scale(0.95 -> 1) Scroll Stagger on 3-Column Hairline Cells
  gsap.from(".zha-cell", {
    scale: 0.95,
    opacity: 0,
    duration: 0.75,
    stagger: 0.09,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".hairline-3grid",
      start: "top 80%",
    },
  });

  // 7. Fullscreen Studio Film Modal
  const filmModal = document.getElementById("filmModal");
  const modalVideo = document.getElementById("modalVideo");
  document.getElementById("openFilmBtn").addEventListener("click", () => {
    filmModal.classList.add("open");
    modalVideo.play().catch(() => {});
  });
  document.getElementById("closeFilmBtn").addEventListener("click", () => {
    filmModal.classList.remove("open");
    modalVideo.pause();
  });
})();
