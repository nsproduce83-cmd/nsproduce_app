"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const MAIN_NAV = [
  { href: "/", label: "Home", ja: "ホーム" },
  { href: "/about", label: "About", ja: "私たちについて" },
  { href: "/works", label: "Works", ja: "制作実績" },
  { href: "/news", label: "News", ja: "お知らせ" },
  { href: "/estimate", label: "Estimate", ja: "お見積り" },
  { href: "/contact", label: "Contact", ja: "お問い合わせ" },
];

export default function Footer() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Supabaseのログイン状態を監視
  useEffect(() => {
    const supabase = createClient();

    if (document.cookie.includes("sb-")) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        setIsLoggedIn(!!user);
      });
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  const subNav = [
    isLoggedIn
      ? { href: "/mypage", label: "Mypage", ja: "マイページ" }
      : { href: "/login", label: "Member Login", ja: "会員ログイン" },
    { href: "/privacy", label: "Privacy Policy", ja: "プライバシーポリシー" },
  ];

  // アクティブ判定（トップページ "/" と下層ページの両方に対応）
  const checkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <footer className="l-footer">
      <div className="l-footer__inner">
        <div className="l-footer__top">
          {/* 左側：ロゴ＆タグライン */}
          <div className="l-footer__brand">
            <Link href="/" className="l-footer__logo">
              <Image
                src="/images/logo_wh.svg"
                alt="NS PRODUCE"
                width={120}
                height={40}
              />
            </Link>
            <p className="l-footer__tagline">
              Webサイト企画・デザイン・開発 / CMS構築
            </p>
          </div>

          {/* 右側：サイトマップ（2グループ） */}
          <nav
            className="l-footer__sitemap"
            aria-label="フッターナビゲーション"
          >
            <div className="l-footer__group">
              <ul className="l-footer__list is-main">
                {MAIN_NAV.map((item) => {
                  const isActive = checkActive(item.href);
                  return (
                    <Fragment key={item.href}>
                      {item.href === "/estimate" && (
                        <li className="l-footer__break" aria-hidden="true" />
                      )}
                      <li>
                        <Link
                          href={item.href}
                          className={`l-footer__link ${isActive ? "is-active" : ""}`}
                          aria-label={`${item.label}（${item.ja}）`}
                        >
                          <span className="l-footer__link-en" aria-hidden="true">
                            {item.label}
                          </span>
                          <span className="l-footer__link-ja" aria-hidden="true">
                            {item.ja}
                          </span>
                        </Link>
                      </li>
                    </Fragment>
                  );
                })}
              </ul>
            </div>

            <div className="l-footer__group">
              <ul className="l-footer__list is-sub">
                {subNav.map((item) => {
                  const isActive = checkActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`l-footer__link ${isActive ? "is-active" : ""}`}
                        aria-label={`${item.label}（${item.ja}）`}
                      >
                        <span className="l-footer__link-en" aria-hidden="true">
                          {item.label}
                        </span>
                        <span className="l-footer__link-ja" aria-hidden="true">
                          {item.ja}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>
        </div>

        <p className="l-footer__copyright">
          &copy; 2026 NSproduce. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
