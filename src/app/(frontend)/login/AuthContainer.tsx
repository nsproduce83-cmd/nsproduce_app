"use client";

import { useState } from "react";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

export default function AuthContainer() {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");

  return (
    <div className="p-auth__box">
      {/* トグルのようにスライドするタブバー */}
      <div
        className={`p-auth__tabs ${activeTab === "signup" ? "is-signup" : ""}`}
        role="tablist"
      >
        {/* スライドする白い背景ピル */}
        <span className="p-auth__tab-indicator" aria-hidden="true" />

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "login"}
          className={`p-auth__tab ${activeTab === "login" ? "is-active" : ""}`}
          onClick={() => setActiveTab("login")}
        >
          ログイン
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "signup"}
          className={`p-auth__tab ${activeTab === "signup" ? "is-active" : ""}`}
          onClick={() => setActiveTab("signup")}
        >
          新規会員登録
        </button>
      </div>

      {/* 選択中のフォームのみ表示 */}
      {activeTab === "login" ? <LoginForm /> : <SignupForm />}
    </div>
  );
}
