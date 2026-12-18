"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const DASHBOARD_PATH = "/ns-console-4383";

export const AdminNavDashboardLink: React.FC = () => {
  const pathname = usePathname();
  const isActive =
    pathname === DASHBOARD_PATH || pathname === `${DASHBOARD_PATH}/`;

  return (
    <div className="nsp-nav-top">
      <Link
        href={DASHBOARD_PATH}
        className={`nav__link nsp-nav-top__link ${isActive ? "active" : ""}`}
        aria-current={isActive ? "page" : undefined}
      >
        <span className="nsp-nav-top__icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="7" height="9" rx="1.5" />
            <rect x="14" y="3" width="7" height="5" rx="1.5" />
            <rect x="14" y="12" width="7" height="9" rx="1.5" />
            <rect x="3" y="16" width="7" height="5" rx="1.5" />
          </svg>
        </span>
        <span className="nav__link-label">ダッシュボード</span>
      </Link>
    </div>
  );
};

export default AdminNavDashboardLink;
