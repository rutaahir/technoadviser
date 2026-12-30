import React, { useState } from "react";
import { ImageOff } from "lucide-react";

interface ImageWithFallbackProps {
  src?: string | null;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
  showLoader?: boolean;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = "",
  loading = "lazy",
  showLoader = false,
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const cleanSrc = String(src || "").trim();
  const missing = !cleanSrc || cleanSrc === "/placeholder.svg" || failed;

  if (missing) {
    return (
      <div className="ta-img-not-found" role="img" aria-label={`${alt} — Image not found`}>
        <ImageOff className="w-7 h-7 text-[#94A3B8]" />
        <span>Image Not Found</span>
      </div>
    );
  }

  if (!showLoader) {
    return (
      <img
        src={cleanSrc}
        alt={alt}
        className={className}
        loading={loading}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className="ta-img-loader-wrap" aria-label={alt}>
      {!loaded && (
        <div className="ta-img-loader-overlay" aria-hidden="true">
          <span className="ta-img-spinner" />
        </div>
      )}
      <img
        src={cleanSrc}
        alt=""
        className={`${className} ta-img-fade ${loaded ? "is-loaded" : ""}`.trim()}
        loading={loading}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    </div>
  );
};
