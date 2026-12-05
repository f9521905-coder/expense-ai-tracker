import { getSession, unauthorized } from "@/lib/auth";

// GET /api/auth/me  → 目前登入的使用者
export async function GET() {
  const session = await getSession();
  if (!session) return unauthorized();
  return Response.json({ user: session });
}
