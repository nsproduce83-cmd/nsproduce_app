import type { Metadata } from "next";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "CONTACT",
  description:
    "Webサイト制作、リニューアル、CMS導入のご相談・お見積りはこちらからお問い合わせください。",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <main className="p-contact">
      {/* 1. 下層ページ共通ヘッダー（CONTACTバージョン） */}
      <div className="p-page-head">
        <div className="p-page-head__bg" aria-hidden="true" />
        <div className="p-page-head__bg-svg" aria-hidden="true">
          <svg viewBox="0 0 880 180" fill="none">
            <text
              x="100%"
              y="152"
              textAnchor="end"
              className="p-page-head__stroke-text"
            >
              CONTACT
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">CONTACT</span>
            <h1 className="p-page-head__title">お問い合わせ</h1>
          </div>
        </div>
      </div>

      {/* 2. フォームセクション */}
      <section className="p-contact__section">
        <div className="p-contact__inner js-fade">
          <p className="p-contact__lead">
            Webサイトの新規制作やリニューアル、運用・CMS導入のご相談など、
            <br />
            下記フォームよりお気軽にお問い合わせください。
          </p>

          <ContactForm />
        </div>
      </section>
    </main>
  );
}
