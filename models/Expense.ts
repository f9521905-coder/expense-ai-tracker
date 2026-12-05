import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const CATEGORIES = [
  "餐飲",
  "交通",
  "購物",
  "娛樂",
  "居住",
  "醫療",
  "教育",
  "薪資",
  "其他",
] as const;

const ExpenseSchema = new Schema(
  {
    // 記帳人，必填：沒有 userId 的記帳無法存入
    userId: { type: Schema.Types.ObjectId, ref: "User", required: [true, "記帳一定要有使用者"], index: true },
    type: { type: String, enum: ["expense", "income"], required: true },
    item: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "TWD" },
    category: { type: String, enum: CATEGORIES, default: "其他" },
    date: { type: Date, required: true },
    note: { type: String, default: "" },
    rawText: { type: String, required: true }, // 使用者輸入的原始文字
  },
  { timestamps: true }
);

export type ExpenseDoc = InferSchemaType<typeof ExpenseSchema>;

// 開發模式熱重載時重新註冊，確保修改後的 schema 會生效（也避免 OverwriteModelError）
if (process.env.NODE_ENV !== "production" && mongoose.models.Expense) mongoose.deleteModel("Expense");
export const Expense: Model<ExpenseDoc> =
  (mongoose.models.Expense as Model<ExpenseDoc>) || mongoose.model<ExpenseDoc>("Expense", ExpenseSchema);
