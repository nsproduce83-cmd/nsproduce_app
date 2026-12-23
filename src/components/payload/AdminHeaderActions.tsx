import React from "react";
import Link from "next/link";

export const AdminHeaderActions: React.FC = () => {
  return (
    <div className="nsp-admin-actions">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="nsp-admin-actions__btn nsp-admin-actions__btn--site"
        aria-label="サイトを見る"
        title="サイトを見る"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
        <span className="nsp-admin-actions__label">サイトを見る</span>
      </a>

      <Link
        href="/ns-console-4383/logout"
        className="nsp-admin-actions__btn nsp-admin-actions__btn--logout"
        aria-label="ログアウト"
        title="ログアウト"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        <span className="nsp-admin-actions__label">ログアウト</span>
      </Link>
    </div>
  );
};

export default AdminHeaderActions;
