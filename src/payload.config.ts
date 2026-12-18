import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { ja } from "@payloadcms/translations/languages/ja";
import { en } from "@payloadcms/translations/languages/en";
import sharp from "sharp";

import { Users } from "./collections/Users.ts";
import { Media } from "./collections/Media.ts";
import { Categories } from "./collections/Categories.ts";
import { Works } from "./collections/Works.ts";
import { News } from "./collections/News.ts";
import { AllowedMembers } from "./collections/AllowedMembers.ts";
import { PushSubscriptions } from "./collections/PushSubscriptions.ts";
import { Inquiries } from "./collections/Inquiries.ts";
import { AnalyticsEvents } from "./collections/AnalyticsEvents.ts";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const hasS3Config = Boolean(
  process.env.S3_BUCKET &&
    process.env.S3_ENDPOINT &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY
);

export default buildConfig({
  routes: {
    admin: "/ns-console-4383",
  },
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: " | NSproduce 管理画面",
      manifest: "/admin-manifest.webmanifest",
      appleWebApp: {
        capable: true,
        statusBarStyle: "black-translucent",
        title: "NSP 管理",
      },
      icons: [
        {
          rel: "icon",
          type: "image/png",
          url: "/images/admin-favicon.png",
        },
        {
          rel: "apple-touch-icon",
          type: "image/png",
          url: "/icons/admin-icon-192x192.png",
        },
      ],
    },
    components: {
      graphics: {
        Logo: "./components/payload/AdminLogo.tsx#AdminLogo",
        Icon: "./components/payload/AdminIcon.tsx#AdminIcon",
      },
      actions: [
        "./components/payload/AdminHeaderActions.tsx#AdminHeaderActions",
      ],
      beforeNavLinks: [
        "./components/payload/AdminNavDashboardLink.tsx#AdminNavDashboardLink",
      ],
      beforeLogin: [
        "./components/payload/AdminLoginTurnstile.tsx#AdminLoginTurnstile",
      ],
      beforeDashboard: [
        "./components/payload/AdminDashboard.tsx#AdminDashboard",
      ],
    },
  },
  i18n: {
    fallbackLanguage: "ja",
    supportedLanguages: { ja, en },
    translations: {
      ja: {
        general: {
          untitled: "新規作成",
        },
      },
    },
  },
  collections: [
    Works,
    News,
    Categories,
    Media,
    Inquiries,
    AllowedMembers,
    PushSubscriptions,
    AnalyticsEvents,
    Users,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || "",
      max: 3,
      idleTimeoutMillis: 10000,
    },
  }),
  onInit: async (payload) => {
    try {
      const pool = (
        payload.db as {
          pool?: {
            query: (sql: string) => Promise<{ rows: { tablename: string }[] }>;
          };
        }
      ).pool;
      if (!pool) return;

      const { rows } = await pool.query(`
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public' AND rowsecurity = false
      `);

      for (const { tablename } of rows) {
        const escaped = tablename.replace(/"/g, '""');
        await pool.query(
          `ALTER TABLE public."${escaped}" ENABLE ROW LEVEL SECURITY`
        );
      }

      // お見積りシミュレーター用イベント種別を本番DBのenumにも自動補完
      const estimateEnumValues = [
        "estimate_start",
        "estimate_complete",
        "estimate_contact",
        "estimate_copy",
        "estimate_submit",
      ];
      for (const val of estimateEnumValues) {
        await pool.query(
          `ALTER TYPE public.enum_analytics_events_event_type ADD VALUE IF NOT EXISTS '${val}'`
        );
      }

      // プッシュ通知購読リストのデバイス・OS・ブラウザ列を本番DBにも自動補完
      const pushCols = ["device", "os", "browser"];
      for (const col of pushCols) {
        await pool.query(
          `ALTER TABLE public.push_subscriptions ADD COLUMN IF NOT EXISTS "${col}" varchar`
        );
      }

      // お知らせ記事のいいね数列を本番DB（本体＋バージョンテーブル）にも自動補完
      await pool.query(
        `ALTER TABLE public.news ADD COLUMN IF NOT EXISTS "likes" numeric DEFAULT 0`
      );
      await pool.query(
        `ALTER TABLE public._news_v ADD COLUMN IF NOT EXISTS "version_likes" numeric DEFAULT 0`
      );
    } catch (err) {
      payload.logger.warn(
        { err },
        "public スキーマの RLS 自動有効化をスキップしました"
      );
    }
  },
  sharp,
  plugins: [
    ...(hasS3Config
      ? [
          s3Storage({
            collections: {
              media: true,
            },
            bucket: process.env.S3_BUCKET!,
            config: {
              forcePathStyle: true,
              region: process.env.S3_REGION || "ap-northeast-1",
              endpoint: process.env.S3_ENDPOINT!,
              credentials: {
                accessKeyId: process.env.S3_ACCESS_KEY_ID!,
                secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
              },
            },
          }),
        ]
      : []),
  ],
});
