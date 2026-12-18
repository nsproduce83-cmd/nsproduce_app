import React from "react";
import { SiteGrowthShare } from "./SiteGrowthShare";
import {
  SiteGrowthBadgeArchive,
  type GrowthBadgeItem,
} from "./SiteGrowthBadgeArchive";

type SiteGrowthBoardProps = {
  publishedCount: number;
  activeCycleCount: number;
  totalPv: number;
  totalShares: number;
  totalLikes: number;
  totalInquiries: number;
  totalEstimateCompletes: number;
  totalPushSubs: number;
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

export const SiteGrowthBoard: React.FC<SiteGrowthBoardProps> = ({
  publishedCount,
  activeCycleCount,
  totalPv,
  totalShares,
  totalLikes,
  totalInquiries,
  totalEstimateCompletes,
  totalPushSubs,
  monthlyUpdates,
  daysSinceLastUpdate,
}) => {
  const condition = getPlantCondition(daysSinceLastUpdate);
  const isWithered = condition === "withered";

  // 枯れている場合は 0pt・Lv.1 にリセット（次に記事を公開すると今期の育成として 1 から再スタート）
  const exp = isWithered
    ? 0
    : activeCycleCount * 10 +
      totalPv * 1 +
      totalShares * 10 +
      totalLikes * 10 +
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

  const badges: GrowthBadgeItem[] = [
    // --- コンテンツ発信 ---
    {
      id: "first-post",
      category: "content",
      rank: "bronze",
      iconType: "pen",
      label: "初投稿",
      description: "最初の公開記事を1本投稿する",
      current: publishedCount,
      target: 1,
      unit: "本",
      achieved: publishedCount >= 1,
    },
    {
      id: "five-posts",
      category: "content",
      rank: "bronze",
      iconType: "doc",
      label: "5記事達成",
      description: "累計5本のコンテンツを公開する",
      current: publishedCount,
      target: 5,
      unit: "本",
      achieved: publishedCount >= 5,
    },
    {
      id: "ten-posts",
      category: "content",
      rank: "silver",
      iconType: "award",
      label: "10記事達成",
      description: "累計10本のコンテンツを公開する",
      current: publishedCount,
      target: 10,
      unit: "本",
      achieved: publishedCount >= 10,
    },
    {
      id: "thirty-posts",
      category: "content",
      rank: "gold",
      iconType: "crown",
      label: "30記事マスター",
      description: "累計30本のコンテンツを積み上げる",
      current: publishedCount,
      target: 30,
      unit: "本",
      achieved: publishedCount >= 30,
    },
    {
      id: "monthly-goal",
      category: "content",
      rank: "silver",
      iconType: "calendar",
      label: "今月の目標達成",
      description: `今月の更新目標（${monthlyGoal}記事）をクリアする`,
      current: monthlyUpdates,
      target: monthlyGoal,
      unit: "本",
      achieved: monthlyUpdates >= monthlyGoal,
    },

    // --- アクセス・反響 ---
    {
      id: "pv-100",
      category: "engagement",
      rank: "bronze",
      iconType: "eye",
      label: "100 PV突破",
      description: "累計ページ閲覧数 100 PV を達成する",
      current: totalPv,
      target: 100,
      unit: "PV",
      achieved: totalPv >= 100,
    },
    {
      id: "pv-500",
      category: "engagement",
      rank: "silver",
      iconType: "eye",
      label: "500 PV突破",
      description: "累計ページ閲覧数 500 PV を達成する",
      current: totalPv,
      target: 500,
      unit: "PV",
      achieved: totalPv >= 500,
    },
    {
      id: "pv-1000",
      category: "engagement",
      rank: "gold",
      iconType: "crown",
      label: "1,000 PV達成",
      description: "累計ページ閲覧数 1,000 PV を達成する",
      current: totalPv,
      target: 1000,
      unit: "PV",
      achieved: totalPv >= 1000,
    },
    {
      id: "first-like",
      category: "engagement",
      rank: "bronze",
      iconType: "heart",
      label: "初いいね獲得",
      description: "お知らせ記事で初めていいねをもらう",
      current: totalLikes,
      target: 1,
      unit: "回",
      achieved: totalLikes >= 1,
    },
    {
      id: "ten-likes",
      category: "engagement",
      rank: "silver",
      iconType: "heart",
      label: "いいね10達成",
      description: "お知らせ記事の累計いいね 10回を達成する",
      current: totalLikes,
      target: 10,
      unit: "回",
      achieved: totalLikes >= 10,
    },
    {
      id: "first-share",
      category: "engagement",
      rank: "bronze",
      iconType: "share",
      label: "初シェア獲得",
      description: "SNSシェアまたはURLコピーを1回獲得する",
      current: totalShares,
      target: 1,
      unit: "回",
      achieved: totalShares >= 1,
    },
    {
      id: "ten-shares",
      category: "engagement",
      rank: "silver",
      iconType: "share",
      label: "拡散クリエイター",
      description: "SNSシェア・URLコピー累計10回を達成する",
      current: totalShares,
      target: 10,
      unit: "回",
      achieved: totalShares >= 10,
    },

    // --- 成果・ファン ---
    {
      id: "first-estimate",
      category: "business",
      rank: "bronze",
      iconType: "calc",
      label: "初見積り完了",
      description: "お見積りシミュレーターを最後まで1回完了してもらう",
      current: totalEstimateCompletes,
      target: 1,
      unit: "件",
      achieved: totalEstimateCompletes >= 1,
    },
    {
      id: "ten-estimates",
      category: "business",
      rank: "silver",
      iconType: "calc",
      label: "見積り10件突破",
      description: "お見積りシミュレーター完了を累計10件達成する",
      current: totalEstimateCompletes,
      target: 10,
      unit: "件",
      achieved: totalEstimateCompletes >= 10,
    },
    {
      id: "first-inquiry",
      category: "business",
      rank: "bronze",
      iconType: "mail",
      label: "初お問い合わせ",
      description: "Webサイトから初めてお問い合わせを受信する",
      current: totalInquiries,
      target: 1,
      unit: "件",
      achieved: totalInquiries >= 1,
    },
    {
      id: "five-inquiries",
      category: "business",
      rank: "silver",
      iconType: "mail",
      label: "信頼の窓口",
      description: "累計5件のお問い合わせを受信する",
      current: totalInquiries,
      target: 5,
      unit: "件",
      achieved: totalInquiries >= 5,
    },
    {
      id: "first-push",
      category: "business",
      rank: "bronze",
      iconType: "bell",
      label: "初ファン獲得",
      description: "プッシュ通知の購読端末を1台以上獲得する",
      current: totalPushSubs,
      target: 1,
      unit: "端末",
      achieved: totalPushSubs >= 1,
    },
    {
      id: "max-level",
      category: "business",
      rank: "gold",
      iconType: "tree",
      label: "実り・大樹到達",
      description: "サイト育成ステージ最高位の Lv.5 に到達する",
      current: stage.level,
      target: 5,
      unit: "Lv",
      achieved: stage.level >= 5,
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
                : `次のステージまであと ${remainingExp} pt（記事公開 +10pt / いいね +10pt / シェア +10pt）`}
            </p>
            <p className="nsp-growth__cheer">{cheerMessage}</p>
          </div>
        </div>

        {/* 右：今月の更新目標 ＋ 育成サマリー */}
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

          <div className="nsp-growth__quick-stats">
            <div className="nsp-growth__stat-pill">
              <span>公開記事</span>
              <strong>{publishedCount}</strong>
            </div>
            <div className="nsp-growth__stat-pill">
              <span>累計いいね</span>
              <strong>{totalLikes}</strong>
            </div>
            <div className="nsp-growth__stat-pill">
              <span>見積り完了</span>
              <strong>{totalEstimateCompletes}</strong>
            </div>
            <div className="nsp-growth__stat-pill">
              <span>通知購読</span>
              <strong>{totalPushSubs}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 成長バッジアーカイブ（コレクション図鑑） */}
      <SiteGrowthBadgeArchive badges={badges} />
    </div>
  );
};

export default SiteGrowthBoard;
