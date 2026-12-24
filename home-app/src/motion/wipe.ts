import gsap from "gsap";

export function buildColorWipeTimeline(wipeEl: HTMLElement): gsap.core.Timeline {
  const tl = gsap.timeline();
  tl.fromTo(
    wipeEl,
    { clipPath: "inset(100% 0 0 0)", opacity: 1 },
    { clipPath: "inset(0% 0 0 0)", duration: 0.45, ease: "power2.inOut" }
  ).to(wipeEl, {
    clipPath: "inset(0 0 100% 0)",
    opacity: 0,
    duration: 0.45,
    ease: "power2.inOut",
  });
  return tl;
}
