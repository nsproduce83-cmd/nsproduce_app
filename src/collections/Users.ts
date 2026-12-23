import { APIError, type CollectionConfig } from "payload";
import {
  ADMIN_TURNSTILE_COOKIE,
  extractCookieValue,
  verifyTurnstilePassToken,
} from "../libs/adminTurnstile.ts";

export const Users: CollectionConfig = {
  slug: "users",
  labels: {
    singular: "管理者",
    plural: "管理者",
  },
  admin: {
    group: "管理・設定",
    useAsTitle: "email",
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000, // 5回失敗で15分間ロック
  },
  hooks: {
    beforeLogin: [
      ({ req }) => {
        if (!process.env.TURNSTILE_SECRET_KEY) {
          if (process.env.NODE_ENV === "production") {
            throw new APIError(
              "セキュリティ設定が未完了のためログインできません。",
              500
            );
          }
          return;
        }
        const cookieHeader = req.headers?.get("cookie");
        const token = extractCookieValue(cookieHeader, ADMIN_TURNSTILE_COOKIE);
        if (!verifyTurnstilePassToken(token)) {
          throw new APIError(
            "セキュリティ認証（Turnstile）を完了してからログインしてください。",
            403
          );
        }
      },
    ],
  },
  fields: [],
};
