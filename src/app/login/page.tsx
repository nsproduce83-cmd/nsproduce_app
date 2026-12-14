import type { Metadata } from "next";
import { Suspense } from "react";
import AuthContainer from "./AuthContainer";

export const metadata: Metadata = {
  title: "ログイン / 新規会員登録",
  description: "NSproduceの会員ログインおよび無料新規会員登録ページです。",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <main className="p-auth">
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
              MEMBER
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">MEMBER</span>
            <h1 className="p-page-head__title">ログイン / 新規会員登録</h1>
          </div>
        </div>
      </div>

      <section className="p-auth__section">
        <div className="p-auth__inner">
          <Suspense fallback={null}>
            <AuthContainer />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
