/* ==========================================================================
   TEEN GAME JAM — THREE.JS INTERACTIVE HERO ARENA (OPTIMIZED)
   Crystalline Energy Core · Gyroscope Rings · Orbital Shards · Cyber Horizon
   Aggressive off-screen/hidden-tab gating, adaptive DPR, and lean shaders.
   ========================================================================== */

(function () {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initFallbackCanvas() {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    const pts = Array.from({ length: 48 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.5,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(56, 240, 255, 0.45)";
      for (const p of pts) {
        p.x = (p.x + p.vx + canvas.width) % canvas.width;
        p.y = (p.y + p.vy + canvas.height) % canvas.height;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!prefersReducedMotion) requestAnimationFrame(draw);
    };
    draw();
  }

  function initThreeScene() {
    if (typeof window.THREE === "undefined") {
      initFallbackCanvas();
      return;
    }

    const THREE = window.THREE;
    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: dpr <= 1.25 && !isMobile,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
      });
    } catch (e) {
      initFallbackCanvas();
      return;
    }

    const getSize = () => ({
      w: canvas.parentElement ? canvas.parentElement.clientWidth : window.innerWidth,
      h: canvas.parentElement ? canvas.parentElement.clientHeight : window.innerHeight,
    });

    renderer.setPixelRatio(dpr);
    const initial = getSize();
    renderer.setSize(initial.w, initial.h, false);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030508, 0.05);

    const camera = new THREE.PerspectiveCamera(48, initial.w / initial.h, 0.1, 80);
    camera.position.set(0, 0.6, isMobile ? 10.6 : 8.4);

    // Master Group (responds smoothly to cursor & scroll)
    const monolith = new THREE.Group();
    monolith.position.set(0, 0.25, 0);
    scene.add(monolith);

    // 1. Inner Crystalline Energy Core (Lambert for fast faceted lighting)
    const coreGeo = new THREE.IcosahedronGeometry(1.42, 0);
    const coreMat = new THREE.MeshLambertMaterial({
      color: 0x0a1e3a,
      emissive: 0x004a96,
      emissiveIntensity: 0.78,
      flatShading: true,
      transparent: true,
      opacity: 0.9,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    monolith.add(coreMesh);

    // Glowing Wireframe Shell over Core
    const wireGeo = new THREE.IcosahedronGeometry(1.5, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x38f0ff,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });
    const wireShell = new THREE.Mesh(wireGeo, wireMat);
    monolith.add(wireShell);

    // 2. Inner Pulsing Beacon
    const heartGeo = new THREE.OctahedronGeometry(0.62, 0);
    const heartMat = new THREE.MeshBasicMaterial({
      color: 0x7ef7ff,
      transparent: true,
      opacity: 0.88,
    });
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    monolith.add(heartMesh);

    // 3. Concentric Gyroscope Rings (lean segment counts)
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.02, 8, 72),
      new THREE.MeshBasicMaterial({ color: 0x38f0ff, transparent: true, opacity: 0.68 })
    );
    ring1.rotation.x = Math.PI * 0.36;
    monolith.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.28, 0.014, 6, 80),
      new THREE.MeshBasicMaterial({ color: 0x1f8bff, transparent: true, opacity: 0.45 })
    );
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.y = Math.PI * 0.18;
    monolith.add(ring2);

    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(4.05, 0.01, 6, 88),
      new THREE.MeshBasicMaterial({ color: 0x38f0ff, transparent: true, opacity: 0.24 })
    );
    ring3.rotation.x = Math.PI * 0.48;
    monolith.add(ring3);

    // 4. Orbiting Monolith Shards (trimmed count, shared geometry & material)
    const shardCount = isMobile ? 8 : 14;
    const shardGeo = new THREE.TetrahedronGeometry(0.15, 0);
    const shardMat = new THREE.MeshBasicMaterial({
      color: 0x57e8ff,
      transparent: true,
      opacity: 0.78,
    });
    const shards = [];
    for (let i = 0; i < shardCount; i++) {
      const mesh = new THREE.Mesh(shardGeo, shardMat);
      const radius = 2.6 + Math.random() * 2.0;
      const angle = (i / shardCount) * Math.PI * 2;
      const yOffset = (Math.random() - 0.5) * 2.4;
      mesh.scale.setScalar(0.55 + Math.random() * 1.05);
      mesh.userData = {
        radius,
        angle,
        speed: 0.18 + Math.random() * 0.26,
        yOffset,
        bobSpeed: 0.6 + Math.random() * 0.9,
      };
      monolith.add(mesh);
      shards.push(mesh);
    }

    // 5. Perspective Cyber Horizon Grid (fewer divisions)
    const grid = new THREE.GridHelper(60, 32, 0x00a6ff, 0x0c284a);
    grid.position.y = -3.3;
    grid.material.transparent = true;
    grid.material.opacity = 0.26;
    scene.add(grid);

    // 6. Optimized Particle Field (richer points, far less fill-rate)
    const particleCount = isMobile ? 240 : 520;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const colorA = new THREE.Color(0x1f8bff);
    const colorB = new THREE.Color(0x38f0ff);
    const colorC = new THREE.Color(0xeef6ff);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 24;
      positions[i3 + 1] = (Math.random() - 0.5) * 14 + 0.5;
      positions[i3 + 2] = (Math.random() - 0.5) * 22 - 2;

      const pick = Math.random();
      const c = pick < 0.5 ? colorA : pick < 0.85 ? colorB : colorC;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const pMat = new THREE.PointsMaterial({
      size: isMobile ? 0.08 : 0.072,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // 7. Lean Lighting Setup (1 ambient + 1 key point light)
    scene.add(new THREE.AmbientLight(0x16325c, 1.5));
    const keyLight = new THREE.PointLight(0x38f0ff, 2.6, 26);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);

    // Pointer, Scroll & Visibility State
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollRatio = 0;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;
    let rafId = null;
    const clock = new THREE.Clock();

    const startLoop = () => {
      if (rafId !== null || !isHeroVisible || !isTabVisible) return;
      clock.getDelta();
      rafId = requestAnimationFrame(animate);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    if (!isMobile) {
      window.addEventListener(
        "pointermove",
        (e) => {
          pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
          pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;
        },
        { passive: true }
      );
    }

    const updateScroll = () => {
      const vh = window.innerHeight || 1;
      scrollRatio = Math.min(Math.max(window.scrollY / vh, 0), 1.4);
      const shouldRun = scrollRatio <= 1.08 && isHeroVisible && isTabVisible;
      if (shouldRun) startLoop();
      else if (scrollRatio > 1.08) stopLoop();
    };
    window.addEventListener("scroll", updateScroll, { passive: true });

    document.addEventListener("visibilitychange", () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isHeroVisible && scrollRatio <= 1.08) startLoop();
      else stopLoop();
    });

    // Pause WebGL render loop cleanly when hero scrolls out of view
    const heroEl = canvas.closest(".hero");
    if (heroEl && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0].isIntersecting;
          if (isHeroVisible && isTabVisible && scrollRatio <= 1.08) startLoop();
          else stopLoop();
        },
        { threshold: 0 }
      );
      io.observe(heroEl);
    }

    // Resize Handler (debounced)
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const s = getSize();
        camera.aspect = s.w / s.h;
        camera.updateProjectionMatrix();
        renderer.setSize(s.w, s.h, false);
        renderer.render(scene, camera);
      }, 120);
    });

    const motionMult = prefersReducedMotion ? 0.15 : 1;
    let elapsed = 0;

    function animate() {
      if (!isHeroVisible || !isTabVisible || scrollRatio > 1.08) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(animate);

      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;
      const t = elapsed;

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      coreMesh.rotation.y = t * 0.22 * motionMult;
      coreMesh.rotation.x = t * 0.12 * motionMult;
      wireShell.rotation.y = -t * 0.16 * motionMult;
      wireShell.rotation.z = t * 0.09 * motionMult;

      heartMesh.rotation.y = -t * 0.8 * motionMult;
      heartMesh.rotation.x = t * 0.55 * motionMult;
      heartMesh.scale.setScalar(1 + Math.sin(t * 2.4) * 0.1);

      ring1.rotation.z = t * 0.24 * motionMult;
      ring2.rotation.z = -t * 0.18 * motionMult;
      ring2.rotation.y = Math.PI * 0.18 + Math.sin(t * 0.35) * 0.16;
      ring3.rotation.z = t * 0.11 * motionMult;

      for (const s of shards) {
        const d = s.userData;
        const a = d.angle + t * d.speed * motionMult;
        s.position.set(
          Math.cos(a) * d.radius,
          d.yOffset + Math.sin(t * d.bobSpeed + d.angle) * 0.24,
          Math.sin(a) * d.radius
        );
        s.rotation.x += dt * 0.65 * motionMult;
        s.rotation.y += dt * 0.8 * motionMult;
      }

      grid.position.z = (t * 0.65 * motionMult) % 1.875;
      particles.rotation.y = t * 0.018 * motionMult + pointer.x * 0.05;

      keyLight.position.x = 3.5 * pointer.x + 1.5;
      keyLight.position.y = 2.6 * pointer.y + 1.5;

      monolith.rotation.y = pointer.x * 0.32;
      monolith.rotation.x = -pointer.y * 0.2;
      monolith.position.y = 0.25 - scrollRatio * 1.05;
      monolith.scale.setScalar(1 - scrollRatio * 0.16);

      camera.position.x = pointer.x * 0.45;
      camera.position.y = 0.6 + pointer.y * 0.28 + scrollRatio * 0.4;
      camera.lookAt(0, 0.15, 0);

      renderer.render(scene, camera);
    }

    // Initial frame draw + start
    renderer.render(scene, camera);
    startLoop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initThreeScene);
  } else {
    initThreeScene();
  }
})();
