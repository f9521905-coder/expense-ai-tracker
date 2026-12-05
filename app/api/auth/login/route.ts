import bcrypt from "bcryptjs";
import { startSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

// POST /api/auth/login  body: { email, password }
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (!email || !password) return Response.json({ error: "請輸入 Email 和密碼" }, { status: 400 });

  try {
    await connectDB();
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return Response.json({ error: "Email 或密碼錯誤" }, { status: 401 });
    }

    const session = { userId: String(user._id), name: user.name, email: user.email, role: user.role };
    await startSession(session);
    return Response.json({ user: session });
  } catch (err) {
    console.error("[api/auth/login]", err);
    return Response.json({ error: "登入失敗，請稍後再試" }, { status: 500 });
  }
}
