import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "404 Not Found",
  description: "お探しのページは見つかりませんでした。",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <main className="p-not-found">
      {/* 1. 下層ページ共通ヘッダー（404バージョン） */}
      <div className="p-page-head">
        <div className="p-page-head__bg" aria-hidden="true" />
        <div className="p-page-head__bg-svg" aria-hidden="true">
          <svg viewBox="0 0 600 180" fill="none">
            <text
              x="100%"
              y="152"
              textAnchor="end"
              className="p-page-head__stroke-text"
            >
              404
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">404 NOT FOUND</span>
            <h1 className="p-page-head__title">ページが見つかりません</h1>
          </div>
        </div>
      </div>

      {/* 2. メッセージ＆トップへの導線 */}
      <section className="p-not-found__section">
        <div className="p-not-found__inner">
          <p className="p-not-found__code" aria-hidden="true">
            404
          </p>
          <h2 className="p-not-found__heading">
            お探しのページは移動または削除された可能性があります。
          </h2>
          <p className="p-not-found__text">
            一時的にアクセスできない状況にあるか、URLが変更された可能性があります。
            <br />
            お手数ですが、トップページまたは上部メニューより目的のページをお探しください。
          </p>

          <div className="p-not-found__actions">
            <Link href="/" className="c-btn">
              トップページへ戻る
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
