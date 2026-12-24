import gsap from "gsap";

export function initDesktopCursor(
  dotEl: HTMLElement | null,
  ringEl: HTMLElement | null,
  labelEl: HTMLElement | null
): () => void {
  if (!dotEl || !ringEl) return () => {};

  const isFinePointer = window.matchMedia("(pointer: fine)").matches;
  const isDesktop = window.innerWidth >= 768;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!isFinePointer || !isDesktop || prefersReduced) {
    dotEl.style.display = "none";
    ringEl.style.display = "none";
    return () => {};
  }

  dotEl.style.display = "block";
  ringEl.style.display = "flex";

  gsap.set([dotEl, ringEl], { xPercent: -50, yPercent: -50, opacity: 0 });

  const dotX = gsap.quickTo(dotEl, "x", { duration: 0.06, ease: "power3.out" });
  const dotY = gsap.quickTo(dotEl, "y", { duration: 0.06, ease: "power3.out" });
  const ringX = gsap.quickTo(ringEl, "x", { duration: 0.18, ease: "power3.out" });
  const ringY = gsap.quickTo(ringEl, "y", { duration: 0.18, ease: "power3.out" });

  let visible = false;

  const onMove = (e: MouseEvent) => {
    if (!visible) {
      visible = true;
      gsap.to([dotEl, ringEl], { opacity: 1, duration: 0.2 });
    }
    dotX(e.clientX);
    dotY(e.clientY);
    ringX(e.clientX);
    ringY(e.clientY);
  };

  const setRingState = (mode: "default" | "interactive" | "portfolio") => {
    if (mode === "portfolio") {
      gsap.to(ringEl, {
        scale: 2.4,
        backgroundColor: "rgba(242, 106, 27, 0.94)",
        borderColor: "#F26A1B",
        duration: 0.24,
        ease: "power3.out",
      });
      gsap.to(dotEl, { opacity: 0, duration: 0.15 });
      if (labelEl) {
        labelEl.textContent = "VIEW PROJECT";
        gsap.to(labelEl, { opacity: 1, scale: 1, duration: 0.2 });
      }
    } else if (mode === "interactive") {
      gsap.to(ringEl, {
        scale: 1.6,
        backgroundColor: "rgba(242, 106, 27, 0.12)",
        borderColor: "#F26A1B",
        duration: 0.22,
        ease: "power3.out",
      });
      gsap.to(dotEl, { opacity: visible ? 1 : 0, duration: 0.15 });
      if (labelEl) gsap.to(labelEl, { opacity: 0, scale: 0.7, duration: 0.15 });
    } else {
      gsap.to(ringEl, {
        scale: 1,
        backgroundColor: "transparent",
        borderColor: "rgba(242, 106, 27, 0.55)",
        duration: 0.22,
        ease: "power3.out",
      });
      gsap.to(dotEl, { opacity: visible ? 1 : 0, duration: 0.15 });
      if (labelEl) gsap.to(labelEl, { opacity: 0, scale: 0.7, duration: 0.15 });
    }
  };

  const onOver = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest("[data-cursor='portfolio']")) {
      setRingState("portfolio");
    } else if (target.closest("a, button, [role='button'], [data-magnetic]")) {
      setRingState("interactive");
    } else {
      setRingState("default");
    }
  };

  const onLeave = () => {
    visible = false;
    gsap.to([dotEl, ringEl], { opacity: 0, duration: 0.2 });
  };

  window.addEventListener("mousemove", onMove, { passive: true });
  document.addEventListener("mouseover", onOver, { passive: true });
  document.addEventListener("mouseleave", onLeave);

  return () => {
    window.removeEventListener("mousemove", onMove);
    document.removeEventListener("mouseover", onOver);
    document.removeEventListener("mouseleave", onLeave);
  };
}
