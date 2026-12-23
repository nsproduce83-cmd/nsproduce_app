"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { createClient } from "@/utils/supabase/client";
import { validateEmail, translateAuthError } from "@/app/(frontend)/login/validation";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [errors, setErrors] = useState<{ email?: string; captcha?: string }>(
    {}
  );
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const turnstileRef = useRef<TurnstileInstance | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const nextErrors: { email?: string; captcha?: string } = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    if (!token) nextErrors.captcha = "認証チェックを完了してください。";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
        captchaToken: token,
      }
    );

    turnstileRef.current?.reset();
    setToken("");

    if (error) {
      setMessage({
        type: "error",
        text: translateAuthError(error.message),
      });
    } else {
      setEmail("");
      setMessage({
        type: "success",
        text: "パスワード再設定用のメールを送信しました。メール内のリンクから新しいパスワードを設定してください。",
      });
    }
    setIsLoading(false);
  };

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
              RESET
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">RESET PASSWORD</span>
            <h1 className="p-page-head__title">パスワードの再設定</h1>
          </div>
        </div>
      </div>

      <section className="p-auth__section">
        <div className="p-auth__inner">
          <div className="p-auth__card is-login">
            <div className="p-auth__card-head">
              <span className="p-auth__card-en">REQUEST LINK</span>
              <h2 className="p-auth__card-title">再設定用メールの送信</h2>
              <p className="p-auth__card-desc">
                ご登録済みのメールアドレスを入力してください。パスワード再設定用のURLをお送りします。
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-auth__form" noValidate>
              <div className="p-auth__group">
                <label htmlFor="reset-email" className="p-auth__label">
                  メールアドレス
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((p) => ({ ...p, email: undefined }));
                    }
                  }}
                  placeholder="example@email.com"
                  className={`p-auth__input ${errors.email ? "is-error" : ""}`}
                />
                {errors.email && (
                  <p className="p-auth__field-error">{errors.email}</p>
                )}
              </div>

              <div className="p-auth__turnstile">
                <Turnstile
                  ref={turnstileRef}
                  siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                  options={{
                        theme: "light",
                        language: "ja",
                    }}
                  onSuccess={(t) => {
                    setToken(t);
                    setErrors((p) => ({ ...p, captcha: undefined }));
                  }}
                  onExpire={() => {
                    setToken("");
                    turnstileRef.current?.reset();
                  }}
                  onError={() => setToken("")}
                />
                {errors.captcha && (
                  <p className="p-auth__field-error">{errors.captcha}</p>
                )}
              </div>

              <div className="p-auth__submit">
                <button
                  type="submit"
                  className="c-btn"
                  disabled={isLoading || !token} // ▼ !token を追加
                >
                  {isLoading
                    ? "送信中..."
                    : !token
                      ? "認証チェック中..."
                      : "再設定メールを送信する"}
                </button>
              </div>

              {message && (
                <p
                  className={`p-auth__message is-${message.type}`}
                  role="alert"
                >
                  {message.text}
                </p>
              )}

              <div className="p-auth__back">
                <Link href="/login" className="p-auth__text-link">
                  ← ログイン画面に戻る
                </Link>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
