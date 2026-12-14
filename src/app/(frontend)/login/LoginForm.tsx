"use client";

import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { createClient } from "@/utils/supabase/client";
import { validateEmail, type FieldErrors } from "./validation";
import Link from "next/link";

/* type Props = {
  isMobileActive: boolean;
}; */

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isTimeout = searchParams.get("timeout") === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const nextErrors: FieldErrors = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    if (!password) nextErrors.password = "パスワードを入力してください。";
    if (!token) nextErrors.captcha = "認証チェックを完了してください。";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
      options: { captchaToken: token },
    });

    turnstileRef.current?.reset();
    setToken("");

    if (error) {
      setMessage("メールアドレスまたはパスワードが正しくありません。");
    } else {
      router.push("/works");
      router.refresh();
    }
    setIsLoading(false);
  };

  return (
    <div className="p-auth__card is-login">
      <div className="p-auth__card-head">
        <span className="p-auth__card-en">LOGIN</span>
        <h2 className="p-auth__card-title">すでに会員の方</h2>
        <p className="p-auth__card-desc">
          登録済みのメールアドレスとパスワードでログインしてください。
        </p>
      </div>

      {isTimeout && !message && (
        <p className="p-auth__message is-error" role="status" style={{ marginBottom: "20px" }}>
          一定時間操作が行われなかったため、安全のため自動ログアウトしました。再度ログインしてください。
        </p>
      )}

      <form onSubmit={handleSubmit} className="p-auth__form" noValidate>
        <div className="p-auth__group">
          <label htmlFor="login-email" className="p-auth__label">
            メールアドレス
          </label>
          <input
            id="login-email"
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
          <div className="p-auth__label-row">
            <label htmlFor="login-password" className="p-auth__label">
              パスワード
            </label>
          </div>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) {
                setErrors((p) => ({ ...p, password: undefined }));
              }
            }}
            placeholder="パスワードを入力"
            className={`p-auth__input ${errors.password ? "is-error" : ""}`}
          />
          {errors.password && (
            <p className="p-auth__field-error">{errors.password}</p>
          )}
          <Link href="/reset-password" className="p-auth__forgot-link">
            パスワードをお忘れですか？
          </Link>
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
              turnstileRef.current?.reset(); // ▼ 期限切れ時に自動で再認証させる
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
            className="c-btn c-btn--outline"
            disabled={isLoading || !token} // ▼ !token を追加
          >
            {isLoading
              ? "処理中..."
              : !token
                ? "認証チェック中..."
                : "ログインする"}
          </button>
        </div>

        {message && (
          <p className="p-auth__message is-error" role="alert">
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
