import gsap from "gsap";
import type Lenis from "lenis";

export interface HeroIntroOptions {
  heroEl: HTMLElement;
  isDesktop: boolean;
  reduceMotion: boolean;
  lenis: Lenis | null;
  onComplete: () => void;
}

const SESSION_KEY = "ta_hero_intro_done";

export function shouldPlayHeroIntro(reduceMotion: boolean): boolean {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path !== "/" && path !== "/home") return false;
  if (reduceMotion) return false;
  const force = /[?&]intro=1(?:&|$)/.test(window.location.search);
  const hasHash = Boolean(window.location.hash && window.location.hash.length > 1);
  const scrolled = (window.scrollY || document.documentElement.scrollTop || 0) > 10;
  let done = false;
  try {
    done = !force && window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    done = false;
  }
  return !hasHash && !scrolled && !done;
}

export function initHeroWordmarkParallax(
  heroEl: HTMLElement,
  isDesktop: boolean,
  reduceMotion: boolean
): () => void {
  const parallaxEl = heroEl.querySelector<HTMLElement>("[data-hero-wordmark-parallax]");
  if (!parallaxEl || !isDesktop || reduceMotion) return () => { };

  const hasHover =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!hasHover) return () => { };

  const qx = gsap.quickTo(parallaxEl, "x", { duration: 0.75, ease: "power3.out" });
  const qy = gsap.quickTo(parallaxEl, "y", { duration: 0.75, ease: "power3.out" });

  const onMove = (e: PointerEvent) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    qx(nx * -26);
    qy(ny * -14);
  };

  const onLeave = () => {
    qx(0);
    qy(0);
  };

  heroEl.addEventListener("pointermove", onMove, { passive: true });
  heroEl.addEventListener("pointerleave", onLeave, { passive: true });

  return () => {
    heroEl.removeEventListener("pointermove", onMove);
    heroEl.removeEventListener("pointerleave", onLeave);
    gsap.set(parallaxEl, { clearProps: "transform" });
  };
}

export function runHeroIntroSequence(opts: HeroIntroOptions): () => void {
  const { heroEl, isDesktop, reduceMotion, lenis, onComplete } = opts;
  const htmlEl = document.documentElement;

  const backdrop = heroEl.querySelector<HTMLElement>("[data-hero-intro-backdrop]");
  const glow = heroEl.querySelector<HTMLElement>("[data-hero-intro-glow]");
  const skipBtn = heroEl.querySelector<HTMLButtonElement>("[data-hero-intro-skip]");
  const wordmarkWrap = heroEl.querySelector<HTMLElement>("[data-hero-wordmark-wrap]");
  const wordmarkEl = heroEl.querySelector<HTMLElement>("[data-hero-wordmark]");
  const chars = Array.from(heroEl.querySelectorAll<HTMLElement>("[data-wm-char]"));
  const technoChars = Array.from(heroEl.querySelectorAll<HTMLElement>("[data-wm-char='techno']"));
  const adviserChars = Array.from(heroEl.querySelectorAll<HTMLElement>("[data-wm-char='adviser']"));
  const sheen = heroEl.querySelector<HTMLElement>("[data-wm-sheen]");

  const navbar = document.querySelector<HTMLElement>(".ta-old-hdr");
  const badge = heroEl.querySelector<HTMLElement>(".ta-hero-badge");
  const titleLines = Array.from(heroEl.querySelectorAll<HTMLElement>("[data-hero-title-line]"));
  const codePill = heroEl.querySelector<HTMLElement>(".ta-code-pill");
  const checkItems = Array.from(heroEl.querySelectorAll<HTMLElement>(".ta-hero-checklist li"));
  const desc = heroEl.querySelector<HTMLElement>(".ta-hero-desc");
  const ctaWrap = heroEl.querySelector<HTMLElement>("[data-hero-ctas]");
  const hubWrap = heroEl.querySelector<HTMLElement>(".ta-hero-hub-wrap");
  const orbitCenter = heroEl.querySelector<HTMLElement>(".ta-orbit-center");
  const outerRing = heroEl.querySelector<HTMLElement>("[data-hero-ring-outer]");
  const innerRing = heroEl.querySelector<HTMLElement>("[data-hero-ring-inner]");
  const coreRing = heroEl.querySelector<HTMLElement>(".ta-orbit-ring-core");
  const cardPops = Array.from(heroEl.querySelectorAll<HTMLElement>("[data-hero-card-pop]"));

  let finished = false;
  let cancelled = false;
  let tl: gsap.core.Timeline | null = null;
  let resizeRaf = 0;

  const markSessionDone = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage restrictions
    }
  };

  const cleanupDomState = () => {
    htmlEl.classList.remove("ta-intro-pending", "ta-intro-active");
    if (backdrop) {
      backdrop.style.display = "none";
      gsap.set(backdrop, { clearProps: "opacity,visibility" });
    }
    if (glow) gsap.set(glow, { clearProps: "transform,opacity" });
    if (skipBtn) skipBtn.style.display = "none";
    if (wordmarkWrap) gsap.set(wordmarkWrap, { clearProps: "zIndex" });
    if (wordmarkEl) gsap.set(wordmarkEl, { clearProps: "transform,transformOrigin,willChange" });
    if (chars.length) gsap.set(chars, { clearProps: "transform,opacity,filter,color,willChange" });
    if (sheen) gsap.set(sheen, { clearProps: "transform,opacity" });
    if (navbar) gsap.set(navbar, { clearProps: "transform,opacity,visibility,willChange" });
    if (badge) gsap.set(badge, { clearProps: "transform,opacity,visibility,willChange" });
    if (titleLines.length) gsap.set(titleLines, { clearProps: "transform,opacity,willChange" });
    if (codePill) gsap.set(codePill, { clearProps: "transform,opacity,willChange" });
    if (checkItems.length) gsap.set(checkItems, { clearProps: "transform,opacity,willChange" });
    if (desc) gsap.set(desc, { clearProps: "transform,opacity,willChange" });
    if (ctaWrap) gsap.set(ctaWrap, { clearProps: "transform,opacity,willChange" });
    if (hubWrap) gsap.set(hubWrap, { clearProps: "opacity,visibility" });
    if (orbitCenter) gsap.set(orbitCenter, { clearProps: "transform,opacity,willChange" });
    if (outerRing) gsap.set(outerRing, { clearProps: "opacity,scale" });
    if (innerRing) gsap.set(innerRing, { clearProps: "opacity,scale" });
    if (coreRing) gsap.set(coreRing, { clearProps: "transform,opacity" });
    if (cardPops.length) gsap.set(cardPops, { clearProps: "transform,opacity,willChange" });
  };

  const finalize = () => {
    if (finished || cancelled) return;
    finished = true;
    removeListeners();
    cleanupDomState();
    lenis?.start();
    markSessionDone();
    onComplete();
  };

  const skipIntro = () => {
    if (finished || cancelled) return;
    if (tl) {
      tl.progress(1);
    } else {
      finalize();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
      skipIntro();
    }
  };

  const onClickSkip = () => skipIntro();

  const onBackdropClick = () => skipIntro();

  const onResize = () => {
    if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
    resizeRaf = window.requestAnimationFrame(() => skipIntro());
  };

  const removeListeners = () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("resize", onResize);
    skipBtn?.removeEventListener("click", onClickSkip);
    backdrop?.removeEventListener("click", onBackdropClick);
    if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
  };

  // Reduced motion: simple opacity fade if first visit, otherwise immediate
  if (reduceMotion) {
    htmlEl.classList.remove("ta-intro-pending");
    if (backdrop) backdrop.style.display = "none";
    if (skipBtn) skipBtn.style.display = "none";
    let already = false;
    try {
      already = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      already = false;
    }
    if (!already) {
      gsap.fromTo(
        heroEl,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.35,
          ease: "power2.out",
          onComplete: () => {
            gsap.set(heroEl, { clearProps: "opacity" });
            markSessionDone();
            onComplete();
          },
        }
      );
    } else {
      onComplete();
    }
    return () => {
      cancelled = true;
    };
  }

  // Not eligible to play (already played in session, scrolled, or hash URL)
  if (!shouldPlayHeroIntro(reduceMotion)) {
    cleanupDomState();
    onComplete();
    return () => {
      cancelled = true;
    };
  }

  // Pause scrolling immediately while fonts settle
  lenis?.stop();
  htmlEl.classList.add("ta-intro-active");
  htmlEl.classList.remove("ta-intro-pending");

  const startAfterFonts = async () => {
    try {
      if (document.fonts?.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise<void>((res) => window.setTimeout(res, 500)),
        ]);
      }
    } catch {
      // proceed with fallback metrics
    }
    if (cancelled || finished) return;

    if (!wordmarkEl || !wordmarkWrap || !chars.length) {
      finalize();
      return;
    }

    // Measure final watermark position in its resting state
    gsap.set(wordmarkEl, { x: 0, y: 0, scale: 1 });
    const rect = wordmarkEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const targetWidth = isDesktop ? Math.min(vw * 0.84, 1080) : vw * 0.9;
    const introScale = rect.width > 0 ? Math.min(1.12, Math.max(0.45, targetWidth / rect.width)) : 1;
    const dx = vw / 2 - (rect.left + rect.width / 2);
    const dy = vh / 2 - (rect.top + rect.height / 2);

    // Initial states (GSAP owns visibility cleanly from frame 0)
    if (backdrop) {
      backdrop.style.display = "block";
      gsap.set(backdrop, { autoAlpha: 1 });
    }
    if (glow) gsap.set(glow, { scale: 0.78, opacity: 0.35 });
    if (skipBtn) {
      skipBtn.style.display = "inline-flex";
      gsap.set(skipBtn, { autoAlpha: 1 });
    }
    gsap.set(wordmarkWrap, { zIndex: 30 });
    gsap.set(wordmarkEl, {
      x: dx,
      y: dy,
      scale: introScale,
      transformOrigin: "center center",
    });

    if (technoChars.length) gsap.set(technoChars, { color: "#F26A1B" });
    if (adviserChars.length) gsap.set(adviserChars, { color: "#0F1B4D" });

    if (isDesktop) {
      gsap.set(chars, {
        yPercent: 118,
        rotateX: -36,
        opacity: 0,
        filter: "blur(9px)",
        transformOrigin: "50% 80%",
        willChange: "transform, opacity, filter",
      });
    } else {
      gsap.set(chars, {
        yPercent: 95,
        opacity: 0,
        willChange: "transform, opacity",
      });
    }

    if (sheen) gsap.set(sheen, { xPercent: -130, opacity: 0 });
    if (navbar) gsap.set(navbar, { yPercent: -105, autoAlpha: 0 });
    if (badge) gsap.set(badge, { y: 14, autoAlpha: 0 });
    if (titleLines.length) gsap.set(titleLines, { yPercent: 105, opacity: 0 });
    if (codePill) gsap.set(codePill, { scale: 0.55, opacity: 0 });
    if (checkItems.length) gsap.set(checkItems, { y: 14, opacity: 0 });
    if (desc) gsap.set(desc, { y: 16, opacity: 0 });
    if (ctaWrap) gsap.set(ctaWrap, { y: 18, opacity: 0 });
    if (hubWrap) gsap.set(hubWrap, { autoAlpha: 1 });
    if (orbitCenter) gsap.set(orbitCenter, { scale: 0.65, opacity: 0 });
    if (outerRing) gsap.set(outerRing, { scale: 0.78, opacity: 0 });
    if (innerRing) gsap.set(innerRing, { scale: 0.82, opacity: 0 });
    if (coreRing) gsap.set(coreRing, { scale: 0.82, opacity: 0 });
    if (cardPops.length) gsap.set(cardPops, { scale: 0.5, opacity: 0 });

    // Attach skip / resize listeners
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize, { passive: true });
    skipBtn?.addEventListener("click", onClickSkip);
    backdrop?.addEventListener("click", onBackdropClick);

    const speed = isDesktop ? 1 : 0.66;
    const t = (sec: number) => sec * speed;

    tl = gsap.timeline({
      onComplete: finalize,
    });

    // 1. Opening (0 -> 0.3s): soft orange glow blooms in cream space
    if (glow) {
      tl.to(
        glow,
        { scale: 1.06, opacity: 1, duration: t(0.45), ease: "power2.out" },
        0
      );
    }

    // 2. Letter reveal (0.3 -> 1.4s): staggered expo.out rise
    tl.to(
      chars,
      {
        yPercent: 0,
        rotateX: 0,
        opacity: 1,
        filter: isDesktop ? "blur(0px)" : "none",
        duration: t(0.62),
        stagger: t(0.05),
        ease: "expo.out",
      },
      t(0.3)
    );

    // 3. Highlight (1.4 -> 1.8s): soft light sweep across the word
    if (sheen && isDesktop) {
      tl.to(
        sheen,
        { opacity: 0.9, duration: t(0.12), ease: "power1.out" },
        t(1.4)
      )
        .to(
          sheen,
          { xPercent: 130, duration: t(0.4), ease: "power2.inOut" },
          t(1.4)
        )
        .to(
          sheen,
          { opacity: 0, duration: t(0.14), ease: "power1.in" },
          t(1.66)
        );
    }

    // 4. Signature transition (1.8 -> 2.6s): glide + scale into watermark + fade to faint peach
    tl.to(
      wordmarkEl,
      {
        x: 0,
        y: 0,
        scale: 1,
        duration: t(0.8),
        ease: "power4.inOut",
      },
      t(1.8)
    ).to(
      chars,
      {
        color: "rgba(242, 106, 27, 0.075)",
        duration: t(0.75),
        ease: "power3.inOut",
      },
      t(1.82)
    );

    if (backdrop) {
      tl.to(
        backdrop,
        { autoAlpha: 0, duration: t(0.45), ease: "power2.inOut" },
        t(1.82)
      );
    }
    if (skipBtn) {
      tl.to(skipBtn, { autoAlpha: 0, duration: t(0.25), ease: "power1.out" }, t(1.82));
    }

    // Drop wordmark behind hero content right as overlay clears & hero builds
    tl.set(wordmarkWrap, { zIndex: 1 }, t(2.18));

    // 5. Hero build (2.2 -> 3.2s, overlapping)
    if (navbar) {
      tl.to(
        navbar,
        { yPercent: 0, autoAlpha: 1, duration: t(0.5), ease: "power3.out" },
        t(2.2)
      );
    }
    if (badge) {
      tl.to(
        badge,
        { y: 0, autoAlpha: 1, duration: t(0.42), ease: "power3.out" },
        t(2.26)
      );
    }
    if (titleLines.length) {
      tl.to(
        titleLines,
        {
          yPercent: 0,
          opacity: 1,
          duration: t(0.55),
          stagger: t(0.08),
          ease: "expo.out",
        },
        t(2.34)
      );
    }
    if (codePill) {
      tl.to(
        codePill,
        { scale: 1, opacity: 1, duration: t(0.42), ease: "back.out(1.7)" },
        t(2.5)
      );
    }
    if (checkItems.length) {
      tl.to(
        checkItems,
        {
          y: 0,
          opacity: 1,
          duration: t(0.38),
          stagger: t(0.028),
          ease: "power2.out",
        },
        t(2.48)
      );
    }
    if (desc) {
      tl.to(desc, { y: 0, opacity: 1, duration: t(0.42), ease: "power2.out" }, t(2.64));
    }
    if (ctaWrap) {
      tl.to(ctaWrap, { y: 0, opacity: 1, duration: t(0.45), ease: "power3.out" }, t(2.72));
    }
    if (orbitCenter) {
      tl.to(
        orbitCenter,
        { scale: 1, opacity: 1, duration: t(0.5), ease: "back.out(1.5)" },
        t(2.36)
      );
    }
    const rings = [coreRing, innerRing, outerRing].filter(Boolean) as HTMLElement[];
    if (rings.length) {
      tl.to(
        rings,
        {
          scale: 1,
          opacity: 1,
          duration: t(0.55),
          stagger: t(0.07),
          ease: "power3.out",
        },
        t(2.46)
      );
    }
    if (cardPops.length) {
      tl.to(
        cardPops,
        {
          scale: 1,
          opacity: 1,
          duration: t(0.42),
          stagger: t(0.045),
          ease: "back.out(1.55)",
        },
        t(2.66)
      );
    }
  };

  void startAfterFonts();

  return () => {
    cancelled = true;
    removeListeners();
    tl?.kill();
    lenis?.start();
    cleanupDomState();
  };
}
