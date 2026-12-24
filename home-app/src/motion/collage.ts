import gsap from "gsap";

export type CollageFrom =
  | "top-left"
  | "top"
  | "top-right"
  | "left"
  | "right"
  | "bottom-left"
  | "bottom"
  | "bottom-right";

interface CollageOptions {
  stagger?: number;
  duration?: number;
  exitAtEnd?: boolean;
}

const DIRECTION_OFFSETS: Record<CollageFrom, { xPercent: number; yPercent: number }> = {
  "top-left": { xPercent: -110, yPercent: -110 },
  top: { xPercent: 0, yPercent: -110 },
  "top-right": { xPercent: 110, yPercent: -110 },
  left: { xPercent: -110, yPercent: 0 },
  right: { xPercent: 110, yPercent: 0 },
  "bottom-left": { xPercent: -110, yPercent: 110 },
  bottom: { xPercent: 0, yPercent: 110 },
  "bottom-right": { xPercent: 110, yPercent: 110 },
};

export function buildCollageSequence(
  cards: HTMLElement[],
  options: CollageOptions = {}
): gsap.core.Timeline {
  const { stagger = 0.05, duration = 0.7, exitAtEnd = false } = options;
  const tl = gsap.timeline();

  cards.forEach((card, idx) => {
    const from = (card.dataset.from as CollageFrom) || "bottom";
    const offset = DIRECTION_OFFSETS[from] ?? DIRECTION_OFFSETS.bottom;

    tl.fromTo(
      card,
      {
        xPercent: offset.xPercent,
        yPercent: offset.yPercent,
        scale: 0.86,
        opacity: 0,
      },
      {
        xPercent: 0,
        yPercent: 0,
        scale: 1,
        opacity: 1,
        duration,
        ease: "power3.out",
      },
      idx * stagger
    );
  });

  if (exitAtEnd && cards.length) {
    tl.to(cards, { opacity: 0, scale: 0.92, duration: 0.35, stagger: 0.02 });
  }

  return tl;
}
