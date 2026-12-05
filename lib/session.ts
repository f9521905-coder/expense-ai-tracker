// 登入狀態：用 JWT 存在 httpOnly cookie 裡
// 只依賴 jose，proxy.ts 和 API 都能共用
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 天

export type Session = {
  userId: string;
  name: string;
  email: string;
  role: "user" | "admin";
};

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("缺少環境變數 AUTH_SECRET");
  return new TextEncoder().encode(secret);
}

export async function signSession(session: Session) {
  return new SignJWT(session)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return {
      userId: String(payload.userId),
      name: String(payload.name),
      email: String(payload.email),
      role: payload.role === "admin" ? "admin" : "user",
    };
  } catch {
    return null; // 過期或被竄改
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE,
};
