"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const MAIN_NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/works", label: "Works" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Supabaseのログイン状態を監視
  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data: { user } }) => {
      setIsLoggedIn(!!user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  const subNav = [
    isLoggedIn
      ? { href: "/mypage", label: "Mypage" }
      : { href: "/login", label: "Member Login" },
    { href: "/privacy", label: "Privacy Policy" },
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
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`l-footer__link ${isActive ? "is-active" : ""}`}
                      >
                        {item.label}
                      </Link>
                    </li>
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
                      >
                        {item.label}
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
