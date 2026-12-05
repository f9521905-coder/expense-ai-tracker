"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { IconSparkle } from "@/components/ui";

type Mode = "login" | "register";

const EMPTY_FORM = { email: "", password: "", name: "", code: "" };

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const shouldReset = useRef(false);

  // Next.js 換頁時會保留這頁的狀態；登入成功離開後要把表單清空，
  // 不然登出回來會看到上次的內容卡在「處理中…」
  useLayoutEffect(() => {
    return () => {
      if (shouldReset.current) {
        shouldReset.current = false;
        setForm(EMPTY_FORM);
        setError("");
        setSubmitting(false);
        setMode("login");
      }
    };
  }, []);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "發生錯誤");
      shouldReset.current = true;
      router.replace("/");
      router.refresh(); // 清掉快取，讓新的登入 cookie 生效
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生錯誤");
      setSubmitting(false);
    }
  }

  function switchMode(m: Mode) {
    setMode(m);
    setError("");
  }

  const isRegister = mode === "register";

  return (
    <div className="relative min-h-dvh overflow-hidden bg-canvas">
      {/* 柔和背景光暈 */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-200/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-40 h-64 w-64 rounded-full bg-sky-200/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-amber-100/80 blur-3xl" />

      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
        <header className="mb-8 px-1">
          <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-brand-500 text-white shadow-brand">
            <IconSparkle className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-[28px] font-bold tracking-tight">AI 記帳本</h1>
          <p className="mt-1 text-[15px] text-ink-2">說一句話，AI 幫大家把帳記好</p>
        </header>

        <main className="rounded-[28px] bg-white/90 p-5 shadow-float ring-1 ring-white backdrop-blur">
          <div className="mb-5 grid grid-cols-2 rounded-2xl bg-canvas p-1 text-sm">
            {(
              [
                ["login", "登入"],
                ["register", "註冊"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => switchMode(key)}
                className={`rounded-xl py-2.5 font-semibold transition-all ${
                  mode === key ? "bg-white text-ink shadow-card" : "text-ink-3"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            {isRegister && (
              <Field label="名字" value={form.name} onChange={set("name")} placeholder="大家怎麼稱呼你" autoComplete="name" />
            )}
            <Field
              label="Email"
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="you@example.com"
              autoComplete="email"
            />
            <Field
              label="密碼"
              type="password"
              value={form.password}
              onChange={set("password")}
              placeholder={isRegister ? "至少 6 個字元" : "輸入密碼"}
              autoComplete={isRegister ? "new-password" : "current-password"}
            />
            {isRegister && (
              <Field label="驗證碼" value={form.code} onChange={set("code")} placeholder="請輸入註冊驗證碼" autoComplete="off" />
            )}

            {error && (
              <p className="flex items-center gap-2 rounded-2xl bg-danger/8 px-3.5 py-2.5 text-sm font-medium text-danger">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[10px] text-white">!</span>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-brand-500 text-[15px] font-semibold text-white shadow-brand transition active:scale-[0.98] disabled:opacity-70"
            >
              {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
              {submitting ? "處理中…" : isRegister ? "註冊並登入" : "登入"}
            </button>
          </form>
        </main>

        <p className="mt-6 text-center text-xs text-ink-3">
          {isRegister ? "已經有帳號了？" : "還沒有帳號？"}
          <button
            type="button"
            onClick={() => switchMode(isRegister ? "login" : "register")}
            className="ml-1 font-semibold text-brand-500"
          >
            {isRegister ? "登入" : "立即註冊"}
          </button>
        </p>
      </div>
    </div>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="px-1 text-xs font-semibold text-ink-2">{label}</span>
      <input
        required
        {...props}
        className="h-12 rounded-2xl bg-canvas px-4 text-[16px] outline-none ring-1 ring-transparent transition placeholder:text-ink-3 focus:bg-white focus:ring-2 focus:ring-brand-200"
      />
    </label>
  );
}
