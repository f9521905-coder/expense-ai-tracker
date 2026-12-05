import bcrypt from "bcryptjs";
import { startSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

// 註冊驗證碼，先寫死
const REGISTER_CODE = "love";

// POST /api/auth/register  body: { email, password, name, code }
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const name = String(body?.name ?? "").trim();
  const code = String(body?.code ?? "").trim();

  if (code !== REGISTER_CODE) return Response.json({ error: "驗證碼錯誤" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Email 格式不正確" }, { status: 400 });
  if (password.length < 6) return Response.json({ error: "密碼至少 6 個字元" }, { status: 400 });
  if (!name) return Response.json({ error: "請輸入名字" }, { status: 400 });

  try {
    await connectDB();
    if (await User.exists({ email })) {
      return Response.json({ error: "這個 Email 已經註冊過了" }, { status: 409 });
    }
    const user = await User.create({ email, name, password: await bcrypt.hash(password, 10) });

    const session = { userId: String(user._id), name: user.name, email: user.email, role: user.role };
    await startSession(session);
    return Response.json({ user: session }, { status: 201 });
  } catch (err) {
    console.error("[api/auth/register]", err);
    return Response.json({ error: "註冊失敗，請稍後再試" }, { status: 500 });
  }
}
