import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildCollageSequence } from "./collage";

gsap.registerPlugin(ScrollTrigger);

export function startHeroAmbientOrbit(heroEl: HTMLElement): void {
  const outerRing = heroEl.querySelector<HTMLElement>("[data-hero-ring-outer]");
  const innerRing = heroEl.querySelector<HTMLElement>("[data-hero-ring-inner]");
  const medallions = heroEl.querySelectorAll<HTMLElement>("[data-hero-medallion]");

  // Continuous ambient orbital rotation (slower, ultra-smooth so labels stay easy to read)
  if (outerRing) {
    gsap.to(outerRing, {
      rotation: 360,
      duration: 54,
      repeat: -1,
      ease: "none",
    });
  }
  if (innerRing) {
    gsap.to(innerRing, {
      rotation: -360,
      duration: 32,
      repeat: -1,
      ease: "none",
    });
  }
  if (medallions.length) {
    gsap.to(medallions, {
      rotation: -360,
      duration: 54,
      repeat: -1,
      ease: "none",
    });
  }
}

export function initHeroChoreography(heroEl: HTMLElement, isDesktop: boolean): void {
  const wordmark = heroEl.querySelector<HTMLElement>("[data-hero-wordmark]");
  const leftCol = heroEl.querySelector<HTMLElement>("[data-hero-left]");
  const hub = heroEl.querySelector<HTMLElement>("[data-hero-hub]");
  const cornerCards = Array.from(
    heroEl.querySelectorAll<HTMLElement>('[data-anim="collage-card"]')
  );

  // Compute horizontal distance to viewport center for the orbital hub
  const getHubCenterShiftX = () => {
    if (!hub) return 0;
    const rect = hub.getBoundingClientRect();
    const currentCenter = rect.left + rect.width / 2;
    return window.innerWidth / 2 - currentCenter;
  };

  if (!isDesktop) {
    // Mobile: keep hero unpinned so there is zero extra pin whitespace
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: heroEl,
      start: "top top",
      end: "+=120%",
      pin: true,
      scrub: 0.9,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      refreshPriority: 10,
    },
  });

  tl.to(heroEl, { backgroundColor: "#FFF6EE", duration: 0.4, ease: "none" }, 0);

  if (wordmark) {
    tl.to(wordmark, { yPercent: -40, opacity: 0, duration: 0.5, ease: "power2.in" }, 0);
  }

  if (leftCol) {
    tl.to(leftCol, { xPercent: -110, opacity: 0, duration: 0.48, ease: "power2.in" }, 0);
  }

  if (hub) {
    tl.to(
      hub,
      {
        x: () => getHubCenterShiftX(),
        scale: isDesktop ? 0.96 : 1.0,
        duration: 0.55,
        ease: "power2.out",
      },
      0.05
    );
  }

  if (cornerCards.length) {
    tl.add(
      buildCollageSequence(cornerCards, { stagger: 0.05, duration: 0.5, exitAtEnd: false }),
      0.24
    );
  }
}
