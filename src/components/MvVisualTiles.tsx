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
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 769px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // モバイルは 1 列（3枚×2ループ）に絞って転送量を大幅削減、PC は従来通り 2 列（各5枚×2ループ）
  const col1Images = isDesktop ? MV_IMAGES_COL1 : MV_IMAGES_COL1.slice(0, 3);

  return (
    <div className="p-mv__visual" aria-hidden="true">
      {/* 1列目（上方向へスクロール） */}
      <div className="p-mv__track p-mv__track--up">
        {[...col1Images, ...col1Images].map((img, index) => (
          <div key={`col1-${index}`} className="p-mv__tile">
            <div className="p-mv__tile-inner">
              <Image
                src={img.src}
                alt={img.alt}
                width={420}
                height={300}
                sizes="(max-width: 768px) 220px, 260px"
                quality={40}
                loading="lazy"
                fetchPriority="low"
                className="p-mv__tile-img"
              />
            </div>
          </div>
        ))}
      </div>

      {/* 2列目（PC のみ表示・下方向へスクロール） */}
      {isDesktop && (
        <div className="p-mv__track p-mv__track--down">
          {[...MV_IMAGES_COL2, ...MV_IMAGES_COL2].map((img, index) => (
            <div key={`col2-${index}`} className="p-mv__tile">
              <div className="p-mv__tile-inner">
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={420}
                  height={300}
                  sizes="260px"
                  quality={40}
                  loading="lazy"
                  fetchPriority="low"
                  className="p-mv__tile-img"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
