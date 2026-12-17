import type { Metadata } from "next";
import EstimateSimulator from "./EstimateSimulator";

export const metadata: Metadata = {
  title: "ESTIMATE｜お見積りシミュレーター",
  description:
    "Webサイト制作・リニューアル・LP制作・CMS導入の概算費用を、いくつかの質問に答えるだけで簡単にシミュレーションできます。",
  alternates: {
    canonical: "/estimate",
  },
  openGraph: {
    title: "お見積りシミュレーター | NSproduce",
    description:
      "いくつかの質問に答えるだけで、おすすめ構成と概算お見積りをご提案します。そのまま無料相談へ進めます。",
    url: "https://www.nsproduce.com/estimate",
    siteName: "NSproduce｜フリーランスのWEB制作・CMS構築",
    locale: "ja_JP",
    type: "website",
    images: [
      {
        url: "/images/ogp.jpg",
        width: 1376,
        height: 768,
        alt: "NSproduce お見積りシミュレーター",
      },
    ],
  },
};

export default function EstimatePage() {
  return (
    <main className="p-estimate">
      {/* 1. 下層ページ共通ヘッダー */}
      <div className="p-page-head">
        <div className="p-page-head__bg" aria-hidden="true" />
        <div className="p-page-head__bg-svg" aria-hidden="true">
          <svg viewBox="0 0 900 180" fill="none">
            <text
              x="100%"
              y="152"
              textAnchor="end"
              className="p-page-head__stroke-text"
            >
              ESTIMATE
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">ESTIMATE</span>
            <h1 className="p-page-head__title">お見積りシミュレーター</h1>
          </div>
        </div>
      </div>

      {/* 2. シミュレーター本体 */}
      <section className="p-estimate__section">
        <div className="p-estimate__inner">
          <p className="p-estimate__intro">
            Webサイト制作や改修の費用感を、約1分で簡単にシミュレーションできます。
            <br />
            診断結果はそのままお問い合わせフォームへ引き継いでご相談いただけます。
          </p>

          <EstimateSimulator />
        </div>
      </section>
    </main>
  );
}
