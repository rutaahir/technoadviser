import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  FolderKanban,
  Globe,
  Handshake,
  Headset,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  User,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  TECHNO_GUIDE_CONFIG,
  type TechnoGuideConfig,
} from "../config/techno-guide.config";
import { submitQuickEnquiry } from "../api/homeApi";

type GuideState =
  | "HIDDEN_PRE"
  | "ENTERING"
  | "PLAYING"
  | "EXITING"
  | "FAB_ONLY"
  | "PANEL_OPEN";

const FAB_QUICK_TILES = [
  { label: "COMPANY", href: "/company", icon: Building2, color: "#F26A1B", border: "rgba(242, 106, 27, 0.3)" },
  { label: "TEAM", href: "/team-gallery", icon: User, color: "#7C3AED", border: "rgba(124, 58, 237, 0.28)" },
  { label: "PROFILE", href: "/download-company-profile", icon: Download, color: "#06B6D4", border: "rgba(6, 182, 212, 0.3)" },
  { label: "CLIENTS", href: "/our-clients", icon: Handshake, color: "#10B981", border: "rgba(16, 185, 129, 0.3)" },
  { label: "PORTFOLIO", href: "/work", icon: FolderKanban, color: "#F59E0B", border: "rgba(245, 158, 11, 0.32)" },
  { label: "REVIEWS", href: "/client-reviews", icon: ClipboardList, color: "#EC4899", border: "rgba(236, 72, 153, 0.28)" },
];

declare global {
  interface Window {
    replayTechnoGuide?: () => void;
  }
}

function isStudioBgPixel(r: number, g: number, b: number): boolean {
  const max = r > g ? (r > b ? r : b) : g > b ? g : b;
  const min = r < g ? (r < b ? r : b) : g < b ? g : b;
  const isLightNeutral = min > 172 && max - min < 34;
  const isWhite = r > 204 && g > 204 && b > 204 && max - min < 44;
  const isGreen = g > 105 && g > r * 1.18 && g > b * 1.18;
  return isLightNeutral || isWhite || isGreen;
}

function WhatsAppSvg({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#25D366" />
      <path
        fill="#FFFFFF"
        d="M16 6.8a9.1 9.1 0 0 0-7.85 13.72L7 25l4.6-1.18A9.1 9.1 0 1 0 16 6.8Zm5.24 12.9c-.22.62-1.28 1.18-1.78 1.25-.46.07-1.05.1-1.7-.1-.4-.13-.9-.3-1.54-.58-2.7-1.17-4.46-3.9-4.6-4.08-.13-.18-1.1-1.46-1.1-2.79s.7-1.98.95-2.25c.25-.27.55-.34.73-.34h.53c.17 0 .4-.06.62.47.22.54.76 1.86.83 2 .07.13.11.29.02.47-.09.18-.13.29-.27.45-.13.16-.28.35-.4.47-.13.13-.27.28-.12.54.15.27.68 1.12 1.46 1.81 1 .9 1.84 1.18 2.11 1.31.27.13.42.11.58-.07.15-.18.67-.78.85-1.05.18-.27.36-.22.6-.13.25.09 1.56.74 1.83.87.27.14.44.2.5.31.07.11.07.65-.15 1.27Z"
      />
    </svg>
  );
}

function RealisticPhoneSvg({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#F26A1B" />
      <path
        fill="#FFFFFF"
        d="M22.2 19.6c-.8-.6-1.8-.9-2.7-.3l-.9.6c-.5.3-1.1.3-1.6 0-1.6-.9-3-2.3-3.9-3.9-.3-.5-.3-1.1 0-1.6l.6-.9c.6-.9.3-1.9-.3-2.7l-.9-1.2c-.6-.8-1.7-.9-2.5-.2-.9.8-1.5 1.9-1.5 3.1 0 5.9 4.8 10.7 10.7 10.7 1.2 0 2.3-.6 3.1-1.5.7-.8.6-1.9-.2-2.5l-.9-.6Z"
      />
    </svg>
  );
}

const GUIDE_SERVICE_OPTIONS = [
  "General Enquiry",
  "Web Development",
  "E-Commerce Solutions",
  "Mobile Application",
  "Data Scraping & Analytics",
  "Digital Marketing & SEO",
  "Custom Software / ERP / CRM",
  "UI / UX Design",
  "Dedicated Team / Hire Experts",
  "Annual Maintenance Contract",
];

export function TechnoGuide({
  config = TECHNO_GUIDE_CONFIG,
}: {
  config?: TechnoGuideConfig;
}) {
  const [panelTab, setPanelTab] = useState<"talk" | "inquiry">("talk");
  const [activePhoneKey, setActivePhoneKey] = useState<"sales" | "admin" | "career" | null>(null);
  const [inqName, setInqName] = useState("");
  const [inqEmail, setInqEmail] = useState("");
  const [inqPhone, setInqPhone] = useState("");
  const [inqService, setInqService] = useState("General Enquiry");
  const [inqMessage, setInqMessage] = useState("");
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqError, setInqError] = useState<string | null>(null);
  const [inqSuccess, setInqSuccess] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const presenterRef = useRef<HTMLCanvasElement | null>(null) as unknown as React.MutableRefObject<HTMLDivElement | null>;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fabWrapRef = useRef<HTMLDivElement>(null);
  const fabBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [guideState, setGuideState] = useState<GuideState>("HIDDEN_PRE");
  const [fabRevealed, setFabRevealed] = useState(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [captionFull, setCaptionFull] = useState(config.captions[0]?.text ?? "");
  const [captionTyped, setCaptionTyped] = useState("");

  const stateRef = useRef<GuideState>(guideState);
  stateRef.current = guideState;

  const mutedRef = useRef<boolean>(muted);
  mutedRef.current = muted;

  const fabRevealedRef = useRef(fabRevealed);
  fabRevealedRef.current = fabRevealed;

  // Pre-allocated keying buffers (zero GC per frame)
  const buffersRef = useRef<{
    w: number;
    h: number;
    visited: Uint8Array;
    isBg: Uint8Array;
    queue: Int32Array;
  } | null>(null);

  // Typewriter slicing when caption cue changes
  useEffect(() => {
    if (!captionFull) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setCaptionTyped(captionFull);
      return;
    }
    let idx = 0;
    setCaptionTyped("");
    const timer = window.setInterval(() => {
      idx += 2;
      setCaptionTyped(captionFull.slice(0, idx));
      if (idx >= captionFull.length) window.clearInterval(timer);
    }, 22);
    return () => window.clearInterval(timer);
  }, [captionFull]);

  const playSeqRef = useRef(0);
  const isReleasingRef = useRef(false);

  const releaseVideo = useCallback(() => {
    playSeqRef.current += 1;
    isReleasingRef.current = true;
    const vid = videoRef.current;
    if (!vid) return;
    vid.pause();
    if (vid.hasAttribute("src")) {
      vid.removeAttribute("src");
      vid.load();
    }
  }, []);

  const revealFab = useCallback(() => {
    if (fabRevealedRef.current) return;
    fabRevealedRef.current = true;
    setFabRevealed(true);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => {
      if (!fabWrapRef.current) return;
      if (prefersReduced) {
        gsap.set(fabWrapRef.current, { scale: 1, rotation: 0, opacity: 1 });
        return;
      }
      gsap.fromTo(
        fabWrapRef.current,
        { scale: 0, rotation: -90, opacity: 0 },
        { scale: 1, rotation: 0, opacity: 1, duration: 0.75, ease: "elastic.out(1, 0.55)" }
      );
    });
  }, []);

  const transitionToFabOnly = useCallback(() => {
    if (stateRef.current === "FAB_ONLY" || stateRef.current === "PANEL_OPEN") return;
    setGuideState("EXITING");
    revealFab();
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (presenterRef.current && !prefersReduced) {
      gsap.to(presenterRef.current, {
        xPercent: 115,
        y: 28,
        opacity: 0,
        duration: config.timings.exitSec,
        ease: "power3.in",
        onComplete: () => {
          releaseVideo();
          setGuideState("FAB_ONLY");
        },
      });
    } else {
      releaseVideo();
      setGuideState("FAB_ONLY");
    }
  }, [config.timings.exitSec, releaseVideo, revealFab]);

  const startPresenter = useCallback(
    (forceUnmuted = false) => {
      if (!config.enabled) return;
      const vid = videoRef.current;
      if (!vid) return;

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!forceUnmuted && prefersReduced) {
        revealFab();
        setGuideState("FAB_ONLY");
        return;
      }

      const seq = ++playSeqRef.current;
      isReleasingRef.current = false;

      setGuideState("ENTERING");
      setFabRevealed(false);
      fabRevealedRef.current = false;
      setAutoplayBlocked(false);
      setCaptionFull(config.captions[0]?.text ?? "");

      vid.src = config.videoSrc;
      vid.currentTime = 0;
      const wantMuted = prefersReduced ? true : forceUnmuted ? false : mutedRef.current;
      vid.muted = wantMuted;
      vid.volume = 1.0;

      const enterNow = () => {
        if (presenterRef.current) {
          if (prefersReduced) {
            gsap.fromTo(presenterRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25 });
          } else {
            gsap.fromTo(
              presenterRef.current,
              { xPercent: 120, opacity: 0 },
              {
                xPercent: 0,
                opacity: 1,
                duration: config.timings.enterSec,
                ease: "back.out(1.4)",
              }
            );
          }
        }
        setGuideState("PLAYING");
      };

      enterNow();

      vid.play().catch((err: unknown) => {
        if (playSeqRef.current !== seq || isReleasingRef.current) return;
        const name = (err as { name?: string })?.name || "";
        if (name === "AbortError") return;
        if (name === "NotAllowedError" && !vid.muted) {
          vid.muted = true;
          setAutoplayBlocked(true);
          vid.play().catch((err2: unknown) => {
            if (playSeqRef.current !== seq || isReleasingRef.current) return;
            const name2 = (err2 as { name?: string })?.name || "";
            if (name2 === "AbortError") return;
            console.error(`[TechnoGuide] Failed muted playback for ${config.videoSrc}:`, err2);
            revealFab();
            setGuideState("FAB_ONLY");
          });
        } else {
          console.error(`[TechnoGuide] Video playback failed for ${config.videoSrc}:`, err);
          revealFab();
          setGuideState("FAB_ONLY");
        }
      });
    },
    [config, revealFab]
  );

  // Expose window.replayTechnoGuide()
  useEffect(() => {
    window.replayTechnoGuide = () => {
      setMuted(false);
      try {
        localStorage.setItem(config.muteStorageKey, "0");
      } catch {}
      startPresenter(true);
    };
    return () => {
      delete window.replayTechnoGuide;
    };
  }, [config.muteStorageKey, startPresenter]);

  // Initial load trigger (load + 1.5s, 4s hard fallback), StrictMode-safe with gsap.context()
  // Presenter video only auto-plays on Hero/Home page landing; other routes go straight to FAB_ONLY.
  useEffect(() => {
    if (!config.enabled) return;
    const isHomeLanding = /^\/(home(\.html)?)?$/i.test(window.location.pathname);
    if (!isHomeLanding) {
      revealFab();
      setGuideState("FAB_ONLY");
      return;
    }

    let started = false;
    let loadTimer: number | undefined;
    const ctx = gsap.context(() => {}, rootRef);

    const trigger = () => {
      if (started) return;
      started = true;
      startPresenter(false);
    };

    const onLoad = () => {
      if (loadTimer !== undefined) window.clearTimeout(loadTimer);
      loadTimer = window.setTimeout(trigger, config.timings.loadDelayMs);
    };
    if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }
    const hardTimer = window.setTimeout(trigger, config.timings.hardFallbackMs);

    return () => {
      window.removeEventListener("load", onLoad);
      if (loadTimer !== undefined) window.clearTimeout(loadTimer);
      window.clearTimeout(hardTimer);
      releaseVideo();
      ctx.revert();
    };
  }, [config.enabled, config.timings.hardFallbackMs, config.timings.loadDelayMs, releaseVideo, revealFab, startPresenter]);

  // First real user gesture unlocks sound if autoplay was blocked
  useEffect(() => {
    if (!autoplayBlocked || guideState !== "PLAYING") return;

    const unlock = () => {
      const vid = videoRef.current;
      if (!vid) return;
      setAutoplayBlocked(false);
      setMuted(false);
      try {
        localStorage.setItem(config.muteStorageKey, "0");
      } catch {}
      vid.muted = false;
      vid.volume = 1.0;
      vid.play().catch(() => {});
    };

    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true, passive: true });
    window.addEventListener("touchend", unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchend", unlock);
    };
  }, [autoplayBlocked, config.muteStorageKey, guideState]);

  // Safety timer: duration + 1s fallback exit
  useEffect(() => {
    if (guideState !== "PLAYING") return;
    const safetyMs = (config.durationSeconds + 1) * 1000;
    const t = window.setTimeout(() => {
      if (stateRef.current === "PLAYING") {
        transitionToFabOnly();
      }
    }, safetyMs);
    return () => window.clearTimeout(t);
  }, [config.durationSeconds, guideState, transitionToFabOnly]);

  // Real-time border flood-fill keying pipeline onto <canvas>
  useEffect(() => {
    if (guideState !== "ENTERING" && guideState !== "PLAYING") return;
    const vid = videoRef.current;
    const canvas = canvasRef.current;
    if (!vid || !canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let rafId = 0;
    let vfcId = 0;
    let stopped = false;

    const processFrame = () => {
      if (stopped) return;
      const vw = vid.videoWidth;
      const vh = vid.videoHeight;
      if (vw > 0 && vh > 0 && !vid.paused && !vid.ended) {
        const cw = canvas.width;
        const ch = canvas.height;
        const targetRatio = cw / ch;
        const srcRatio = vw / vh;
        let sx = 0;
        let sy = 0;
        let sw = vw;
        let sh = vh;

        if (srcRatio > targetRatio) {
          sw = Math.floor(vh * targetRatio);
          sx = Math.floor((vw - sw) / 2);
        } else {
          sh = Math.floor(vw / targetRatio);
          sy = Math.floor((vh - sh) / 2);
        }

        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(vid, sx, sy, sw, sh, 0, 0, cw, ch);

        const imgData = ctx.getImageData(0, 0, cw, ch);
        const data = imgData.data;
        const total = cw * ch;

        let buf = buffersRef.current;
        if (!buf || buf.w !== cw || buf.h !== ch) {
          buf = {
            w: cw,
            h: ch,
            visited: new Uint8Array(total),
            isBg: new Uint8Array(total),
            queue: new Int32Array(total),
          };
          buffersRef.current = buf;
        } else {
          buf.visited.fill(0);
          buf.isBg.fill(0);
        }

        const { visited, isBg, queue } = buf;
        let head = 0;
        let tail = 0;

        const trySeed = (idx: number) => {
          if (visited[idx]) return;
          visited[idx] = 1;
          const p = idx * 4;
          if (isStudioBgPixel(data[p], data[p + 1], data[p + 2])) {
            isBg[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < cw; x++) {
          trySeed(x);
          trySeed((ch - 1) * cw + x);
        }
        for (let y = 1; y < ch - 1; y++) {
          trySeed(y * cw);
          trySeed(y * cw + (cw - 1));
        }

        while (head < tail) {
          const cur = queue[head++];
          const cx = cur % cw;
          const cy = (cur - cx) / cw;

          if (cx > 0) trySeed(cur - 1);
          if (cx < cw - 1) trySeed(cur + 1);
          if (cy > 0) trySeed(cur - cw);
          if (cy < ch - 1) trySeed(cur + cw);
        }

        // Alpha key + 1px edge despill + soft feather
        for (let i = 0; i < total; i++) {
          const p = i * 4;
          if (isBg[i]) {
            data[p + 3] = 0;
            continue;
          }
          const x = i % cw;
          const y = (i - x) / cw;
          const touchesBg =
            (x > 0 && isBg[i - 1]) ||
            (x < cw - 1 && isBg[i + 1]) ||
            (y > 0 && isBg[i - cw]) ||
            (y < ch - 1 && isBg[i + cw]);

          if (touchesBg) {
            // Despill green/white/gray fringe and soften 1px edge
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            const max = r > g ? (r > b ? r : b) : g > b ? g : b;
            const min = r < g ? (r < b ? r : b) : g < b ? g : b;
            if (g > r && g > b) {
              data[p + 1] = Math.round((r + b) * 0.5);
            }
            data[p + 3] = min > 145 && max - min < 36 ? 0 : 175;
          }
        }

        ctx.putImageData(imgData, 0, 0);
      }

      if ("requestVideoFrameCallback" in vid) {
        vfcId = (vid as HTMLVideoElement & {
          requestVideoFrameCallback: (cb: () => void) => number;
        }).requestVideoFrameCallback(processFrame);
      } else {
        rafId = requestAnimationFrame(processFrame);
      }
    };

    if ("requestVideoFrameCallback" in vid) {
      vfcId = (vid as HTMLVideoElement & {
        requestVideoFrameCallback: (cb: () => void) => number;
      }).requestVideoFrameCallback(processFrame);
    } else {
      rafId = requestAnimationFrame(processFrame);
    }

    return () => {
      stopped = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (vfcId && "cancelVideoFrameCallback" in vid) {
        (vid as HTMLVideoElement & {
          cancelVideoFrameCallback: (id: number) => void;
        }).cancelVideoFrameCallback(vfcId);
      }
    };
  }, [guideState]);

  // Idle FAB bob + 8s attention wiggle
  useEffect(() => {
    if (guideState !== "FAB_ONLY" || !fabBtnRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const bob = gsap.to(fabBtnRef.current, {
      y: -5,
      duration: 1.7,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    const wiggleTimer = window.setInterval(() => {
      if (document.hidden || !fabBtnRef.current) return;
      gsap.fromTo(
        fabBtnRef.current,
        { rotation: -12 },
        { rotation: 0, duration: 0.65, ease: "elastic.out(1, 0.4)" }
      );
    }, 8000);

    return () => {
      bob.kill();
      window.clearInterval(wiggleTimer);
    };
  }, [guideState]);

  // Pause video & idle loops when document.hidden
  useEffect(() => {
    const onVis = () => {
      const vid = videoRef.current;
      if (!vid) return;
      if (document.hidden) {
        vid.pause();
      } else if (stateRef.current === "PLAYING" && !vid.ended) {
        vid.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Panel open animation + Esc / outside click returning focus to FAB
  useEffect(() => {
    if (guideState !== "PANEL_OPEN") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (panelRef.current && !prefersReduced) {
      gsap.fromTo(
        panelRef.current,
        { scale: 0.9, y: 20, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "back.out(1.35)",
          transformOrigin: "bottom right",
        }
      );
      const tiles = panelRef.current.querySelectorAll<HTMLElement>("[data-fab-anim]");
      if (tiles.length) {
        gsap.fromTo(
          tiles,
          { y: 12, opacity: 0, scale: 0.96 },
          { y: 0, opacity: 1, scale: 1, duration: 0.32, stagger: 0.04, ease: "power3.out" }
        );
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setGuideState("FAB_ONLY");
        fabBtnRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        !fabWrapRef.current?.contains(e.target as Node)
      ) {
        setGuideState("FAB_ONLY");
        fabBtnRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [guideState]);

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const t = vid.currentTime;

    let activeCue = config.captions[0]?.text ?? "";
    for (const cue of config.captions) {
      if (t >= cue.at) activeCue = cue.text;
    }
    if (activeCue && activeCue !== captionFull) {
      setCaptionFull(activeCue);
    }

    if (t >= config.pointAtSeconds && !fabRevealedRef.current) {
      revealFab();
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = videoRef.current;
    const next = !muted;
    setMuted(next);
    setAutoplayBlocked(false);
    try {
      localStorage.setItem(config.muteStorageKey, next ? "1" : "0");
    } catch {}
    if (vid) {
      vid.muted = next;
      if (!next) vid.volume = 0.9;
    }
  };

  if (!config.enabled) return null;

  const isPresenterActive = guideState === "ENTERING" || guideState === "PLAYING" || guideState === "EXITING";
  const showFab = fabRevealed || guideState === "FAB_ONLY" || guideState === "PANEL_OPEN";

  return (
    <div ref={rootRef} className="ta-guide-shell print:hidden">
      {/* Hidden video element driving audio & frame timing */}
      <video
        ref={videoRef}
        preload="none"
        playsInline
        aria-hidden="true"
        style={{
          position: "fixed",
          width: 1,
          height: 1,
          opacity: 0,
          pointerEvents: "none",
          bottom: 0,
          right: 0,
        }}
        onTimeUpdate={handleTimeUpdate}
        onEnded={transitionToFabOnly}
        onError={() => {
          if (isReleasingRef.current || !videoRef.current?.getAttribute("src")) return;
          console.error(`[TechnoGuide] Error loading presenter video at ${config.videoSrc}`);
          revealFab();
          setGuideState("FAB_ONLY");
        }}
      />

      {/* Transparent Canvas Video Presenter */}
      {isPresenterActive && (
        <div ref={presenterRef} className="ta-mascot-presenter">
          {/* 44x44 Skip / Close button */}
          <button
            type="button"
            className="ta-mascot-skip"
            onClick={transitionToFabOnly}
            aria-label="Skip welcome presenter"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Live Speech Bubble */}
          <div
            className="ta-mascot-bubble"
            aria-live="polite"
            onClick={() => {
              revealFab();
              setGuideState("PANEL_OPEN");
            }}
          >
            <div className="ta-mascot-bubble-top">
              <span className="ta-mascot-name">
                <span className="ta-presenter-dot" />
                {config.characterName}
              </span>
              <button
                type="button"
                className="ta-mascot-mute"
                onClick={toggleMute}
                aria-label={muted ? "Unmute presenter" : "Mute presenter"}
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
            <p className="ta-mascot-caption-text">{captionTyped || captionFull}</p>
          </div>

          {/* Keyed Transparent Canvas (no shadow) */}
          <div
            className="ta-mascot-canvas-wrap"
            onClick={() => {
              revealFab();
              setGuideState("PANEL_OPEN");
            }}
            role="button"
            tabIndex={0}
            aria-label="Open TechnoGuide Contact Hub"
          >
            <canvas ref={canvasRef} width={240} height={420} className="ta-mascot-canvas" />
          </div>
        </div>
      )}

      {/* 64px Orange FAB */}
      {showFab && (
        <div ref={fabWrapRef} className="ta-fab-anchor">
          {guideState === "FAB_ONLY" && <span className="ta-fab-ping" aria-hidden="true" />}
          <span className="ta-fab-tooltip">Need help? Talk to us</span>
          <button
            ref={fabBtnRef}
            type="button"
            className="ta-guide-fab"
            onClick={() =>
              setGuideState((s) => (s === "PANEL_OPEN" ? "FAB_ONLY" : "PANEL_OPEN"))
            }
            aria-label="Open contact hub"
            aria-expanded={guideState === "PANEL_OPEN"}
          >
            {guideState === "PANEL_OPEN" ? (
              <X className="w-6 h-6" />
            ) : (
              <Headset className="w-6 h-6" />
            )}
          </button>
        </div>
      )}

      {/* Floating Quick-Access & Contact Panel (Exact Reference UI) */}
      {guideState === "PANEL_OPEN" && (
        <div
          ref={panelRef}
          className="ta-fab-hub-wrap"
          role="dialog"
          aria-modal="false"
          aria-label="TechnoAdviser Quick Access & Contact"
        >
          {/* Top 3x2 Quick-Link Cards */}
          <div className="ta-fab-tiles-grid">
            {FAB_QUICK_TILES.map((tile) => {
              const TileIcon = tile.icon;
              return (
                <a
                  key={tile.href}
                  href={tile.href}
                  data-fab-anim
                  className="ta-fab-tile"
                  style={{ borderColor: tile.border }}
                  onClick={() => setGuideState("FAB_ONLY")}
                >
                  <span className="ta-fab-tile-ico" style={{ color: tile.color }}>
                    <TileIcon className="w-5 h-5" />
                  </span>
                  <span className="ta-fab-tile-lbl">{tile.label}</span>
                </a>
              );
            })}
          </div>

          {/* Main Frosted Let's Talk / Send Inquiry Card */}
          <div data-fab-anim className="ta-fab-talk-card">
            <div className="ta-fab-talk-tabs" role="tablist" aria-label="Contact options">
              <button
                type="button"
                role="tab"
                aria-selected={panelTab === "talk"}
                className={`ta-fab-talk-tab ${panelTab === "talk" ? "is-active" : ""}`}
                onClick={() => setPanelTab("talk")}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>LET&apos;S TALK</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={panelTab === "inquiry"}
                className={`ta-fab-talk-tab ${panelTab === "inquiry" ? "is-active" : ""}`}
                onClick={() => {
                  setInqError(null);
                  setInqSuccess(null);
                  setPanelTab("inquiry");
                }}
              >
                <Send className="w-3.5 h-3.5" />
                <span>SEND INQUIRY</span>
              </button>
            </div>

            {panelTab === "talk" ? (
              <>
                <div className="ta-fab-talk-rows">
                  <div className="ta-fab-talk-row">
                    <span className="ta-fab-talk-ico">
                      <Phone className="w-3.5 h-3.5 text-[#F26A1B]" />
                    </span>
                    <div style={{ flex: 1 }}>
                      <div className="ta-fab-talk-label">Phone</div>
                      <div className="ta-fab-talk-phones">
                        {/* Sales: click reveals Call + WhatsApp realistic icons */}
                        <div className={`ta-fab-phone-line ${activePhoneKey === "sales" ? "is-active" : ""}`}>
                          <button
                            type="button"
                            className="ta-fab-phone-txt ta-fab-phone-trigger"
                            aria-expanded={activePhoneKey === "sales"}
                            onClick={() =>
                              setActivePhoneKey((prev) => (prev === "sales" ? null : "sales"))
                            }
                          >
                            Sales: +91 84 9091 1181
                          </button>
                          <span className="ta-fab-phone-actions">
                            <a
                              href="tel:+918490911181"
                              className="ta-fab-ico-pill is-call"
                              aria-label="Call Sales +91 84 9091 1181"
                              title="Call Sales"
                            >
                              <RealisticPhoneSvg className="w-6 h-6" />
                            </a>
                            <a
                              href="https://wa.me/918490911181"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ta-fab-ico-pill is-wa"
                              aria-label="WhatsApp Sales +91 84 9091 1181"
                              title="WhatsApp Sales"
                            >
                              <WhatsAppSvg className="w-6 h-6" />
                            </a>
                          </span>
                        </div>

                        {/* Admin: click reveals Call icon */}
                        <div className={`ta-fab-phone-line ${activePhoneKey === "admin" ? "is-active" : ""}`}>
                          <button
                            type="button"
                            className="ta-fab-phone-txt ta-fab-phone-trigger"
                            aria-expanded={activePhoneKey === "admin"}
                            onClick={() =>
                              setActivePhoneKey((prev) => (prev === "admin" ? null : "admin"))
                            }
                          >
                            Admin: +91 79 4592 7828
                          </button>
                          <span className="ta-fab-phone-actions">
                            <a
                              href="tel:+917945927828"
                              className="ta-fab-ico-pill is-call"
                              aria-label="Call Admin +91 79 4592 7828"
                              title="Call Admin"
                            >
                              <RealisticPhoneSvg className="w-6 h-6" />
                            </a>
                          </span>
                        </div>

                        {/* Career: click reveals Call + WhatsApp icons */}
                        <div className={`ta-fab-phone-line ${activePhoneKey === "career" ? "is-active" : ""}`}>
                          <button
                            type="button"
                            className="ta-fab-phone-txt ta-fab-phone-trigger"
                            aria-expanded={activePhoneKey === "career"}
                            onClick={() =>
                              setActivePhoneKey((prev) => (prev === "career" ? null : "career"))
                            }
                          >
                            Career: +91 96 0129 6969
                          </button>
                          <span className="ta-fab-phone-actions">
                            <a
                              href="tel:+919601296969"
                              className="ta-fab-ico-pill is-call"
                              aria-label="Call Career +91 96 0129 6969"
                              title="Call Career"
                            >
                              <RealisticPhoneSvg className="w-6 h-6" />
                            </a>
                            <a
                              href="https://wa.me/919601296969"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ta-fab-ico-pill is-wa"
                              aria-label="WhatsApp Career +91 96 0129 6969"
                              title="WhatsApp Career"
                            >
                              <WhatsAppSvg className="w-6 h-6" />
                            </a>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="ta-fab-talk-row">
                    <span className="ta-fab-talk-ico">
                      <Mail className="w-3.5 h-3.5 text-[#F26A1B]" />
                    </span>
                    <div>
                      <div className="ta-fab-talk-label">Email</div>
                      <a href="mailto:info@technoadviser.com" className="ta-fab-talk-email">
                        info@technoadviser.com
                      </a>
                    </div>
                  </div>

                  <div className="ta-fab-talk-row">
                    <span className="ta-fab-talk-ico">
                      <Globe className="w-3.5 h-3.5 text-[#F26A1B]" />
                    </span>
                    <div>
                      <div className="ta-fab-talk-label">We also represent at</div>
                      <div className="ta-fab-talk-countries">
                        USA | UK | Australia | Moldova | Morocco | UAE | Oman | Spain | Norway |
                        Brazil | Germany | France
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="ta-fab-talk-cta"
                  onClick={() => {
                    setInqError(null);
                    setInqSuccess(null);
                    setPanelTab("inquiry");
                  }}
                >
                  <span>Send Contact Inquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : inqSuccess ? (
              <div className="ta-fab-inq-success">
                <CheckCircle2 className="w-9 h-9 text-[#16A34A]" />
                <h4>Inquiry Sent!</h4>
                <p>{inqSuccess}</p>
                <button
                  type="button"
                  className="ta-fab-talk-cta"
                  onClick={() => {
                    setInqSuccess(null);
                    setPanelTab("talk");
                  }}
                >
                  <span>Back to Let&apos;s Talk</span>
                </button>
              </div>
            ) : (
              <form
                className="ta-fab-inq-form"
                noValidate
                onSubmit={async (e: FormEvent) => {
                  e.preventDefault();
                  setInqError(null);
                  const payload = {
                    name: inqName.trim(),
                    email: inqEmail.trim(),
                    phone: inqPhone.trim(),
                    service: inqService.trim() || "General Enquiry",
                    message: inqMessage.trim(),
                  };
                  if (!payload.name || !payload.email || !payload.phone || !payload.message) {
                    setInqError("Please fill all required fields.");
                    return;
                  }
                  setInqSubmitting(true);
                  try {
                    const res = await submitQuickEnquiry(payload);
                    setInqSuccess(res.message || "Thank you! Your inquiry has been sent.");
                    setInqName("");
                    setInqEmail("");
                    setInqPhone("");
                    setInqService("General Enquiry");
                    setInqMessage("");
                  } catch (err) {
                    setInqError(
                      err instanceof Error ? err.message : "Failed to send inquiry."
                    );
                  } finally {
                    setInqSubmitting(false);
                  }
                }}
              >
                <label className="ta-fab-inq-field">
                  <span>Full Name *</span>
                  <input
                    type="text"
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    required
                  />
                </label>
                <label className="ta-fab-inq-field">
                  <span>Email *</span>
                  <input
                    type="email"
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    required
                  />
                </label>
                <label className="ta-fab-inq-field">
                  <span>Phone / WhatsApp *</span>
                  <input
                    type="tel"
                    value={inqPhone}
                    onChange={(e) => setInqPhone(e.target.value)}
                    required
                  />
                </label>
                <label className="ta-fab-inq-field">
                  <span>Service *</span>
                  <select
                    value={inqService}
                    onChange={(e) => setInqService(e.target.value)}
                    required
                  >
                    {GUIDE_SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="ta-fab-inq-field">
                  <span>Message *</span>
                  <textarea
                    rows={2}
                    value={inqMessage}
                    onChange={(e) => setInqMessage(e.target.value)}
                    required
                  />
                </label>
                {inqError && <div className="ta-fab-inq-err">{inqError}</div>}
                <button
                  type="submit"
                  className="ta-fab-talk-cta"
                  disabled={inqSubmitting}
                >
                  {inqSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Inquiry</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default TechnoGuide;
