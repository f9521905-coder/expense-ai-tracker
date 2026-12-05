import { getSession, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { analyzeText } from "@/lib/openai";
import { Expense } from "@/models/Expense";

// POST /api/analyze  body: { text: string }
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  let text: unknown;
  try {
    ({ text } = await request.json());
  } catch {
    return Response.json({ error: "請傳送 JSON：{ text: string }" }, { status: 400 });
  }
  if (typeof text !== "string" || !text.trim()) {
    return Response.json({ error: "text 不能是空的" }, { status: 400 });
  }
  text = text.trim();

  try {
    const analysis = await analyzeText(text as string);

    await connectDB();
    const saved = await Expense.insertMany(
      analysis.items.map((it) => ({ ...it, date: new Date(it.date), rawText: text, userId: session.userId }))
    );

    // 和 /api/expenses 一樣帶出記帳人
    const items = saved.map((doc) => ({
      ...doc.toObject(),
      userId: { _id: session.userId, name: session.name },
    }));
    return Response.json({ summary: analysis.summary, items });
  } catch (err) {
    console.error("[api/analyze]", err);
    const message = err instanceof Error ? err.message : "未知錯誤";
    return Response.json({ error: message }, { status: 500 });
  }
}
