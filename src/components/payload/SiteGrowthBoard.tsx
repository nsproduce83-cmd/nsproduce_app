import React from "react";
import { SiteGrowthShare } from "./SiteGrowthShare";

type SiteGrowthBoardProps = {
  publishedCount: number;
  activeCycleCount: number;
  totalPv: number;
  totalShares: number;
  totalInquiries: number;
  monthlyUpdates: number;
  daysSinceLastUpdate: number | null;
};

type PlantCondition = "healthy" | "thirsty" | "wilting" | "withered";

function getPlantCondition(daysSinceLastUpdate: number | null): PlantCondition {
  if (daysSinceLastUpdate === null) return "healthy";
  if (daysSinceLastUpdate >= 30) return "withered";
  if (daysSinceLastUpdate >= 21) return "wilting";
  if (daysSinceLastUpdate >= 7) return "thirsty";
  return "healthy";
}

type Stage = {
  level: number;
  name: string;
  minExp: number;
  nextExp: number | null;
};

const STAGES: Stage[] = [
  { level: 1, name: "種まき・双葉期", minExp: 0, nextExp: 100 },
  { level: 2, name: "若葉期", minExp: 100, nextExp: 250 },
  { level: 3, name: "成長期", minExp: 250, nextExp: 500 },
  { level: 4, name: "開花期", minExp: 500, nextExp: 900 },
  { level: 5, name: "実り・大樹期", minExp: 900, nextExp: null },
];

function getStage(exp: number): Stage {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (exp >= STAGES[i].minExp) return STAGES[i];
  }
  return STAGES[0];
}

function GrowthPlantSvg({
  level,
  condition,
}: {
  level: number;
  condition: PlantCondition;
}) {
  if (condition === "withered") {
    return (
      <svg
        viewBox="0 0 120 120"
        className="nsp-growth__svg"
        role="img"
        aria-label="枯れてしまったサイト"
      >
        <circle cx="60" cy="60" r="52" fill="rgba(148, 163, 184, 0.14)" />
        {/* 乾いた土台 */}
        <ellipse cx="60" cy="98" rx="34" ry="7" fill="#cbd5e1" />
        <ellipse cx="60" cy="96" rx="22" ry="4" fill="#94a3b8" opacity="0.5" />
        {/* 枯れ木 */}
        <path
          d="M60 95 C60 76, 57 62, 62 46 M59 72 L44 60 M60 62 L76 52 M49 64 L44 54"
          stroke="#78716c"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />
        {/* 落ち葉 */}
        <path
          d="M36 94 C40 90, 46 91, 47 95 C43 97, 38 97, 36 94 Z"
          fill="#a8a29e"
        />
        <path
          d="M74 93 C78 89, 84 90, 85 94 C81 96, 76 96, 74 93 Z"
          fill="#a8a29e"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      className={`nsp-growth__svg is-${condition}`}
      role="img"
      aria-label={`サイト成長ステージ Lv.${level}`}
    >
      {/* 背景のやわらかいオーラ */}
      <circle cx="60" cy="60" r="52" fill="rgba(56, 163, 232, 0.1)" />
      <circle cx="60" cy="60" r="38" fill="rgba(56, 163, 232, 0.08)" />

      {/* 土台 */}
      <ellipse cx="60" cy="98" rx="34" ry="7" fill="#bce0fa" />
      <ellipse cx="60" cy="96" rx="24" ry="4.5" fill="#659ec7" opacity="0.45" />

      {level === 1 && (
        <g>
          {/* 双葉 */}
          <path
            d="M60 95 C60 80, 60 72, 60 66"
            stroke="#16a34a"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M60 70 C48 66, 40 56, 44 48 C52 48, 58 56, 60 70 Z"
            fill="#22c55e"
          />
          <path
            d="M60 70 C72 66, 80 56, 76 48 C68 48, 62 56, 60 70 Z"
            fill="#38a3e8"
          />
        </g>
      )}

      {level === 2 && (
        <g>
          {/* 若葉が伸びる */}
          <path
            d="M60 95 C60 74, 59 58, 60 44"
            stroke="#15803d"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M60 74 C44 70, 36 60, 42 52 C51 52, 57 61, 60 74 Z"
            fill="#22c55e"
          />
          <path
            d="M60 66 C76 62, 84 52, 78 44 C69 44, 63 53, 60 66 Z"
            fill="#38a3e8"
          />
          <path
            d="M60 46 C50 38, 48 26, 60 22 C72 26, 70 38, 60 46 Z"
            fill="#4ade80"
          />
        </g>
      )}

      {level === 3 && (
        <g>
          {/* 若木 */}
          <path
            d="M60 95 L60 54 M60 72 L46 60 M60 66 L74 54"
            stroke="#0f2d4a"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="44" cy="54" r="16" fill="#22c55e" opacity="0.9" />
          <circle cx="76" cy="52" r="16" fill="#38a3e8" opacity="0.9" />
          <circle cx="60" cy="38" r="20" fill="#16a34a" />
          <circle cx="54" cy="33" r="6" fill="#86efac" opacity="0.55" />
        </g>
      )}

      {level === 4 && (
        <g>
          {/* 開花する木 */}
          <path
            d="M60 96 L60 52 M60 72 L43 58 M60 66 L77 52"
            stroke="#0f2d4a"
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="42" cy="54" r="18" fill="#22c55e" />
          <circle cx="78" cy="52" r="18" fill="#38a3e8" />
          <circle cx="60" cy="36" r="22" fill="#16a34a" />
          {/* 花 */}
          <circle cx="46" cy="48" r="5" fill="#e838ad" />
          <circle cx="46" cy="48" r="2" fill="#ffffff" />
          <circle cx="68" cy="32" r="5.5" fill="#e838ad" />
          <circle cx="68" cy="32" r="2" fill="#ffffff" />
          <circle cx="76" cy="54" r="4.5" fill="#ff8e53" />
          <circle cx="76" cy="54" r="1.8" fill="#ffffff" />
          <circle cx="54" cy="28" r="4" fill="#fde047" />
        </g>
      )}

      {level >= 5 && (
        <g>
          {/* 実り・大樹 */}
          <path
            d="M60 96 L60 48 M60 74 L38 56 M60 68 L82 52 M60 58 L46 42"
            stroke="#0f2d4a"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="38" cy="54" r="19" fill="#16a34a" />
          <circle cx="82" cy="52" r="19" fill="#38a3e8" />
          <circle cx="60" cy="34" r="24" fill="#22c55e" />
          <circle cx="46" cy="36" r="15" fill="#15803d" opacity="0.8" />
          <circle cx="74" cy="36" r="15" fill="#218cd2" opacity="0.85" />
          {/* 実・きらめき */}
          <circle cx="42" cy="52" r="5" fill="#ff8e53" />
          <circle cx="64" cy="28" r="5.5" fill="#e838ad" />
          <circle cx="78" cy="48" r="5" fill="#fde047" />
          <circle cx="54" cy="44" r="4.5" fill="#ff8e53" />
          <path d="M24 26 L26 20 L28 26 L34 28 L28 30 L26 36 L24 30 L18 28 Z" fill="#38a3e8" />
          <path d="M94 22 L95.5 18 L97 22 L101 23.5 L97 25 L95.5 29 L94 25 L90 23.5 Z" fill="#e838ad" />
        </g>
      )}
    </svg>
  );
}

function BadgeLineIcon({ type }: { type: string }) {
  const props = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (type) {
    case "first-post":
      return (
        <svg {...props}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    case "five-posts":
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
    case "ten-posts":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
    case "pv-100":
      return (
        <svg {...props}>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "first-share":
      return (
        <svg {...props}>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
  }
}

export const SiteGrowthBoard: React.FC<SiteGrowthBoardProps> = ({
  publishedCount,
  activeCycleCount,
  totalPv,
  totalShares,
  totalInquiries,
  monthlyUpdates,
  daysSinceLastUpdate,
}) => {
  const condition = getPlantCondition(daysSinceLastUpdate);
  const isWithered = condition === "withered";

  // 枯れている場合は 0pt・Lv.1 にリセット（次に記事を公開すると今期の育成として 1 から再スタート）
  const exp = isWithered
    ? 0
    : activeCycleCount * 30 +
      totalPv * 1 +
      totalShares * 10 +
      totalInquiries * 25;
  const stage = isWithered ? STAGES[0] : getStage(exp);
  const displayStageName = isWithered ? "枯れてしまいました…" : stage.name;
  const daysLeftBeforeWither =
    daysSinceLastUpdate !== null ? Math.max(0, 30 - daysSinceLastUpdate) : 30;

  const progressPct = isWithered
    ? 0
    : stage.nextExp === null
      ? 100
      : Math.min(
          100,
          Math.round(
            ((exp - stage.minExp) / (stage.nextExp - stage.minExp)) * 100
          )
        );
  const remainingExp =
    stage.nextExp === null ? 0 : Math.max(0, stage.nextExp - exp);

  const conditionMeta: Record<
    PlantCondition,
    { label: string; className: string }
  > = {
    healthy: { label: "元気", className: "is-healthy" },
    thirsty: {
      label: `お水ほしい（残り${daysLeftBeforeWither}日）`,
      className: "is-thirsty",
    },
    wilting: {
      label: `ピンチ！あと${daysLeftBeforeWither}日で枯れます`,
      className: "is-wilting",
    },
    withered: { label: "枯れました（1からやり直し）", className: "is-withered" },
  };

  const monthlyGoal = 4;
  const monthlyPct = Math.min(
    100,
    Math.round((monthlyUpdates / monthlyGoal) * 100)
  );

  const badges = [
    {
      iconType: "first-post",
      label: "初投稿",
      hint: publishedCount >= 1 ? "達成済み" : "記事 1本公開",
      achieved: publishedCount >= 1,
    },
    {
      iconType: "five-posts",
      label: "5記事達成",
      hint:
        publishedCount >= 5
          ? "達成済み"
          : `あと ${5 - publishedCount}本`,
      achieved: publishedCount >= 5,
    },
    {
      iconType: "ten-posts",
      label: "10記事達成",
      hint:
        publishedCount >= 10
          ? "達成済み"
          : `あと ${10 - publishedCount}本`,
      achieved: publishedCount >= 10,
    },
    {
      iconType: "pv-100",
      label: "100 PV突破",
      hint: totalPv >= 100 ? "達成済み" : `あと ${100 - totalPv} PV`,
      achieved: totalPv >= 100,
    },
    {
      iconType: "first-share",
      label: "初シェア獲得",
      hint: totalShares >= 1 ? "達成済み" : "SNSシェア 1回",
      achieved: totalShares >= 1,
    },
    {
      iconType: "first-inquiry",
      label: "初お問い合わせ",
      hint: totalInquiries >= 1 ? "達成済み" : "問い合わせ 1件",
      achieved: totalInquiries >= 1,
    },
  ];
  const achievedCount = badges.filter((b) => b.achieved).length;

  const cheerMessage = (() => {
    if (daysSinceLastUpdate === null) {
      return "最初の記事を公開して、ホームページ育成をスタートしましょう！";
    }
    if (isWithered) {
      return "30日以上更新がなかったため枯れてしまいました…。新しい記事を1本公開して、1から育て直しましょう！";
    }
    if (condition === "wilting") {
      return `前回の更新から ${daysSinceLastUpdate} 日経過！あと ${daysLeftBeforeWither} 日更新がないと枯れて Lv.1 に戻ってしまいます。`;
    }
    if (condition === "thirsty") {
      return `前回の更新から ${daysSinceLastUpdate} 日経ちました。そろそろお水（新しい記事）をあげてみませんか？`;
    }
    return "直近 7 日以内に更新されています！元気にすくすく育っています。";
  })();

  return (
    <div className={`nsp-growth is-${condition}`}>
      <div className="nsp-growth__top">
        <div className="nsp-growth__title-group">
          <span className="nsp-growth__eyebrow">SITE GROWTH</span>
          <h3 className="nsp-growth__heading">ホームページ育成ステータス</h3>
        </div>
        <SiteGrowthShare
          level={stage.level}
          stageName={displayStageName}
          publishedCount={publishedCount}
          monthlyUpdates={monthlyUpdates}
          achievedBadges={achievedCount}
          totalBadges={badges.length}
        />
      </div>

      <div className="nsp-growth__body">
        {/* 左：成長イラスト ＋ レベルバー */}
        <div className="nsp-growth__stage">
          <div className="nsp-growth__visual">
            <GrowthPlantSvg level={stage.level} condition={condition} />
          </div>
          <div className="nsp-growth__stage-info">
            <div className="nsp-growth__level-row">
              <span className="nsp-growth__level-badge">Lv.{stage.level}</span>
              <strong className="nsp-growth__stage-name">
                {displayStageName}
              </strong>
              <span
                className={`nsp-growth__health ${conditionMeta[condition].className}`}
              >
                {conditionMeta[condition].label}
              </span>
              <span className="nsp-growth__exp">{exp.toLocaleString()} pt</span>
            </div>

            <div className="nsp-growth__progress-track" aria-hidden="true">
              <div
                className="nsp-growth__progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <p className="nsp-growth__next">
              {stage.nextExp === null
                ? "最高ステージ到達！これからもサイトを育て続けましょう。"
                : `次のステージまであと ${remainingExp} pt（記事公開 +30pt / シェア +10pt）`}
            </p>
            <p className="nsp-growth__cheer">{cheerMessage}</p>
          </div>
        </div>

        {/* 右：今月の更新目標 ＋ 成長バッジコレクション */}
        <div className="nsp-growth__activity">
          <div className="nsp-growth__mission">
            <div className="nsp-growth__mission-head">
              <span className="nsp-growth__sub-label">今月の更新目標</span>
              <span className="nsp-growth__monthly">
                <strong>{monthlyUpdates}</strong> / {monthlyGoal} 記事
              </span>
            </div>
            <div className="nsp-growth__mission-track" aria-hidden="true">
              <div
                className="nsp-growth__mission-fill"
                style={{ width: `${monthlyPct}%` }}
              />
            </div>
          </div>

          <div className="nsp-growth__badges">
            <span className="nsp-growth__sub-label">
              成長バッジコレクション（{achievedCount} / {badges.length} 達成）
            </span>
            <ul className="nsp-growth__badge-grid">
              {badges.map((b) => (
                <li
                  key={b.label}
                  className={`nsp-growth__badge-card ${
                    b.achieved ? "is-achieved" : ""
                  }`}
                >
                  <span className="nsp-growth__badge-icon">
                    <BadgeLineIcon type={b.iconType} />
                  </span>
                  <div className="nsp-growth__badge-text">
                    <span className="nsp-growth__badge-name">{b.label}</span>
                    <span className="nsp-growth__badge-hint">{b.hint}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteGrowthBoard;
