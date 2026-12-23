"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  validateStrictPassword,
  translateAuthError,
} from "@/app/(frontend)/login/validation";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<{
    password?: string;
    confirm?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const nextErrors: { password?: string; confirm?: string } = {};
    const pwErr = validateStrictPassword(password);
    if (pwErr) nextErrors.password = pwErr;

    if (password !== confirmPassword) {
      nextErrors.confirm = "確認用パスワードが一致しません。";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setMessage({
        type: "error",
        text: translateAuthError(error.message),
      });
      setIsLoading(false);
    } else {
      setMessage({
        type: "success",
        text: "パスワードを更新しました。制作実績ページへ移動します...",
      });
      setTimeout(() => {
        router.push("/works");
        router.refresh();
      }, 1500);
    }
  };

  return (
    <main className="p-auth">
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
              PASSWORD
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">UPDATE PASSWORD</span>
            <h1 className="p-page-head__title">新しいパスワードの設定</h1>
          </div>
        </div>
      </div>

      <section className="p-auth__section">
        <div className="p-auth__inner">
          <div className="p-auth__card is-signup">
            <div className="p-auth__card-head">
              <span className="p-auth__card-en">NEW PASSWORD</span>
              <h2 className="p-auth__card-title">パスワードの更新</h2>
              <p className="p-auth__card-desc">
                新しく設定するパスワードを入力してください。
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-auth__form" noValidate>
              <div className="p-auth__group">
                <label htmlFor="new-password" className="p-auth__label">
                  新しいパスワード
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((p) => ({ ...p, password: undefined }));
                    }
                  }}
                  placeholder="8文字以上（英大文字・小文字・数字・記号を含む）"
                  className={`p-auth__input ${
                    errors.password ? "is-error" : ""
                  }`}
                />
                <p className="p-auth__hint">
                  ※8文字以上で、英大文字・英小文字・数字・記号をすべて含めてください
                </p>
                {errors.password && (
                  <p className="p-auth__field-error">{errors.password}</p>
                )}
              </div>

              <div className="p-auth__group">
                <label htmlFor="confirm-password" className="p-auth__label">
                  新しいパスワード（確認用）
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirm) {
                      setErrors((p) => ({ ...p, confirm: undefined }));
                    }
                  }}
                  placeholder="もう一度同じパスワードを入力"
                  className={`p-auth__input ${
                    errors.confirm ? "is-error" : ""
                  }`}
                />
                {errors.confirm && (
                  <p className="p-auth__field-error">{errors.confirm}</p>
                )}
              </div>

              <div className="p-auth__submit">
                <button type="submit" className="c-btn" disabled={isLoading}>
                  {isLoading ? "更新中..." : "パスワードを更新する"}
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
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
