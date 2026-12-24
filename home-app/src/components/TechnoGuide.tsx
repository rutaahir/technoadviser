import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowUpRight,
  BarChart3,
  Check,
  Cloud,
  Code2,
  Copy,
  ExternalLink,
  Globe,
  Headset,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  TECHNO_GUIDE_CONFIG,
  type TechnoGuideConfig,
} from "../config/techno-guide.config";

type GuideState =
  | "HIDDEN_PRE"
  | "ENTERING"
  | "PLAYING"
  | "EXITING"
  | "FAB_ONLY"
  | "PANEL_OPEN";

type HubTab = "contact" | "address" | "technologies";

declare global {
  interface Window {
    replayTechnoGuide?: () => void;
  }
}

function TechChipIcon({ name }: { name: string }) {
  switch (name) {
    case "code":
      return <Code2 className="w-3.5 h-3.5" />;
    case "globe":
      return <Globe className="w-3.5 h-3.5" />;
    case "layers":
      return <Layers className="w-3.5 h-3.5" />;
    case "smartphone":
      return <Smartphone className="w-3.5 h-3.5" />;
    case "shopping-bag":
      return <ShoppingBag className="w-3.5 h-3.5" />;
    case "shopping-cart":
      return <ShoppingCart className="w-3.5 h-3.5" />;
    case "cloud":
      return <Cloud className="w-3.5 h-3.5" />;
    case "bar-chart":
      return <BarChart3 className="w-3.5 h-3.5" />;
    default:
      return <Sparkles className="w-3.5 h-3.5" />;
  }
}

function isStudioBgPixel(r: number, g: number, b: number): boolean {
  const max = r > g ? (r > b ? r : b) : g > b ? g : b;
  const min = r < g ? (r < b ? r : b) : g < b ? g : b;
  const isWhite = r > 214 && g > 214 && b > 214 && max - min < 36;
  const isGreen = g > 105 && g > r * 1.18 && g > b * 1.18;
  return isWhite || isGreen;
}

export function TechnoGuide({
  config = TECHNO_GUIDE_CONFIG,
}: {
  config?: TechnoGuideConfig;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const presenterRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fabWrapRef = useRef<HTMLDivElement>(null);
  const fabBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabUnderlineRef = useRef<HTMLSpanElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);
  const tabBtnsRef = useRef<Record<HubTab, HTMLButtonElement | null>>({
    contact: null,
    address: null,
    technologies: null,
  });

  const [guideState, setGuideState] = useState<GuideState>("HIDDEN_PRE");
  const [fabRevealed, setFabRevealed] = useState(false);
  const [activeTab, setActiveTab] = useState<HubTab>("contact");
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [captionFull, setCaptionFull] = useState(config.captions[0]?.text ?? "");
  const [captionTyped, setCaptionTyped] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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

  const releaseVideo = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.pause();
    vid.removeAttribute("src");
    vid.load();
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
        const name = (err as { name?: string })?.name || "";
        if (name === "NotAllowedError" && !vid.muted) {
          vid.muted = true;
          setAutoplayBlocked(true);
          vid.play().catch((err2) => {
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
    const ctx = gsap.context(() => {}, rootRef);

    const trigger = () => {
      if (started) return;
      started = true;
      startPresenter(false);
    };

    const onLoad = () => window.setTimeout(trigger, config.timings.loadDelayMs);
    if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }
    const hardTimer = window.setTimeout(trigger, config.timings.hardFallbackMs);

    return () => {
      window.removeEventListener("load", onLoad);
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

    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    window.addEventListener("touchend", unlock, { once: true });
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
            // Despill green/white fringe and soften 1px edge
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            if (g > r && g > b) {
              data[p + 1] = Math.round((r + b) * 0.5);
            }
            data[p + 3] = 185;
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
        { scale: 0.85, y: 20, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "back.out(1.4)",
          transformOrigin: "bottom right",
        }
      );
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

  // Sliding tab underline + 0.05s staggered item reveal
  useEffect(() => {
    if (guideState !== "PANEL_OPEN") return;
    if (activeTab === "address" && !mapsLoaded) setMapsLoaded(true);

    const btn = tabBtnsRef.current[activeTab];
    const underline = tabUnderlineRef.current;
    if (btn && underline) {
      gsap.to(underline, {
        x: btn.offsetLeft,
        width: btn.offsetWidth,
        duration: 0.28,
        ease: "power3.out",
      });
    }

    if (tabContentRef.current) {
      const items = tabContentRef.current.querySelectorAll<HTMLElement>("[data-tab-item]");
      if (items.length) {
        gsap.fromTo(
          items,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.25, stagger: 0.05, ease: "power2.out" }
        );
      }
    }
  }, [activeTab, guideState, mapsLoaded]);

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

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const order: HubTab[] = ["contact", "address", "technologies"];
    if (e.key === "ArrowRight") {
      const next = order[(idx + 1) % order.length];
      setActiveTab(next);
      tabBtnsRef.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      const prev = order[(idx - 1 + order.length) % order.length];
      setActiveTab(prev);
      tabBtnsRef.current[prev]?.focus();
    }
  };

  if (!config.enabled) return null;

  const isPresenterActive = guideState === "ENTERING" || guideState === "PLAYING" || guideState === "EXITING";
  const showFab = fabRevealed || guideState === "FAB_ONLY" || guideState === "PANEL_OPEN";
  const waHref = `https://wa.me/${config.contact.whatsappNumber}?text=${encodeURIComponent(
    config.contact.whatsappPrefill
  )}`;

  return (
    <div ref={rootRef} className="ta-guide-shell print:hidden">
      {/* Hidden video element driving audio & frame timing */}
      <video
        ref={videoRef}
        preload="metadata"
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
            <X className="w-4 h-4" />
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

          {/* Keyed Transparent Canvas + Ground Shadow */}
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
            <div className="ta-mascot-ground-shadow" aria-hidden="true" />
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

      {/* 3-Tab Floating Contact Hub Dialog */}
      {guideState === "PANEL_OPEN" && (
        <div
          ref={panelRef}
          className="ta-hub-dialog"
          role="dialog"
          aria-modal="false"
          aria-label="TechnoAdviser Contact Hub"
        >
          <div className="ta-hub-header">
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#FFFFFF" }}>
                {config.characterName} · Contact Hub
              </div>
              <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.88)" }}>
                {config.contact.workingHours}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button
                type="button"
                className="ta-hub-replay-btn"
                onClick={() => window.replayTechnoGuide?.()}
                title="Watch welcome again"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Watch welcome again</span>
              </button>
              <button
                type="button"
                className="ta-hub-close-btn"
                onClick={() => {
                  setGuideState("FAB_ONLY");
                  fabBtnRef.current?.focus();
                }}
                aria-label="Close contact hub"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="ta-guide-tabs" role="tablist" aria-label="Contact Hub Tabs">
            {(
              [
                { id: "contact", label: "Contact" },
                { id: "address", label: "Address" },
                { id: "technologies", label: "Technologies" },
              ] as const
            ).map((tab, idx) => (
              <button
                key={tab.id}
                ref={(el) => {
                  tabBtnsRef.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                tabIndex={activeTab === tab.id ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`ta-guide-tab ${activeTab === tab.id ? "is-active" : ""}`}
              >
                {tab.label}
              </button>
            ))}
            <span ref={tabUnderlineRef} className="ta-guide-tab-underline" />
          </div>

          <div ref={tabContentRef} className="ta-hub-body">
            {activeTab === "contact" && (
              <div className="ta-guide-list">
                <div data-tab-item className="ta-hub-row">
                  <a href={`tel:${config.contact.phoneRaw}`} className="ta-hub-row-main">
                    <span className="ta-hub-row-icon">
                      <Phone className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="ta-guide-link-title">Call Us</div>
                      <div className="ta-guide-link-desc">{config.contact.phoneDisplay}</div>
                    </div>
                  </a>
                  <button
                    type="button"
                    className="ta-hub-copy"
                    onClick={() => handleCopy("phone", config.contact.phoneDisplay)}
                    aria-label="Copy phone"
                  >
                    {copiedKey === "phone" ? (
                      <span className="ta-copied-tag">
                        <Check className="w-3 h-3" /> Copied!
                      </span>
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <a
                  data-tab-item
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="ta-hub-row"
                >
                  <div className="ta-hub-row-main">
                    <span className="ta-hub-row-icon" style={{ background: "#DCFCE7", color: "#16A34A" }}>
                      <MessageCircle className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="ta-guide-link-title">WhatsApp Chat</div>
                      <div className="ta-guide-link-desc">Instant quote & project discussion</div>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#64748B]" />
                </a>

                <div data-tab-item className="ta-hub-row">
                  <a href={`mailto:${config.contact.email}`} className="ta-hub-row-main">
                    <span className="ta-hub-row-icon">
                      <Mail className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="ta-guide-link-title">Email</div>
                      <div className="ta-guide-link-desc">{config.contact.email}</div>
                    </div>
                  </a>
                  <button
                    type="button"
                    className="ta-hub-copy"
                    onClick={() => handleCopy("email", config.contact.email)}
                    aria-label="Copy email"
                  >
                    {copiedKey === "email" ? (
                      <span className="ta-copied-tag">
                        <Check className="w-3 h-3" /> Copied!
                      </span>
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <a data-tab-item href={config.contact.quoteHref} className="ta-hub-quote-cta">
                  <span>Get Free Quote</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            )}

            {activeTab === "address" && (
              <div className="ta-guide-list">
                <div data-tab-item className="ta-guide-faq-card" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <MapPin className="w-4 h-4 text-[#F26A1B]" />
                    <strong style={{ fontSize: 13.5, color: "#0F1B4D" }}>
                      {config.contact.companyName}
                    </strong>
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 12.5, color: "#475569" }}>
                    {config.contact.address}
                  </p>
                </div>

                {mapsLoaded && (
                  <div data-tab-item className="ta-hub-map-wrap">
                    <iframe
                      title="TechnoAdviser Office Location"
                      src={config.contact.mapsEmbedUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}

                <a
                  data-tab-item
                  href={config.contact.directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ta-hub-quote-cta"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}

            {activeTab === "technologies" && (
              <div className="ta-guide-list">
                {config.technologies.map((grp) => (
                  <div key={grp.group} data-tab-item>
                    <div className="ta-tech-group-label">{grp.group}</div>
                    <div className="ta-tech-chips">
                      {grp.items.map((tech) => (
                        <span key={tech.name} className="ta-tech-chip">
                          <TechChipIcon name={tech.icon} />
                          <span>{tech.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="ta-hub-footer">
            {config.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default TechnoGuide;
