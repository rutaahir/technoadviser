import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

gsap.registerPlugin(ScrollTrigger);

export function buildHeadlineWindowTimeline(container: HTMLElement): gsap.core.Timeline {
  const tl = gsap.timeline();
  const scriptAccent = container.querySelector<HTMLElement>("[data-script-accent]");
  const lines = container.querySelectorAll<HTMLElement>("[data-headline-line]");
  const inlineWindow = container.querySelector<HTMLElement>("[data-inline-window]");

  if (scriptAccent) {
    tl.fromTo(
      scriptAccent,
      { scale: 0.85, y: 16, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.55, ease: "back.out(1.6)" },
      0
    );
  }

  if (lines.length) {
    tl.fromTo(
      lines,
      { yPercent: 110, rotate: 3, opacity: 0 },
      {
        yPercent: 0,
        rotate: 0,
        opacity: 1,
        duration: 0.72,
        stagger: 0.08,
        ease: "power3.out",
      },
      0.08
    );
  }

  if (inlineWindow) {
    tl.fromTo(
      inlineWindow,
      { width: 0, clipPath: "inset(0 50% 0 50%)" },
      {
        width: "1.4em",
        clipPath: "inset(0 0% 0 0%)",
        duration: 0.65,
        ease: "power3.inOut",
      },
      0.28
    );
  }

  return tl;
}

export function initTextFillAnimations(root: HTMLElement): () => void {
  const splits: SplitType[] = [];
  const elements = root.querySelectorAll<HTMLElement>('[data-anim="text-fill"]');

  elements.forEach((el) => {
    const targetColor = el.dataset.fillColor || "#0F1B4D";
    const startColor = el.dataset.mutedColor || "#D9C9BC";
    const split = new SplitType(el, { types: "words" });
    splits.push(split);

    if (!split.words?.length) return;

    gsap.set(split.words, { color: startColor, opacity: 0.45 });

    gsap.to(split.words, {
      color: targetColor,
      opacity: 1,
      stagger: 0.05,
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top 82%",
        end: "top 42%",
        scrub: true,
      },
    });
  });

  return () => {
    splits.forEach((s) => s.revert());
  };
}
