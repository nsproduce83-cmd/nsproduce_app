"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type LightboxImage = {
  src: string;
  alt: string;
};

type Props = {
  children: React.ReactNode;
};

export default function ArticleLightbox({ children }: Props) {
  const [activeImage, setActiveImage] = useState<LightboxImage | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    if (!activeImage) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveImage(null);
        setIsZoomed(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeImage]);

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target || target.tagName !== "IMG") return;

    const img = target as HTMLImageElement;
    const src = img.currentSrc || img.src;
    if (!src) return;

    setIsZoomed(false);
    setActiveImage({
      src,
      alt: img.alt || "",
    });
  };

  const handleClose = () => {
    setActiveImage(null);
    setIsZoomed(false);
  };

  return (
    <>
      <div className="c-lightbox-trigger" onClick={handleContainerClick}>
        {children}
      </div>

      {activeImage &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="c-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={activeImage.alt || "拡大画像"}
            onClick={handleClose}
          >
            <div
              className="c-lightbox__toolbar"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="c-lightbox__tool-btn"
                onClick={() => setIsZoomed((z) => !z)}
                aria-label={isZoomed ? "縮小表示" : "拡大表示"}
                title={isZoomed ? "縮小表示" : "拡大表示"}
              >
                {isZoomed ? "－ 縮小" : "＋ 拡大"}
              </button>
              <button
                type="button"
                className="c-lightbox__close"
                onClick={handleClose}
                aria-label="閉じる"
                title="閉じる (Esc)"
              >
                ×
              </button>
            </div>

            <div
              className={`c-lightbox__stage ${isZoomed ? "is-zoomed" : ""}`}
              onClick={handleClose}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage.src}
                alt={activeImage.alt}
                className={`c-lightbox__img ${isZoomed ? "is-zoomed" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed((z) => !z);
                }}
              />
            </div>

            {activeImage.alt && (
              <p
                className="c-lightbox__caption"
                onClick={(e) => e.stopPropagation()}
              >
                {activeImage.alt}
              </p>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
