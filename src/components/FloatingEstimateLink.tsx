"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const HIDDEN_PREFIXES = [
  "/estimate",
  "/contact",
  "/mypage",
  "/login",
  "/reset-password",
  "/update-password",
  "/auth",
];

export default function FloatingEstimateLink() {
  const pathname = usePathname();

  const shouldHide =
    !pathname ||
    HIDDEN_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

  if (shouldHide) return null;

  return (
    <div
      key={pathname}
      className="c-floating-cta"
      aria-label="お見積り・お問い合わせリンク"
    >
      <Link
        href="/estimate"
        className="c-floating-estimate"
        aria-label="簡単お見積り 約1分！お見積りシミュレーターを試す"
      >
        <span className="c-floating-estimate__badge">約1分！</span>
        <span className="c-floating-estimate__icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="4" y="2" width="16" height="20" rx="2" />
            <line x1="8" y1="6" x2="16" y2="6" />
            <line x1="8" y1="11" x2="8.01" y2="11" />
            <line x1="12" y1="11" x2="12.01" y2="11" />
            <line x1="16" y1="11" x2="16.01" y2="11" />
            <line x1="8" y1="15" x2="8.01" y2="15" />
            <line x1="12" y1="15" x2="12.01" y2="15" />
            <line x1="16" y1="15" x2="16.01" y2="15" />
            <line x1="8" y1="19" x2="12" y2="19" />
            <line x1="16" y1="19" x2="16.01" y2="19" />
          </svg>
        </span>
        <span className="c-floating-estimate__text">
          <span>簡単</span>
          <span>お見積り</span>
        </span>
      </Link>

      <Link
        href="/contact"
        className="c-floating-estimate is-contact"
        aria-label="無料相談 お問い合わせページへ"
      >
        <span className="c-floating-estimate__badge is-contact">無料相談</span>
        <span className="c-floating-estimate__icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </span>
        <span className="c-floating-estimate__text">
          <span>お気軽に</span>
          <span>お問い合わせ</span>
        </span>
      </Link>
    </div>
  );
}
