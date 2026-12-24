import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

interface DetailHeroVideoProps {
  src: string;
  poster?: string;
}

export const DetailHeroVideo: React.FC<DetailHeroVideoProps> = ({
  src,
  poster = "/client/hero/technoadviser-cta-laptop.png",
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [isMobileOrReduced, setIsMobileOrReduced] = useState(false);

  useEffect(() => {
    const check = () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.innerWidth < 768;
      setIsMobileOrReduced(reduced || small);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Pause automatically when scrolled off-screen
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || isMobileOrReduced) return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !userPaused) {
            vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        }
      },
      { threshold: 0.1 }
    );

    obs.observe(vid);
    return () => obs.disconnect();
  }, [isMobileOrReduced, userPaused]);

  const handleToggle = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (userPaused) {
      setUserPaused(false);
      vid.play().catch(() => {});
    } else {
      setUserPaused(true);
      vid.pause();
    }
  };

  if (isMobileOrReduced) {
    return (
      <>
        <img src={poster} alt="" className="ta-detail-hero-video" aria-hidden="true" />
        <div className="ta-detail-hero-scrim" aria-hidden="true" />
      </>
    );
  }

  return (
    <>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="ta-detail-hero-video"
      />
      <div className="ta-detail-hero-scrim" aria-hidden="true" />
      <button
        type="button"
        onClick={handleToggle}
        aria-label={userPaused ? "Play background video" : "Pause background video"}
        className="ta-detail-vid-float-btn"
      >
        {userPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        <span>{userPaused ? "Play Motion" : "Pause Motion"}</span>
      </button>
    </>
  );
};
