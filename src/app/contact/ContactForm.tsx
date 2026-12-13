"use client";

import { useActionState } from "react";
import Link from "next/link";
import { sendContactEmail, type ContactFormState } from "./actions";

const INITIAL_STATE: ContactFormState = {
  success: false,
};

const INQUIRY_TYPES = [
  "Webサイトの新規制作について",
  "Webサイトのリニューアルについて",
  "CMS導入・機能追加について",
  "お見積り・料金のご相談",
  "その他のお問い合わせ",
];

export default function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    sendContactEmail,
    INITIAL_STATE
  );

  if (state.success) {
    return (
      <div className="p-contact__thanks">
        <div className="p-contact__thanks-icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 className="p-contact__thanks-title">
          お問い合わせありがとうございます
        </h2>
        <p className="p-contact__thanks-text">
          ご入力いただいたメールアドレス宛に確認メールをお送りいたしました。
          <br />
          内容を確認のうえ、1〜2営業日以内に折り返しご連絡いたします。
        </p>
        <div className="p-contact__thanks-btn">
          <Link href="/" className="c-btn">
            トップページへ戻る
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="p-contact__form" noValidate>
      {state.message && !state.success && (
        <p className="p-contact__alert" role="alert">
          {state.message}
        </p>
      )}

      {/* お名前 */}
      <div className="p-contact__group">
        <label htmlFor="name" className="p-contact__label">
          お名前 <span className="p-contact__req">必須</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          placeholder="例：山田 太郎"
          className="p-contact__input"
          required
        />
        {state.errors?.name && (
          <p className="p-contact__error">{state.errors.name}</p>
        )}
      </div>

      {/* 会社名・屋号 */}
      <div className="p-contact__group">
        <label htmlFor="company" className="p-contact__label">
          会社名・屋号 <span className="p-contact__opt">任意</span>
        </label>
        <input
          id="company"
          name="company"
          type="text"
          placeholder="例：株式会社サンプル"
          className="p-contact__input"
        />
      </div>

      {/* メールアドレス */}
      <div className="p-contact__group">
        <label htmlFor="email" className="p-contact__label">
          メールアドレス <span className="p-contact__req">必須</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="例：info@example.com"
          className="p-contact__input"
          required
        />
        {state.errors?.email && (
          <p className="p-contact__error">{state.errors.email}</p>
        )}
      </div>

      {/* お問い合わせ種別 */}
      <div className="p-contact__group">
        <label htmlFor="inquiryType" className="p-contact__label">
          お問い合わせ種別 <span className="p-contact__req">必須</span>
        </label>
        <div className="p-contact__select-wrap">
          <select
            id="inquiryType"
            name="inquiryType"
            defaultValue=""
            className="p-contact__select"
            required
          >
            <option value="" disabled>
              選択してください
            </option>
            {INQUIRY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        {state.errors?.inquiryType && (
          <p className="p-contact__error">{state.errors.inquiryType}</p>
        )}
      </div>

      {/* お問い合わせ内容 */}
      <div className="p-contact__group">
        <label htmlFor="message" className="p-contact__label">
          お問い合わせ内容 <span className="p-contact__req">必須</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          placeholder="ご検討中のサイトの目的、ご希望の公開時期、ご予算感などがあればご記入ください。"
          className="p-contact__textarea"
          required
        />
        {state.errors?.message && (
          <p className="p-contact__error">{state.errors.message}</p>
        )}
      </div>

      {/* ▼ プライバシーポリシー同意チェックボックス */}
      <div className="p-contact__privacy">
        <label className="p-contact__checkbox-label">
          <input
            type="checkbox"
            name="privacy"
            className="p-contact__checkbox"
            required
          />
          <span>
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="p-contact__privacy-link"
            >
              プライバシーポリシー
            </Link>
            に同意する
          </span>
        </label>
        {state.errors?.privacy && (
          <p className="p-contact__error">{state.errors.privacy}</p>
        )}
      </div>

      {/* 送信ボタン */}
      <div className="p-contact__submit">
        <button type="submit" className="c-btn" disabled={isPending}>
          {isPending ? "送信中..." : "この内容で送信する"}
        </button>
      </div>
    </form>
  );
}
