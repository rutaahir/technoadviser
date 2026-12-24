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
    const getScrollDist = () => {
      const parent = trackEl.parentElement;
      if (!parent) return 0;
      return Math.max(0, trackEl.scrollWidth - parent.clientWidth + 64);
    };

    const updateCenterFocus = () => {
      const cards = trackEl.querySelectorAll<HTMLElement>("[data-portfolio-card]");
      const vpCenter = window.innerWidth / 2;
      cards.forEach((card) => {
        const r = card.getBoundingClientRect();
        const cardCenter = r.left + r.width / 2;
        const dist = Math.abs(vpCenter - cardCenter);
        const norm = Math.min(dist / (window.innerWidth * 0.45), 1);
        const scale = 1.04 - norm * 0.09; // 1.04 -> 0.95
        const opacity = 1 - norm * 0.22; // 1 -> 0.78
        gsap.set(card, { scale, opacity });
      });
    };

    if (getScrollDist() > 40) {
      gsap.to(trackEl, {
        x: () => -getScrollDist(),
        ease: "none",
        scrollTrigger: {
          trigger: portfolioEl,
          start: "top top",
          end: isDesktop ? "+=120%" : "+=90%",
          pin: true,
          scrub: 1.0,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: updateCenterFocus,
        },
      });
      updateCenterFocus();
    } else {
      gsap.fromTo(
        trackEl.querySelectorAll<HTMLElement>("[data-portfolio-card]"),
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: {
            trigger: portfolioEl,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        }
      );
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
      workTl.fromTo(
        wCards,
        { y: 30, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.06, ease: "back.out(1.25)" },
        0.2
      );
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

  // 8. Shared Detail / Secondary Page Word-by-Word Headline & Staggered Reveals
  const detailWords = Array.from(root.querySelectorAll<HTMLElement>("[data-detail-word]"));
  if (detailWords.length) {
    gsap.fromTo(
      detailWords,
      { yPercent: 110, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: isDesktop ? 0.65 : 0.45,
        ease: "power3.out",
        stagger: isDesktop ? 0.06 : 0.035,
      }
    );
  }

  const detailHeroVid = root.querySelector<HTMLElement>(".ta-detail-hero-video");
  if (detailHeroVid && isDesktop) {
    gsap.to(detailHeroVid, {
      yPercent: 12,
      ease: "none",
      scrollTrigger: {
        trigger: ".ta-detail-hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }

  const detailReveals = Array.from(root.querySelectorAll<HTMLElement>("[data-detail-reveal]"));
  if (detailReveals.length) {
    gsap.fromTo(
      detailReveals,
      { y: isDesktop ? 24 : 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: isDesktop ? 0.55 : 0.4,
        ease: "power3.out",
        stagger: isDesktop ? 0.07 : 0.04,
        scrollTrigger: {
          trigger: detailReveals[0],
          start: "top 88%",
          once: true,
        },
      }
    );
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
