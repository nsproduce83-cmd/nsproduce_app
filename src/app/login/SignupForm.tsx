"use client";

import { useState } from "react";
import Link from "next/link";
import { Turnstile } from "@marsidev/react-turnstile";
import { createClient } from "@/utils/supabase/client";
import { checkAllowedEmail } from "./actions";
import {
  validateEmail,
  validateStrictPassword,
  translateAuthError,
  type FieldErrors,
} from "./validation";

export default function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [token, setToken] = useState("");
  const [widgetKey, setWidgetKey] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false); // ▼ 登録完了画面の切り替え用
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const resetCaptcha = () => {
    setToken("");
    setWidgetKey((prev) => prev + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const nextErrors: FieldErrors = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;

    const pwErr = validateStrictPassword(password);
    if (pwErr) nextErrors.password = pwErr;

    if (!agreed) {
      nextErrors.privacy = "プライバシーポリシーへの同意が必要です。";
    }
    if (!token) {
      nextErrors.captcha = "認証チェックを完了してください。";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsLoading(true);

    // 1. 事前承認リストに登録されているメールアドレスか照合
    const isAllowed = await checkAllowedEmail(email);
    if (!isAllowed) {
      resetCaptcha();
      setIsLoading(false);
      setErrors({
        email: "このメールアドレスは事前承認リストに登録されていません。",
      });
      setMessage({
        type: "error",
        text: "制作実績の閲覧は事前承認制となっております。閲覧をご希望の方は、お問い合わせフォームよりご連絡ください。",
      });
      return;
    }

    // 2. 承認済みであれば Supabase で会員登録を実行
    const supabase = createClient();
    await supabase.auth.signOut({ scope: "local" });
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/works`,
        captchaToken: token,
      },
    });

    resetCaptcha();

    if (error) {
      setMessage({
        type: "error",
        text: translateAuthError(error.message),
      });
    } else if (data.user && data.user.identities && data.user.identities.length === 0) {
      // ▼ すでに本登録済みのメールアドレスだった場合の案内
      setMessage({
        type: "error",
        text: "このメールアドレスはすでに会員登録されています。ログイン画面よりログインしてください。",
      });
    } else {
      setIsCompleted(true);
    }
    setIsLoading(false);
  };

  // ▼ 登録メール送信完了時の表示
  if (isCompleted) {
    return (
      <div className="p-auth__card is-signup">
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
          <h2 className="p-contact__thanks-title">確認メールを送信しました</h2>
          <p className="p-contact__thanks-text">
            <strong>{email}</strong> 宛に認証メールをお送りいたしました。
            <br />
            メール内の認証ボタンをクリックして、本登録を完了してください。
          </p>
          <div className="p-contact__thanks-btn">
            <Link href="/" className="c-btn">
              トップページへ戻る
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-auth__card is-signup">
      <div className="p-auth__card-head">
        <span className="p-auth__card-en">SIGN UP</span>
        <h2 className="p-auth__card-title">事前承認済みの方の会員登録</h2>
        <p className="p-auth__card-desc">
          事前に閲覧承認を受けたメールアドレスで登録できます。未申請の方は
          <Link href="/contact" className="p-auth__text-link">
            お問い合わせ
          </Link>
          よりご連絡ください。
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-auth__form" noValidate>
        <div className="p-auth__group">
          <label htmlFor="signup-email" className="p-auth__label">
            承認済みメールアドレス
          </label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder="example@email.com"
            className={`p-auth__input ${errors.email ? "is-error" : ""}`}
          />
          {errors.email && (
            <p className="p-auth__field-error">{errors.email}</p>
          )}
        </div>

        <div className="p-auth__group">
          <label htmlFor="signup-password" className="p-auth__label">
            パスワード
          </label>
          <input
            id="signup-password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) {
                setErrors((p) => ({ ...p, password: undefined }));
              }
            }}
            placeholder="8文字以上（英大文字・小文字・数字・記号を含む）"
            className={`p-auth__input ${errors.password ? "is-error" : ""}`}
          />
          <p className="p-auth__hint">
            ※8文字以上で、英大文字・英小文字・数字・記号をすべて含めてください
          </p>
          {errors.password && (
            <p className="p-auth__field-error">{errors.password}</p>
          )}
        </div>

        {/* プライバシーポリシー同意チェックボックス */}
        <div className="p-auth__group">
          <label className="p-auth__checkbox-label">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                if (errors.privacy) {
                  setErrors((p) => ({ ...p, privacy: undefined }));
                }
              }}
              className="p-auth__checkbox"
            />
            <span>
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="p-auth__text-link"
              >
                プライバシーポリシー
              </Link>
              に同意する
            </span>
          </label>
          {errors.privacy && (
            <p className="p-auth__field-error">{errors.privacy}</p>
          )}
        </div>

        <div className="p-auth__turnstile">
          <Turnstile
            key={widgetKey}
            siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
            options={{
              theme: "light",
              language: "ja",
            }}
            onSuccess={(t) => {
              setToken(t);
              setErrors((p) => ({ ...p, captcha: undefined }));
            }}
            onExpire={resetCaptcha}
            onError={resetCaptcha}
          />
          {errors.captcha && (
            <p className="p-auth__field-error">{errors.captcha}</p>
          )}
        </div>

        <div className="p-auth__submit">
          <button
            type="submit"
            className="c-btn"
            disabled={isLoading || !token}
          >
            {isLoading
              ? "照合・登録中..."
              : !token
                ? "認証チェック中..."
                : "新規会員登録する"}
          </button>
        </div>

        {message && (
          <p className={`p-auth__message is-${message.type}`} role="alert">
            {message.text}
          </p>
        )}
      </form>
    </div>
  );
}
