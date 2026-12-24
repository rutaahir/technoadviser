import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function initGlobalRevealsAndPhysics(root: HTMLElement): () => void {
  const cleanups: (() => void)[] = [];
  const isDesktopFine =
    window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 768;

  // 1. Image Clip-Path Reveal
  root.querySelectorAll<HTMLElement>("[data-ta-img-reveal]").forEach((wrap) => {
    const img = wrap.querySelector("img");
    gsap.set(wrap, { clipPath: "inset(0 0 100% 0)" });
    if (img) gsap.set(img, { scale: 1.28 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrap,
        start: "top 86%",
        end: "top 45%",
        scrub: 0.7,
      },
    });
    tl.to(wrap, { clipPath: "inset(0 0 0% 0)", ease: "power2.out" }, 0);
    if (img) tl.to(img, { scale: 1, ease: "power2.out" }, 0);
  });

  // 2. Parallax & Scroll Rotation
  root.querySelectorAll<HTMLElement>("[data-ta-parallax]").forEach((el) => {
    const dist = Number(el.dataset.taParallax || 40);
    gsap.to(el, {
      y: dist,
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
  });

  root.querySelectorAll<HTMLElement>("[data-ta-rotate]").forEach((el) => {
    const deg = Number(el.dataset.taRotate || 30);
    gsap.to(el, {
      rotation: deg,
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
  });

  // 3. Velocity-Reactive Marquee
  const marqueeTracks = root.querySelectorAll<HTMLElement>("[data-velocity-marquee]");
  if (marqueeTracks.length) {
    let resetTimer: number | undefined;
    const st = ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const velocity = Math.min(Math.abs(self.getVelocity()) / 600, 3.2);
        const rate = 1 + velocity;
        marqueeTracks.forEach((track) => {
          track.getAnimations().forEach((anim) => {
            anim.playbackRate = rate;
          });
        });
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          marqueeTracks.forEach((track) => {
            track.getAnimations().forEach((anim) => {
              anim.playbackRate = 1;
            });
          });
        }, 160);
      },
    });
    cleanups.push(() => {
      window.clearTimeout(resetTimer);
      st.kill();
    });
  }

  // 4. Desktop 3D Card Tilt + Cursor Glare
  if (isDesktopFine) {
    root.querySelectorAll<HTMLElement>("[data-ta-tilt]").forEach((card) => {
      const glare = card.querySelector<HTMLElement>("[data-ta-glare]");

      const onMove = (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 16;
        const rotX = (0.5 - py) * 16;

        gsap.to(card, {
          rotateX: rotX,
          rotateY: rotY,
          transformPerspective: 900,
          duration: 0.25,
          ease: "power2.out",
        });

        if (glare) {
          glare.style.opacity = "1";
          glare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.42), transparent 62%)`;
        }
      };

      const onLeave = () => {
        gsap.to(card, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.45,
          ease: "power3.out",
        });
        if (glare) {
          glare.style.opacity = "0";
        }
      };

      card.addEventListener("mousemove", onMove);
      card.addEventListener("mouseleave", onLeave);
      cleanups.push(() => {
        card.removeEventListener("mousemove", onMove);
        card.removeEventListener("mouseleave", onLeave);
      });
    });

    // 5. Magnetic Buttons
    root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((btn) => {
      const onMove = (e: MouseEvent) => {
        const rect = btn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 20;
        gsap.to(btn, {
          x: Math.max(-10, Math.min(10, dx)),
          y: Math.max(-10, Math.min(10, dy)),
          duration: 0.25,
          ease: "power2.out",
        });
      };

      const onLeave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1, 0.5)" });
      };

      btn.addEventListener("mousemove", onMove);
      btn.addEventListener("mouseleave", onLeave);
      cleanups.push(() => {
        btn.removeEventListener("mousemove", onMove);
        btn.removeEventListener("mouseleave", onLeave);
      });
    });
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
