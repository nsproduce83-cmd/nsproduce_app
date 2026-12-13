import type { MicroCMSImage, MicroCMSListContent } from "microcms-js-sdk";

export type WorkDetailItem = {
  fieldId: "detailItem";
  title?: string;
  body?: string;
};

export type Work = {
  title: string;
  body?: string;
  image?: MicroCMSImage;
  detail?: WorkDetailItem[];
  link?: string;
  category?: string[];
} & MicroCMSListContent;

export type Category = {
  name: string;
} & MicroCMSListContent;

export type News = {
  title: string;
  content?: string;
  category?: Category; // コンテンツ参照（単一）の場合。複数選択なら Category[]
  membersOnly?: boolean; // 会員限定フラグ（真偽値フィールドがある場合）
} & MicroCMSListContent;