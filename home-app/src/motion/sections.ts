import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildCollageSequence } from "./collage";
import { buildHeadlineWindowTimeline } from "./textFill";

gsap.registerPlugin(ScrollTrigger);

export function initSectionChoreography(root: HTMLElement, isDesktop: boolean): () => void {
  const cleanups: (() => void)[] = [];

  // 1. Navbar auto-hide on scroll down, reveal on scroll up
  const nav = root.querySelector<HTMLElement>("[data-ta-navbar]");
  if (nav) {
    let lastY = window.scrollY;
    const stNav = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: () => {
        const y = window.scrollY;
        if (y < 80 || y < lastY) {
          gsap.to(nav, { yPercent: 0, duration: 0.3, ease: "power2.out", overwrite: "auto" });
        } else if (y > lastY && y >= 80) {
          gsap.to(nav, { yPercent: -100, duration: 0.3, ease: "power2.in", overwrite: "auto" });
        }
        lastY = y;
      },
    });
    cleanups.push(() => stNav.kill());
  }

  // 2. Section 2 — Stats & Service Strip (#ta-stats-band)
  const statsBand = root.querySelector<HTMLElement>("#ta-stats-band");
  if (statsBand) {
    const statCards = statsBand.querySelectorAll<HTMLElement>("[data-stat-card]");
    statCards.forEach((card, idx) => {
      const fromX = idx % 2 === 0 ? -70 : 70;
      gsap.fromTo(
        card,
        { xPercent: fromX, yPercent: 30, scale: 0.88, opacity: 0 },
        {
          xPercent: 0,
          yPercent: 0,
          scale: 1,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: statsBand,
            start: "top 86%",
            end: "top 45%",
            scrub: 0.9,
          },
        }
      );

      const numEl = card.querySelector<HTMLElement>("[data-count-target]");
      if (numEl) {
        const target = Number(numEl.dataset.countTarget || 0);
        const suffix = numEl.dataset.countSuffix || "";
        const counter = { val: 0 };
        gsap.to(counter, {
          val: target,
          ease: "none",
          scrollTrigger: {
            trigger: statsBand,
            start: "top 82%",
            end: "top 42%",
            scrub: true,
          },
          onUpdate: () => {
            numEl.textContent = `${Math.round(counter.val)}${suffix}`;
          },
        });
      }
    });
  }

  // 3. Section 3 — Pinned Industry Solutions (#ta-solutions)
  const solutionsEl = root.querySelector<HTMLElement>("#ta-solutions");
  if (solutionsEl) {
    const headlineWrap = solutionsEl.querySelector<HTMLElement>("[data-solutions-headline]");
    const arcPath = solutionsEl.querySelector<SVGPathElement>("[data-solutions-arc]");
    const solutionCards = Array.from(
      solutionsEl.querySelectorAll<HTMLElement>('[data-anim="collage-card"]')
    );

    if (arcPath) {
      const len = arcPath.getTotalLength();
      gsap.set(arcPath, { strokeDasharray: len, strokeDashoffset: len });
    }

    const solTl = gsap.timeline({
      scrollTrigger: isDesktop
        ? {
          trigger: solutionsEl,
          start: "top 82%",
          end: "top 18%",
          scrub: 0.75,
        }
        : {
          trigger: solutionsEl,
          start: "top 88%",
          end: "top 30%",
          scrub: 0.65,
        },
    });

    if (headlineWrap) {
      solTl.add(buildHeadlineWindowTimeline(headlineWrap), 0);
    }

    if (arcPath) {
      solTl.to(arcPath, { strokeDashoffset: 0, duration: 0.55, ease: "power2.out" }, 0.04);
    }

    if (solutionCards.length) {
      solTl.add(
        buildCollageSequence(solutionCards, { stagger: 0.025, duration: 0.45, exitAtEnd: false }),
        0.05
      );
    }
  }

  // 4. Section 4 — Pinned Horizontal Portfolio (#ta-portfolio)
  const portfolioEl = root.querySelector<HTMLElement>("#ta-portfolio");
  const trackEl = root.querySelector<HTMLElement>("[data-portfolio-track]");
  if (portfolioEl && trackEl) {
    const portHeader = portfolioEl.querySelector<HTMLElement>(".ta-portfolio-header");
    if (portHeader) {
      gsap.fromTo(
        portHeader.children,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: {
            trigger: portfolioEl,
            start: "top 82%",
            toggleActions: "play none none none",
          },
        }
      );
    }

    const getScrollDist = () => {
      const parent = trackEl.parentElement;
      if (!parent) return 0;
      return Math.max(0, trackEl.scrollWidth - parent.clientWidth + 64);
    };

    const cards = Array.from(trackEl.querySelectorAll<HTMLElement>("[data-portfolio-card]"));
    const progressFill = portfolioEl.querySelector<HTMLElement>("[data-portfolio-progress]");

    gsap.fromTo(
      cards,
      { y: 28, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: {
          trigger: portfolioEl,
          start: "top 82%",
          toggleActions: "play none none none",
        },
      }
    );

    if (isDesktop) {
      const updateCenterFocus = () => {
        const vpCenter = window.innerWidth / 2;
        cards.forEach((card) => {
          const r = card.getBoundingClientRect();
          const cardCenter = r.left + r.width / 2;
          const dist = Math.abs(cardCenter - vpCenter);
          const norm = Math.min(dist / (window.innerWidth * 0.5), 1);
          const scale = 1.03 - norm * 0.06;
          const y = -4 + norm * 8;
          gsap.set(card, {
            scale,
            y,
            force3D: true,
          });
        });
      };

      let targetX = 0;
      let isHovered = false;
      const syncProgress = () => {
        const maxDist = getScrollDist();
        if (progressFill && maxDist > 0) {
          gsap.set(progressFill, {
            scaleX: Math.max(0.06, Math.min(1, targetX / maxDist)),
            transformOrigin: "left center",
          });
        }
      };

      const quickX = gsap.quickTo(trackEl, "x", {
        duration: 0.45,
        ease: "power3.out",
        onUpdate: updateCenterFocus,
      });

      const onEnter = () => {
        isHovered = true;
        portfolioEl.classList.add("is-hover-horizontal");
      };

      const onLeave = () => {
        isHovered = false;
        portfolioEl.classList.remove("is-hover-horizontal");
      };

      const onWheel = (e: WheelEvent) => {
        if (!isHovered && !portfolioEl.matches(":hover")) return;
        const maxDist = getScrollDist();
        if (maxDist <= 40) return;

        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (Math.abs(delta) < 0.5) return;

        const atStart = targetX <= 0.5 && delta < 0;
        const atEnd = targetX >= maxDist - 0.5 && delta > 0;
        if (atStart || atEnd) {
          // Allow vertical page scrolling once horizontal bounds are reached
          return;
        }

        e.preventDefault();
        e.stopPropagation();
        targetX = Math.max(0, Math.min(maxDist, targetX + delta * 1.15));
        quickX(-targetX);
        syncProgress();
      };

      portfolioEl.addEventListener("pointerenter", onEnter, { passive: true });
      portfolioEl.addEventListener("pointerleave", onLeave, { passive: true });
      portfolioEl.addEventListener("wheel", onWheel, { passive: false });
      updateCenterFocus();
      syncProgress();

      cleanups.push(() => {
        portfolioEl.classList.remove("is-hover-horizontal");
        portfolioEl.removeEventListener("pointerenter", onEnter);
        portfolioEl.removeEventListener("pointerleave", onLeave);
        portfolioEl.removeEventListener("wheel", onWheel);
        gsap.set(trackEl, { clearProps: "transform" });
      });
    }
  }

  // 5. Section 5 — Valuable Customers (#ta-customers) is self-orchestrated in CustomerShowcase.tsx

  // 5B. Section 5B — Client Testimonials (#ta-testimonials) 2D/3D Entrance
  const testiEl = root.querySelector<HTMLElement>("#ta-testimonials");
  if (testiEl) {
    const head = testiEl.querySelector<HTMLElement>("[data-testi-header]");
    const statsPill = testiEl.querySelector<HTMLElement>("[data-testi-stats]");
    const cardsDeck = testiEl.querySelector<HTMLElement>("[data-testi-cards]");
    const videoArea = testiEl.querySelector<HTMLElement>("[data-testi-video]");

    const testiTl = gsap.timeline({
      scrollTrigger: {
        trigger: testiEl,
        start: "top 74%",
        end: "bottom 15%",
        toggleActions: "play none none none",
        invalidateOnRefresh: true,
      },
    });

    if (head) {
      testiTl.fromTo(
        head,
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
        0
      );
    }
    if (statsPill) {
      testiTl.fromTo(
        statsPill,
        { x: 60, y: -16, opacity: 0, scale: 0.94 },
        { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.3)" },
        0.1
      );
    }
    if (cardsDeck) {
      testiTl.fromTo(
        cardsDeck,
        { x: -64, opacity: 0, rotateY: 12, transformPerspective: 1000 },
        { x: 0, opacity: 1, rotateY: 0, duration: 0.9, ease: "power3.out" },
        0.16
      );
    }
    if (videoArea) {
      testiTl.fromTo(
        videoArea,
        { x: 64, opacity: 0, rotateY: -12, scale: 0.95, transformPerspective: 1000 },
        { x: 0, opacity: 1, rotateY: 0, scale: 1, duration: 0.9, ease: "power3.out" },
        0.2
      );
    }
  }

  // 5C. Section 5C — About TechnoAdviser (#ta-about) Scroll Choreography
  const aboutEl = root.querySelector<HTMLElement>("#ta-about");
  if (aboutEl) {
    const aboutHead = aboutEl.querySelector<HTMLElement>("[data-about-header]");
    const building = aboutEl.querySelector<HTMLElement>("[data-about-building]");
    const story = aboutEl.querySelector<HTMLElement>("[data-about-story]");
    const tlCard = aboutEl.querySelector<HTMLElement>("[data-about-timeline]");
    const tlItems = aboutEl.querySelectorAll<HTMLElement>("[data-about-tl-item]");
    const pillars = aboutEl.querySelectorAll<HTMLElement>("[data-about-pillar]");
    const values = aboutEl.querySelectorAll<HTMLElement>("[data-about-value]");

    const aboutTl = gsap.timeline({
      scrollTrigger: {
        trigger: aboutEl,
        start: "top 95%",
        toggleActions: "play none none none",
      },
    });

    if (aboutHead) {
      aboutTl.fromTo(
        aboutHead,
        { y: 32, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
        0
      );
    }
    if (building) {
      aboutTl.fromTo(
        building,
        { scale: 0.82, opacity: 0, rotate: -6 },
        { scale: 1, opacity: 1, rotate: 0, duration: 0.9, ease: "back.out(1.3)" },
        0.1
      );
    }
    if (story) {
      aboutTl.fromTo(
        story,
        { y: 34, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
        0.16
      );
    }
    if (tlCard) {
      aboutTl.fromTo(
        tlCard,
        { x: 48, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.85, ease: "power3.out" },
        0.18
      );
    }
    if (tlItems.length) {
      aboutTl.fromTo(
        tlItems,
        { x: 20, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: "power2.out" },
        0.28
      );
    }
    if (pillars.length) {
      gsap.fromTo(
        pillars,
        { y: 36, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: pillars[0],
            start: "top 84%",
            toggleActions: "play none none none",
          },
        }
      );
    }
    if (values.length) {
      gsap.fromTo(
        values,
        { y: 32, opacity: 0, scale: 0.9 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          stagger: 0.09,
          ease: "back.out(1.3)",
          scrollTrigger: {
            trigger: values[0],
            start: "top 86%",
            toggleActions: "play none none none",
          },
        }
      );
    }
  }

  // 5D. Section 5D — Company Page (#ta-company) Scroll Choreography
  const companyEl = root.querySelector<HTMLElement>("#ta-company");
  if (companyEl) {
    const cBuilding = companyEl.querySelector<HTMLElement>("[data-comp-building]");
    const cRight = companyEl.querySelector<HTMLElement>("[data-comp-hero-right]");
    const cFacts = companyEl.querySelectorAll<HTMLElement>("[data-comp-fact]");
    const cAch = companyEl.querySelector<HTMLElement>("[data-comp-achievements]");
    const cAchItems = companyEl.querySelectorAll<HTMLElement>("[data-comp-ach-item]");
    const cLeaders = companyEl.querySelectorAll<HTMLElement>("[data-comp-leader]");

    const compTl = gsap.timeline({
      scrollTrigger: {
        trigger: companyEl,
        start: "top 95%",
        toggleActions: "play none none none",
      },
    });
    if (cBuilding) {
      compTl.fromTo(
        cBuilding,
        { x: -50, opacity: 0, scale: 0.94 },
        { x: 0, opacity: 1, scale: 1, duration: 0.85, ease: "power3.out" },
        0
      );
    }
    if (cRight) {
      compTl.fromTo(
        cRight,
        { x: 50, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.85, ease: "power3.out" },
        0.08
      );
    }
    if (cFacts.length) {
      compTl.fromTo(
        cFacts,
        { y: 28, opacity: 0, scale: 0.92 },
        { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.08, ease: "back.out(1.3)" },
        0.2
      );
    }
    if (cAch) {
      gsap.fromTo(
        cAch,
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: { trigger: cAch, start: "top 88%", toggleActions: "play none none none" },
        }
      );
    }
    if (cAchItems.length) {
      gsap.fromTo(
        cAchItems,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: "power2.out",
          scrollTrigger: { trigger: cAchItems[0], start: "top 88%", toggleActions: "play none none none" },
        }
      );
    }
    if (cLeaders.length) {
      gsap.fromTo(
        cLeaders,
        { y: 34, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.75,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: { trigger: cLeaders[0], start: "top 88%", toggleActions: "play none none none" },
        }
      );
    }
  }

  // 5E. Section 5E — Our Clients Page (#ta-our-clients) Scroll Choreography
  const clientsEl = root.querySelector<HTMLElement>("#ta-our-clients");
  if (clientsEl) {
    const clHead = clientsEl.querySelector<HTMLElement>("[data-clients-header]");
    const clLeft = clientsEl.querySelector<HTMLElement>('[data-clients-side="left"]');
    const clRight = clientsEl.querySelector<HTMLElement>('[data-clients-side="right"]');
    const clCards = clientsEl.querySelectorAll<HTMLElement>("[data-client-card]");
    const clStats = clientsEl.querySelector<HTMLElement>("[data-clients-stats]");

    const clTl = gsap.timeline({
      scrollTrigger: {
        trigger: clientsEl,
        start: "top 95%",
        toggleActions: "play none none none",
      },
    });
    if (clHead) {
      clTl.fromTo(
        clHead,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
        0
      );
    }
    if (clLeft) {
      clTl.fromTo(
        clLeft,
        { x: -60, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.9, ease: "power3.out" },
        0.1
      );
    }
    if (clRight) {
      clTl.fromTo(
        clRight,
        { x: 60, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.9, ease: "power3.out" },
        0.1
      );
    }
    if (clCards.length) {
      clTl.fromTo(
        clCards,
        { y: 26, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.045, ease: "back.out(1.25)" },
        0.18
      );
    }
    if (clStats) {
      gsap.fromTo(
        clStats,
        { y: 28, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: { trigger: clStats, start: "top 90%", toggleActions: "play none none none" },
        }
      );
    }
  }

  // 5F. Section 5F — Work Portfolio Page (#ta-work-portfolio) Scroll Choreography
  const workEl = root.querySelector<HTMLElement>("#ta-work-portfolio");
  if (workEl) {
    const wHead = workEl.querySelector<HTMLElement>("[data-work-header]");
    const wFilters = workEl.querySelector<HTMLElement>("[data-work-filters]");
    const wLeft = workEl.querySelector<HTMLElement>('[data-work-side="left"]');
    const wRight = workEl.querySelector<HTMLElement>('[data-work-side="right"]');
    const wCards = workEl.querySelectorAll<HTMLElement>("[data-work-card]");

    const workTl = gsap.timeline({
      scrollTrigger: {
        trigger: workEl,
        start: "top 95%",
        toggleActions: "play none none none",
      },
    });
    if (wHead) {
      workTl.fromTo(
        wHead,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
        0
      );
    }
    if (wFilters) {
      workTl.fromTo(
        wFilters,
        { y: 20, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" },
        0.1
      );
    }
    if (wLeft) {
      workTl.fromTo(
        wLeft,
        { x: -60, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.9, ease: "power3.out" },
        0.12
      );
    }
    if (wRight) {
      workTl.fromTo(
        wRight,
        { x: 60, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.9, ease: "power3.out" },
        0.12
      );
    }
    if (wCards.length) {
      gsap.set(wCards, { y: 34, opacity: 0, scale: 0.95 });
      ScrollTrigger.batch(wCards, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: "back.out(1.25)",
          }),
      });
    }
  }

  // 5F-2. Products Page (#ta-products-page) Scroll Choreography
  const prodEl = root.querySelector<HTMLElement>("#ta-products-page");
  if (prodEl) {
    const pCards = prodEl.querySelectorAll<HTMLElement>("[data-prod-card]");
    if (pCards.length) {
      gsap.set(pCards, { y: 28, opacity: 0, scale: 0.96 });
      ScrollTrigger.batch(pCards, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.6,
            stagger: 0.07,
            ease: "power3.out",
          }),
      });
    }
  }

  // 5F-3. Product Detail Page (#ta-product-detail) Scroll Choreography
  const pdetEl = root.querySelector<HTMLElement>("#ta-product-detail");
  if (pdetEl) {
    const pdetHero = pdetEl.querySelector<HTMLElement>("[data-pdet-hero]");
    const pdetVis = pdetEl.querySelector<HTMLElement>("[data-pdet-visual]");
    const pdetCards = pdetEl.querySelectorAll<HTMLElement>("[data-pdet-card]");
    if (pdetHero) {
      gsap.fromTo(pdetHero, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" });
    }
    if (pdetVis) {
      gsap.fromTo(pdetVis, { x: 34, opacity: 0, scale: 0.96 }, { x: 0, opacity: 1, scale: 1, duration: 0.8, delay: 0.1, ease: "power3.out" });
    }
    if (pdetCards.length) {
      gsap.set(pdetCards, { y: 28, opacity: 0, scale: 0.96 });
      ScrollTrigger.batch(pdetCards, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.6,
            stagger: 0.07,
            ease: "power3.out",
          }),
      });
    }
  }

  // 5G. Section 5G — Client Reviews Page (#ta-client-reviews) Scroll Choreography
  const reviewsPageEl = root.querySelector<HTMLElement>("#ta-client-reviews");
  if (reviewsPageEl) {
    const rHead = reviewsPageEl.querySelector<HTMLElement>("[data-reviews-header]");
    const rQuote = reviewsPageEl.querySelector<HTMLElement>("[data-reviews-quote]");
    const rShell = reviewsPageEl.querySelector<HTMLElement>("[data-reviews-shell]");
    const rCards = reviewsPageEl.querySelectorAll<HTMLElement>("[data-review-card]");
    const rVideo = reviewsPageEl.querySelector<HTMLElement>("[data-reviews-video-block]");

    const rTl = gsap.timeline({
      scrollTrigger: {
        trigger: reviewsPageEl,
        start: "top 95%",
        toggleActions: "play none none none",
      },
    });
    if (rHead) {
      rTl.fromTo(rHead, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" }, 0);
    }
    if (rQuote) {
      rTl.fromTo(
        rQuote,
        { scale: 0.6, rotate: 18, opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.85, ease: "back.out(1.6)" },
        0.1
      );
    }
    if (rShell) {
      rTl.fromTo(
        rShell,
        { y: 34, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.85, ease: "power3.out" },
        0.14
      );
    }
    if (rCards.length) {
      rTl.fromTo(
        rCards,
        { y: 28, opacity: 0, scale: 0.93 },
        { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.08, ease: "back.out(1.25)" },
        0.24
      );
    }
    if (rVideo) {
      gsap.fromTo(
        rVideo,
        { y: 40, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: { trigger: rVideo, start: "top 86%", toggleActions: "play none none none" },
        }
      );
    }
  }

  // 5H. Section 5H — Services Page (#ta-services-page) Scroll Choreography
  const srvPageEl = root.querySelector<HTMLElement>("#ta-services-page");
  if (srvPageEl) {
    const sHead = srvPageEl.querySelector<HTMLElement>("[data-srv-header]");
    const sLaptop = srvPageEl.querySelector<HTMLElement>("[data-srv-laptop]");
    const sShell = srvPageEl.querySelector<HTMLElement>("[data-srv-shell]");
    const sCards = srvPageEl.querySelectorAll<HTMLElement>("[data-srv-card]");

    const sTl = gsap.timeline({
      scrollTrigger: {
        trigger: srvPageEl,
        start: "top 95%",
        toggleActions: "play none none none",
      },
    });
    if (sHead) {
      sTl.fromTo(sHead, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" }, 0);
    }
    if (sLaptop) {
      sTl.fromTo(
        sLaptop,
        { x: -56, opacity: 0, scale: 0.9 },
        { x: 0, opacity: 1, scale: 1, duration: 0.9, ease: "power3.out" },
        0.08
      );
    }
    if (sShell) {
      sTl.fromTo(
        sShell,
        { y: 30, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.85, ease: "power3.out" },
        0.14
      );
    }
    if (sCards.length) {
      sTl.fromTo(
        sCards,
        { y: 22, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.02, ease: "back.out(1.2)" },
        0.2
      );
    }
  }

  // 5I. Section 5I — Solutions Page (#ta-solutions-page) Scroll Choreography
  const solPageEl = root.querySelector<HTMLElement>("#ta-solutions-page");
  if (solPageEl) {
    const pHead = solPageEl.querySelector<HTMLElement>("[data-solp-header]");
    const pLaptop = solPageEl.querySelector<HTMLElement>("[data-solp-laptop]");
    const pGlobe = solPageEl.querySelector<HTMLElement>("[data-solp-globe]");
    const pCards = solPageEl.querySelectorAll<HTMLElement>("[data-solp-card]");

    const pTl = gsap.timeline({
      scrollTrigger: {
        trigger: solPageEl,
        start: "top 95%",
        toggleActions: "play none none none",
      },
    });
    if (pHead) {
      pTl.fromTo(pHead, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" }, 0);
    }
    if (pLaptop) {
      pTl.fromTo(
        pLaptop,
        { x: -56, opacity: 0, scale: 0.9 },
        { x: 0, opacity: 1, scale: 1, duration: 0.9, ease: "power3.out" },
        0.08
      );
    }
    if (pGlobe) {
      pTl.fromTo(
        pGlobe,
        { x: 56, opacity: 0, scale: 0.9 },
        { x: 0, opacity: 1, scale: 1, duration: 0.9, ease: "power3.out" },
        0.1
      );
    }
    if (pCards.length) {
      pTl.fromTo(
        pCards,
        { y: 22, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.02, ease: "back.out(1.2)" },
        0.18
      );
    }
  }

  // 5J. Section 5J — Contact Page (#ta-contact-page) Scroll Choreography
  const cntPageEl = root.querySelector<HTMLElement>("#ta-contact-page");
  if (cntPageEl) {
    const cHead = cntPageEl.querySelector<HTMLElement>("[data-cnt-header]");
    const cSupport = cntPageEl.querySelector<HTMLElement>("[data-cnt-support]");
    const cChannels = cntPageEl.querySelectorAll<HTMLElement>("[data-cnt-channel]");
    const cForm = cntPageEl.querySelector<HTMLElement>("[data-cnt-form]");
    const cOffice = cntPageEl.querySelector<HTMLElement>("[data-cnt-office]");

    const cntTl = gsap.timeline({
      scrollTrigger: {
        trigger: cntPageEl,
        start: "top 95%",
        toggleActions: "play none none none",
      },
    });
    if (cHead) {
      cntTl.fromTo(cHead, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" }, 0);
    }
    if (cSupport) {
      cntTl.fromTo(
        cSupport,
        { x: 56, opacity: 0, scale: 0.92 },
        { x: 0, opacity: 1, scale: 1, duration: 0.9, ease: "power3.out" },
        0.08
      );
    }
    if (cChannels.length) {
      cntTl.fromTo(
        cChannels,
        { y: 24, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.08, ease: "back.out(1.25)" },
        0.16
      );
    }
    if (cForm) {
      cntTl.fromTo(
        cForm,
        { x: -36, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
        0.24
      );
    }
    if (cOffice) {
      cntTl.fromTo(
        cOffice,
        { x: 36, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
        0.24
      );
    }
  }

  // 5K. Section 5K — Career Page (#ta-career-page) Scroll Choreography
  const carPageEl = root.querySelector<HTMLElement>("#ta-career-page");
  if (carPageEl) {
    const crHead = carPageEl.querySelector<HTMLElement>("[data-car-header]");
    const crTeam = carPageEl.querySelector<HTMLElement>("[data-car-team]");
    const crPerks = carPageEl.querySelectorAll<HTMLElement>("[data-car-perk]");
    const crJobs = carPageEl.querySelector<HTMLElement>("[data-car-jobs]");
    const crOffice = carPageEl.querySelector<HTMLElement>("[data-car-office]");

    const crTl = gsap.timeline({
      scrollTrigger: {
        trigger: carPageEl,
        start: "top 95%",
        toggleActions: "play none none none",
      },
    });
    if (crHead) {
      crTl.fromTo(crHead, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" }, 0);
    }
    if (crTeam) {
      crTl.fromTo(
        crTeam,
        { x: 56, opacity: 0, scale: 0.94 },
        { x: 0, opacity: 1, scale: 1, duration: 0.9, ease: "power3.out" },
        0.08
      );
    }
    if (crPerks.length) {
      crTl.fromTo(
        crPerks,
        { y: 24, opacity: 0, scale: 0.93 },
        { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.08, ease: "back.out(1.25)" },
        0.16
      );
    }
    if (crJobs) {
      crTl.fromTo(crJobs, { x: -34, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 0.24);
    }
    if (crOffice) {
      crTl.fromTo(crOffice, { x: 34, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 0.24);
    }
  }

  // 5L. Section 5L — Blog Page (#ta-blog-page) Scroll Choreography
  const blogPageEl = root.querySelector<HTMLElement>("#ta-blog-page");
  if (blogPageEl) {
    const bHead = blogPageEl.querySelector<HTMLElement>("[data-blog-header]");
    const bLaptop = blogPageEl.querySelector<HTMLElement>("[data-blog-laptop]");
    const bCards = blogPageEl.querySelectorAll<HTMLElement>("[data-blog-card]");

    const bTl = gsap.timeline({
      scrollTrigger: {
        trigger: blogPageEl,
        start: "top 95%",
        toggleActions: "play none none none",
      },
    });
    if (bHead) {
      bTl.fromTo(bHead, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" }, 0);
    }
    if (bLaptop) {
      bTl.fromTo(
        bLaptop,
        { x: 56, opacity: 0, scale: 0.94 },
        { x: 0, opacity: 1, scale: 1, duration: 0.9, ease: "power3.out" },
        0.08
      );
    }
    if (bCards.length) {
      bTl.fromTo(
        bCards,
        { y: 28, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.1, ease: "back.out(1.25)" },
        0.18
      );
    }
  }

  // 6. Section 6 — Exact Reference CTA Banner (#ta-cta-band)
  const ctaBand = root.querySelector<HTMLElement>("#ta-cta-band");
  if (ctaBand) {
    const ctaVisual = ctaBand.querySelector<HTMLElement>(".ta-cta-visual-wrap");
    const ctaCard = ctaBand.querySelector<HTMLElement>(".ta-cta-glass-card");
    const ctaPlane = ctaBand.querySelector<HTMLElement>(".ta-cta-plane-img");

    const ctaTl = gsap.timeline({
      scrollTrigger: {
        trigger: ctaBand,
        start: "top 78%",
        toggleActions: "play none none none",
      },
    });

    if (ctaVisual) {
      ctaTl.fromTo(
        ctaVisual,
        { x: -64, opacity: 0, scale: 0.92 },
        { x: 0, opacity: 1, scale: 1, duration: 0.95, ease: "power3.out" },
        0
      );
    }
    if (ctaCard) {
      ctaTl.fromTo(
        ctaCard,
        { x: 64, opacity: 0, y: 20 },
        { x: 0, opacity: 1, y: 0, duration: 0.95, ease: "power3.out" },
        0.1
      );
    }
    if (ctaPlane) {
      ctaTl.fromTo(
        ctaPlane,
        { x: -45, y: 38, opacity: 0, scale: 0.72 },
        { x: 0, y: 0, opacity: 1, scale: 1, duration: 1.05, ease: "back.out(1.4)" },
        0.22
      );
    }
  }

  // 6B. Service & Solution Detail Page (#ta-detail-page) Scroll Choreography
  const detailEl = root.querySelector<HTMLElement>("#ta-detail-page");
  if (detailEl) {
    const heroItems = detailEl.querySelectorAll<HTMLElement>("[data-detail-hero-item]");
    const heroVideo = detailEl.querySelector<HTMLElement>("[data-detail-hero-video]");
    const proseBlocks = detailEl.querySelectorAll<HTMLElement>("[data-detail-prose]");
    const techCards = detailEl.querySelectorAll<HTMLElement>("[data-detail-tech]");
    const expShell = detailEl.querySelector<HTMLElement>("[data-detail-exp-shell]");
    const expImg = detailEl.querySelector<HTMLElement>("[data-detail-exp-img]");
    const expRows = detailEl.querySelectorAll<HTMLElement>("[data-detail-exp-row]");
    const relCards = detailEl.querySelectorAll<HTMLElement>("[data-detail-rel]");

    if (heroItems.length) {
      gsap.fromTo(
        heroItems,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, stagger: 0.08, ease: "power3.out" }
      );
    }

    if (heroVideo && isDesktop) {
      gsap.to(heroVideo, {
        scale: 1.08,
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: detailEl,
          start: "top top",
          end: "top+=500 top",
          scrub: 0.8,
        },
      });
    }

    proseBlocks.forEach((pBlock) => {
      gsap.fromTo(
        pBlock,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: pBlock,
            start: "top 86%",
            once: true,
          },
        }
      );
    });

    if (techCards.length) {
      gsap.fromTo(
        techCards,
        { y: 36, scale: 0.88, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.68,
          stagger: 0.09,
          ease: "back.out(1.45)",
          scrollTrigger: {
            trigger: techCards[0],
            start: "top 86%",
            once: true,
          },
        }
      );
    }

    if (expShell) {
      if (expImg) {
        gsap.fromTo(
          expImg,
          { x: -50, opacity: 0, scale: 0.9, rotateY: -10 },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            rotateY: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: expShell,
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      if (expRows.length) {
        gsap.fromTo(
          expRows,
          { x: 40, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.62,
            stagger: 0.07,
            ease: "power3.out",
            scrollTrigger: {
              trigger: expShell,
              start: "top 80%",
              once: true,
            },
          }
        );
      }
    }

    if (relCards.length) {
      gsap.fromTo(
        relCards,
        { y: 28, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.65,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: {
            trigger: relCards[0],
            start: "top 88%",
            once: true,
          },
        }
      );
    }
  }

  // 6B. ERP Solution Page (#ta-erp-page) Scroll Choreography
  const erpEl = root.querySelector<HTMLElement>("#ta-erp-page");
  if (erpEl) {
    const erpHero = erpEl.querySelector<HTMLElement>("[data-erp-hero]");
    const erpCards = erpEl.querySelectorAll<HTMLElement>("[data-erp-card]");
    const erpTouch = erpEl.querySelector<HTMLElement>("[data-erp-touch]");

    if (erpHero) {
      gsap.fromTo(
        erpHero.children,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, stagger: 0.09, ease: "power3.out" }
      );
    }

    erpCards.forEach((card, idx) => {
      gsap.fromTo(
        card,
        { y: 36, x: idx % 2 === 0 ? -24 : 24, opacity: 0, scale: 0.96 },
        {
          y: 0,
          x: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
        }
      );
    });

    if (erpTouch) {
      gsap.fromTo(
        erpTouch,
        { y: 30, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: erpTouch,
            start: "top 88%",
            once: true,
          },
        }
      );
    }
  }

  // 6C. Flutter Service Page (#ta-srv-flutter) Scroll Choreography
  const flEl = root.querySelector<HTMLElement>("#ta-srv-flutter");
  if (flEl) {
    const flCopy = flEl.querySelector<HTMLElement>("[data-fl-hero-copy]");
    const flVis = flEl.querySelector<HTMLElement>("[data-fl-hero-visual]");
    const flVid = flEl.querySelector<HTMLElement>("[data-fl-hero-video]");
    const flHeads = flEl.querySelectorAll<HTMLElement>("[data-fl-head]");
    const flCards = flEl.querySelectorAll<HTMLElement>("[data-fl-card]");
    const flSteps = flEl.querySelectorAll<HTMLElement>("[data-fl-step]");

    if (flCopy) {
      gsap.fromTo(
        flCopy.children,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, stagger: 0.08, ease: "power3.out" }
      );
    }
    if (flVis) {
      gsap.fromTo(
        flVis,
        { x: 40, opacity: 0, scale: 0.9 },
        { x: 0, opacity: 1, scale: 1, duration: 0.85, ease: "back.out(1.4)" }
      );
    }
    if (flVid && isDesktop) {
      gsap.to(flVid, {
        scale: 1.08,
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: flEl,
          start: "top top",
          end: "top+=480 top",
          scrub: 0.8,
        },
      });
    }
    flHeads.forEach((h) => {
      gsap.fromTo(
        h,
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power2.out",
          scrollTrigger: { trigger: h, start: "top 86%", once: true },
        }
      );
    });
    flCards.forEach((card, i) => {
      gsap.fromTo(
        card,
        { y: 32, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.65,
          delay: (i % 3) * 0.05,
          ease: "power3.out",
          scrollTrigger: { trigger: card, start: "top 88%", once: true },
        }
      );
    });
    flSteps.forEach((step, i) => {
      gsap.fromTo(
        step,
        { x: i % 2 === 0 ? -30 : 30, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.68,
          ease: "power3.out",
          scrollTrigger: { trigger: step, start: "top 88%", once: true },
        }
      );
    });
  }

  // 7. Back-to-top button visibility
  const backTopBtn = root.querySelector<HTMLElement>("[data-ta-back-top]");
  if (backTopBtn) {
    gsap.set(backTopBtn, { opacity: 0, scale: 0.6, pointerEvents: "none" });
    const stTop = ScrollTrigger.create({
      start: 420,
      end: "max",
      onEnter: () =>
        gsap.to(backTopBtn, {
          opacity: 1,
          scale: 1,
          pointerEvents: "auto",
          duration: 0.3,
          ease: "back.out(1.7)",
        }),
      onLeaveBack: () =>
        gsap.to(backTopBtn, {
          opacity: 0,
          scale: 0.6,
          pointerEvents: "none",
          duration: 0.25,
        }),
    });
    cleanups.push(() => stTop.kill());
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
