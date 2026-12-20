/* ==========================================================================
   TEEN GAME JAM — INTERACTIVE ORCHESTRATION
   GSAP · ScrollTrigger · Lenis · Dynamic UI · 3D Creator Badge
   Performance-tuned with compositor-only scroll animations and clean data.
   ========================================================================== */

(function () {
  const DATA = window.GAMEJAM_DATA;
  if (!DATA) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasST = typeof window.ScrollTrigger !== "undefined";
  if (hasGSAP && hasST) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  // State
  let lenis = null;
  let activeDivisionId = "core";
  let activeFilter = "ALL";
  let activePhase = "phase1";
  let currentModalEvent = null;
  let lastCreatedPass = null;
  const STORAGE_KEY = "teengamejam_saved_badges";

  /* ------------------------------------------------------------------------
     1. SMOOTH SCROLLING (LENIS + SCROLLTRIGGER SYNC)
     ------------------------------------------------------------------------ */
  function initSmoothScroll() {
    if (typeof window.Lenis === "undefined" || prefersReducedMotion) return;
    try {
      lenis = new Lenis({
        duration: 0.85,
        lerp: 0.11,
        smoothWheel: true,
        syncTouch: false,
      });

      if (hasST) {
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenis.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    } catch (e) {
      lenis = null;
    }
  }

  function scrollToTarget(selector) {
    const el = typeof selector === "string" ? document.querySelector(selector) : selector;
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: -40, duration: 0.95 });
    } else {
      el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }
  }

  /* ------------------------------------------------------------------------
     2. CINEMATIC PRELOADER & HERO ENTRANCE
     ------------------------------------------------------------------------ */
  function runHeroEntrance() {
    if (!hasGSAP || prefersReducedMotion) return;
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.from(".hero-kicker", { y: 18, opacity: 0, duration: 0.65 })
      .from(".hero-word", { y: 64, opacity: 0, stagger: 0.14, duration: 0.95 }, "-=0.35")
      .from(".hero-subtitle", { y: 22, opacity: 0, duration: 0.7 }, "-=0.55")
      .from(".hero-actions .btn-chamfer", { y: 18, opacity: 0, stagger: 0.1, duration: 0.55 }, "-=0.4")
      .from(".hero-hud, .hero-bottom", { opacity: 0, duration: 0.75 }, "-=0.45");
  }

  function initPreloader() {
    const preloader = document.getElementById("preloader");
    if (!preloader) {
      runHeroEntrance();
      return;
    }

    const bar = document.getElementById("preloaderBarFill");
    const pct = document.getElementById("preloaderPercent");
    const logo = document.getElementById("preloaderLogo");
    const status = document.getElementById("preloaderStatus");
    const skipBtn = document.getElementById("preloaderSkip");

    if (prefersReducedMotion) {
      preloader.classList.add("is-done");
      return;
    }

    document.body.classList.add("is-locked");
    let finished = false;
    let progress = 0;

    const finish = () => {
      if (finished) return;
      finished = true;
      if (bar) bar.style.width = "100%";
      if (pct) pct.textContent = "100%";
      if (logo) {
        logo.style.opacity = "1";
        logo.style.transform = "scale(1)";
      }
      if (status) status.textContent = "READY TO CREATE";
      preloader.classList.add("is-opening");
      document.body.classList.remove("is-locked");
      runHeroEntrance();
      setTimeout(() => {
        preloader.classList.add("is-done");
        if (hasST) ScrollTrigger.refresh();
      }, 900);
    };

    skipBtn && skipBtn.addEventListener("click", finish);

    const step = () => {
      if (finished) return;
      progress = Math.min(progress + 4.5 + Math.random() * 5.5, 100);
      const rounded = Math.round(progress);
      if (bar) bar.style.width = rounded + "%";
      if (pct) pct.textContent = String(rounded).padStart(2, "0") + "%";
      if (logo) {
        logo.style.opacity = String(0.35 + (0.65 * progress) / 100);
        logo.style.transform = `scale(${0.96 + (0.04 * progress) / 100})`;
      }
      if (status) {
        if (progress > 72) status.textContent = "LAUNCHING 3D ARENA";
        else if (progress > 38) status.textContent = "LOADING CREATOR TRACKS";
      }
      if (progress >= 100) {
        setTimeout(finish, 160);
      } else {
        setTimeout(step, 34);
      }
    };
    setTimeout(step, 70);
  }

  /* ------------------------------------------------------------------------
     3. CUSTOM MAGNETIC CURSOR (SLEEPS WHEN IDLE)
     ------------------------------------------------------------------------ */
  function initCursor() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    const label = document.getElementById("cursorLabel");
    if (!dot || !ring) return;

    document.body.classList.add("has-custom-cursor");
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let cursorRaf = null;

    const loop = () => {
      const dx = mx - rx;
      const dy = my - ry;
      rx += dx * 0.18;
      ry += dy * 0.18;
      ring.style.left = rx + "px";
      ring.style.top = ry + "px";
      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        cursorRaf = requestAnimationFrame(loop);
      } else {
        cursorRaf = null;
      }
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.left = mx + "px";
        dot.style.top = my + "px";
        if (cursorRaf === null) cursorRaf = requestAnimationFrame(loop);
      },
      { passive: true }
    );

    document.addEventListener("pointerover", (e) => {
      const target = e.target.closest("[data-cursor], a, button");
      if (target) {
        ring.classList.add("is-active");
        if (label) label.textContent = target.getAttribute("data-cursor") || "";
      }
    });
    document.addEventListener("pointerout", (e) => {
      if (e.target.closest("[data-cursor], a, button")) {
        ring.classList.remove("is-active");
        if (label) label.textContent = "";
      }
    });

    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.2;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. HEADER, SCROLL SPINE, NAVIGATION & MOBILE DRAWER
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.getElementById("siteHeader");
    const spineFill = document.getElementById("scrollSpineFill");
    const spinePct = document.getElementById("scrollSpinePct");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const menuToggle = document.getElementById("menuToggle");
    const mobileDrawer = document.getElementById("mobileDrawer");

    const sections = ["about", "age-groups", "events", "schedule", "register"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    let scrollTicking = false;
    let lastPct = -1;
    let lastScrolled = null;

    const updateScrollUI = () => {
      scrollTicking = false;
      const y = window.scrollY;
      const scrolled = y > 48;
      if (header && scrolled !== lastScrolled) {
        lastScrolled = scrolled;
        header.classList.toggle("is-scrolled", scrolled);
      }

      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docH > 0 ? Math.min(Math.max(y / docH, 0), 1) : 0;
      const pct = Math.round(ratio * 100);
      if (spineFill) spineFill.style.transform = `scaleY(${ratio})`;
      if (spinePct && pct !== lastPct) {
        lastPct = pct;
        spinePct.textContent = String(pct).padStart(2, "0");
      }
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(updateScrollUI);
        }
      },
      { passive: true }
    );
    updateScrollUI();

    if ("IntersectionObserver" in window && sections.length) {
      const navIO = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle("is-active", link.dataset.section === id);
              });
            }
          }
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );
      sections.forEach((sec) => navIO.observe(sec));

      const ambientIO = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            entry.target.classList.toggle("is-paused", !entry.isIntersecting);
          }
        },
        { threshold: 0 }
      );
      document.querySelectorAll(".ticker-band, .orbit-emblem").forEach((el) => ambientIO.observe(el));
    }

    const closeDrawer = () => {
      if (!mobileDrawer || !menuToggle) return;
      mobileDrawer.classList.remove("is-open");
      mobileDrawer.setAttribute("aria-hidden", "true");
      menuToggle.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("is-locked");
    };

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        closeDrawer();
        scrollToTarget(target);
      });
    });

    if (menuToggle && mobileDrawer) {
      menuToggle.addEventListener("click", () => {
        const open = !mobileDrawer.classList.contains("is-open");
        mobileDrawer.classList.toggle("is-open", open);
        mobileDrawer.setAttribute("aria-hidden", String(!open));
        menuToggle.classList.toggle("is-open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
        document.body.classList.toggle("is-locked", open);
      });
    }

    document.getElementById("backToTop")?.addEventListener("click", () => scrollToTarget("#home"));
  }

  /* ------------------------------------------------------------------------
     5. MANIFESTO SCRUB, PARALLAX, COUNTERS & REVEALS
     ------------------------------------------------------------------------ */
  function initScrollChoreography() {
    const manifestoEl = document.getElementById("manifestoText");
    if (manifestoEl) {
      const raw = manifestoEl.textContent.trim().split(/\s+/);
      manifestoEl.innerHTML = raw.map((w) => `<span class="manifesto-word">${w}</span>`).join(" ");
      const words = manifestoEl.querySelectorAll(".manifesto-word");

      if (hasGSAP && hasST && !prefersReducedMotion) {
        gsap.to(words, {
          opacity: 1,
          stagger: 0.06,
          ease: "none",
          scrollTrigger: {
            trigger: manifestoEl,
            start: "top 82%",
            end: "bottom 46%",
            scrub: 0.5,
          },
        });
      } else {
        words.forEach((w) => (w.style.opacity = "1"));
      }
    }

    if (!hasGSAP || !hasST || prefersReducedMotion) {
      document.querySelectorAll(".counter").forEach((c) => (c.textContent = c.dataset.target));
      return;
    }

    gsap.utils.toArray(".reveal-up").forEach((el) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%", once: true },
      });
    });

    gsap.utils.toArray("[data-parallax]").forEach((el) => {
      const speed = parseFloat(el.dataset.parallax || "0.12");
      gsap.to(el, {
        y: () => -window.innerHeight * speed * 0.4,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    gsap.utils.toArray(".section-watermark").forEach((wm, idx) => {
      gsap.to(wm, {
        x: idx % 2 === 0 ? 110 : -110,
        ease: "none",
        scrollTrigger: { trigger: wm.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    gsap.utils.toArray(".counter").forEach((el) => {
      const target = Number(el.dataset.target || "0");
      const obj = { val: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            val: target,
            duration: 1.2,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = String(Math.round(obj.val));
            },
          });
        },
      });
    });

    const beamFill = document.getElementById("timelineBeamFill");
    if (beamFill) {
      gsap.to(beamFill, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".timeline-wrapper",
          start: "top 72%",
          end: "bottom 60%",
          scrub: 0.35,
        },
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. AGE GROUPS — INTERACTIVE EXPANDING MONOLITHS
     ------------------------------------------------------------------------ */
  function renderDivisions() {
    const stage = document.getElementById("divisionsStage");
    if (!stage) return;

    stage.innerHTML = DATA.divisions
      .map((div, index) => {
        const active = div.id === activeDivisionId;
        return `
          <div
            class="division-panel ${active ? "is-active" : ""}"
            data-division="${div.id}"
            style="--div-accent: ${div.accent}"
            role="tab"
            tabindex="0"
            aria-selected="${active}"
            data-cursor="EXPAND"
          >
            <div class="div-top">
              <span class="div-code">${div.code}</span>
              <span class="div-age-pill">${div.ageRange}</span>
            </div>
            <span class="div-bg-index" aria-hidden="true">0${index + 1}</span>
            <div class="div-core">
              <h3 class="div-name">${div.name}</h3>
              <p class="div-subtitle">${div.subtitle}</p>
              <div class="div-expand">
                <p class="div-desc">${div.description}</p>
                <div class="div-focus-list">
                  ${div.focus.map((f) => `<span class="div-focus-tag">${f}</span>`).join("")}
                </div>
                <div class="div-foot-row">
                  <span class="div-note">${div.entryNote}</span>
                  <button type="button" class="div-cta" data-select-division="${div.id}">
                    JOIN ${div.name} →
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    const panels = stage.querySelectorAll(".division-panel");
    const activate = (id) => {
      activeDivisionId = id;
      panels.forEach((p) => {
        const isAct = p.dataset.division === id;
        p.classList.toggle("is-active", isAct);
        p.setAttribute("aria-selected", String(isAct));
      });
    };

    panels.forEach((panel) => {
      panel.addEventListener("mouseenter", () => {
        if (window.innerWidth > 1024) activate(panel.dataset.division);
      });
      panel.addEventListener("click", (e) => {
        if (e.target.closest("[data-select-division]")) return;
        activate(panel.dataset.division);
      });
      panel.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate(panel.dataset.division);
        }
      });
    });

    stage.querySelectorAll("[data-select-division]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        preselectRegistration(btn.dataset.selectDivision, null);
        scrollToTarget("#register");
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. EVENT DETAILS — FILTERABLE TRACK SHOWCASE & MODAL
     ------------------------------------------------------------------------ */
  function positionFilterUnderline(btn) {
    const underline = document.getElementById("filterUnderline");
    const bar = document.getElementById("eventFilters");
    if (!underline || !btn || !bar) return;
    const bRect = btn.getBoundingClientRect();
    const pRect = bar.getBoundingClientRect();
    underline.style.width = bRect.width + "px";
    underline.style.transform = `translateX(${bRect.left - pRect.left + bar.scrollLeft}px)`;
  }

  function renderEvents() {
    const showcase = document.getElementById("eventsShowcase");
    if (!showcase) return;

    const list =
      activeFilter === "ALL"
        ? DATA.events
        : DATA.events.filter((ev) => ev.category === activeFilter);

    showcase.innerHTML = list
      .map((ev) => {
        let spanClass = "is-half";
        if (activeFilter === "ALL" && ev.featured) spanClass = "is-featured";
        else if (list.length === 1) spanClass = "is-featured";
        return `
          <button type="button" class="event-card ${spanClass}" data-event-id="${ev.id}" data-cursor="DETAILS">
            <div class="event-card-media">
              <img src="${ev.image}" alt="${ev.title}" loading="lazy" decoding="async" />
            </div>
            <div class="event-card-gradient" aria-hidden="true"></div>
            <div class="event-card-sweep" aria-hidden="true"></div>
            <div class="event-card-top">
              <span class="event-code">${ev.code}</span>
              <span class="event-cat-tag">${ev.category}</span>
            </div>
            <div class="event-card-body">
              <div class="event-prize-line">${ev.focusArea}</div>
              <h3 class="event-title">${ev.title}</h3>
              <p class="event-summary">${ev.summary}</p>
              <div class="event-foot">
                <span>${ev.format} · ${ev.teamSize}</span>
                <span class="event-open-cta">VIEW DETAILS →</span>
              </div>
            </div>
          </button>
        `;
      })
      .join("");

    showcase.querySelectorAll(".event-card").forEach((card) => {
      card.addEventListener("click", () => openEventModal(card.dataset.eventId));
    });

    if (hasGSAP && !prefersReducedMotion) {
      gsap.from(showcase.querySelectorAll(".event-card"), {
        y: 26,
        opacity: 0,
        scale: 0.98,
        duration: 0.5,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform",
      });
    }
    if (hasST) ScrollTrigger.refresh();
  }

  function initEventFilters() {
    const bar = document.getElementById("eventFilters");
    if (!bar) return;
    const buttons = bar.querySelectorAll(".filter-btn");
    const first = bar.querySelector(".filter-btn.active");
    if (first) requestAnimationFrame(() => positionFilterUnderline(first));

    window.addEventListener("resize", () => {
      const act = bar.querySelector(".filter-btn.active");
      if (act) positionFilterUnderline(act);
    });

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter;
        buttons.forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle("active", isAct);
          b.setAttribute("aria-selected", String(isAct));
        });
        positionFilterUnderline(btn);
        renderEvents();
      });
    });

    renderEvents();
  }

  function openEventModal(eventId) {
    const ev = DATA.events.find((x) => x.id === eventId);
    const modal = document.getElementById("eventModal");
    if (!ev || !modal) return;
    currentModalEvent = ev;

    const img = document.getElementById("modalImage");
    img.src = ev.image;
    img.alt = ev.title;
    document.getElementById("modalCode").textContent = ev.code;
    document.getElementById("modalCategoryBadge").textContent = ev.category;
    document.getElementById("modalCategory").textContent = ev.focusArea;
    document.getElementById("modalTitle").textContent = ev.title;
    document.getElementById("modalSummary").textContent = ev.summary;

    document.getElementById("modalSpecs").innerHTML = `
      <div class="spec-cell"><span>FORMAT</span><strong>${ev.format}</strong></div>
      <div class="spec-cell"><span>PARTICIPATION</span><strong>${ev.teamSize}</strong></div>
      <div class="spec-cell"><span>EXAMPLE TOOLS</span><strong>${ev.tools}</strong></div>
    `;

    document.getElementById("modalHighlights").innerHTML = ev.highlights
      .map((h) => `<li>${h}</li>`)
      .join("");

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    if (lenis) lenis.stop();
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    if (lenis) lenis.start();
  }

  function initModals() {
    document.getElementById("modalClose")?.addEventListener("click", () => closeModal("eventModal"));
    document.getElementById("modalCloseSecondary")?.addEventListener("click", () => closeModal("eventModal"));
    document.getElementById("eventModal")?.addEventListener("click", (e) => {
      if (e.target.id === "eventModal") closeModal("eventModal");
    });

    document.getElementById("modalRegisterBtn")?.addEventListener("click", () => {
      if (!currentModalEvent) return;
      preselectRegistration(null, currentModalEvent.id);
      closeModal("eventModal");
      setTimeout(() => scrollToTarget("#register"), 160);
    });

    document.getElementById("confirmClose")?.addEventListener("click", () => closeModal("confirmModal"));
    document.getElementById("confirmDoneBtn")?.addEventListener("click", () => closeModal("confirmModal"));
    document.getElementById("confirmModal")?.addEventListener("click", (e) => {
      if (e.target.id === "confirmModal") closeModal("confirmModal");
    });

    document.getElementById("downloadPassBtn")?.addEventListener("click", () => {
      if (lastCreatedPass) downloadSvgPass(lastCreatedPass);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal("eventModal");
        closeModal("confirmModal");
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. PROGRAMME & SCHEDULE — PHASE TIMELINE
     ------------------------------------------------------------------------ */
  function renderSchedule(phaseKey) {
    const phase = DATA.schedule[phaseKey];
    const listEl = document.getElementById("timelineList");
    const themeEl = document.getElementById("scheduleThemeText");
    if (!phase || !listEl) return;

    if (themeEl) themeEl.textContent = phase.subtitle;

    listEl.innerHTML = phase.sessions
      .map(
        (s, idx) => `
        <article class="timeline-item ${idx === 0 ? "is-open" : ""}" tabindex="0" data-cursor="EXPAND">
          <div class="tl-meta">
            <span class="tl-time">${s.time} · ${s.end}</span>
            <span class="tl-cat">${s.category}</span>
          </div>
          <h3 class="tl-title">${s.title}</h3>
          <div class="tl-sub">${s.hall}</div>
          <div class="tl-detail">${s.detail}</div>
          <span class="tl-toggle-hint">${idx === 0 ? "− HIDE BRIEF" : "+ VIEW BRIEF"}</span>
        </article>
      `
      )
      .join("");

    listEl.querySelectorAll(".timeline-item").forEach((item) => {
      const toggle = () => {
        const open = item.classList.toggle("is-open");
        const hint = item.querySelector(".tl-toggle-hint");
        if (hint) hint.textContent = open ? "− HIDE BRIEF" : "+ VIEW BRIEF";
      };
      item.addEventListener("click", toggle);
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });

    if (hasGSAP && !prefersReducedMotion) {
      gsap.from(listEl.querySelectorAll(".timeline-item"), {
        y: 22,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power3.out",
      });
    }
    if (hasST) ScrollTrigger.refresh();
  }

  function initSchedule() {
    const switcher = document.getElementById("daySwitcher");
    const indicator = document.getElementById("dayIndicator");
    if (!switcher) return;

    const tabs = Array.from(switcher.querySelectorAll(".day-tab"));
    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        activePhase = tab.dataset.day;
        tabs.forEach((t) => {
          const isAct = t === tab;
          t.classList.toggle("active", isAct);
          t.setAttribute("aria-selected", String(isAct));
        });
        if (indicator) indicator.style.transform = `translateX(${idx * 100}%)`;
        renderSchedule(activePhase);
      });
    });

    renderSchedule(activePhase);
  }

  /* ------------------------------------------------------------------------
     9. REGISTRATION — INTERACTIVE 3D CREATOR BADGE & SVG EXPORT
     ------------------------------------------------------------------------ */
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function generateQrSvg(seedStr) {
    const size = 7;
    const cell = 6;
    const pad = 4;
    let seed = hashSeed(seedStr || "TGJ");
    const rects = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const isCorner = (x < 2 && y < 2) || (x > size - 3 && y < 2) || (x < 2 && y > size - 3);
        seed = (seed * 1664525 + 1013904223) >>> 0;
        if (isCorner || seed % 3 !== 0) {
          rects.push(
            `<rect x="${pad + x * cell}" y="${pad + y * cell}" width="${cell - 0.8}" height="${cell - 0.8}" fill="#040812"/>`
          );
        }
      }
    }
    const vb = size * cell + pad * 2;
    return `<svg viewBox="0 0 ${vb} ${vb}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${rects.join("")}</svg>`;
  }

  function generateSerial(tag) {
    const code = (hashSeed((tag || "CREATOR") + "TGJ") % 9000) + 1000;
    return `TGJ-${code}`;
  }

  function updatePassPreview() {
    const nameInput = document.getElementById("regFullName");
    const tagInput = document.getElementById("regTag");
    const divSelect = document.getElementById("regDivision");
    const trackSelect = document.getElementById("regTrack");

    const name = (nameInput?.value || "").trim() || "YOUR NAME";
    const tag = ((tagInput?.value || "").trim() || "GAMER_TAG").toUpperCase().replace(/\s+/g, "_");
    const divObj = DATA.divisions.find((d) => d.id === divSelect?.value) || DATA.divisions[2];
    const trackObj = DATA.events.find((e) => e.id === trackSelect?.value) || DATA.events[0];
    const serial = generateSerial(tag + divObj.id);

    const badge = document.getElementById("passBadge");
    if (badge) badge.textContent = divObj.name;
    document.getElementById("passName").textContent = name.toUpperCase();
    document.getElementById("passHandle").textContent = `@${tag}`;
    document.getElementById("passDivision").textContent = `${divObj.name} · ${divObj.ageRange.replace(" YRS", "")}`;
    document.getElementById("passTrack").textContent = trackObj.title;
    document.getElementById("passSerial").textContent = serial;
    document.getElementById("passQr").innerHTML = generateQrSvg(serial + tag);
  }

  function preselectRegistration(divisionId, trackId) {
    const divSelect = document.getElementById("regDivision");
    const trackSelect = document.getElementById("regTrack");
    if (divSelect && divisionId) {
      const exists = Array.from(divSelect.options).some((o) => o.value === divisionId);
      if (exists) divSelect.value = divisionId;
    }
    if (trackSelect && trackId) {
      const exists = Array.from(trackSelect.options).some((o) => o.value === trackId);
      if (exists) trackSelect.value = trackId;
    } else if (trackSelect && divisionId) {
      const divObj = DATA.divisions.find((d) => d.id === divisionId);
      if (divObj?.recommendedTracks?.[0]) {
        trackSelect.value = divObj.recommendedTracks[0];
      }
    }
    updatePassPreview();
    const passEl = document.getElementById("holoPass");
    if (passEl) {
      passEl.classList.remove("is-forging");
      void passEl.offsetWidth;
      passEl.classList.add("is-forging");
    }
  }

  function getSavedPasses() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function updateSavedPassIndicator() {
    const passes = getSavedPasses();
    const bar = document.getElementById("savedPassesBar");
    const text = document.getElementById("savedPassesText");
    if (!bar || !text) return;
    if (passes.length > 0) {
      bar.hidden = false;
      text.textContent = `${passes.length} badge${passes.length > 1 ? "s" : ""} saved in this browser`;
      lastCreatedPass = passes[passes.length - 1];
    } else {
      bar.hidden = true;
    }
  }

  function showConfirmModal(pass) {
    lastCreatedPass = pass;
    const modal = document.getElementById("confirmModal");
    if (!modal) return;
    document.getElementById("confirmTag").textContent = `@${pass.tag}`;
    document.getElementById("confirmSummary").innerHTML = `
      <div class="spec-cell"><span>CREATOR ID</span><strong>${pass.serial}</strong></div>
      <div class="spec-cell"><span>STATUS</span><strong>SAVED LOCALLY</strong></div>
      <div class="spec-cell"><span>NAME</span><strong>${pass.fullName}</strong></div>
      <div class="spec-cell"><span>AGE GROUP</span><strong>${pass.divisionLabel}</strong></div>
      <div class="spec-cell"><span>PRIMARY TRACK</span><strong>${pass.trackTitle}</strong></div>
      <div class="spec-cell"><span>EVENT</span><strong>TEEN GAME JAM</strong></div>
    `;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    if (lenis) lenis.stop();
  }

  function downloadSvgPass(pass) {
    const esc = (s) =>
      String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="520" viewBox="0 0 900 520">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0b182e"/>
          <stop offset="55%" stop-color="#040810"/>
          <stop offset="100%" stop-color="#071930"/>
        </linearGradient>
        <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#1f8bff"/>
          <stop offset="100%" stop-color="#38f0ff"/>
        </linearGradient>
      </defs>
      <rect width="900" height="520" fill="#020408"/>
      <polygon points="36,36 832,36 864,68 864,484 68,484 36,452" fill="url(#bg)" stroke="#38f0ff" stroke-opacity="0.65" stroke-width="2"/>
      <rect x="36" y="36" width="828" height="6" fill="url(#accent)"/>
      <text x="76" y="108" fill="#eef6ff" font-family="Arial, sans-serif" font-size="26" font-weight="800" letter-spacing="4">TEEN GAME JAM</text>
      <text x="76" y="132" fill="#38f0ff" font-family="monospace" font-size="12" letter-spacing="3">PRESS START. CREATE LEGENDS.</text>
      <rect x="650" y="84" width="174" height="38" fill="url(#accent)"/>
      <text x="737" y="108" text-anchor="middle" fill="#02060c" font-family="monospace" font-size="13" font-weight="700" letter-spacing="2">${esc(pass.badgeLabel || "CREATOR")}</text>
      <line x1="76" y1="168" x2="824" y2="168" stroke="#38f0ff" stroke-opacity="0.24"/>
      <text x="76" y="218" fill="#7b8ea8" font-family="monospace" font-size="12" letter-spacing="3">CREATOR NAME</text>
      <text x="76" y="264" fill="#eef6ff" font-family="Arial, sans-serif" font-size="42" font-weight="800">${esc(pass.fullName.toUpperCase())}</text>
      <text x="76" y="298" fill="#38f0ff" font-family="monospace" font-size="20">@${esc(pass.tag)}</text>
      <text x="76" y="360" fill="#7b8ea8" font-family="monospace" font-size="11" letter-spacing="2">AGE GROUP</text>
      <text x="76" y="384" fill="#eef6ff" font-family="monospace" font-size="18" font-weight="700">${esc(pass.divisionLabel)}</text>
      <text x="360" y="360" fill="#7b8ea8" font-family="monospace" font-size="11" letter-spacing="2">PRIMARY TRACK</text>
      <text x="360" y="384" fill="#eef6ff" font-family="monospace" font-size="18" font-weight="700">${esc(pass.trackTitle)}</text>
      <line x1="76" y1="414" x2="824" y2="414" stroke="#38f0ff" stroke-opacity="0.24"/>
      <text x="76" y="450" fill="#38f0ff" font-family="monospace" font-size="16" font-weight="700" letter-spacing="2">${esc(pass.serial)}</text>
      <text x="824" y="450" text-anchor="end" fill="#98abc4" font-family="monospace" font-size="13">TEEN GAME JAM CREATOR BADGE</text>
    </svg>`;

    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${pass.serial}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function triggerSparkBurst() {
    const canvas = document.getElementById("spark-canvas");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.5;
    const sparks = Array.from({ length: 60 }, () => {
      const ang = Math.random() * Math.PI * 2;
      const spd = 3 + Math.random() * 8.5;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        decay: 0.016 + Math.random() * 0.02,
        size: 1.5 + Math.random() * 2.6,
        color: Math.random() > 0.35 ? "#38f0ff" : "#1f8bff",
      };
    });

    const step = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.vy += 0.08;
        s.life -= s.decay;
        if (s.life > 0) {
          alive = true;
          ctx.globalAlpha = s.life;
          ctx.fillStyle = s.color;
          ctx.shadowBlur = 10;
          ctx.shadowColor = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (alive) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    step();
  }

  function initRegistration() {
    const divSelect = document.getElementById("regDivision");
    const trackSelect = document.getElementById("regTrack");
    const form = document.getElementById("registrationForm");
    const holoPass = document.getElementById("holoPass");
    const glare = document.getElementById("holoGlare");
    const tiltWrap = document.getElementById("passTiltWrap");

    if (divSelect) {
      divSelect.innerHTML = DATA.divisions
        .map((d) => `<option value="${d.id}" ${d.id === "core" ? "selected" : ""}>${d.name} (${d.ageRange})</option>`)
        .join("");
    }
    if (trackSelect) {
      trackSelect.innerHTML = DATA.events
        .map((e) => `<option value="${e.id}">${e.title} — ${e.category}</option>`)
        .join("");
    }

    ["regFullName", "regTag", "regDivision", "regTrack"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", updatePassPreview);
      if (el) el.addEventListener("change", updatePassPreview);
    });

    if (tiltWrap && holoPass && !prefersReducedMotion) {
      tiltWrap.addEventListener("pointermove", (e) => {
        const rect = tiltWrap.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 18;
        const rotX = -(py - 0.5) * 14;
        holoPass.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        if (glare) {
          glare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(56,240,255,0.32), transparent 48%)`;
        }
      });
      tiltWrap.addEventListener("pointerleave", () => {
        holoPass.style.transform = "rotateX(0deg) rotateY(0deg)";
      });
    }

    document.getElementById("viewLastPassBtn")?.addEventListener("click", () => {
      if (lastCreatedPass) showConfirmModal(lastCreatedPass);
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fullName = document.getElementById("regFullName").value.trim();
      const tagRaw = document.getElementById("regTag").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const terms = document.getElementById("regTerms").checked;

      const errName = document.getElementById("errFullName");
      const errTag = document.getElementById("errTag");
      const errEmail = document.getElementById("errEmail");
      const errTerms = document.getElementById("errTerms");

      errName.textContent = "";
      errTag.textContent = "";
      errEmail.textContent = "";
      errTerms.textContent = "";

      let valid = true;
      if (fullName.length < 2) {
        errName.textContent = "Please enter your full name.";
        valid = false;
      }
      if (tagRaw.length < 2) {
        errTag.textContent = "Enter a gamer or creator tag.";
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errEmail.textContent = "Enter a valid email address.";
        valid = false;
      }
      if (!terms) {
        errTerms.textContent = "Please confirm your age group details.";
        valid = false;
      }
      if (!valid) return;

      const tag = tagRaw.toUpperCase().replace(/\s+/g, "_");
      const divObj = DATA.divisions.find((d) => d.id === divSelect.value) || DATA.divisions[2];
      const trackObj = DATA.events.find((x) => x.id === trackSelect.value) || DATA.events[0];
      const serial = generateSerial(tag + divObj.id + Date.now().toString().slice(-3));

      const record = {
        serial,
        fullName,
        tag,
        email,
        divisionId: divObj.id,
        divisionLabel: `${divObj.name} (${divObj.ageRange})`,
        badgeLabel: divObj.name,
        trackId: trackObj.id,
        trackTitle: trackObj.title,
        createdAt: new Date().toISOString(),
      };

      try {
        const saved = getSavedPasses();
        saved.push(record);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      } catch {}

      document.getElementById("passSerial").textContent = serial;
      holoPass?.classList.remove("is-forging");
      void holoPass?.offsetWidth;
      holoPass?.classList.add("is-forging");

      triggerSparkBurst();
      updateSavedPassIndicator();
      setTimeout(() => showConfirmModal(record), 260);
    });

    updatePassPreview();
    updateSavedPassIndicator();
  }

  /* ------------------------------------------------------------------------
     10. UPDATES FORM
     ------------------------------------------------------------------------ */
  function initNewsletter() {
    const form = document.getElementById("newsletterForm");
    const msg = document.getElementById("newsletterMsg");
    const input = document.getElementById("newsletterEmail");
    if (!form || !msg || !input) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        msg.textContent = "Enter a valid email address.";
        return;
      }
      msg.textContent = "✓ You're on the local preview list for updates.";
      input.value = "";
    });
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  function boot() {
    initSmoothScroll();
    initNavigation();
    renderDivisions();
    initEventFilters();
    initSchedule();
    initRegistration();
    initModals();
    initNewsletter();
    initCursor();
    initScrollChoreography();
    initPreloader();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
