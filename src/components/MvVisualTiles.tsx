"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const MV_IMAGES_COL1 = [
  { src: "/images/mv-site01.webp", alt: "架空WEBデザインパターンその1" },
  { src: "/images/mv-site02.webp", alt: "架空WEBデザインパターンその2" },
  { src: "/images/mv-site03.webp", alt: "架空WEBデザインパターンその3" },
  { src: "/images/mv-site04.webp", alt: "架空WEBデザインパターンその4" },
  { src: "/images/mv-site05.webp", alt: "架空WEBデザインパターンその5" },
];

const MV_IMAGES_COL2 = [
  { src: "/images/mv-site06.webp", alt: "架空WEBデザインパターンその6" },
  { src: "/images/mv-site07.webp", alt: "架空WEBデザインパターンその7" },
  { src: "/images/mv-site08.webp", alt: "架空WEBデザインパターンその8" },
  { src: "/images/mv-site09.webp", alt: "架空WEBデザインパターンその9" },
  { src: "/images/mv-site10.webp", alt: "架空WEBデザインパターンその10" },
];

export default function MvVisualTiles() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // LCP 描画を妨げないようアイドル時（またはわずかな遅延後）に装飾タイルを読み込む
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setReady(true), {
        timeout: 800,
      });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(() => setReady(true), 200);
    return () => clearTimeout(timer);
  }, []);

  if (!ready) {
    return null;
  }

  return (
    <div className="p-mv__visual" aria-hidden="true">
      {/* 1列目（上方向へスクロール） */}
      <div className="p-mv__track p-mv__track--up">
        {[...MV_IMAGES_COL1, ...MV_IMAGES_COL1].map((img, index) => (
          <div key={`col1-${index}`} className="p-mv__tile">
            <div className="p-mv__tile-inner">
              <Image
                src={img.src}
                alt={img.alt}
                width={420}
                height={300}
                sizes="(max-width: 768px) 35vw, 260px"
                quality={55}
                loading="lazy"
                fetchPriority="low"
                className="p-mv__tile-img"
              />
            </div>
          </div>
        ))}
      </div>

      {/* 2列目（下方向へスクロール） */}
      <div className="p-mv__track p-mv__track--down">
        {[...MV_IMAGES_COL2, ...MV_IMAGES_COL2].map((img, index) => (
          <div key={`col2-${index}`} className="p-mv__tile">
            <div className="p-mv__tile-inner">
              <Image
                src={img.src}
                alt={img.alt}
                width={420}
                height={300}
                sizes="(max-width: 768px) 35vw, 260px"
                quality={55}
                loading="lazy"
                fetchPriority="low"
                className="p-mv__tile-img"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
