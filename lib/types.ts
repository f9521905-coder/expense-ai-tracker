export type ExpenseItem = {
  _id: string;
  type: "expense" | "income";
  item: string;
  amount: number;
  currency: string;
  category: string;
  date: string; // ISO 字串，取前 10 碼為 YYYY-MM-DD
  note: string;
  userId: { _id: string; name: string }; // 記帳人（必填）
};

// 分類圖示與柔和底色
export const CATEGORY_STYLE: Record<string, { icon: string; tint: string }> = {
  餐飲: { icon: "🍜", tint: "bg-orange-50" },
  交通: { icon: "🚇", tint: "bg-sky-50" },
  購物: { icon: "🛍️", tint: "bg-pink-50" },
  娛樂: { icon: "🎳", tint: "bg-violet-50" },
  居住: { icon: "🏠", tint: "bg-amber-50" },
  醫療: { icon: "💊", tint: "bg-rose-50" },
  教育: { icon: "📚", tint: "bg-indigo-50" },
  薪資: { icon: "💰", tint: "bg-emerald-50" },
  其他: { icon: "📦", tint: "bg-slate-100" },
};

export const categoryStyle = (c: string) => CATEGORY_STYLE[c] ?? CATEGORY_STYLE["其他"];
