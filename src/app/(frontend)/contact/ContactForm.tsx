"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { sendContactEmail, type ContactFormState } from "./actions";
import { ESTIMATE_STORAGE_KEY } from "../estimate/EstimateSimulator";
import { sendTrackEvent } from "@/utils/trackEvent";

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
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState("");
  const [message, setMessage] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileInstance | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  const [estimateBanner, setEstimateBanner] = useState<{
    planName: string;
    totalPrice: number;
  } | null>(null);
  const hasTrackedSubmitRef = useRef(false);

  // シミュレーターからの遷移時に内容を自動反映
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("from") !== "estimate") return;

      const raw = sessionStorage.getItem(ESTIMATE_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as {
        inquiryType?: string;
        message?: string;
        planName?: string;
        totalPrice?: number;
      };

      if (parsed.inquiryType && INQUIRY_TYPES.includes(parsed.inquiryType)) {
        setInquiryType(parsed.inquiryType);
      }
      if (parsed.message) {
        setMessage(parsed.message);
      }
      if (parsed.planName && typeof parsed.totalPrice === "number") {
        setEstimateBanner({
          planName: parsed.planName,
          totalPrice: parsed.totalPrice,
        });
      }
    } catch {
      // sessionStorage 読み込み失敗時は通常フォームのまま
    }
  }, []);

  // エラー応答時に Turnstile をリセットして再送信可能にする
  useEffect(() => {
    if (!state.success && state.message) {
      turnstileRef.current?.reset();
      setTurnstileToken("");
    }
  }, [state]);

  // 送信成功時に下書きをクリア＆シミュレーター経由の送信完了を計測
  useEffect(() => {
    if (state.success) {
      if (estimateBanner && !hasTrackedSubmitRef.current) {
        hasTrackedSubmitRef.current = true;
        sendTrackEvent({
          eventType: "estimate_submit",
          path: "/contact",
          articleType: "page",
          articleId: String(estimateBanner.totalPrice),
          articleTitle: estimateBanner.planName,
        });
      }
      try {
        sessionStorage.removeItem(ESTIMATE_STORAGE_KEY);
      } catch {
        // noop
      }
    }
  }, [state.success, estimateBanner]);

  const handleClearEstimate = () => {
    setInquiryType("");
    setMessage("");
    setEstimateBanner(null);
    try {
      sessionStorage.removeItem(ESTIMATE_STORAGE_KEY);
    } catch {
      // noop
    }
  };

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
      {estimateBanner && (
        <div className="p-contact__estimate-banner" role="status">
          <div className="p-contact__estimate-banner-body">
            <span className="p-contact__estimate-banner-tag">
              シミュレーター連携済み
            </span>
            <p className="p-contact__estimate-banner-text">
              <strong>{estimateBanner.planName}</strong>（税抜目安{" "}
              {estimateBanner.totalPrice.toLocaleString("ja-JP")}
              円〜）の内容を下のお問い合わせ欄に自動入力しました。ご要望に合わせて自由に加筆・修正いただけます。
            </p>
          </div>
          <button
            type="button"
            className="p-contact__estimate-banner-clear"
            onClick={handleClearEstimate}
          >
            リセット
          </button>
        </div>
      )}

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
          value={name}
          onChange={(e) => setName(e.target.value)}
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
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="例：株式会社サンプル"
          className="p-contact__input"
        />
        {state.errors?.company && (
          <p className="p-contact__error">{state.errors.company}</p>
        )}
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
          value={email}
          onChange={(e) => setEmail(e.target.value)}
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
            value={inquiryType}
            onChange={(e) => setInquiryType(e.target.value)}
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
          rows={estimateBanner ? 12 : 6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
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
            checked={privacy}
            onChange={(e) => setPrivacy(e.target.checked)}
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

      {siteKey && (
        <div className="p-contact__turnstile" style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "24px" }}>
          <input type="hidden" name="turnstileToken" value={turnstileToken} />
          <Turnstile
            ref={turnstileRef}
            siteKey={siteKey}
            options={{
              theme: "light",
              language: "ja",
            }}
            onSuccess={(token) => setTurnstileToken(token)}
            onExpire={() => {
              setTurnstileToken("");
              turnstileRef.current?.reset();
            }}
            onError={() => setTurnstileToken("")}
          />
          {state.errors?.captcha && (
            <p className="p-contact__error">{state.errors.captcha}</p>
          )}
        </div>
      )}

      {/* 送信ボタン */}
      <div className="p-contact__submit">
        <button
          type="submit"
          className="c-btn"
          disabled={isPending || (Boolean(siteKey) && !turnstileToken)}
        >
          {isPending
            ? "送信中..."
            : siteKey && !turnstileToken
              ? "認証チェック中..."
              : "この内容で送信する"}
        </button>
      </div>
    </form>
  );
}
