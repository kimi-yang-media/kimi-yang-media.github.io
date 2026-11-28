/**
 * Yang Tsz Kwan (楊子筠) — Breathable Curatorial Portfolio Engine (v3)
 * GSAP + ScrollTrigger + Lenis + Three.js WebGL
 */

(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  const state = {
    lang: localStorage.getItem("ytk_v2_lang") === "tc" ? "tc" : "en",
    lens: "bw", // Always enter in Dark Mode by default
    route: "/",
    isTransitioning: false,
    heroSlide: 0,
    kwuFilmIdx: 0,
    kwuEthnoExpanded: 0,
    uowActIdx: 0,
    photoViewMode: "reel", // "reel" | "grid"
    threeGeoIdx: 0,
    threeShader: "clay",
    activePortrait: 0,
    lightbox: {
      open: false,
      items: [],
      index: 0
    }
  };

  let lenis = null;
  let routeCleanups = [];
  let webglController = null;
  let lastScrollY = 0;

  function t(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[state.lang] || obj.en || "";
  }

  function addCleanup(fn) {
    routeCleanups.push(fn);
  }

  function unlockReelScroll() {
    document.body.classList.remove("is-reel-locked");
    if (!state.lightbox.open && !document.getElementById("video-modal")?.classList.contains("is-open")) {
      lenis?.start();
    }
  }

  function runCleanups() {
    routeCleanups.forEach((fn) => {
      try {
        fn();
      } catch (_) {}
    });
    routeCleanups = [];
    unlockReelScroll();
    if (webglController) {
      webglController.destroy();
      webglController = null;
    }
    if (window.ScrollTrigger) {
      ScrollTrigger.getAll().forEach((st) => st.kill());
    }
  }

  // =========================================================================
  // LENIS SMOOTH SCROLL
  // =========================================================================
  function initSmoothScroll() {
    if (!window.Lenis) return;
    lenis = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
      wheelMultiplier: 0.95
    });

    lenis.on("scroll", () => {
      if (window.ScrollTrigger) ScrollTrigger.update();
      updateScrollProgress();
    });

    if (window.gsap) {
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  function updateScrollProgress() {
    if (document.body.classList.contains("is-reel-locked")) return;
    const scrollY = window.scrollY;
    const bar = document.getElementById("top-progress");
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    const topbar = document.getElementById("floating-topbar");
    if (topbar) {
      if (scrollY <= 90 || scrollY < lastScrollY - 5) {
        topbar.classList.remove("is-tucked");
      } else if (scrollY > 130 && scrollY > lastScrollY + 5) {
        topbar.classList.add("is-tucked");
      }
    }
    lastScrollY = scrollY;
  }

  // =========================================================================
  // TOPBAR & APPLE DOCK
  // =========================================================================
  function syncPersistentChrome() {
    document.documentElement.setAttribute("data-lang", state.lang);
    document.documentElement.setAttribute("lang", state.lang === "tc" ? "zh-Hant" : "en");
    document.documentElement.setAttribute("data-lens", state.lens);

    setText("topbar-brand", t(DATA.meta.name));
    setText(
      "lens-switch-label",
      state.lens === "color" ? t(DATA.ui.lens.color) : t(DATA.ui.lens.bw)
    );

    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.langBtn === state.lang);
    });

    setText("vmodal-yt", t(DATA.ui.openYoutube));
    setText("vmodal-close", t(DATA.ui.close));
    setText("lb-close", t(DATA.ui.close));

    renderDock();
  }

  function renderDock() {
    const dockItems = document.getElementById("dock-items");
    if (!dockItems) return;

    const routes = [
      { path: "/", num: "", label: t(DATA.ui.dock.home) },
      ...DATA.projects.map((p) => ({
        path: `/work/${p.id}`,
        num: p.index,
        label: t(p.shortNav)
      })),
      { path: "/about", num: "", label: t(DATA.ui.dock.about) }
    ];

    dockItems.innerHTML = routes
      .map((r) => {
        const active = state.route === r.path;
        return `
          <a
            href="#${r.path}"
            class="dock-link ${active ? "is-active" : ""}"
            data-dock-route="${r.path}"
          >
            ${r.num ? `<span class="dock-num">${r.num}</span>` : ""}
            <span>${r.label}</span>
          </a>
        `;
      })
      .join("");

    requestAnimationFrame(updateDockPill);
  }

  function updateDockPill() {
    const pill = document.getElementById("dock-active-pill");
    const dockItems = document.getElementById("dock-items");
    const activeLink = document.querySelector(`.dock-link[data-dock-route="${state.route}"]`);
    if (!pill || !dockItems || !activeLink) return;

    const x = dockItems.offsetLeft + activeLink.offsetLeft;
    const w = activeLink.offsetWidth;

    pill.style.width = `${w}px`;
    pill.style.transform = `translateX(${x}px)`;

    document.querySelectorAll(".dock-link").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.dockRoute === state.route);
    });
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  // =========================================================================
  // MULTI-PAGE ROUTER + GSAP SHUTTER CURTAIN
  // =========================================================================
  function parseHashRoute() {
    const raw = window.location.hash.replace(/^#/, "") || "/";
    if (raw === "/" || raw === "") return "/";
    if (raw === "/about") return "/about";
    if (raw.startsWith("/work/")) {
      const slug = raw.replace("/work/", "");
      if (DATA.projects.some((p) => p.id === slug)) return `/work/${slug}`;
    }
    return "/";
  }

  function getRouteMeta(routePath) {
    if (routePath === "/") return { index: "INDEX", title: t(DATA.meta.name) };
    if (routePath === "/about") return { index: "00", title: t(DATA.profile.kicker) };
    const slug = routePath.replace("/work/", "");
    const proj = DATA.projects.find((p) => p.id === slug);
    return proj ? { index: proj.index, title: t(proj.title) } : { index: "", title: "" };
  }

  function navigateTo(targetRoute, immediate = false) {
    if (state.isTransitioning) return;

    if (immediate || !window.gsap) {
      state.route = targetRoute;
      runCleanups();
      mountCurrentRoute();
      updateDockPill();
      scrollToTopImmediate();
      animateRouteEntrance();
      return;
    }

    if (targetRoute === state.route) return;
    state.isTransitioning = true;
    state.route = targetRoute;
    updateDockPill();

    const curtain = document.getElementById("page-curtain");
    const curtainInner = curtain?.querySelector(".curtain-inner");
    const stage = document.getElementById("route-stage");
    const meta = getRouteMeta(targetRoute);

    setText("curtain-index", meta.index);
    setText("curtain-title", meta.title);

    const tl = gsap.timeline({
      onComplete: () => {
        state.isTransitioning = false;
      }
    });

    tl.set(curtain, { transformOrigin: "bottom center", scaleY: 0 })
      .set(curtainInner, { opacity: 0, y: 14 })
      .to(stage, { scale: 0.98, opacity: 0.2, duration: 0.32, ease: "power2.inOut" }, 0)
      .to(curtain, { scaleY: 1, duration: 0.4, ease: "expo.inOut" }, 0.04)
      .to(curtainInner, { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }, 0.22)
      .add(() => {
        runCleanups();
        mountCurrentRoute();
        updateDockPill();
        scrollToTopImmediate();
        gsap.set(stage, { scale: 1, opacity: 1 });
      })
      .to(curtainInner, { opacity: 0, y: -10, duration: 0.18, ease: "power2.in" }, "+=0.06")
      .set(curtain, { transformOrigin: "top center" })
      .to(curtain, {
        scaleY: 0,
        duration: 0.5,
        ease: "expo.inOut",
        onStart: () => animateRouteEntrance()
      });
  }

  function scrollToTopImmediate() {
    lastScrollY = 0;
    document.getElementById("floating-topbar")?.classList.remove("is-tucked");
    window.scrollTo(0, 0);
    if (lenis && !document.body.classList.contains("is-reel-locked")) {
      lenis.scrollTo(0, { immediate: true });
    }
    const bar = document.getElementById("top-progress");
    if (bar) bar.style.transform = "scaleX(0)";
  }

  function mountCurrentRoute() {
    const stage = document.getElementById("route-stage");
    if (!stage) return;

    if (state.route === "/") {
      stage.innerHTML = renderHomeRoute();
      bindHomeInteractions();
    } else if (state.route === "/about") {
      stage.innerHTML = renderAboutRoute();
      bindAboutInteractions();
    } else if (state.route.startsWith("/work/")) {
      const slug = state.route.replace("/work/", "");
      const projIdx = DATA.projects.findIndex((p) => p.id === slug);
      const proj = DATA.projects[projIdx];
      const nextProj = DATA.projects[(projIdx + 1) % DATA.projects.length];

      if (proj.type === "kwu-tung-case") {
        stage.innerHTML = renderKwuTungRoute(proj, nextProj);
        bindKwuTungInteractions(proj);
      } else if (proj.type === "uow-case") {
        stage.innerHTML = renderUowRoute(proj, nextProj);
        bindUowInteractions(proj);
      } else if (proj.type === "photo-case") {
        stage.innerHTML = renderPhotoRoute(proj, nextProj);
        bindPhotoInteractions(proj);
      } else if (proj.type === "spatial-3d-case") {
        stage.innerHTML = renderSpatial3DRoute(proj);
        bindSpatial3DInteractions(proj);
      }
    }

    if (window.ScrollTrigger) {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }

  function animateRouteEntrance() {
    if (!window.gsap) return;
    const animTargets = document.querySelectorAll("[data-stagger-in]");
    if (animTargets.length) {
      gsap.fromTo(
        animTargets,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.76,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform"
        }
      );
    }

    document.querySelectorAll("[data-scroll-up]").forEach((el) => {
      gsap.fromTo(
        el,
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.84,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true
          }
        }
      );
    });
  }

  // =========================================================================
  // ROUTE 1: HOME — 100VW HERO + BREATHABLE ASYMMETRIC GALLERY INDEX
  // =========================================================================
  function renderHomeRoute() {
    const slides = DATA.projects;
    const activeIdx = state.heroSlide % slides.length;

    return `
      <section class="home-hero" id="home-hero">
        <div class="hero-backdrop-stack" id="hero-backdrop-stack">
          ${slides
            .map(
              (p, i) => `
              <div class="hero-bg-slide ${i === activeIdx ? "is-active" : ""}" data-hero-slide="${i}">
                <img src="${p.heroImage}" alt="${t(p.title)}" loading="eager" />
              </div>
            `
            )
            .join("")}
        </div>
        <div class="hero-scrim"></div>

        <div class="hero-foreground">
          <div>
            <div class="hero-eyebrow-row tabular" data-stagger-in>
              <span>${t(DATA.meta.heroKicker)}</span>
              <span>·</span>
              <span>${DATA.meta.yearSpan}</span>
            </div>

            <div class="line-mask">
              <h1 class="hero-monument-title" data-stagger-in>${t(DATA.meta.name)}</h1>
            </div>

            <p class="hero-role-subtitle" data-stagger-in>${t(DATA.meta.heroRoleLine)}</p>
          </div>

          <div class="hero-reel-Selector" role="tablist" data-stagger-in>
            ${slides
              .map(
                (p, i) => `
                <button
                  type="button"
                  class="reel-dot-btn tabular ${i === activeIdx ? "is-active" : ""}"
                  data-hero-pick="${i}"
                >
                  <span>${p.index}</span>
                  <span>${t(p.shortNav)}</span>
                </button>
              `
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="home-index-section" id="works-index">
        <div class="index-section-header" data-scroll-up>
          <h2>${t(DATA.meta.portfolioTitle)}</h2>
          <span class="index-count tabular">01 — 0${slides.length}</span>
        </div>

        <div class="index-works-list">
          ${slides
            .map(
              (p) => `
              <a
                href="#/work/${p.id}"
                class="index-work-row"
                data-cursor="${t(DATA.ui.openCase)}"
                data-scroll-up
              >
                <div class="index-work-media">
                  <img src="${p.heroImage}" alt="${t(p.title)}" class="lens-img index-parallax-img" loading="lazy" />
                </div>

                <div class="index-work-info">
                  <span class="index-work-meta tabular">${p.index} · ${t(p.category)} · ${p.year}</span>
                  <h3 class="index-work-title">${t(p.title)}</h3>
                  <span class="index-work-cta">
                    <span>${t(DATA.ui.openCase)}</span>
                    <span>→</span>
                  </span>
                </div>
              </a>
            `
            )
            .join("")}
        </div>

        <footer class="home-footer-strip" data-scroll-up>
          <div>${DATA.meta.dualName}</div>
          <div class="home-footer-links">
            <button type="button" class="subtle-link copy-email-btn" data-cursor="COPY">${DATA.meta.email}</button>
            <a href="tel:${DATA.meta.phoneHref}" class="subtle-link tabular">${DATA.meta.phoneDisplay}</a>
            <a href="#/about" class="subtle-link">${t(DATA.ui.dock.about)} →</a>
          </div>
        </footer>
      </section>
    `;
  }

  function bindHomeInteractions() {
    const slides = document.querySelectorAll("[data-hero-slide]");
    const btns = document.querySelectorAll("[data-hero-pick]");

    function setSlide(idx) {
      state.heroSlide = idx;
      slides.forEach((el, i) => el.classList.toggle("is-active", i === idx));
      btns.forEach((b, i) => b.classList.toggle("is-active", i === idx));
    }

    btns.forEach((btn) => {
      const idx = Number(btn.dataset.heroPick);
      btn.addEventListener("mouseenter", () => setSlide(idx));
      btn.addEventListener("click", () => setSlide(idx));
    });

    const timer = setInterval(() => {
      setSlide((state.heroSlide + 1) % DATA.projects.length);
    }, 5400);
    addCleanup(() => clearInterval(timer));

    const heroEl = document.getElementById("home-hero");
    const stackEl = document.getElementById("hero-backdrop-stack");
    if (heroEl && stackEl && window.gsap) {
      const xTo = gsap.quickTo(stackEl, "x", { duration: 0.9, ease: "power3.out" });
      const yTo = gsap.quickTo(stackEl, "y", { duration: 0.9, ease: "power3.out" });
      const onMove = (e) => {
        xTo((e.clientX / window.innerWidth - 0.5) * -20);
        yTo((e.clientY / window.innerHeight - 0.5) * -14);
      };
      heroEl.addEventListener("pointermove", onMove);
      addCleanup(() => heroEl.removeEventListener("pointermove", onMove));
    }

    if (window.gsap && window.ScrollTrigger) {
      document.querySelectorAll(".index-work-row").forEach((row) => {
        const img = row.querySelector(".index-parallax-img");
        if (!img) return;
        gsap.fromTo(
          img,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: row,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          }
        );
      });
    }
  }

  // =========================================================================
  // ROUTE 2: ECHOES OF KWU TUNG — CLEAN UNCLUTTERED HEADER + CINEMA STAGE
  // =========================================================================
  function renderKwuTungRoute(proj, nextProj) {
    const activeFilm = proj.films[state.kwuFilmIdx] || proj.films[0];
    const fr = proj.fieldResearch;
    const ac = proj.aerialComparison;
    const eth = proj.ethnography;

    return `
      <article class="case-page">
        <!-- Step 1: Calm Open Title Header (Zero messy overlay on artwork!) -->
        <header class="case-editorial-header" data-stagger-in>
          <div>
            <p class="case-eyebrow tabular">${proj.index} · ${proj.year}</p>
            <div class="line-mask">
              <h1 class="case-display-title">${t(proj.title)}</h1>
            </div>
          </div>

          <div class="apple-film-tabs" role="tablist">
            ${proj.films
              .map(
                (f, idx) => `
                <button
                  type="button"
                  class="apple-film-tab ${idx === state.kwuFilmIdx ? "is-active" : ""}"
                  data-kwu-film="${idx}"
                >
                  ${t(f.pill)}
                </button>
              `
              )
              .join("")}
          </div>
        </header>

        <!-- Step 2: Uncluttered Pure Widescreen Cinema Frame -->
        <section class="case-cinema-wrap" data-stagger-in>
          <div class="case-cinema-stage" id="kwu-play-stage" data-cursor="${t(DATA.ui.watchFilm)}">
            <img src="${activeFilm.cover}" alt="${t(proj.title)}" class="lens-img" id="kwu-hero-img" />
            <div class="cinema-play-circle" aria-hidden="true">▶</div>
          </div>
        </section>

        <!-- Step 3: Breathable Unboxed Editorial Intro -->
        <section class="case-editorial-intro" data-scroll-up>
          <div class="editorial-meta-list" id="kwu-meta-list">
            ${renderKwuEditorialMeta(activeFilm)}
          </div>
          <p class="editorial-synopsis-col" id="kwu-synopsis">${t(activeFilm.synopsis)}</p>
        </section>

        <!-- Chapter 1: Fieldwork -->
        <section class="creative-block" data-scroll-up>
          <div class="block-divider"></div>
          <div class="block-head">
            <div>
              <p class="block-kicker tabular">01 · ${t(fr.kicker)}</p>
              <h2 class="block-title">${t(fr.title)}</h2>
            </div>
          </div>

          <div class="field-editorial-split">
            <div class="field-col">
              <h4>${t(fr.groundworkTitle)}</h4>
              <p>${t(fr.groundworkText)}</p>
            </div>
            <div class="field-col">
              <h4>${t(fr.backgroundTitle)}</h4>
              <p>${t(fr.backgroundParagraphs[0])}</p>
              <p>${t(fr.backgroundParagraphs[1])}</p>
            </div>
          </div>

          <div class="horizontal-reel-track" data-drag-scroll data-wheel-horizontal data-lenis-prevent>
            ${fr.archiveImages
              .map(
                (item, idx) => `
                <figure
                  class="reel-card"
                  data-lb-group="kwu-archive"
                  data-lb-idx="${idx}"
                  data-cursor="${item.code}"
                >
                  <img
                    src="${item.src}"
                    alt=""
                    class="lens-img"
                    style="object-position: ${item.pos};"
                    loading="lazy"
                  />
                </figure>
              `
              )
              .join("")}
          </div>
        </section>

        <!-- Chapter 2: Aerial Comparison -->
        <section class="creative-block" data-scroll-up>
          <div class="block-divider"></div>
          <div class="block-head">
            <div>
              <p class="block-kicker tabular">02 · ${t(ac.kicker)}</p>
              <h2 class="block-title">${t(ac.title)}</h2>
            </div>
          </div>

          <div class="compare-stage-wrap">
            <p class="compare-lead">${t(ac.description)}</p>

            <div class="compare-slider" id="kwu-compare-slider" data-cursor="↔">
              <div class="compare-layer compare-after">
                <img src="${ac.afterImg}" alt="${t(ac.afterLabel)}" />
              </div>
              <div class="compare-layer compare-before">
                <img src="${ac.beforeImg}" alt="${t(ac.beforeLabel)}" />
              </div>

              <span class="compare-tag left">${t(ac.beforeLabel)}</span>
              <span class="compare-tag right">${t(ac.afterLabel)}</span>

              <div class="compare-handle" aria-hidden="true">
                <div class="compare-knob">↔</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Chapter 3: Ethnography & Insights -->
        <section class="creative-block" data-scroll-up>
          <div class="block-divider"></div>
          <div class="block-head">
            <div>
              <p class="block-kicker tabular">03 · ${t(eth.kicker)}</p>
              <h2 class="block-title">${t(eth.title)}</h2>
            </div>
          </div>

          <div class="ethno-panels-wrap">
            ${eth.panels
              .map(
                (p, pIdx) => `
                <div
                  class="ethno-panel ${pIdx === state.kwuEthnoExpanded ? "is-expanded" : ""}"
                  data-ethno-panel="${pIdx}"
                >
                  <div class="ethno-panel-head">
                    <span class="ethno-num tabular">${p.num}</span>
                    <h3 class="ethno-title">${t(p.title)}</h3>
                  </div>
                  <p class="ethno-body">${t(p.body)}</p>
                  <div class="ethno-triptych">
                    ${p.images
                      .map(
                        (im, sIdx) => `
                        <div
                          class="ethno-thumb"
                          data-lb-group="kwu-ethno-${pIdx}"
                          data-lb-idx="${sIdx}"
                          data-cursor="0${sIdx + 1}"
                        >
                          <img
                            src="${im.src}"
                            alt=""
                            class="lens-img"
                            style="object-position: ${im.pos};"
                            loading="lazy"
                          />
                        </div>
                      `
                      )
                      .join("")}
                  </div>
                </div>
              `
              )
              .join("")}
          </div>

          <div class="insights-bento-wrap">
            <p class="insights-lead-line">${t(eth.synthesisLead)}</p>
            <div class="insights-bento-grid">
              ${eth.insights
                .map(
                  (ins) => `
                  <div class="insight-bento-card">
                    <span class="insight-bento-num tabular">${ins.code}</span>
                    <h4>${t(ins.title)}</h4>
                    <p>${t(ins.body)}</p>
                  </div>
                `
                )
                .join("")}
            </div>
          </div>
        </section>

        ${renderNextWorkBanner(nextProj)}
      </article>
    `;
  }

  function renderKwuEditorialMeta(film) {
    return `
      <div class="editorial-meta-item">
        <span class="editorial-meta-label">${t(DATA.ui.formatLabel)}</span>
        <p class="editorial-meta-val tabular">${t(film.specs)}</p>
      </div>
      <div class="editorial-meta-item">
        <span class="editorial-meta-label">${t(DATA.ui.roleLabel)}</span>
        <p class="editorial-meta-val">${t(film.role)}</p>
      </div>
      ${
        film.award
          ? `
          <div class="editorial-meta-item">
            <span class="editorial-meta-label">${t(DATA.ui.awardLabel)}</span>
            <p class="editorial-meta-val">${t(film.award)}</p>
          </div>
        `
          : ""
      }
    `;
  }

  function bindKwuTungInteractions(proj) {
    bindHorizontalDragTracks();

    document.querySelectorAll("[data-kwu-film]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.kwuFilm);
        if (idx === state.kwuFilmIdx) return;
        state.kwuFilmIdx = idx;
        const film = proj.films[idx];

        document.querySelectorAll("[data-kwu-film]").forEach((b, i) => {
          b.classList.toggle("is-active", i === idx);
        });

        const heroImg = document.getElementById("kwu-hero-img");
        if (heroImg) {
          heroImg.style.opacity = "0.2";
          setTimeout(() => {
            heroImg.src = film.cover;
            heroImg.style.opacity = "1";
          }, 180);
        }

        setText("kwu-synopsis", t(film.synopsis));
        const metaList = document.getElementById("kwu-meta-list");
        if (metaList) metaList.innerHTML = renderKwuEditorialMeta(film);
      });
    });

    document.getElementById("kwu-play-stage")?.addEventListener("click", () => {
      const film = proj.films[state.kwuFilmIdx];
      openVideoModal({
        title: t(proj.title),
        specs: t(film.specs),
        role: `${t(DATA.ui.roleLabel)}: ${t(film.role)}`,
        youtubeId: film.youtubeId,
        youtubeUrl: film.youtubeUrl,
        cover: film.cover
      });
    });

    const slider = document.getElementById("kwu-compare-slider");
    if (slider) {
      let active = false;
      const updateSplit = (clientX) => {
        const rect = slider.getBoundingClientRect();
        const pct = Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100));
        slider.style.setProperty("--split", `${pct.toFixed(2)}%`);
      };
      slider.addEventListener("pointerdown", (e) => {
        active = true;
        updateSplit(e.clientX);
        slider.setPointerCapture?.(e.pointerId);
      });
      slider.addEventListener("pointermove", (e) => {
        if (active) updateSplit(e.clientX);
      });
      slider.addEventListener("pointerup", () => {
        active = false;
      });
    }

    document.querySelectorAll("[data-ethno-panel]").forEach((panel) => {
      const idx = Number(panel.dataset.ethnoPanel);
      const expand = () => {
        state.kwuEthnoExpanded = idx;
        document.querySelectorAll("[data-ethno-panel]").forEach((p, i) => {
          p.classList.toggle("is-expanded", i === idx);
        });
      };
      panel.addEventListener("mouseenter", expand);
      panel.addEventListener("click", expand);
    });
  }

  // =========================================================================
  // ROUTE 3: UOW AVIATION CAMP — CLEAR OPTICAL LOUPE & BREATHABLE LAYOUT
  // =========================================================================
  function renderUowRoute(proj, nextProj) {
    const activeAct = proj.pacing.acts[state.uowActIdx] || proj.pacing.acts[0];

    return `
      <article class="case-page">
        <header class="case-editorial-header" data-stagger-in>
          <div>
            <p class="case-eyebrow tabular">${proj.index} · ${proj.year}</p>
            <div class="line-mask">
              <h1 class="case-display-title">${t(proj.title)}</h1>
            </div>
          </div>
        </header>

        <section class="case-cinema-wrap" data-stagger-in>
          <div class="case-cinema-stage" id="uow-play-stage" data-cursor="${t(DATA.ui.watchFilm)}">
            <img src="${proj.heroImage}" alt="${t(proj.title)}" class="lens-img" />
            <div class="cinema-play-circle" aria-hidden="true">▶</div>
          </div>
        </section>

        <section class="case-editorial-intro" data-scroll-up>
          <div class="editorial-meta-list">
            <div class="editorial-meta-item">
              <span class="editorial-meta-label">${t(DATA.ui.formatLabel)}</span>
              <p class="editorial-meta-val tabular">${t(proj.specs)}</p>
            </div>
            <div class="editorial-meta-item">
              <span class="editorial-meta-label">${t(DATA.ui.roleLabel)}</span>
              <p class="editorial-meta-val">${t(proj.role)}</p>
            </div>
          </div>
          <p class="editorial-synopsis-col">${t(proj.synopsis)}</p>
        </section>

        <!-- Chapter 1: Clear Unobstructed Optical Magnifying Loupe -->
        <section class="creative-block" data-scroll-up>
          <div class="block-divider"></div>
          <div class="block-head">
            <div>
              <p class="block-kicker tabular">01 · ${t(proj.blueprintSection.kicker)}</p>
              <h2 class="block-title">${t(proj.blueprintSection.headline)}</h2>
            </div>
          </div>

          <div class="blueprint-grid">
            <div class="blueprint-story-stack">
              <div class="story-item">
                <span class="story-item-label">${t(proj.task.label)}</span>
                <p>${t(proj.task.body)}</p>
              </div>
              <div class="story-item">
                <span class="story-item-label">${t(proj.blueprint.label)}</span>
                <p>${t(proj.blueprint.body)}</p>
              </div>
              <div class="story-item">
                <span class="story-item-label">${t(proj.result.label)}</span>
                <p>${t(proj.result.body)}</p>
              </div>
            </div>

            <!-- Zero data-cursor text pill here so the magnifying glass center is 100% clear! -->
            <div
              class="loupe-container"
              id="uow-loupe-box"
              data-suppress-cursor
              data-lb-group="uow-blueprint"
              data-lb-idx="0"
            >
              <img src="${proj.blueprint.image}" alt="Handwritten Blueprint" class="loupe-base-img" />
              <div
                class="optical-loupe"
                id="uow-optical-loupe"
                style="background-image: url('${proj.blueprint.image}');"
              ></div>
              <span class="loupe-touch-badge">${state.lang === "tc" ? "點擊放大 ↗" : "Tap to Zoom ↗"}</span>
            </div>
          </div>
        </section>

        <!-- Chapter 2: Two-Act Structure -->
        <section class="creative-block" data-scroll-up>
          <div class="block-divider"></div>
          <div class="block-head">
            <div>
              <p class="block-kicker tabular">02 · ${t(proj.pacing.kicker)}</p>
              <h2 class="block-title">${t(proj.pacing.label)}</h2>
            </div>
            <div class="apple-film-tabs" role="tablist">
              ${proj.pacing.acts
                .map(
                  (act, idx) => `
                  <button
                    type="button"
                    class="apple-film-tab ${idx === state.uowActIdx ? "is-active" : ""}"
                    data-uow-act="${idx}"
                  >
                    ${t(act.tab)}
                  </button>
                `
                )
                .join("")}
            </div>
          </div>

          <div class="act-switcher-wrap">
            <p class="compare-lead">${t(proj.pacing.body)}</p>
            <div class="act-stills-triptych" id="uow-act-triptych">
              ${renderUowActStills(activeAct, state.uowActIdx)}
            </div>
          </div>
        </section>

        ${renderNextWorkBanner(nextProj)}
      </article>
    `;
  }

  function renderUowActStills(actObj, actIdx) {
    return actObj.images
      .map(
        (im, i) => `
        <div
          class="act-still-frame"
          data-lb-group="uow-act-${actIdx}"
          data-lb-idx="${i}"
          data-cursor="0${i + 1}"
        >
          <img
            src="${im.src}"
            alt=""
            class="lens-img"
            style="object-position: ${im.pos};"
            loading="lazy"
          />
        </div>
      `
      )
      .join("");
  }

  function bindUowInteractions(proj) {
    document.getElementById("uow-play-stage")?.addEventListener("click", () => {
      openVideoModal({
        title: t(proj.title),
        specs: t(proj.specs),
        role: `${t(DATA.ui.roleLabel)}: ${t(proj.role)}`,
        youtubeId: proj.youtubeId,
        youtubeUrl: proj.youtubeUrl,
        cover: proj.heroImage
      });
    });

    const box = document.getElementById("uow-loupe-box");
    const loupe = document.getElementById("uow-optical-loupe");
    if (box && loupe) {
      const zoom = 2.45;
      box.addEventListener("pointermove", (e) => {
        const rect = box.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        loupe.style.left = `${x}px`;
        loupe.style.top = `${y}px`;
        loupe.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
        const bgX = -(x * zoom - loupe.offsetWidth / 2);
        const bgY = -(y * zoom - loupe.offsetHeight / 2);
        loupe.style.backgroundPosition = `${bgX}px ${bgY}px`;
      });
    }

    document.querySelectorAll("[data-uow-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.uowAct);
        if (idx === state.uowActIdx) return;
        state.uowActIdx = idx;

        document.querySelectorAll("[data-uow-act]").forEach((b, i) => {
          b.classList.toggle("is-active", i === idx);
        });

        const container = document.getElementById("uow-act-triptych");
        if (container) {
          container.innerHTML = renderUowActStills(proj.pacing.acts[idx], idx);
          if (window.gsap) {
            gsap.fromTo(
              container.children,
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.42, stagger: 0.06, ease: "power2.out" }
            );
          }
        }
      });
    });
  }

  // =========================================================================
  // ROUTE 4: LOCKED 100SVH INERTIAL HORIZONTAL PHOTOGRAPHY REEL
  // (Zero vertical page wiggle when rolling mouse wheel!)
  // =========================================================================
  function renderPhotoRoute(proj, nextProj) {
    const isReel = state.photoViewMode === "reel";

    return `
      <article
        class="photo-exhibition-page ${isReel ? "is-reel-mode" : "is-grid-mode"}"
        id="photo-page-root"
      >
        <div class="photo-top-bar" data-stagger-in>
          <div>
            <p class="block-kicker tabular">${proj.index} · ${proj.year}</p>
            <h1 class="photo-page-title">${t(proj.title)}</h1>
          </div>

          <div class="apple-film-tabs" role="tablist">
            <button
              type="button"
              class="apple-film-tab ${isReel ? "is-active" : ""}"
              data-photo-mode="reel"
            >
              ${t(DATA.ui.photoModes.reel)}
            </button>
            <button
              type="button"
              class="apple-film-tab ${!isReel ? "is-active" : ""}"
              data-photo-mode="grid"
            >
              ${t(DATA.ui.photoModes.grid)}
            </button>
          </div>
        </div>

        <div id="photo-stage-mount" style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0;">
          ${isReel ? renderPhotoLockedReel(proj) : renderPhotoContactGrid(proj, nextProj)}
        </div>
      </article>
    `;
  }

  function renderPhotoLockedReel(proj) {
    return `
      <div class="photo-reel-mask" id="photo-reel-mask">
        <div class="photo-reel-track-gpu" id="photo-reel-track-gpu">
          ${proj.photos
            .map(
              (src, idx) => `
              <figure
                class="photo-reel-slide"
                data-lb-group="photo-all"
                data-lb-idx="${idx}"
                data-cursor="0${idx + 1}"
              >
                <img src="${src}" alt="" class="lens-img" loading="eager" />
              </figure>
            `
            )
            .join("")}
        </div>
      </div>

      <div class="photo-reel-progress-wrap tabular">
        <span style="font-size: 0.74rem; color: var(--ink-muted);" id="photo-reel-counter">01 — 09</span>
        <div class="photo-reel-bar">
          <div class="photo-reel-bar-fill" id="photo-reel-bar-fill"></div>
        </div>
      </div>
    `;
  }

  function renderPhotoContactGrid(proj, nextProj) {
    return `
      <div>
        <div class="photo-contact-grid">
          ${proj.photos
            .map(
              (src, idx) => `
              <figure
                class="photo-grid-item"
                data-lb-group="photo-all"
                data-lb-idx="${idx}"
                data-cursor="0${idx + 1}"
              >
                <img src="${src}" alt="" class="lens-img" loading="lazy" />
              </figure>
            `
            )
            .join("")}
        </div>
        ${renderNextWorkBanner(nextProj)}
      </div>
    `;
  }

  let activeReelCleanup = null;

  function mountLockedPhotoPhysics() {
    if (activeReelCleanup) {
      activeReelCleanup();
      activeReelCleanup = null;
    }

    const mask = document.getElementById("photo-reel-mask");
    const track = document.getElementById("photo-reel-track-gpu");
    const fill = document.getElementById("photo-reel-bar-fill");
    const counter = document.getElementById("photo-reel-counter");
    if (!mask || !track) {
      unlockReelScroll();
      return;
    }

    // Lock body & stop vertical Lenis so vertical scroll is 100% impossible!
    window.scrollTo(0, 0);
    document.body.classList.add("is-reel-locked");
    document.getElementById("floating-topbar")?.classList.remove("is-tucked");
    lenis?.stop();

    let targetX = 0;
    let currentX = 0;
    let maxScroll = 0;
    let isDown = false;
    let startX = 0;
    let lastClientX = 0;
    let velocity = 0;
    let startTarget = 0;
    let dragged = false;
    let rafId = null;

    function computeMax() {
      maxScroll = Math.max(0, track.scrollWidth - mask.clientWidth);
      targetX = Math.max(0, Math.min(maxScroll, targetX));
    }

    const onWheel = (e) => {
      e.preventDefault();
      computeMax();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      targetX = Math.max(0, Math.min(maxScroll, targetX + delta * 1.15));
    };

    const onPointerDown = (e) => {
      isDown = true;
      dragged = false;
      velocity = 0;
      startX = e.clientX;
      lastClientX = e.clientX;
      startTarget = targetX;
      mask.classList.add("is-grabbing");
      mask.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      velocity = lastClientX - e.clientX;
      lastClientX = e.clientX;
      if (Math.abs(dx) > 6) dragged = true;
      computeMax();
      targetX = Math.max(0, Math.min(maxScroll, startTarget - dx * 1.35));
    };

    const onPointerUp = () => {
      if (isDown && Math.abs(velocity) > 2) {
        computeMax();
        targetX = Math.max(0, Math.min(maxScroll, targetX + velocity * 10));
      }
      isDown = false;
      mask.classList.remove("is-grabbing");
    };

    const onClickCapture = (e) => {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
        dragged = false;
      }
    };

    function tick() {
      computeMax();
      currentX += (targetX - currentX) * 0.1;
      track.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;

      const progress = maxScroll > 0 ? currentX / maxScroll : 0;
      if (fill) {
        fill.style.transform = `scaleX(${Math.max(0.11, progress).toFixed(4)})`;
      }
      if (counter) {
        const idx = Math.min(9, Math.max(1, Math.round(progress * 8) + 1));
        counter.textContent = `0${idx} — 09`;
      }

      const bar = document.getElementById("top-progress");
      if (bar) bar.style.transform = `scaleX(${progress.toFixed(4)})`;

      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    mask.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    mask.addEventListener("click", onClickCapture, true);
    window.addEventListener("resize", computeMax);

    computeMax();
    tick();

    activeReelCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", onWheel);
      mask.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      mask.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("resize", computeMax);
      unlockReelScroll();
    };
  }

  function bindPhotoInteractions(proj) {
    const projIdx = DATA.projects.findIndex((p) => p.id === proj.id);
    const nextProj = DATA.projects[(projIdx + 1) % DATA.projects.length];

    if (state.photoViewMode === "reel") {
      mountLockedPhotoPhysics();
    } else {
      unlockReelScroll();
    }

    addCleanup(() => {
      if (activeReelCleanup) {
        activeReelCleanup();
        activeReelCleanup = null;
      }
    });

    document.querySelectorAll("[data-photo-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.photoMode;
        if (mode === state.photoViewMode) return;
        state.photoViewMode = mode;

        const root = document.getElementById("photo-page-root");
        root?.classList.toggle("is-reel-mode", mode === "reel");
        root?.classList.toggle("is-grid-mode", mode === "grid");

        document.querySelectorAll("[data-photo-mode]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.photoMode === mode);
        });

        const mount = document.getElementById("photo-stage-mount");
        if (mount) {
          if (activeReelCleanup) {
            activeReelCleanup();
            activeReelCleanup = null;
          }
          mount.innerHTML =
            mode === "reel"
              ? renderPhotoLockedReel(proj)
              : renderPhotoContactGrid(proj, nextProj);

          if (mode === "reel") {
            mountLockedPhotoPhysics();
          } else {
            unlockReelScroll();
            scrollToTopImmediate();
          }

          if (window.gsap) {
            gsap.fromTo(mount, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
          }
        }
      });
    });
  }

  // =========================================================================
  // ROUTE 5: THREE.JS WEBGL STUDIO (#/work/spatial-3d)
  // =========================================================================
  function renderSpatial3DRoute(proj) {
    return `
      <article class="case-page">
        <header class="case-editorial-header" data-stagger-in>
          <div>
            <p class="case-eyebrow tabular">${proj.index} · ${t(proj.statusBadge)} · ${proj.year}</p>
            <div class="line-mask">
              <h1 class="case-display-title">${t(proj.title)}</h1>
            </div>
          </div>
        </header>

        <section class="webgl-studio-wrap" data-stagger-in>
          <div class="webgl-stage-box" data-lenis-prevent>
            <div class="webgl-hud-top">
              <div class="apple-film-tabs">
                ${proj.geometries
                  .map(
                    (g, i) => `
                    <button
                      type="button"
                      class="apple-film-tab ${i === state.threeGeoIdx ? "is-active" : ""}"
                      data-three-geo="${i}"
                    >
                      ${t(g.label)}
                    </button>
                  `
                  )
                  .join("")}
              </div>

              <div class="apple-film-tabs">
                ${["clay", "wire", "chrome"]
                  .map(
                    (sh) => `
                    <button
                      type="button"
                      class="apple-film-tab ${state.threeShader === sh ? "is-active" : ""}"
                      data-three-shader="${sh}"
                    >
                      ${t(DATA.ui.shaderModes[sh])}
                    </button>
                  `
                  )
                  .join("")}
              </div>
            </div>

            <canvas id="three-studio-canvas" class="webgl-canvas" data-cursor="3D" data-lenis-prevent></canvas>
          </div>
        </section>

        <section class="case-editorial-intro" data-scroll-up>
          <div class="editorial-meta-list">
            <div class="editorial-meta-item">
              <span class="editorial-meta-label">${t(DATA.ui.formatLabel)}</span>
              <p class="editorial-meta-val tabular">${t(proj.specs)}</p>
            </div>
            <div class="editorial-meta-item">
              <span class="editorial-meta-label">${t(DATA.ui.roleLabel)}</span>
              <p class="editorial-meta-val">${t(proj.role)}</p>
            </div>
          </div>
          <p class="editorial-synopsis-col">${t(proj.synopsis)}</p>
        </section>

        <!-- Profile Portal Banner: B&W in Dark mode, Color in Light mode, Eye-Level Alignment -->
        <div class="next-portal-wrap" data-scroll-up>
          <a href="#/about" class="next-portal-banner is-profile-banner" data-cursor="${t(DATA.ui.dock.about)}">
            <img src="${DATA.profile.portraits[0].src}" alt="${t(DATA.meta.name)}" />
            <div class="next-portal-content">
              <p class="block-kicker">${t(DATA.ui.dock.about)}</p>
              <h3 class="next-portal-title">${DATA.meta.dualName}</h3>
            </div>
            <span class="portal-cta-pill">
              <span>${t(DATA.ui.openCase)}</span>
              <span>→</span>
            </span>
          </a>
        </div>
      </article>
    `;
  }

  function bindSpatial3DInteractions() {
    const canvas = document.getElementById("three-studio-canvas");
    if (canvas && window.THREE) {
      webglController = createThreeStudio(canvas);
    }

    document.querySelectorAll("[data-three-geo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.threeGeo);
        state.threeGeoIdx = idx;
        document.querySelectorAll("[data-three-geo]").forEach((b, i) => {
          b.classList.toggle("is-active", i === idx);
        });
        webglController?.setGeometry(idx);
      });
    });

    document.querySelectorAll("[data-three-shader]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sh = btn.dataset.threeShader;
        state.threeShader = sh;
        document.querySelectorAll("[data-three-shader]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.threeShader === sh);
        });
        webglController?.setShader(sh);
      });
    });
  }

  function createThreeStudio(canvas) {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.35, 5.2);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x18181c, 0.85));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdcdce6, 1.45);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    let grid = new THREE.GridHelper(
      10,
      20,
      state.lens === "color" ? 0xb4b4be : 0x36363e,
      state.lens === "color" ? 0xd8d8df : 0x1a1a20
    );
    grid.position.y = -1.65;
    scene.add(grid);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    function makeMaterials(mode) {
      const isLight = state.lens === "color";
      if (mode === "chrome") {
        return {
          solid: new THREE.MeshStandardMaterial({
            color: isLight ? 0x1e1e24 : 0xd8d8de,
            metalness: 0.86,
            roughness: isLight ? 0.22 : 0.18
          }),
          wire: null
        };
      }
      if (mode === "wire") {
        return {
          solid: new THREE.MeshStandardMaterial({
            color: isLight ? 0xf7f7f5 : 0x111114,
            metalness: 0.06,
            roughness: 0.9,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1
          }),
          wire: new THREE.MeshBasicMaterial({
            color: isLight ? 0x111114 : 0xf5f5f7,
            wireframe: true,
            transparent: true,
            opacity: isLight ? 0.62 : 0.72
          })
        };
      }
      return {
        solid: new THREE.MeshStandardMaterial({
          color: isLight ? 0xb4b4bc : 0xe6e6ea,
          metalness: 0.08,
          roughness: isLight ? 0.52 : 0.58
        }),
        wire: null
      };
    }

    function clearGroup() {
      while (rootGroup.children.length > 0) {
        const child = rootGroup.children[0];
        child.geometry?.dispose?.();
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material?.dispose?.();
        rootGroup.remove(child);
      }
    }

    function rebuildScene() {
      clearGroup();
      const mats = makeMaterials(state.threeShader);

      if (state.threeGeoIdx === 0) {
        const specs = [
          { w: 2.3, h: 0.36, d: 1.5, x: -0.15, y: -1.0, z: 0, ry: 0.12 },
          { w: 2.0, h: 0.38, d: 1.35, x: 0.22, y: -0.52, z: 0.08, ry: -0.08 },
          { w: 2.45, h: 0.4, d: 1.2, x: -0.25, y: -0.02, z: -0.06, ry: 0.18 },
          { w: 1.85, h: 0.42, d: 1.15, x: 0.32, y: 0.48, z: 0.1, ry: -0.15 },
          { w: 1.4, h: 0.46, d: 0.95, x: 0.05, y: 1.0, z: -0.05, ry: 0.24 }
        ];
        specs.forEach((s) => {
          const geo = new THREE.BoxGeometry(s.w, s.h, s.d, 4, 1, 3);
          const mesh = new THREE.Mesh(geo, mats.solid);
          mesh.position.set(s.x, s.y, s.z);
          mesh.rotation.y = s.ry;
          rootGroup.add(mesh);
          if (mats.wire) {
            const wMesh = new THREE.Mesh(geo, mats.wire);
            wMesh.position.copy(mesh.position);
            wMesh.rotation.copy(mesh.rotation);
            rootGroup.add(wMesh);
          }
        });
      } else if (state.threeGeoIdx === 1) {
        const geo = new THREE.TorusKnotGeometry(1.02, 0.32, 160, 26);
        rootGroup.add(new THREE.Mesh(geo, mats.solid));
        if (mats.wire) rootGroup.add(new THREE.Mesh(geo, mats.wire));
      } else {
        const geo = new THREE.IcosahedronGeometry(1.38, 2);
        rootGroup.add(new THREE.Mesh(geo, mats.solid));
        if (mats.wire) rootGroup.add(new THREE.Mesh(geo, mats.wire));
      }
    }

    function resize() {
      const box = canvas.parentElement;
      if (!box) return;
      const w = box.clientWidth;
      const h = box.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0.55;
    let targetRotX = 0.18;
    let targetZoom = 5.2;
    let rafId = null;

    const onDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!isDragging) return;
      targetRotY += (e.clientX - prevX) * 0.008;
      targetRotX = Math.max(-0.9, Math.min(0.9, targetRotX + (e.clientY - prevY) * 0.008));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => {
      isDragging = false;
    };
    const onWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      targetZoom = Math.max(3.1, Math.min(7.8, targetZoom + e.deltaY * 0.003));
    };

    // Two-finger pinch-to-zoom for mobile touchscreens
    let pinchStartDist = 0;
    let pinchStartZoom = 5.2;
    const onTouchStart = (e) => {
      if (e.touches.length === 2) {
        isDragging = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchStartDist = Math.hypot(dx, dy);
        pinchStartZoom = targetZoom;
      }
    };
    const onTouchMove = (e) => {
      if (e.touches.length === 2 && pinchStartDist > 0) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const scale = pinchStartDist / Math.max(10, dist);
        targetZoom = Math.max(3.1, Math.min(7.8, pinchStartZoom * scale));
      }
    };
    const onTouchEnd = () => {
      pinchStartDist = 0;
    };

    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    canvas.addEventListener("touchmove", onTouchMove, { passive: false });
    canvas.addEventListener("touchend", onTouchEnd);
    window.addEventListener("resize", resize);

    rebuildScene();
    resize();

    function animate() {
      if (!isDragging) targetRotY += 0.0032;
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.1;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.1;
      camera.position.z += (targetZoom - camera.position.z) * 0.1;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    }
    animate();

    return {
      setGeometry: rebuildScene,
      setShader: rebuildScene,
      syncTheme() {
        scene.remove(grid);
        grid.geometry?.dispose?.();
        grid = new THREE.GridHelper(
          10,
          20,
          state.lens === "color" ? 0xb4b4be : 0x36363e,
          state.lens === "color" ? 0xd8d8df : 0x1a1a20
        );
        grid.position.y = -1.65;
        scene.add(grid);
        rebuildScene();
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
        canvas.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("wheel", onWheel);
        canvas.removeEventListener("touchstart", onTouchStart);
        canvas.removeEventListener("touchmove", onTouchMove);
        canvas.removeEventListener("touchend", onTouchEnd);
        window.removeEventListener("resize", resize);
        clearGroup();
        renderer.dispose();
      }
    };
  }

  // =========================================================================
  // ROUTE 6: ABOUT / CREATOR PROFILE — FULL COLOR PORTRAITS (NEVER B&W!)
  // =========================================================================
  function renderAboutRoute() {
    const prof = DATA.profile;
    const total = prof.portraits.length;

    return `
      <article class="about-page">
        <div class="about-hero-split">
          <div data-stagger-in>
            <div class="selfie-3d-stage" id="selfie-3d-stage">
              ${prof.portraits
                .map((p, idx) => {
                  const slot = (idx - state.activePortrait + total) % total;
                  return `
                    <figure
                      class="portrait-3d-card ${slot === 0 ? "is-active" : ""}"
                      data-portrait-card="${idx}"
                      data-slot="${slot}"
                      data-cursor="${slot === 0 ? "ZOOM" : "0" + (idx + 1)}"
                    >
                      <img
                        src="${p.src}"
                        alt="${t(DATA.meta.name)}"
                        class="creator-photo"
                        style="object-position: ${p.pos};"
                      />
                      <div class="portrait-glare"></div>
                      <figcaption class="portrait-caption-pill tabular">
                        0${idx + 1} · ${t(p.label)}
                      </figcaption>
                    </figure>
                  `;
                })
                .join("")}
            </div>

            <div class="selfie-dots-row">
              ${prof.portraits
                .map(
                  (p, idx) => `
                  <button
                    type="button"
                    class="reel-dot-btn tabular ${idx === state.activePortrait ? "is-active" : ""}"
                    data-portrait-btn="${idx}"
                  >
                    0${idx + 1} · ${t(p.label)}
                  </button>
                `
                )
                .join("")}
            </div>
          </div>

          <div data-stagger-in>
            <p class="case-eyebrow">${t(prof.kicker)}</p>
            <div class="line-mask">
              <h1 class="about-headline">${t(prof.headline)}</h1>
            </div>
            <div class="about-bio-stack">
              ${prof.statement.map((para) => `<p>${t(para)}</p>`).join("")}
            </div>
          </div>
        </div>

        <section class="about-bento-grid" data-scroll-up>
          ${prof.disciplines
            .map(
              (d) => `
              <div class="about-bento-card">
                <span class="editorial-meta-label tabular">${d.num}</span>
                <div>
                  <h3>${t(d.title)}</h3>
                  <p>${t(d.desc)}</p>
                </div>
              </div>
            `
            )
            .join("")}

          <div class="about-bento-card">
            <span class="editorial-meta-label">CONTACT</span>
            <div style="display: flex; flex-direction: column; gap: 0.65rem;">
              <button
                type="button"
                class="subtle-link copy-email-btn"
                style="text-align: left; width: fit-content; font-size: 0.94rem; color: var(--ink-light);"
                data-cursor="COPY"
              >
                ${DATA.meta.email}
              </button>
              <a
                href="tel:${DATA.meta.phoneHref}"
                class="subtle-link tabular"
                style="width: fit-content; font-size: 0.94rem; color: var(--ink-light);"
              >
                ${DATA.meta.phoneDisplay}
              </a>
              <span style="font-size: 0.78rem; color: var(--ink-muted);">
                ${t(DATA.meta.programme)}
              </span>
            </div>
          </div>
        </section>
      </article>
    `;
  }

  function bindAboutInteractions() {
    const cards = document.querySelectorAll("[data-portrait-card]");
    const btns = document.querySelectorAll("[data-portrait-btn]");
    const total = DATA.profile.portraits.length;

    function selectPortrait(newIdx) {
      state.activePortrait = newIdx;
      cards.forEach((card) => {
        const idx = Number(card.dataset.portraitCard);
        const slot = (idx - state.activePortrait + total) % total;
        card.setAttribute("data-slot", String(slot));
        card.classList.toggle("is-active", slot === 0);
        card.setAttribute("data-cursor", slot === 0 ? "ZOOM" : "0" + (idx + 1));
        card.style.transform = "";
      });
      btns.forEach((b, i) => b.classList.toggle("is-active", i === newIdx));
    }

    btns.forEach((btn) => {
      btn.addEventListener("click", () => selectPortrait(Number(btn.dataset.portraitBtn)));
    });

    cards.forEach((card) => {
      const idx = Number(card.dataset.portraitCard);

      card.addEventListener("click", () => {
        if (idx === state.activePortrait) {
          openLightbox(
            DATA.profile.portraits.map((p) => ({ src: p.src, label: t(p.label) })),
            idx
          );
        } else {
          selectPortrait(idx);
        }
      });

      card.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch" || idx !== state.activePortrait) return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 10;
        const ry = (px - 0.5) * 12;
        card.style.transform = `translate3d(-6%, 0, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.015)`;
        const glare = card.querySelector(".portrait-glare");
        if (glare) {
          glare.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.24), transparent 58%)`;
        }
      });

      card.addEventListener("pointerleave", () => {
        if (idx === state.activePortrait) card.style.transform = "";
      });
    });

    // Touch swipe on 3-portrait stack
    const selfieStage = document.getElementById("selfie-3d-stage");
    if (selfieStage) {
      let sx = 0;
      selfieStage.addEventListener(
        "touchstart",
        (e) => {
          sx = e.touches[0].clientX;
        },
        { passive: true }
      );
      selfieStage.addEventListener(
        "touchend",
        (e) => {
          const dx = e.changedTouches[0].clientX - sx;
          if (Math.abs(dx) > 40) {
            const next = (state.activePortrait + (dx < 0 ? 1 : -1) + total) % total;
            selectPortrait(next);
          }
        },
        { passive: true }
      );
    }
  }

  // =========================================================================
  // SHARED NEXT-WORK BANNER & HORIZONTAL DRAG/WHEEL STRIPS
  // =========================================================================
  function renderNextWorkBanner(nextProj) {
    if (!nextProj) return "";
    return `
      <div class="next-portal-wrap" data-scroll-up>
        <a href="#/work/${nextProj.id}" class="next-portal-banner" data-cursor="${t(DATA.ui.nextWork)}">
          <img src="${nextProj.heroImage}" alt="${t(nextProj.title)}" />
          <div class="next-portal-content">
            <p class="block-kicker tabular">${t(DATA.ui.nextWork)} · ${nextProj.index}</p>
            <h3 class="next-portal-title">${t(nextProj.title)}</h3>
          </div>
          <span class="portal-cta-pill">
            <span>${t(DATA.ui.openCase)}</span>
            <span>→</span>
          </span>
        </a>
      </div>
    `;
  }

  function bindHorizontalDragTracks() {
    document.querySelectorAll("[data-drag-scroll]").forEach((track) => {
      if (track._dragBound) return;
      track._dragBound = true;

      let down = false;
      let startX = 0;
      let startScroll = 0;
      let moved = false;

      track.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch") return;
        down = true;
        moved = false;
        startX = e.clientX;
        startScroll = track.scrollLeft;
        track.classList.add("is-dragging");
      });

      window.addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 6) moved = true;
        track.scrollLeft = startScroll - dx * 1.3;
      });

      window.addEventListener("pointerup", () => {
        down = false;
        track.classList.remove("is-dragging");
      });

      track.addEventListener(
        "click",
        (e) => {
          if (moved) {
            e.preventDefault();
            e.stopPropagation();
            moved = false;
          }
        },
        true
      );

      if (track.hasAttribute("data-wheel-horizontal")) {
        track.addEventListener(
          "wheel",
          (e) => {
            const maxLeft = track.scrollWidth - track.clientWidth;
            if (maxLeft <= 0) return;
            const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
            const canLeft = track.scrollLeft > 1 && d < 0;
            const canRight = track.scrollLeft < maxLeft - 1 && d > 0;
            if (canLeft || canRight) {
              e.preventDefault();
              e.stopPropagation();
              track.scrollLeft += d * 1.1;
            }
          },
          { passive: false }
        );
      }
    });
  }

  // =========================================================================
  // VIDEO MODAL & LIGHTBOX
  // =========================================================================
  function openVideoModal({ title, specs, role, youtubeId, youtubeUrl, cover }) {
    const modal = document.getElementById("video-modal");
    const box = document.getElementById("vmodal-player-box");
    const ytBtn = document.getElementById("vmodal-yt");

    setText("vmodal-specs", specs);
    setText("vmodal-title", title);
    setText("vmodal-role", role);
    if (ytBtn) ytBtn.href = youtubeUrl;

    if (box) {
      if (window.location.protocol === "file:") {
        box.innerHTML = `
          <div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2rem;background:linear-gradient(rgba(0,0,0,0.72),rgba(0,0,0,0.82)),url('${cover}') center/cover;">
            <h4 style="font-size:1.4rem;font-weight:600;">${title}</h4>
            <a href="${youtubeUrl}" target="_blank" rel="noopener noreferrer" class="portal-cta-pill">
              ▶ ${t(DATA.ui.openYoutube)}
            </a>
          </div>
        `;
      } else {
        box.innerHTML = `
          <iframe
            src="https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1"
            title="${title}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe>
        `;
      }
    }

    modal?.classList.add("is-open");
    modal?.setAttribute("aria-hidden", "false");
    lenis?.stop();
  }

  function closeVideoModal() {
    const modal = document.getElementById("video-modal");
    const box = document.getElementById("vmodal-player-box");
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (box) box.innerHTML = "";
    if (!document.body.classList.contains("is-reel-locked")) lenis?.start();
  }

  function resolveLightboxGroup(group, startIndex) {
    let items = [];
    const kwu = DATA.projects.find((p) => p.id === "kwu-tung");
    const uow = DATA.projects.find((p) => p.id === "uow-aviation");
    const pho = DATA.projects.find((p) => p.id === "photography");

    if (group === "photo-all" && pho) {
      items = pho.photos.map((src) => ({ src, label: "" }));
    } else if (group === "kwu-archive" && kwu) {
      items = kwu.fieldResearch.archiveImages.map((a) => ({ src: a.src, label: a.code }));
    } else if (group.startsWith("kwu-ethno-") && kwu) {
      const pIdx = Number(group.replace("kwu-ethno-", ""));
      const p = kwu.ethnography.panels[pIdx];
      items = p.images.map((im) => ({ src: im.src, label: t(p.title) }));
    } else if (group === "uow-blueprint" && uow) {
      items = [{ src: uow.blueprint.image, label: t(uow.blueprint.label) }];
    } else if (group.startsWith("uow-act-") && uow) {
      const aIdx = Number(group.replace("uow-act-", ""));
      const act = uow.pacing.acts[aIdx];
      items = act.images.map((im) => ({ src: im.src, label: t(act.tab) }));
    }

    if (items.length) openLightbox(items, startIndex);
  }

  function openLightbox(items, index) {
    state.lightbox.open = true;
    state.lightbox.items = items;
    state.lightbox.index = index;
    syncLightboxView();

    const modal = document.getElementById("lightbox-modal");
    modal?.classList.add("is-open");
    modal?.setAttribute("aria-hidden", "false");
    lenis?.stop();
  }

  function stepLightbox(dir) {
    const len = state.lightbox.items.length;
    if (len <= 1) return;
    state.lightbox.index = (state.lightbox.index + dir + len) % len;
    syncLightboxView();
  }

  function syncLightboxView() {
    const { items, index } = state.lightbox;
    const item = items[index];
    if (!item) return;

    const img = document.getElementById("lb-img");
    if (img) {
      img.style.opacity = "0.22";
      setTimeout(() => {
        img.src = item.src;
        img.style.opacity = "1";
      }, 80);
    }

    const pad = (n) => String(n).padStart(2, "0");
    setText("lb-count", `${pad(index + 1)} / ${pad(items.length)}`);
    setText("lb-label", item.label || "");

    const multi = items.length > 1;
    const prev = document.getElementById("lb-prev");
    const next = document.getElementById("lb-next");
    if (prev) prev.style.visibility = multi ? "visible" : "hidden";
    if (next) next.style.visibility = multi ? "visible" : "hidden";
  }

  function closeLightbox() {
    if (!state.lightbox.open) return;
    state.lightbox.open = false;
    const modal = document.getElementById("lightbox-modal");
    modal?.classList.remove("is-open");
    modal?.setAttribute("aria-hidden", "true");
    if (!document.body.classList.contains("is-reel-locked")) lenis?.start();
  }

  // =========================================================================
  // GLOBAL CONTROLS & CURSOR
  // =========================================================================
  function bindGlobalControls() {
    window.addEventListener("hashchange", () => {
      navigateTo(parseHashRoute(), false);
    });

    window.addEventListener("resize", updateDockPill);

    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.dataset.langBtn;
        if (nextLang === state.lang || state.isTransitioning) return;

        state.lang = nextLang;
        localStorage.setItem("ytk_v2_lang", state.lang);
        syncPersistentChrome();

        const stage = document.getElementById("route-stage");
        if (window.gsap && stage) {
          gsap.to(stage, {
            opacity: 0,
            y: 6,
            duration: 0.15,
            ease: "power2.in",
            onComplete: () => {
              runCleanups();
              mountCurrentRoute();
              gsap.to(stage, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" });
              animateRouteEntrance();
            }
          });
        } else {
          runCleanups();
          mountCurrentRoute();
        }
      });
    });

    document.getElementById("lens-switch-btn")?.addEventListener("click", () => {
      state.lens = state.lens === "bw" ? "color" : "bw";
      document.documentElement.setAttribute("data-lens", state.lens);
      setText(
        "lens-switch-label",
        state.lens === "color" ? t(DATA.ui.lens.color) : t(DATA.ui.lens.bw)
      );
      webglController?.syncTheme?.();
    });

    document.addEventListener("click", (e) => {
      if (e.target.closest(".copy-email-btn")) {
        navigator.clipboard?.writeText(DATA.meta.email).catch(() => {});
        showToast(`${t(DATA.ui.copied)} · ${DATA.meta.email}`);
        return;
      }
      const lbTrigger = e.target.closest("[data-lb-group]");
      if (lbTrigger) {
        resolveLightboxGroup(lbTrigger.dataset.lbGroup, Number(lbTrigger.dataset.lbIdx || 0));
      }
    });

    document.getElementById("vmodal-close")?.addEventListener("click", closeVideoModal);
    document.getElementById("video-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "video-modal") closeVideoModal();
    });

    document.getElementById("lb-close")?.addEventListener("click", closeLightbox);
    document.getElementById("lb-prev")?.addEventListener("click", () => stepLightbox(-1));
    document.getElementById("lb-next")?.addEventListener("click", () => stepLightbox(1));
    document.getElementById("lightbox-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "lightbox-modal" || e.target.classList.contains("lightbox-body")) {
        closeLightbox();
      }
    });

    // Touch swipe navigation inside fullscreen Lightbox
    const lbModal = document.getElementById("lightbox-modal");
    if (lbModal) {
      let lbStartX = 0;
      lbModal.addEventListener(
        "touchstart",
        (e) => {
          lbStartX = e.touches[0].clientX;
        },
        { passive: true }
      );
      lbModal.addEventListener(
        "touchend",
        (e) => {
          if (!state.lightbox.open) return;
          const dx = e.changedTouches[0].clientX - lbStartX;
          if (Math.abs(dx) > 42) {
            stepLightbox(dx < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeVideoModal();
        closeLightbox();
      }
      if (state.lightbox.open) {
        if (e.key === "ArrowRight") stepLightbox(1);
        if (e.key === "ArrowLeft") stepLightbox(-1);
      }
    });
  }

  function showToast(msg) {
    const toast = document.getElementById("apple-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove("is-visible"), 2000);
  }

  function initMagneticCursor() {
    const cursor = document.getElementById("magnetic-cursor");
    const textEl = document.getElementById("magnetic-cursor-text");
    if (!cursor || !textEl || window.matchMedia("(pointer: coarse)").matches) return;

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;

    window.addEventListener(
      "pointermove",
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        cursor.classList.add("is-visible");

        // Completely hide custom cursor inside Optical Loupe or standard UI chrome!
        const suppress = e.target.closest(
          "[data-suppress-cursor], header, nav, button:not([data-cursor]), a:not([data-cursor])"
        );
        const target = e.target.closest("[data-cursor]");

        if (suppress) {
          cursor.classList.remove("is-pill");
          cursor.classList.add("is-suppressed");
          textEl.textContent = "";
        } else if (target) {
          cursor.classList.remove("is-suppressed");
          cursor.classList.add("is-pill");
          textEl.textContent = target.dataset.cursor;
        } else {
          cursor.classList.remove("is-pill", "is-suppressed");
          textEl.textContent = "";
        }
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => cursor.classList.remove("is-visible"));

    function loop() {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.left = `${cx.toFixed(1)}px`;
      cursor.style.top = `${cy.toFixed(1)}px`;
      requestAnimationFrame(loop);
    }
    loop();
  }

  function init() {
    initSmoothScroll();
    syncPersistentChrome();
    bindGlobalControls();
    initMagneticCursor();
    navigateTo(parseHashRoute(), true);

    const dockItems = document.getElementById("dock-items");
    if (dockItems && window.ResizeObserver) {
      new ResizeObserver(() => updateDockPill()).observe(dockItems);
    }
    document.fonts?.ready?.then(() => updateDockPill());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
