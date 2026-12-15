"use client";

import React, { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { verifyAdminTurnstileAction } from "@/app/(payload)/actions/verifyAdminTurnstile";

export const AdminLoginTurnstile: React.FC = () => {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const [status, setStatus] = useState<"idle" | "verifying" | "verified" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!siteKey) {
    return null;
  }

  const handleSuccess = async (token: string) => {
    setStatus("verifying");
    setErrorMessage(null);
    const result = await verifyAdminTurnstileAction(token);
    if (result.success) {
      setStatus("verified");
    } else {
      setStatus("error");
      setErrorMessage(result.message || "認証に失敗しました。");
    }
  };

  return (
    <div className="nsp-admin-turnstile">
      <Turnstile
        siteKey={siteKey}
        onSuccess={handleSuccess}
        onExpire={() => {
          setStatus("idle");
          setErrorMessage("認証の有効期限が切れました。再度チェックしてください。");
        }}
        onError={() => {
          setStatus("error");
          setErrorMessage("セキュリティ認証の読み込みに失敗しました。");
        }}
        options={{ theme: "auto", language: "ja" }}
      />
      {status === "verifying" && (
        <p className="nsp-admin-turnstile__status">セキュリティ認証を確認中...</p>
      )}
      {status === "verified" && (
        <p className="nsp-admin-turnstile__status nsp-admin-turnstile__status--ok">
          ✓ セキュリティ認証が完了しました
        </p>
      )}
      {errorMessage && (
        <p className="nsp-admin-turnstile__status nsp-admin-turnstile__status--err">
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default AdminLoginTurnstile;
