import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface SmoothScrollHandle {
  lenis: Lenis | null;
  destroy: () => void;
}

export function initSmoothScroll(progressBarEl?: HTMLElement | null): SmoothScrollHandle {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let lenis: Lenis | null = null;
  let tickerCallback: ((time: number) => void) | null = null;
  let progressTrigger: ScrollTrigger | null = null;

  if (!prefersReduced) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    tickerCallback = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);
  }

  if (progressBarEl) {
    gsap.set(progressBarEl, { scaleX: 0, transformOrigin: "left center" });
    if (!prefersReduced) {
      const tween = gsap.to(progressBarEl, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.15,
        },
      });
      progressTrigger = tween.scrollTrigger ?? null;
    }
  }

  return {
    lenis,
    destroy: () => {
      progressTrigger?.kill();
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      lenis?.destroy();
    },
  };
}
