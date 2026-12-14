"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const NAV_ITEMS = [
  { href: "/about", label: "About" },
  { href: "/works", label: "Works" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  // 1. スクロール判定
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled((prev) => {
        if (!prev && y > 100) return true; // 100px超えたら縮む
        if (prev && y < 40) return false; // 40px未満に戻ったら元の高さへ
        return prev;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 2. ページ遷移時にスマホメニューを自動で閉じる
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  // 3. スマホメニュー展開中の背面スクロール防止
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  // 4. Supabaseのログイン状態取得 & リアルタイム監視
  useEffect(() => {
    const supabase = createClient();
    const hasSessionCookie = document.cookie.includes("sb-");

    if (hasSessionCookie) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        setIsLoggedIn(!!user);
        setIsAuthLoading(false);
      });
    } else {
      setIsLoggedIn(false);
      setIsAuthLoading(false);
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session?.user);
      setIsAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 5. ログアウト処理
  const handleLogout = async () => {
    setIsLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsMenuOpen(false);
    router.push("/");
    router.refresh();
    setIsLoggingOut(false);
  };

  return (
    <header
      className={`l-header ${isScrolled ? "is-scrolled" : ""} ${
        isMenuOpen ? "is-menu-open" : ""
      }`}
    >
      <div className="l-header__inner">
        <Link href="/" className="l-header__logo">
          <Image
            src="/images/logo.webp"
            alt="NSproduce｜WEB制作・CMS構築"
            width={120}
            height={67}
            sizes="(max-width: 768px) 96px, 120px"
            priority
          />
        </Link>

        {/* スマホ用ハンバーガーボタン（768px以下のみ表示） */}
        <button
          type="button"
          className={`l-header__burger ${isMenuOpen ? "is-open" : ""}`}
          aria-label={isMenuOpen ? "メニューを閉じる" : "メニューを開く"}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        {/* PCでは横並び・スマホではドロワー展開するナビゲーション */}
        <nav className={`l-header__nav ${isMenuOpen ? "is-open" : ""}`}>
          <ul className="l-header__list">
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <li key={item.href} className="l-header__item">
                  <Link
                    href={item.href}
                    className={`l-header__link ${isActive ? "is-active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* 会員ボタンエリア（PCでは並列・スマホではドロワー内に配置） */}
          <div
            className="l-header__auth"
            style={{
              opacity: isAuthLoading ? 0 : 1,
              pointerEvents: isAuthLoading ? "none" : "auto",
              transition: "opacity 0.2s",
            }}
          >
            {isLoggedIn ? (
              <>
                <Link
                  href="/mypage"
                  className={`l-header__auth-btn is-mypage ${
                    pathname.startsWith("/mypage") ? "is-active" : ""
                  }`}
                >
                  MYPAGE
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="l-header__auth-btn is-logout"
                >
                  {isLoggingOut ? "..." : "LOGOUT"}
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className={`l-header__auth-btn is-login ${
                  pathname === "/login" ? "is-active" : ""
                }`}
              >
                LOGIN
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
