"use client";

import React, { useState } from "react";

type Props = {
  level: number;
  stageName: string;
  publishedCount: number;
  monthlyUpdates: number;
  achievedBadges: number;
  totalBadges: number;
};

export const SiteGrowthShare: React.FC<Props> = ({
  level,
  stageName,
  publishedCount,
  monthlyUpdates,
  achievedBadges,
  totalBadges,
}) => {
  const [copied, setCopied] = useState(false);

  const shareText = `🌱 ホームページが「Lv.${level} ${stageName}」に育ちました！\n公開記事 ${publishedCount}本｜今月の更新 ${monthlyUpdates}回｜達成バッジ ${achievedBadges}/${totalBadges}\n#ホームページ育成 #NSproduce`;
  const shareUrl = "https://www.nsproduce.com";
  const xHref = `https://x.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(shareUrl)}`;

  const handleCopy = async () => {
    const fullText = `${shareText}\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(fullText);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = fullText;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="nsp-growth__share">
      <a
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        className="nsp-growth__share-btn nsp-growth__share-btn--x"
        title="X で成長をシェアする"
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        <span>成長をシェア</span>
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className={`nsp-growth__share-btn ${copied ? "is-copied" : ""}`}
        title="SNS投稿用のテキストをコピー"
      >
        {copied ? "✓ コピー完了" : "テキストコピー"}
      </button>
    </div>
  );
};

export default SiteGrowthShare;
