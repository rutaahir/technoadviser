import gsap from "gsap";
import type Lenis from "lenis";
import { HERO_INTRO_CONFIG } from "../motion/heroIntroConfig";

export interface HeroIntroOverlayProps {
  wordmark?: string;
}

export function HeroIntroOverlay({
  wordmark = HERO_INTRO_CONFIG.wordmark,
}: HeroIntroOverlayProps) {
  const letters = Array.from(wordmark);

  return (
    <div
      data-intro-overlay
      className="ta-3d-intro-overlay"
      aria-hidden="true"
    >
      <div data-intro-glow className="ta-3d-intro-glow" />

      <div data-intro-stage className="ta-3d-intro-stage">
        <div data-intro-word className="ta-3d-intro-word">
          <div data-intro-floor-shadow className="ta-3d-intro-floor-shadow" />
          <div data-intro-letters className="ta-3d-intro-letters">
            {letters.map((ch, idx) => (
              <span key={idx} className="ta-3d-char-slot">
                <span data-intro-extrude className="ta-3d-char-extrude">
                  {ch === " " ? "\u00A0" : ch}
                </span>
                <span data-intro-face className="ta-3d-char-face">
                  {ch === " " ? "\u00A0" : ch}
                </span>
              </span>
            ))}
          </div>
          <div data-intro-sheen className="ta-3d-intro-sheen" />
        </div>
      </div>

      <button
        type="button"
        data-intro-skip
        className="ta-3d-intro-skip"
        aria-label="Skip intro animation"
      >
        Skip
      </button>
    </div>
  );
}

export function initHeroMouseParallax(
  heroEl: HTMLElement,
  isDesktop: boolean,
  reduceMotion: boolean
): () => void {
  if (!isDesktop || reduceMotion) return () => {};
  const hasHover =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!hasHover) return () => {};

  const wmParallax = heroEl.querySelector<HTMLElement>("[data-hero-wordmark-parallax]");
  const hubParallax = heroEl.querySelector<HTMLElement>("[data-hero-hub-parallax]");
  if (!wmParallax && !hubParallax) return () => {};

  const max = HERO_INTRO_CONFIG.parallaxMaxPx;
  const qWmX = wmParallax
    ? gsap.quickTo(wmParallax, "x", { duration: 0.7, ease: "power3.out" })
    : null;
  const qWmY = wmParallax
    ? gsap.quickTo(wmParallax, "y", { duration: 0.7, ease: "power3.out" })
    : null;
  const qHubX = hubParallax
    ? gsap.quickTo(hubParallax, "x", { duration: 0.75, ease: "power3.out" })
    : null;
  const qHubY = hubParallax
    ? gsap.quickTo(hubParallax, "y", { duration: 0.75, ease: "power3.out" })
    : null;

  const onMove = (e: PointerEvent) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    qWmX?.(nx * -max * 2);
    qWmY?.(ny * -max * 1.2);
    qHubX?.(nx * max * 1.6);
    qHubY?.(ny * max * 1.2);
  };

  const onLeave = () => {
    qWmX?.(0);
    qWmY?.(0);
    qHubX?.(0);
    qHubY?.(0);
  };

  heroEl.addEventListener("pointermove", onMove, { passive: true });
  heroEl.addEventListener("pointerleave", onLeave, { passive: true });

  return () => {
    heroEl.removeEventListener("pointermove", onMove);
    heroEl.removeEventListener("pointerleave", onLeave);
    if (wmParallax) gsap.set(wmParallax, { clearProps: "transform" });
    if (hubParallax) gsap.set(hubParallax, { clearProps: "transform" });
  };
}

export interface RunHero3DIntroOptions {
  heroEl: HTMLElement;
  isDesktop: boolean;
  reduceMotion: boolean;
  lenis: Lenis | null;
  onStartOrbit: () => void;
  onComplete: () => void;
}

function getIntroMode(reduceMotion: boolean): "full" | "repeat" | "reduced" | "none" {
  if (typeof window === "undefined") return "none";
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path !== "/" && path !== "/home") return "none";
  if (reduceMotion) return "reduced";

  const hasHash = Boolean(window.location.hash && window.location.hash.length > 1);
  const scrolled = (window.scrollY || document.documentElement.scrollTop || 0) > 10;
  if (hasHash || scrolled) return "none";

  const force = /[?&]intro=1(?:&|$)/.test(window.location.search);
  let played = false;
  try {
    played = !force && window.sessionStorage.getItem(HERO_INTRO_CONFIG.sessionKey) === "1";
  } catch {
    played = false;
  }
  return played ? "repeat" : "full";
}

export function runHero3DIntro(opts: RunHero3DIntroOptions): () => void {
  const { heroEl, isDesktop, reduceMotion, lenis, onStartOrbit, onComplete } = opts;
  const htmlEl = document.documentElement;
  const cfg = HERO_INTRO_CONFIG;
  const timing = isDesktop ? cfg.desktop : cfg.mobile;

  const overlay = document.querySelector<HTMLElement>("[data-intro-overlay]");
  const glow = document.querySelector<HTMLElement>("[data-intro-glow]");
  const skipBtn = document.querySelector<HTMLButtonElement>("[data-intro-skip]");
  const introWord = document.querySelector<HTMLElement>("[data-intro-word]");
  const floorShadow = document.querySelector<HTMLElement>("[data-intro-floor-shadow]");
  const sheen = document.querySelector<HTMLElement>("[data-intro-sheen]");
  const faces = Array.from(document.querySelectorAll<HTMLElement>("[data-intro-face]"));
  const extrudes = Array.from(document.querySelectorAll<HTMLElement>("[data-intro-extrude]"));
  const charSlots = Array.from(document.querySelectorAll<HTMLElement>(".ta-3d-char-slot"));

  const realWatermark = heroEl.querySelector<HTMLElement>("[data-hero-wordmark]");
  const navbar = document.querySelector<HTMLElement>(".ta-old-hdr");
  const badge = heroEl.querySelector<HTMLElement>(".ta-hero-badge");
  const titleLines = Array.from(heroEl.querySelectorAll<HTMLElement>("[data-hero-title-line]"));
  const codePill = heroEl.querySelector<HTMLElement>(".ta-code-pill");
  const checkItems = Array.from(heroEl.querySelectorAll<HTMLElement>(".ta-hero-checklist li"));
  const desc = heroEl.querySelector<HTMLElement>(".ta-hero-desc");
  const ctaWrap = heroEl.querySelector<HTMLElement>("[data-hero-ctas]");
  const hubWrap = heroEl.querySelector<HTMLElement>(".ta-hero-hub-wrap");
  const hubEl = heroEl.querySelector<HTMLElement>("[data-hero-hub]");
  const orbitCenter = heroEl.querySelector<HTMLElement>(".ta-orbit-center");
  const outerRing = heroEl.querySelector<HTMLElement>("[data-hero-ring-outer]");
  const innerRing = heroEl.querySelector<HTMLElement>("[data-hero-ring-inner]");
  const coreRing = heroEl.querySelector<HTMLElement>(".ta-orbit-ring-core");
  const cardPops = Array.from(heroEl.querySelectorAll<HTMLElement>("[data-hero-card-pop]"));

  let finished = false;
  let cancelled = false;
  let orbitStarted = false;
  let tl: gsap.core.Timeline | null = null;
  let resizeRaf = 0;

  const markSessionDone = () => {
    try {
      window.sessionStorage.setItem(cfg.sessionKey, "1");
    } catch {
      // ignore storage errors
    }
  };

  const cleanupStyles = () => {
    htmlEl.classList.remove("ta-intro-pending", "ta-intro-active");
    if (overlay) {
      overlay.style.display = "none";
      gsap.set(overlay, { clearProps: "opacity,visibility" });
    }
    if (glow) gsap.set(glow, { clearProps: "transform,opacity" });
    if (introWord) gsap.set(introWord, { clearProps: "transform,opacity,willChange" });
    if (floorShadow) gsap.set(floorShadow, { clearProps: "transform,opacity" });
    if (sheen) gsap.set(sheen, { clearProps: "transform,opacity" });
    if (charSlots.length) gsap.set(charSlots, { clearProps: "transform,opacity,willChange" });
    if (faces.length) gsap.set(faces, { clearProps: "color,opacity" });
    if (extrudes.length) gsap.set(extrudes, { clearProps: "opacity,transform" });
    if (realWatermark) gsap.set(realWatermark, { clearProps: "opacity,visibility" });
    if (navbar) gsap.set(navbar, { clearProps: "transform,opacity,visibility,willChange" });
    if (badge) gsap.set(badge, { clearProps: "transform,opacity,visibility,willChange" });
    if (titleLines.length) gsap.set(titleLines, { clearProps: "transform,opacity,willChange" });
    if (codePill) gsap.set(codePill, { clearProps: "transform,opacity,willChange" });
    if (checkItems.length) gsap.set(checkItems, { clearProps: "transform,opacity,willChange" });
    if (desc) gsap.set(desc, { clearProps: "transform,opacity,willChange" });
    if (ctaWrap) gsap.set(ctaWrap, { clearProps: "transform,opacity,willChange" });
    if (hubWrap) gsap.set(hubWrap, { clearProps: "opacity,visibility" });
    if (orbitCenter) gsap.set(orbitCenter, { clearProps: "transform,opacity,willChange" });
    if (outerRing) gsap.set(outerRing, { clearProps: "scale,opacity" });
    if (innerRing) gsap.set(innerRing, { clearProps: "scale,opacity" });
    if (coreRing) gsap.set(coreRing, { clearProps: "transform,opacity" });
    if (cardPops.length) gsap.set(cardPops, { clearProps: "transform,opacity,willChange" });
    gsap.set(heroEl, { clearProps: "opacity" });
  };

  const removeListeners = () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("wheel", onScrollAttempt);
    window.removeEventListener("touchmove", onScrollAttempt);
    skipBtn?.removeEventListener("click", onSkipClick);
    overlay?.removeEventListener("click", onOverlayClick);
    if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
  };

  const triggerOrbitOnce = () => {
    if (orbitStarted || cancelled) return;
    orbitStarted = true;
    onStartOrbit();
  };

  const finalize = () => {
    if (finished || cancelled) return;
    finished = true;
    removeListeners();
    triggerOrbitOnce();
    cleanupStyles();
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
  const onSkipClick = (e: MouseEvent) => {
    e.stopPropagation();
    skipIntro();
  };
  const onOverlayClick = () => skipIntro();
  const onScrollAttempt = () => skipIntro();
  const onResize = () => {
    if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
    resizeRaf = window.requestAnimationFrame(() => skipIntro());
  };

  const mode = getIntroMode(reduceMotion);

  // Quick fade for reduced-motion or repeat visits in the same session
  if (mode === "reduced" || mode === "repeat") {
    if (overlay) overlay.style.display = "none";
    htmlEl.classList.remove("ta-intro-pending", "ta-intro-active");
    triggerOrbitOnce();
    const fadeDur =
      mode === "reduced" ? cfg.reducedMotionFadeDuration : cfg.repeatVisitFadeDuration;
    gsap.fromTo(
      heroEl,
      { opacity: 0 },
      {
        opacity: 1,
        duration: fadeDur,
        ease: cfg.eases.fade,
        onComplete: () => {
          cleanupStyles();
          markSessionDone();
          onComplete();
        },
      }
    );
    return () => {
      cancelled = true;
      gsap.killTweensOf(heroEl);
    };
  }

  if (mode === "none") {
    cleanupStyles();
    triggerOrbitOnce();
    onComplete();
    return () => {
      cancelled = true;
    };
  }

  // Full 3D intro sequence
  lenis?.stop();
  htmlEl.classList.add("ta-intro-active");
  htmlEl.classList.remove("ta-intro-pending");
  if (overlay) {
    overlay.style.display = "flex";
    gsap.set(overlay, { autoAlpha: 1 });
  }

  const startAfterFonts = async () => {
    try {
      if (document.fonts?.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise<void>((res) => window.setTimeout(res, 600)),
        ]);
      }
    } catch {
      // proceed with fallback metrics
    }
    if (cancelled || finished) return;

    if (!overlay || !introWord || !realWatermark || !charSlots.length) {
      finalize();
      return;
    }

    // Measure FLIP target (real watermark) & source (centered intro word) after fonts load
    gsap.set(realWatermark, { opacity: 0 });
    gsap.set(introWord, { x: 0, y: 0, scale: 1, rotateY: 0 });
    gsap.set(charSlots, { z: 0, rotateX: 0, y: 0, opacity: 1 });

    // Size introWord font to match realWatermark's large font, then scale to ~80% viewport width
    const vw = window.innerWidth;
    const wmRect = realWatermark.getBoundingClientRect();
    const wordRect = introWord.getBoundingClientRect();

    // Scale intro word so it fills ~80% of viewport width (without ever overflowing)
    const desiredIntroWidth = Math.min(vw * 0.82, 1180);
    const introScale = wordRect.width > 0 ? Math.min(1.05, desiredIntroWidth / wordRect.width) : 1;

    // Target FLIP deltas from viewport center to realWatermark's exact center & width
    const introCenterX = vw / 2;
    const introCenterY = window.innerHeight / 2;
    const wmCenterX = wmRect.left + wmRect.width / 2;
    const wmCenterY = wmRect.top + wmRect.height / 2;
    const targetDx = wmCenterX - introCenterX;
    const targetDy = wmCenterY - introCenterY;
    const targetScale = wordRect.width > 0 ? wmRect.width / wordRect.width : 1;

    // Initial states
    if (glow) gsap.set(glow, { scale: 0.72, opacity: 0.45 });
    gsap.set(introWord, {
      scale: introScale,
      x: 0,
      y: 0,
      rotateY: 0,
      transformOrigin: "center center",
      willChange: "transform, opacity",
    });
    if (floorShadow) gsap.set(floorShadow, { opacity: 0, scaleX: 0.75 });
    if (sheen) gsap.set(sheen, { xPercent: -135, opacity: 0 });
    if (faces.length) gsap.set(faces, { color: cfg.colors.faceOrange });
    if (extrudes.length) gsap.set(extrudes, { opacity: 1, z: -timing.extrusionDepthPx });

    gsap.set(charSlots, {
      z: timing.translateZ,
      rotateX: timing.rotateX,
      y: timing.offsetY,
      opacity: 0,
      transformOrigin: "50% 60%",
      willChange: "transform, opacity",
    });

    if (navbar) gsap.set(navbar, { yPercent: -105, autoAlpha: 0 });
    if (badge) gsap.set(badge, { y: 14, autoAlpha: 0 });
    if (titleLines.length) gsap.set(titleLines, { yPercent: 105, opacity: 0 });
    if (codePill) gsap.set(codePill, { scale: 0.45, opacity: 0 });
    if (checkItems.length) gsap.set(checkItems, { y: 14, opacity: 0 });
    if (desc) gsap.set(desc, { y: 16, opacity: 0 });
    if (ctaWrap) gsap.set(ctaWrap, { y: 18, opacity: 0 });
    if (hubWrap) gsap.set(hubWrap, { autoAlpha: 1 });
    if (orbitCenter) gsap.set(orbitCenter, { scale: 0.55, opacity: 0 });
    if (outerRing) gsap.set(outerRing, { scale: 0.35, opacity: 0 });
    if (innerRing) gsap.set(innerRing, { scale: 0.35, opacity: 0 });
    if (coreRing) gsap.set(coreRing, { scale: 0.35, opacity: 0 });

    // Compute card bloom offsets from hub center -> orbit positions
    const hubRect = hubEl?.getBoundingClientRect();
    const hubCx = hubRect ? hubRect.left + hubRect.width / 2 : 0;
    const hubCy = hubRect ? hubRect.top + hubRect.height / 2 : 0;

    cardPops.forEach((popEl) => {
      if (hubRect) {
        const r = popEl.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        gsap.set(popEl, {
          x: hubCx - cx,
          y: hubCy - cy,
          scale: 0.25,
          opacity: 0,
          willChange: "transform, opacity",
        });
      } else {
        gsap.set(popEl, { scale: 0.4, opacity: 0 });
      }
    });

    // Attach UX skip listeners
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("wheel", onScrollAttempt, { passive: true });
    window.addEventListener("touchmove", onScrollAttempt, { passive: true });
    skipBtn?.addEventListener("click", onSkipClick);
    overlay.addEventListener("click", onOverlayClick);

    tl = gsap.timeline({
      onComplete: finalize,
    });

    // SCENE 1: Assemble (0 -> 1.4s desktop)
    if (glow) {
      tl.to(
        glow,
        { scale: 1.08, opacity: 1, duration: 0.7, ease: "power2.out" },
        timing.assembleStart
      );
    }

    tl.to(
      charSlots,
      {
        z: 0,
        rotateX: 0,
        y: 0,
        opacity: 1,
        duration: timing.assembleDuration,
        stagger: { each: timing.assembleStagger, from: "center" },
        ease: cfg.eases.assemble,
      },
      timing.assembleStart + 0.08
    );

    if (floorShadow) {
      tl.to(
        floorShadow,
        { opacity: 0.85, scaleX: 1, duration: 0.65, ease: "power2.out" },
        timing.assembleStart + 0.45
      );
    }

    // SCENE 2: Shine (1.4 -> 2.2s desktop)
    if (sheen) {
      tl.to(sheen, { opacity: 0.9, duration: 0.14, ease: "power1.out" }, timing.shineStart)
        .to(
          sheen,
          { xPercent: 135, duration: timing.shineDuration * 0.72, ease: cfg.eases.shine },
          timing.shineStart
        )
        .to(
          sheen,
          { opacity: 0, duration: 0.18, ease: "power1.in" },
          timing.shineStart + timing.shineDuration * 0.55
        );
    }

    tl.fromTo(
      introWord,
      { rotateY: 0 },
      {
        rotateY: isDesktop ? -6 : -3,
        duration: timing.shineDuration * 0.45,
        ease: "power2.out",
      },
      timing.shineStart
    ).to(
      introWord,
      {
        rotateY: 0,
        duration: timing.shineDuration * 0.55,
        ease: cfg.eases.tilt,
      },
      timing.shineStart + timing.shineDuration * 0.45
    );

    // SCENE 3: Morph into the hero watermark (2.2 -> 3.1s desktop)
    tl.to(
      introWord,
      {
        x: targetDx,
        y: targetDy,
        scale: targetScale,
        duration: timing.morphDuration,
        ease: cfg.eases.morph,
      },
      timing.morphStart
    )
      .to(
        faces,
        {
          color: cfg.colors.watermarkPeach,
          duration: timing.morphDuration * 0.85,
          ease: "power3.inOut",
        },
        timing.morphStart
      )
      .to(
        extrudes,
        {
          opacity: 0,
          duration: timing.morphDuration * 0.45,
          ease: "power2.out",
        },
        timing.morphStart
      );

    if (floorShadow) {
      tl.to(
        floorShadow,
        { opacity: 0, duration: timing.morphDuration * 0.35, ease: "power2.out" },
        timing.morphStart
      );
    }

    // Dissolve overlay & swap cleanly to the real watermark at the end of Scene 3
    tl.to(
      overlay,
      {
        autoAlpha: 0,
        duration: timing.morphDuration * 0.72,
        ease: "power2.inOut",
      },
      timing.morphStart + timing.morphDuration * 0.25
    )
      .set(realWatermark, { opacity: 1 }, timing.morphStart + timing.morphDuration * 0.92);

    // SCENE 4: Hero Reveal (2.6 -> 3.8s desktop, overlapping Scene 3)
    const r = timing.revealStart;

    if (navbar) {
      tl.to(navbar, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" }, r);
    }
    if (badge) {
      tl.to(badge, { y: 0, autoAlpha: 1, duration: 0.42, ease: "power3.out" }, r + 0.08);
    }
    if (titleLines.length) {
      tl.to(
        titleLines,
        { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: cfg.eases.reveal },
        r + 0.16
      );
    }
    if (codePill) {
      tl.to(codePill, { scale: 1, opacity: 1, duration: 0.42, ease: cfg.eases.spring }, r + 0.34);
    }
    if (checkItems.length) {
      tl.to(
        checkItems,
        { y: 0, opacity: 1, duration: 0.38, stagger: 0.025, ease: "power2.out" },
        r + 0.32
      );
    }
    if (desc) {
      tl.to(desc, { y: 0, opacity: 1, duration: 0.42, ease: "power2.out" }, r + 0.48);
    }
    if (ctaWrap) {
      tl.to(ctaWrap, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, r + 0.56);
    }

    if (orbitCenter) {
      tl.to(orbitCenter, { scale: 1, opacity: 1, duration: 0.48, ease: cfg.eases.bloom }, r + 0.14);
    }
    const rings = [coreRing, innerRing, outerRing].filter(Boolean) as HTMLElement[];
    if (rings.length) {
      tl.to(
        rings,
        { scale: 1, opacity: 1, duration: 0.56, stagger: 0.07, ease: "power3.out" },
        r + 0.24
      );
    }
    if (cardPops.length) {
      tl.to(
        cardPops,
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.55,
          stagger: 0.045,
          ease: cfg.eases.bloom,
        },
        r + 0.42
      );
    }

    tl.call(triggerOrbitOnce, undefined, timing.orbitStart);
  };

  void startAfterFonts();

  return () => {
    cancelled = true;
    removeListeners();
    tl?.kill();
    lenis?.start();
    cleanupStyles();
  };
}
