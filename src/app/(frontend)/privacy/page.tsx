import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PRIVACY POLICY",
  description: "NSproduceにおける個人情報の取り扱い（プライバシーポリシー）について定めています。",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    url: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <main className="p-privacy">
      <div className="p-page-head">
        <div className="p-page-head__bg" aria-hidden="true" />
        <div className="p-page-head__bg-svg" aria-hidden="true">
          <svg viewBox="0 0 860 180" fill="none">
            <text
              x="100%"
              y="152"
              textAnchor="end"
              className="p-page-head__stroke-text"
            >
              PRIVACY
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">PRIVACY POLICY</span>
            <h1 className="p-page-head__title">プライバシーポリシー</h1>
          </div>
        </div>
      </div>

      <section className="p-privacy__section">
        <div className="p-privacy__inner js-fade">
          <p className="p-privacy__intro">
            NSproduce（以下「当事業」といいます）は、お客様の個人情報の保護を重要な責務と認識し、以下のプライバシーポリシーに基づき適切な管理と保護に努めます。
          </p>

          <div className="p-privacy__block">
            <h2 className="p-privacy__heading">1. 取得する個人情報</h2>
            <p className="p-privacy__text">
              当事業は、お問い合わせフォームのご利用や会員限定コンテンツの登録にあたり、お名前、会社名・屋号、メールアドレス、お問い合わせ内容などの情報を適法かつ公正な手段により取得いたします。
            </p>
          </div>

          <div className="p-privacy__block">
            <h2 className="p-privacy__heading">2. 個人情報の利用目的</h2>
            <p className="p-privacy__text">
              取得した個人情報は、以下の目的の範囲内でのみ利用いたします。
            </p>
            <ul className="p-privacy__list">
              <li>お問い合わせ・お見積りのご依頼に対する回答および資料送付のため</li>
              <li>会員限定ページ（制作実績等）の本人確認・認証および閲覧権限管理のため</li>
              <li>サービス向上および不正アクセス・スパム行為の防止のため</li>
            </ul>
          </div>

          <div className="p-privacy__block">
            <h2 className="p-privacy__heading">3. 個人情報の第三者提供および外部サービスの利用</h2>
            <p className="p-privacy__text">
              当事業は、法令に基づく場合を除き、ご本人の同意なく個人情報を第三者に提供いたしません。なお、サイトの運営・認証・メール配信・セキュリティ対策のため、以下の信頼できる外部クラウドサービスを利用しております。
            </p>
            <ul className="p-privacy__list">
              <li>Supabase（会員認証・アカウント管理）</li>
              <li>Resend（お問い合わせおよび認証関連メールの送信）</li>
              <li>Cloudflare Turnstile（ボット・スパム対策）</li>
            </ul>
          </div>

          <div className="p-privacy__block">
            <h2 className="p-privacy__heading">
              4. アクセスログおよび Cookie・ブラウザストレージの利用について
            </h2>
            <p className="p-privacy__text">
              当サイトでは、サイトの利用状況の把握やコンテンツ改善、セキュリティ向上のため、閲覧ページ・アクセス日時・IPアドレス・ご利用の端末やブラウザ情報・参照元（リファラー）等のアクセスログを自社サーバー内で記録しております。これらの情報は個人を特定する目的では利用いたしません。
            </p>
            <p className="p-privacy__text">
              また、会員ログイン状態の維持、お見積りシミュレーターからお問い合わせフォームへの入力引き継ぎ、記事への「いいね」状態の保持などの機能提供のために、Cookie およびブラウザのストレージ機能（sessionStorage / localStorage）を使用しております。なお、当サイトでは外部の広告配信や行動ターゲティングを目的とした追跡 Cookie は使用しておりません。
            </p>
          </div>

          <div className="p-privacy__block">
            <h2 className="p-privacy__heading">5. 個人情報の安全管理および開示・削除</h2>
            <p className="p-privacy__text">
              当事業は、個人情報の漏洩・滅失・毀損を防止するため適切なセキュリティ対策を講じます。ご本人から自己の個人情報の開示、訂正、利用停止、またはアカウント削除のご希望があった場合には、ご本人確認のうえ速やかに対応いたします。
            </p>
          </div>

          <div className="p-privacy__block">
            <h2 className="p-privacy__heading">6. お問い合わせ窓口</h2>
            <p className="p-privacy__text">
              本ポリシーおよび個人情報の取り扱いに関するお問い合わせは、当サイトのお問い合わせフォームよりご連絡ください。
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
