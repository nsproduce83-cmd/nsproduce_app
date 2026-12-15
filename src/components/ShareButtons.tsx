"use client";

import { useState } from "react";

type ShareButtonsProps = {
  url: string;
  title: string;
  articleId?: string | number;
  articleTitle?: string;
};

type ShareEventType = "share_x" | "share_fb" | "share_line" | "share_copy";

export default function ShareButtons({
  url,
  title,
  articleId,
  articleTitle,
}: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const trackShare = (eventType: ShareEventType) => {
    try {
      const path =
        typeof window !== "undefined" ? window.location.pathname : "/";
      const body = JSON.stringify({
        eventType,
        path,
        articleType: "news",
        articleId: articleId != null ? String(articleId) : undefined,
        articleTitle: articleTitle || title,
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          "/track",
          new Blob([body], { type: "text/plain;charset=UTF-8" })
        );
      } else {
        fetch("/track", {
          method: "POST",
          body,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // ignore
    }
  };

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const xHref = `https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  const lineHref = `https://social-plugins.line.me/lineit/share?url=${encodedUrl}`;

  const handleCopy = async () => {
    trackShare("share_copy");
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API 非対応環境向けフォールバック
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="c-share" aria-label="この記事をシェア">
      <p className="c-share__label">SHARE</p>
      <ul className="c-share__list">
        <li>
          <a
            href={xHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackShare("share_x")}
            className="c-share__btn c-share__btn--icon c-share__btn--x"
            aria-label="X でシェアする"
            title="X でシェアする"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
        </li>

        <li>
          <a
            href={fbHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackShare("share_fb")}
            className="c-share__btn c-share__btn--icon c-share__btn--fb"
            aria-label="Facebook でシェアする"
            title="Facebook でシェアする"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
            </svg>
          </a>
        </li>

        <li>
          <a
            href={lineHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackShare("share_line")}
            className="c-share__btn c-share__btn--icon c-share__btn--line"
            aria-label="LINE でシェアする"
            title="LINE でシェアする"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.281.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
            </svg>
          </a>
        </li>

        <li>
          <button
            type="button"
            onClick={handleCopy}
            className={`c-share__btn c-share__btn--copy ${copied ? "is-copied" : ""}`}
            aria-label="記事のURLをコピーする"
          >
            {copied ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            )}
            <span>{copied ? "コピーしました" : "URLをコピー"}</span>
          </button>
        </li>
      </ul>
    </div>
  );
}
