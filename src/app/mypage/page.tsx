import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import MypageClient from "./MypageClient";

export const metadata: Metadata = {
  title: "MYPAGE",
  description: "会員情報の確認、パスワード変更、退会手続きが行えます。",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function Mypage() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 登録日のフォーマット（YYYY年MM月DD日）
  const d = new Date(user.created_at);
  const formattedDate = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;

  return (
    <main className="p-mypage">
      {/* 1. 下層ページ共通ヘッダー */}
      <div className="p-page-head">
        <div className="p-page-head__bg" aria-hidden="true" />
        <div className="p-page-head__bg-svg" aria-hidden="true">
          <svg viewBox="0 0 820 180" fill="none">
            <text
              x="100%"
              y="152"
              textAnchor="end"
              className="p-page-head__stroke-text"
            >
              MYPAGE
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">MYPAGE</span>
            <h1 className="p-page-head__title">マイページ</h1>
          </div>
        </div>
      </div>

      {/* 2. マイページコンテンツ */}
      <section className="p-mypage__section">
        <div className="p-mypage__inner js-fade">
          <MypageClient email={user.email || ""} createdAt={formattedDate} />
        </div>
      </section>
    </main>
  );
}
