const dotFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const jpFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

/** 日本時間（Asia/Tokyo）で YYYY.MM.DD 形式にフォーマット */
export function formatDateJST(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  // ja-JP は "YYYY/MM/DD" を返すため "." に置換
  return dotFormatter.format(d).replace(/\//g, ".");
}

/** 日本時間（Asia/Tokyo）で YYYY年M月D日 形式にフォーマット */
export function formatJapaneseDateJST(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  const parts = jpFormatter.formatToParts(d);
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  return `${year}年${month}月${day}日`;
}
