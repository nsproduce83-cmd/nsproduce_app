import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ABOUT",
  description: "NSproduceのコンセプト、提供サービス、事業概要についてご紹介します。",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    url: "/about",
  },
};

const STRENGTHS = [
  {
    num: "01",
    title: "戦略から実装まで一貫対応",
    text: "目的の整理からUI/UXデザイン、Next.jsやPayload CMS・microCMSを用いたモダンなフロントエンド実装までワンストップで対応します。",
  },
  {
    num: "02",
    title: "運用を見据えた設計",
    text: "公開後の更新のしやすさや表示速度、SEO・セキュリティを考慮し、長く安心して育てられるWebサイトを構築します。",
  },
  {
    num: "03",
    title: "柔軟でスピーディな進行",
    text: "小規模だからこそできる密なコミュニケーションと、ご要望に合わせた柔軟なカスタマイズで最適な形をご提案します。",
  },
];

const PROFILE_ITEMS = [
  { label: "屋号 / 事業名", value: "NSproduce" },
  { label: "事業内容", value: "Webサイト企画・デザイン・開発 / CMS導入・保守運用" },
  { label: "主な使用技術", value: "Next.js / React / TypeScript / SCSS / Payload CMS / microCMS / Supabase / WordPress" },
  { label: "所在地", value: "東京都" },
];

export default function AboutPage() {
  return (
    <main className="p-about">
      {/* 1. 下層ページ共通ヘッダー */}
      <div className="p-page-head">
        {/* 動くオーロラグラデーション＆極薄グリッド層 */}
        <div className="p-page-head__bg" aria-hidden="true" />

        {/* ▼ ネオンのように線に沿って描かれて消える巨大タイポグラフィ */}
        <div className="p-page-head__bg-svg" aria-hidden="true">
          <svg viewBox="0 0 720 180" fill="none">
            <text
              x="100%"
              y="152"
              textAnchor="end"
              className="p-page-head__stroke-text"
            >
              ABOUT
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">ABOUT</span>
            <h1 className="p-page-head__title">私たちについて</h1>
          </div>
        </div>
      </div>

      {/* 2. コンセプト・メッセージ */}
      <section className="p-about__concept">
        <div className="p-about__inner js-fade">
          <p className="p-about__lead">
            想いをカタチにし、
            <br />
            ビジネスを加速させるWeb体験を。
          </p>
          <p className="p-about__desc">
            ただ見た目が美しいだけでなく、訪れる人に価値が正しく伝わり、運用する方にとっても扱いやすいWebサイトを目指しています。
            <br />
            最新のフロントエンド技術と丁寧な設計で、お客様の課題解決に寄り添います。
          </p>
        </div>
      </section>

      {/* 3. 3つの強み（Feature） */}
      <section className="p-about__strength">
        <div className="p-about__inner">
          <div className="p-about__head js-fade">
            <span className="p-about__en">STRENGTH</span>
            <h2 className="p-about__title">選ばれる3つの理由</h2>
          </div>

          <ul className="p-about__strength-list">
            {STRENGTHS.map((item, index) => (
              <li
                key={item.num}
                className="p-about__strength-item js-fade"
                style={{ transitionDelay: `${index * 0.15}s` }}
              >
                <span className="p-about__strength-num">{item.num}</span>
                <h3 className="p-about__strength-title">{item.title}</h3>
                <p className="p-about__strength-text">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. 事業概要・プロフィール */}
      <section className="p-about__profile">
        <div className="p-about__inner js-fade">
          <div className="p-about__head">
            <span className="p-about__en">PROFILE</span>
            <h2 className="p-about__title">事業概要</h2>
          </div>

          <dl className="p-about__dl">
            {PROFILE_ITEMS.map((item) => (
              <div key={item.label} className="p-about__dl-row">
                <dt className="p-about__dt">{item.label}</dt>
                <dd className="p-about__dd">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 5. 共通CTA（トップページと同じクラスを再利用） */}
      <section className="p-cta">
        <div className="p-cta__inner js-fade">
          <span className="p-cta__en">CONTACT</span>
          <h2 className="p-cta__title">制作のご相談・お見積り</h2>
          <p className="p-cta__text">
            Webサイトの新規制作やリニューアル、CMS導入など、
            <br />
            お気軽にご相談ください。
          </p>
          <div className="p-cta__btn">
            <Link href="/estimate" className="c-btn c-btn--outline">
              お見積りシミュレーター
            </Link>
            <Link href="/contact" className="c-btn c-btn--primary">
              お問い合わせはこちら
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
