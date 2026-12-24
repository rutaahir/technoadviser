import gsap from "gsap";

export function buildPixelMosaicGlitch(gridEl: HTMLElement): gsap.core.Timeline {
  const blocks = Array.from(gridEl.querySelectorAll<HTMLElement>("[data-mosaic-block]"));
  const tl = gsap.timeline();
  if (!blocks.length) return tl;

  tl.fromTo(
    blocks,
    { opacity: 0, scale: 0.88 },
    {
      opacity: 1,
      scale: 1,
      duration: 0.28,
      stagger: { amount: 0.3, from: "random" },
      ease: "power2.out",
    }
  ).to(
    blocks,
    {
      opacity: 0,
      scale: 0.94,
      duration: 0.28,
      stagger: { amount: 0.25, from: "random" },
      ease: "power2.in",
    },
    "+=0.06"
  );

  return tl;
}
