"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import DayStrip from "@/components/DayStrip";
import DayList from "@/components/DayList";
import Stats from "@/components/Stats";
import { Avatar, IconChart, IconChevronLeft, IconChevronRight, IconList, IconLogout, IconSend, IconSparkle } from "@/components/ui";
import { monthOf, shiftMonth, todayStr } from "@/lib/date";
import type { ExpenseItem } from "@/lib/types";

type Tab = "daily" | "stats";
type Period = "month" | "year";

export default function ExpenseApp() {
  const router = useRouter();
  const shouldReset = useRef(false);
  // 沒登入或登入過期 → 回登入頁
  const toLogin = useCallback(() => {
    shouldReset.current = true;
    router.replace("/login");
    router.refresh();
  }, [router]);
  const [selected, setSelected] = useState(todayStr);
  const [tab, setTab] = useState<Tab>("daily");
  const [period, setPeriod] = useState<Period>("month");
  const [loaded, setLoaded] = useState<{ query: string; items: ExpenseItem[] } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null);
  const [userName, setUserName] = useState("");

  const month = monthOf(selected);
  const year = selected.slice(0, 4);
  const yearMode = tab === "stats" && period === "year";
  // 明細與月統計讀整個月，年統計讀整年
  const query = yearMode ? `year=${year}` : `month=${month}`;
  const loading = loaded?.query !== query;
  const items = useMemo(() => (loaded?.query === query ? loaded.items : []), [loaded, query]);

  // 期間改變或需要重新整理時載入資料
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/expenses?${query}`)
      .then(async (res) => {
        if (res.status === 401) return toLogin();
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        if (!cancelled) setLoaded({ query, items: data.items });
      })
      .catch((err) => {
        if (cancelled) return;
        setLoaded({ query, items: [] });
        setToast({ msg: err instanceof Error ? err.message : "載入失敗", error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [query, reloadKey, toLogin]);

  // Next.js 換頁時會保留這頁的狀態；登出離開後要清空，
  // 不然下一個人登入時會先看到上一個人的名字與畫面
  useLayoutEffect(() => {
    return () => {
      if (shouldReset.current) {
        shouldReset.current = false;
        setUserName("");
        setLoaded(null);
        setText("");
        setToast(null);
        setTab("daily");
        setPeriod("month");
        setSelected(todayStr());
      }
    };
  }, []);

  // 取得登入者名字
  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (res) => {
        if (res.status === 401) return toLogin();
        const data = await res.json();
        setUserName(data.user.name);
      })
      .catch(() => {});
  }, [toLogin]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toLogin();
  }

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const dayItems = useMemo(() => items.filter((i) => i.date.slice(0, 10) === selected), [items, selected]);
  const marked = useMemo(() => new Set(items.map((i) => i.date.slice(0, 10))), [items]);

  // 切到某個月：當月就選今天，其他月選 1 號
  function goToMonth(m: string) {
    const today = todayStr();
    setSelected(monthOf(today) === m ? today : `${m}-01`);
  }

  // 頂部左右鍵：年統計時一次跳一年，其他時候一次跳一個月
  function step(delta: number) {
    goToMonth(shiftMonth(month, yearMode ? delta * 12 : delta));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.status === 401) return toLogin();
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "分析失敗");
      setText("");
      const saved: ExpenseItem[] = data.items;
      if (saved.length === 0) {
        setToast({ msg: "沒有找到收支項目，換個說法試試" });
        return;
      }
      setToast({ msg: `已記下 ${saved.length} 筆・${data.summary}` });
      // 跳到第一筆的日期，並重新載入該月
      const target = saved[0].date.slice(0, 10);
      setTab("daily");
      setSelected(target);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setToast({ msg: err instanceof Error ? err.message : "分析失敗", error: true });
    } finally {
      setSending(false);
    }
  }

  const [y, m] = month.split("-");

  return (
    <div className="min-h-dvh bg-canvas">
      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col">
        {/* 頂部：問候 + 月份 + 日期滑條 / 統計切換 */}
        <header className="sticky top-0 z-10 bg-canvas/85 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
          <div className="flex items-center justify-between px-5 py-2">
            <div className="flex items-center gap-2.5">
              {userName ? <Avatar name={userName} size="md" /> : <span className="h-9 w-9 rounded-full bg-white" />}
              <div className="leading-tight">
                <div className="text-[11px] font-medium text-ink-3">AI 記帳本</div>
                <div className="text-[15px] font-bold">{userName ? `嗨，${userName}` : "\u00a0"}</div>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-medium text-ink-2 shadow-card active:scale-95"
            >
              <IconLogout />
              登出
            </button>
          </div>

          <div className="flex items-center justify-between px-3 pb-3 pt-1">
            <button
              onClick={() => step(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-2 active:bg-white"
              aria-label={yearMode ? "上一年" : "上個月"}
            >
              <IconChevronLeft />
            </button>
            <div className="text-[22px] font-bold tracking-tight">
              {y}
              <span className="text-ink-3"> 年</span>
              {!yearMode && (
                <>
                  {" "}
                  {Number(m)}
                  <span className="text-ink-3"> 月</span>
                </>
              )}
            </div>
            <button
              onClick={() => step(1)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-2 active:bg-white"
              aria-label={yearMode ? "下一年" : "下個月"}
            >
              <IconChevronRight />
            </button>
          </div>

          {tab === "daily" ? (
            <DayStrip month={month} selected={selected} marked={marked} onSelect={setSelected} />
          ) : (
            <div className="px-5">
              <div className="grid grid-cols-2 rounded-2xl bg-white p-1 text-sm shadow-card">
                {(
                  [
                    ["month", "月統計"],
                    ["year", "年統計"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setPeriod(key)}
                    className={`rounded-xl py-2 font-semibold transition-all ${
                      period === key ? "bg-brand-500 text-white shadow-brand" : "text-ink-3"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </header>

        {/* 內容 */}
        <main className="flex-1 px-5 pb-48 pt-2">
          {tab === "daily" ? (
            <DayList items={dayItems} loading={loading} />
          ) : (
            <Stats
              period={period}
              year={year}
              month={month}
              items={items}
              loading={loading}
              onPickMonth={(m) => {
                goToMonth(m);
                setPeriod("month");
              }}
            />
          )}
        </main>

        {/* 提示訊息 */}
        {toast && (
          <div className="fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-30 mx-auto w-[calc(100%-2.5rem)] max-w-sm">
            <div
              className={`animate-toast-in flex items-start gap-2.5 rounded-2xl bg-white px-4 py-3 text-sm shadow-float ring-1 ${
                toast.error ? "ring-danger/30" : "ring-line"
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                  toast.error ? "bg-danger" : "bg-income"
                }`}
              >
                {toast.error ? "!" : "✓"}
              </span>
              <span className={toast.error ? "text-danger" : "text-ink"}>{toast.msg}</span>
            </div>
          </div>
        )}

        {/* 底部：AI 輸入列 + 分頁 */}
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md">
          <div className="pointer-events-none h-8 bg-gradient-to-t from-canvas to-transparent" />
          <div className="bg-canvas px-4 pb-3">
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-float ring-1 ring-line focus-within:ring-2 focus-within:ring-brand-200"
            >
              <IconSparkle className={`h-5 w-5 shrink-0 text-brand-500 ${sending ? "animate-pulse" : ""}`} />
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={sending ? "AI 分析中…" : "說一句話記帳，如：午餐 120"}
                disabled={sending}
                className="h-11 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink-3"
              />
              <button
                type="submit"
                disabled={sending || !text.trim()}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white shadow-brand transition active:scale-95 disabled:bg-slate-200 disabled:text-ink-3 disabled:shadow-none"
                aria-label="送出"
              >
                {sending ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <IconSend />
                )}
              </button>
            </form>
          </div>

          <nav className="grid grid-cols-2 border-t border-line bg-white pb-[max(0.25rem,env(safe-area-inset-bottom))]">
            {(
              [
                ["daily", "明細", IconList],
                ["stats", "統計", IconChart],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                aria-current={tab === key ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 pb-1 pt-2 text-[11px] font-semibold transition-colors ${
                  tab === key ? "text-brand-500" : "text-ink-3"
                }`}
              >
                <Icon />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
