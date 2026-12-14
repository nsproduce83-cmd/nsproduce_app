"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  validateStrictPassword,
  translateAuthError,
} from "@/app/(frontend)/login/validation";
import { deleteAccountAction } from "./actions";
import PushNotificationToggle from "@/components/PushNotificationToggle";

type Props = {
  email: string;
  createdAt: string;
};

export default function MypageClient({ email, createdAt }: Props) {
  const router = useRouter();

  // --- パスワード変更用ステート ---
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwErrors, setPwErrors] = useState<{
    password?: string;
    confirm?: string;
  }>({});
  const [isPwLoading, setIsPwLoading] = useState(false);
  const [pwMessage, setPwMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // --- アカウント退会用ステート ---
  const [isConfirmDelete, setIsConfirmDelete] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // パスワード変更送信
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);

    const nextErrors: { password?: string; confirm?: string } = {};
    const pwErr = validateStrictPassword(newPassword);
    if (pwErr) nextErrors.password = pwErr;

    if (newPassword !== confirmPassword) {
      nextErrors.confirm = "確認用パスワードが一致しません。";
    }

    setPwErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsPwLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      setPwMessage({
        type: "error",
        text: translateAuthError(error.message),
      });
    } else {
      setPwMessage({
        type: "success",
        text: "パスワードを変更しました。",
      });
      setNewPassword("");
      setConfirmPassword("");
    }
    setIsPwLoading(false);
  };

  // アカウント退会実行
  const handleDeleteAccount = async () => {
    setIsDeleteLoading(true);
    setDeleteError(null);

    const result = await deleteAccountAction();
    if (!result.success) {
      setDeleteError(result.message || "退会処理に失敗しました。");
      setIsDeleteLoading(false);
      return;
    }

    // ▼ ブラウザ側のセッションも明示的にクリアしてヘッダー・フッターを即座にLOGINへ戻す
    const supabase = createClient();
    await supabase.auth.signOut();

    router.push("/");
    router.refresh();
  };

  return (
    <div className="p-mypage__stack">
      {/* 1. アカウント情報カード */}
      <section className="p-mypage__card">
        <div className="p-mypage__card-head">
          <span className="p-mypage__card-en">ACCOUNT INFO</span>
          <h2 className="p-mypage__card-title">ご登録情報</h2>
        </div>

        <dl className="p-mypage__dl">
          <div className="p-mypage__dl-row">
            <dt className="p-mypage__dt">メールアドレス</dt>
            <dd className="p-mypage__dd">{email}</dd>
          </div>
          <div className="p-mypage__dl-row">
            <dt className="p-mypage__dt">会員登録日</dt>
            <dd className="p-mypage__dd">{createdAt}</dd>
          </div>
          <div className="p-mypage__dl-row">
            <dt className="p-mypage__dt">会員ステータス</dt>
            <dd className="p-mypage__dd">
              <span className="p-mypage__status-badge">承認済み会員</span>
            </dd>
          </div>
        </dl>
      </section>

      {/* 1.5 プッシュ通知設定カード */}
      <section className="p-mypage__card">
        <div className="p-mypage__card-head">
          <span className="p-mypage__card-en">NOTIFICATION</span>
          <h2 className="p-mypage__card-title">通知設定</h2>
        </div>
        <PushNotificationToggle variant="card" />
      </section>

      {/* 2. パスワード変更カード */}
      <section className="p-mypage__card">
        <div className="p-mypage__card-head">
          <span className="p-mypage__card-en">SECURITY</span>
          <h2 className="p-mypage__card-title">パスワードの変更</h2>
        </div>

        <form onSubmit={handlePasswordChange} className="p-auth__form" noValidate>
          <div className="p-auth__group">
            <label htmlFor="mypage-new-pw" className="p-auth__label">
              新しいパスワード
            </label>
            <input
              id="mypage-new-pw"
              type="password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (pwErrors.password) {
                  setPwErrors((p) => ({ ...p, password: undefined }));
                }
              }}
              placeholder="8文字以上（英大文字・小文字・数字・記号を含む）"
              className={`p-auth__input ${pwErrors.password ? "is-error" : ""}`}
            />
            <p className="p-auth__hint">
              ※8文字以上で、英大文字・英小文字・数字・記号をすべて含めてください
            </p>
            {pwErrors.password && (
              <p className="p-auth__field-error">{pwErrors.password}</p>
            )}
          </div>

          <div className="p-auth__group">
            <label htmlFor="mypage-confirm-pw" className="p-auth__label">
              新しいパスワード（確認用）
            </label>
            <input
              id="mypage-confirm-pw"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (pwErrors.confirm) {
                  setPwErrors((p) => ({ ...p, confirm: undefined }));
                }
              }}
              placeholder="もう一度同じパスワードを入力"
              className={`p-auth__input ${pwErrors.confirm ? "is-error" : ""}`}
            />
            {pwErrors.confirm && (
              <p className="p-auth__field-error">{pwErrors.confirm}</p>
            )}
          </div>

          <div className="p-mypage__btn-wrap">
            <button type="submit" className="c-btn" disabled={isPwLoading}>
              {isPwLoading ? "変更中..." : "パスワードを変更する"}
            </button>
          </div>

          {pwMessage && (
            <p className={`p-auth__message is-${pwMessage.type}`} role="alert">
              {pwMessage.text}
            </p>
          )}
        </form>
      </section>

      {/* 3. アカウント退会（削除）カード */}
      <section className="p-mypage__card is-danger">
        <div className="p-mypage__card-head">
          <span className="p-mypage__card-en">DELETE ACCOUNT</span>
          <h2 className="p-mypage__card-title">会員退会（アカウント削除）</h2>
        </div>

        <p className="p-mypage__danger-text">
          退会するとアカウント情報が削除され、会員限定の制作実績が閲覧できなくなります。この操作は取り消せません。
        </p>

        {!isConfirmDelete ? (
          <div className="p-mypage__btn-wrap">
            <button
              type="button"
              onClick={() => setIsConfirmDelete(true)}
              className="p-mypage__danger-btn"
            >
              退会手続きへ進む
            </button>
          </div>
        ) : (
          <div className="p-mypage__confirm-box">
            <p className="p-mypage__confirm-text">
              本当にアカウントを削除して退会しますか？
            </p>
            <div className="p-mypage__confirm-actions">
              <button
                type="button"
                onClick={() => setIsConfirmDelete(false)}
                disabled={isDeleteLoading}
                className="p-mypage__cancel-btn"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={isDeleteLoading}
                className="p-mypage__danger-btn is-solid"
              >
                {isDeleteLoading ? "削除処理中..." : "完全に退会する"}
              </button>
            </div>
          </div>
        )}

        {deleteError && (
          <p className="p-auth__message is-error" role="alert">
            {deleteError}
          </p>
        )}
      </section>
    </div>
  );
}
