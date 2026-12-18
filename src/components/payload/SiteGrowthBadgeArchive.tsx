"use client";

import React, { useMemo, useState } from "react";

export type GrowthBadgeCategory = "content" | "engagement" | "business";
export type GrowthBadgeRank = "bronze" | "silver" | "gold";

export type GrowthBadgeItem = {
  id: string;
  category: GrowthBadgeCategory;
  rank: GrowthBadgeRank;
  iconType:
    | "pen"
    | "doc"
    | "award"
    | "crown"
    | "calendar"
    | "eye"
    | "heart"
    | "share"
    | "calc"
    | "mail"
    | "bell"
    | "tree";
  label: string;
  description: string;
  current: number;
  target: number;
  unit: string;
  achieved: boolean;
};

type FilterKey = "all" | "achieved" | "locked" | GrowthBadgeCategory;

const RANK_LABELS: Record<GrowthBadgeRank, string> = {
  bronze: "BRONZE",
  silver: "SILVER",
  gold: "GOLD",
};

function BadgeIcon({ type }: { type: GrowthBadgeItem["iconType"] }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (type) {
    case "pen":
      return (
        <svg {...props}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    case "doc":
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
    case "award":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
    case "crown":
      return (
        <svg {...props}>
          <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <path d="m9 16 2 2 4-4" />
        </svg>
      );
    case "eye":
      return (
        <svg {...props}>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "heart":
      return (
        <svg {...props}>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      );
    case "share":
      return (
        <svg {...props}>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </svg>
      );
    case "calc":
      return (
        <svg {...props}>
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <line x1="8" y1="6" x2="16" y2="6" />
          <line x1="8" y1="11" x2="8.01" y2="11" />
          <line x1="12" y1="11" x2="12.01" y2="11" />
          <line x1="16" y1="11" x2="16.01" y2="11" />
          <line x1="8" y1="15" x2="16" y2="15" />
        </svg>
      );
    case "mail":
      return (
        <svg {...props}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case "bell":
      return (
        <svg {...props}>
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      );
    case "tree":
      return (
        <svg {...props}>
          <path d="M7 20h10" />
          <path d="M10 20c5.5-2.5.8-6.4 3-10" />
          <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
          <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
        </svg>
      );
  }
}

type Props = {
  badges: GrowthBadgeItem[];
};

export const SiteGrowthBadgeArchive: React.FC<Props> = ({ badges }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<FilterKey>("all");

  const achievedCount = useMemo(
    () => badges.filter((b) => b.achieved).length,
    [badges]
  );
  const completionPct =
    badges.length > 0 ? Math.round((achievedCount / badges.length) * 100) : 0;

  const filteredBadges = useMemo(() => {
    switch (filter) {
      case "achieved":
        return badges.filter((b) => b.achieved);
      case "locked":
        return badges.filter((b) => !b.achieved);
      case "content":
      case "engagement":
      case "business":
        return badges.filter((b) => b.category === filter);
      default:
        return badges;
    }
  }, [badges, filter]);

  const filterButtons: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "すべて", count: badges.length },
    { key: "achieved", label: "達成済み", count: achievedCount },
    { key: "locked", label: "未達成", count: badges.length - achievedCount },
    {
      key: "content",
      label: "コンテンツ",
      count: badges.filter((b) => b.category === "content").length,
    },
    {
      key: "engagement",
      label: "アクセス・反響",
      count: badges.filter((b) => b.category === "engagement").length,
    },
    {
      key: "business",
      label: "成果・ファン",
      count: badges.filter((b) => b.category === "business").length,
    },
  ];

  return (
    <div className={`nsp-archive ${isOpen ? "is-open" : ""}`}>
      <button
        type="button"
        className="nsp-archive__toggle"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <div className="nsp-archive__head">
          <div>
            <span className="nsp-growth__sub-label">BADGE ARCHIVE</span>
            <h4 className="nsp-archive__title">
              成長バッジコレクション（{achievedCount} / {badges.length} 達成）
            </h4>
          </div>
          <div className="nsp-archive__head-right">
            <div className="nsp-archive__rate">
              <span>コンプリート率</span>
              <strong>{completionPct}%</strong>
            </div>
            <span className="nsp-archive__chevron" aria-hidden="true">
              <span>{isOpen ? "閉じる" : "一覧を見る"}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </span>
          </div>
        </div>

        <div className="nsp-archive__bar" aria-hidden="true">
          <div
            className="nsp-archive__bar-fill"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </button>

      {isOpen && (
        <div className="nsp-archive__body">
          <div
            className="nsp-archive__filters"
            role="group"
            aria-label="バッジ絞り込み"
          >
            {filterButtons.map((btn) => (
              <button
                key={btn.key}
                type="button"
                className={`nsp-archive__filter ${
                  filter === btn.key ? "is-active" : ""
                }`}
                onClick={() => setFilter(btn.key)}
              >
                <span>{btn.label}</span>
                <span className="nsp-archive__filter-count">{btn.count}</span>
              </button>
            ))}
          </div>

          {filteredBadges.length > 0 ? (
            <ul className="nsp-archive__grid">
              {filteredBadges.map((b) => {
                const pct = Math.min(
                  100,
                  Math.round(
                    (Math.min(b.current, b.target) / Math.max(1, b.target)) *
                      100
                  )
                );
                return (
                  <li
                    key={b.id}
                    className={`nsp-archive__card is-${b.rank} ${
                      b.achieved ? "is-achieved" : "is-locked"
                    }`}
                  >
                    <div className="nsp-archive__card-top">
                      <span className={`nsp-archive__medal is-${b.rank}`}>
                        <BadgeIcon type={b.iconType} />
                      </span>
                      <span className={`nsp-archive__rank is-${b.rank}`}>
                        {RANK_LABELS[b.rank]}
                      </span>
                    </div>

                    <div className="nsp-archive__card-body">
                      <strong className="nsp-archive__card-name">
                        {b.label}
                      </strong>
                      <p className="nsp-archive__card-desc">{b.description}</p>
                    </div>

                    <div className="nsp-archive__card-foot">
                      <div className="nsp-archive__mini-bar" aria-hidden="true">
                        <div
                          className="nsp-archive__mini-bar-fill"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="nsp-archive__card-status">
                        {b.achieved
                          ? "✓ 達成済み"
                          : `${b.current.toLocaleString()} / ${b.target.toLocaleString()}${b.unit}`}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="nsp-dash__empty">
              この条件に該当するバッジはまだありません。
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default SiteGrowthBadgeArchive;
