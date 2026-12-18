"use client";

import React, { useState } from "react";

type TabId = "overview" | "estimate" | "growth";

type Props = {
  unreadCount: number;
  estimateCompletes: number;
  growthLevel: number;
  overviewContent: React.ReactNode;
  estimateContent: React.ReactNode;
  growthContent: React.ReactNode;
};

export const AdminDashboardTabs: React.FC<Props> = ({
  unreadCount,
  estimateCompletes,
  growthLevel,
  overviewContent,
  estimateContent,
  growthContent,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const tabs: {
    id: TabId;
    label: string;
    badge?: string;
    isAlert?: boolean;
    icon: React.ReactNode;
  }[] = [
    {
      id: "overview",
      label: "アクセス・記事",
      badge: unreadCount > 0 ? `未対応 ${unreadCount}` : undefined,
      isAlert: unreadCount > 0,
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      ),
    },
    {
      id: "estimate",
      label: "お見積り分析",
      badge: `${estimateCompletes}件`,
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <line x1="8" y1="6" x2="16" y2="6" />
          <line x1="8" y1="11" x2="8.01" y2="11" />
          <line x1="12" y1="11" x2="12.01" y2="11" />
          <line x1="16" y1="11" x2="16.01" y2="11" />
          <line x1="8" y1="15" x2="8.01" y2="15" />
          <line x1="12" y1="15" x2="12.01" y2="15" />
          <line x1="16" y1="15" x2="16.01" y2="15" />
        </svg>
      ),
    },
    {
      id: "growth",
      label: "サイト育成",
      badge: `Lv.${growthLevel}`,
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 20h10" />
          <path d="M10 20c5.5-2.5.8-6.4 3-10" />
          <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
          <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="nsp-dash__tabs-wrap">
      <div
        className="nsp-dash__tabs"
        role="tablist"
        aria-label="ダッシュボード表示切り替え"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`nsp-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`nsp-tabpanel-${tab.id}`}
              className={`nsp-dash__tab ${isActive ? "is-active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="nsp-dash__tab-icon">{tab.icon}</span>
              <span className="nsp-dash__tab-label">{tab.label}</span>
              {tab.badge && (
                <span
                  className={`nsp-dash__tab-badge ${
                    tab.isAlert ? "is-alert" : ""
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id="nsp-tabpanel-overview"
        aria-labelledby="nsp-tab-overview"
        hidden={activeTab !== "overview"}
        className="nsp-dash__tabpanel"
      >
        {activeTab === "overview" && overviewContent}
      </div>

      <div
        role="tabpanel"
        id="nsp-tabpanel-estimate"
        aria-labelledby="nsp-tab-estimate"
        hidden={activeTab !== "estimate"}
        className="nsp-dash__tabpanel"
      >
        {activeTab === "estimate" && estimateContent}
      </div>

      <div
        role="tabpanel"
        id="nsp-tabpanel-growth"
        aria-labelledby="nsp-tab-growth"
        hidden={activeTab !== "growth"}
        className="nsp-dash__tabpanel"
      >
        {activeTab === "growth" && growthContent}
      </div>
    </div>
  );
};

export default AdminDashboardTabs;
