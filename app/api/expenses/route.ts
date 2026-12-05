import type { NextRequest } from "next/server";
import { getSession, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Expense } from "@/models/Expense";

// GET /api/expenses?month=YYYY-MM  → 該月所有記帳
// GET /api/expenses?year=YYYY      → 該年所有記帳
// 多人共同記帳本：登入後看得到所有人的記帳，並帶出記帳人名字；依日期新到舊排序
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return unauthorized();

  const params = request.nextUrl.searchParams;
  const month = params.get("month");
  const year = params.get("year");

  let from: Date, to: Date;
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const [y, m] = month.split("-").map(Number);
    from = new Date(Date.UTC(y, m - 1, 1));
    to = new Date(Date.UTC(y, m, 1));
  } else if (year && /^\d{4}$/.test(year)) {
    from = new Date(Date.UTC(Number(year), 0, 1));
    to = new Date(Date.UTC(Number(year) + 1, 0, 1));
  } else {
    return Response.json({ error: "請帶 month=YYYY-MM 或 year=YYYY" }, { status: 400 });
  }

  try {
    await connectDB();
    const items = await Expense.find({ date: { $gte: from, $lt: to } })
      .sort({ date: -1, createdAt: -1 })
      .populate("userId", "name")
      .lean();
    return Response.json({ items });
  } catch (err) {
    console.error("[api/expenses]", err);
    const message = err instanceof Error ? err.message : "未知錯誤";
    return Response.json({ error: message }, { status: 500 });
  }
}
