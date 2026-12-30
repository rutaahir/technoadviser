import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Mail, Share2 } from "lucide-react";

interface ShareButtonProps {
  title: string;
  description?: string;
  url?: string;
  className?: string;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  title,
  description = "",
  url,
  className = "",
}) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [igNote, setIgNote] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; openUp: boolean }>({
    top: 0,
    left: 0,
    openUp: false,
  });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const shareUrl =
    url || (typeof window !== "undefined" ? window.location.href : "https://technoadviser.com");

  const updatePosition = () => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const popW = Math.min(316, window.innerWidth * 0.9);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 290 && rect.top > spaceBelow;
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - popW - 12));
    const top = openUp ? rect.top - 10 : rect.bottom + 10;
    setCoords({ top, left, openUp });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onReposition = () => updatePosition();
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onReposition, { passive: true });
    window.addEventListener("resize", onReposition);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onReposition);
      window.removeEventListener("resize", onReposition);
    };
  }, [open]);

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(`${title} — ${shareUrl}`);
  const mailBody = encodeURIComponent(`${description ? `${description}\n\n` : ""}${shareUrl}`);

  const copyToClipboard = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const ta = document.createElement("textarea");
        ta.value = shareUrl;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
    } catch {
      /* ignore clipboard errors */
    }
  };

  const handleCopy = async () => {
    await copyToClipboard();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleInstagramShare = async () => {
    await copyToClipboard();
    setIgNote(true);
    window.setTimeout(() => setIgNote(false), 2500);
    window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
  };

  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title, text: description || title, url: shareUrl });
      setOpen(false);
    } catch {
      /* user cancelled */
    }
  };

  const popoverNode = open
    ? createPortal(
        <div
          ref={popoverRef}
          className="ta-share-popover ta-share-popover--portal"
          role="menu"
          aria-label={`Share ${title}`}
          style={{
            position: "fixed",
            left: coords.left,
            top: coords.top,
            transform: coords.openUp ? "translateY(-100%)" : "none",
            zIndex: 10050,
          }}
        >
          <div className="ta-share-popover-head">Share via</div>
          <div className="ta-share-grid">
            {/* WhatsApp */}
            <a
              href={`https://wa.me/?text=${encodedText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ta-share-item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="ta-share-ico" style={{ background: "#25D366" }}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="#FFFFFF" aria-hidden="true">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.2-1.8-.1-.4-.1-1-.3-1.7-.6-2.9-1.3-4.8-4.2-5-4.4-.1-.2-1.2-1.6-1.2-3 0-1.4.7-2.1 1-2.4.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.5.3.6.9 2.1 1 2.3.1.2.1.3 0 .5-.1.2-.2.3-.3.5-.2.2-.3.4-.5.6-.2.2-.3.3-.1.6.2.3.8 1.3 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1.2-.2.8-1 1-1.3.2-.3.5-.3.8-.2.3.1 1.9.9 2.2 1.1.3.1.5.2.6.4.1.2.1.8-.1 1.4z" />
                </svg>
              </span>
              <span>WhatsApp</span>
            </a>

            {/* Instagram */}
            <button
              type="button"
              onClick={handleInstagramShare}
              className="ta-share-item"
              role="menuitem"
            >
              <span
                className="ta-share-ico"
                style={{
                  background:
                    "linear-gradient(135deg, #F58529 0%, #DD2A7B 50%, #8134AF 80%, #515BD4 100%)",
                }}
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </span>
              <span>{igNote ? "Link Copied!" : "Instagram"}</span>
            </button>

            {/* Facebook */}
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ta-share-item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="ta-share-ico" style={{ background: "#1877F2" }}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="#FFFFFF" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V11H7.7v3h2.6v8h3.2z" />
                </svg>
              </span>
              <span>Facebook</span>
            </a>

            {/* X / Twitter */}
            <a
              href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ta-share-item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="ta-share-ico" style={{ background: "#0F172A" }}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="#FFFFFF" aria-hidden="true">
                  <path d="M18.2 3h3l-6.6 7.5L22.3 21h-6l-4.7-6.2L6.2 21h-3l7-8L2.8 3h6.2l4.2 5.6L18.2 3zm-1 16.2h1.7L8 4.7H6.2l11 14.5z" />
                </svg>
              </span>
              <span>X</span>
            </a>

            {/* LinkedIn */}
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ta-share-item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="ta-share-ico" style={{ background: "#0A66C2" }}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="#FFFFFF" aria-hidden="true">
                  <path d="M6.9 8.5A1.9 1.9 0 1 1 6.9 4.7a1.9 1.9 0 0 1 0 3.8zM5.2 19.3h3.4V9.9H5.2v9.4zm5.4-9.4h3.2v1.3h.1c.4-.8 1.5-1.6 3.1-1.6 3.3 0 3.9 2.2 3.9 5v4.7h-3.4v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2v4.3h-3.4V9.9h-.5z" />
                </svg>
              </span>
              <span>LinkedIn</span>
            </a>

            {/* Telegram */}
            <a
              href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ta-share-item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="ta-share-ico" style={{ background: "#229ED9" }}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="#FFFFFF" aria-hidden="true">
                  <path d="M21.5 4.2 2.8 11.4c-1.3.5-1.3 1.3-.2 1.6l4.8 1.5 11.1-7c.5-.3 1-.1.6.2l-9 8.1-.3 4.9c.5 0 .7-.2 1-.5l2.4-2.3 5 3.7c.9.5 1.6.2 1.8-.9l3.2-15.1c.3-1.3-.5-1.9-1.7-1.4z" />
                </svg>
              </span>
              <span>Telegram</span>
            </a>

            {/* Email */}
            <a
              href={`mailto:?subject=${encodedTitle}&body=${mailBody}`}
              className="ta-share-item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="ta-share-ico" style={{ background: "#F26A1B" }}>
                <Mail className="w-4 h-4 text-white" />
              </span>
              <span>Email</span>
            </a>
          </div>

          <div className="ta-share-footer">
            <button type="button" onClick={handleCopy} className="ta-share-copy-btn">
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
            {canNativeShare && (
              <button type="button" onClick={handleNativeShare} className="ta-share-native-btn">
                More...
              </button>
            )}
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div className={`ta-share-wrap ${className}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="ta-share-trigger"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Share2 className="w-4 h-4 text-[#F26A1B]" />
        <span>Share</span>
      </button>
      {popoverNode}
    </div>
  );
};
