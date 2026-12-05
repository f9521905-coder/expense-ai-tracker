"use client";

import { useState } from "react";
import { formatMoney } from "@/lib/date";
import { categoryStyle, type ExpenseItem } from "@/lib/types";

type Props = {
  period: "month" | "year";
  year: string; // YYYY
  month: string; // YYYY-MM（月模式用）
  items: ExpenseItem[];
  loading: boolean;
  onPickMonth?: (month: string) => void; // 年模式點某個月 → 切到該月統計
};

const sum = (list: ExpenseItem[]) => list.reduce((s, i) => s + i.amount, 0);

export default function Stats({ period, year, month, items, loading, onPickMonth }: Props) {
  const expenses = items.filter((i) => i.type === "expense");
  const totalExpense = sum(expenses);
  const totalIncome = sum(items.filter((i) => i.type === "income"));
  const label = period === "year" ? `${year} 年` : `${Number(month.slice(5))} 月`;

  // 各分類加總，由大到小
  const byCategory = Object.entries(
    expenses.reduce<Record<string, { amount: number; count: number }>>((acc, i) => {
      acc[i.category] ??= { amount: 0, count: 0 };
      acc[i.category].amount += i.amount;
      acc[i.category].count += 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1].amount - a[1].amount);
  const maxCat = byCategory[0]?.[1].amount ?? 0;

  // 年模式：每月支出
  const monthly = Array.from({ length: 12 }, (_, i) => {
    const key = `${year}-${String(i + 1).padStart(2, "0")}`;
    return { key, amount: sum(expenses.filter((e) => e.date.startsWith(key))) };
  });
  const activeMonths = monthly.filter((m) => m.amount > 0).length;

  return (
    <div className={`flex flex-col gap-4 transition-opacity duration-200 ${loading ? "opacity-50" : ""}`}>
      {/* 總覽 */}
      <section className="hero-card relative overflow-hidden rounded-[28px] p-5 shadow-card">
        <div className="relative">
          <div className="text-[13px] font-medium text-ink-2">{label}總支出</div>
          <div className="mt-1 text-[34px] font-bold leading-tight tracking-tight tabular-nums">
            {formatMoney(totalExpense)}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Metric label="收入" value={formatMoney(totalIncome)} tone="text-income" />
            <Metric label="結餘" value={formatMoney(totalIncome - totalExpense)} tone="text-ink" />
            <Metric
              label={period === "year" ? "月平均" : "筆數"}
              value={
                period === "year" ? formatMoney(activeMonths ? totalExpense / activeMonths : 0) : `${items.length} 筆`
              }
              tone="text-ink"
            />
          </div>
        </div>
      </section>

      {/* 年模式：每月支出長條圖 */}
      {period === "year" && <MonthlyChart data={monthly} onPick={onPickMonth} />}

      {/* 各項目花費 */}
      <section>
        <h2 className="mb-2 px-1 text-[13px] font-semibold text-ink-2">{label}各項目花費</h2>
        <div className="rounded-[24px] bg-white p-5 shadow-card">
          {byCategory.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-ink-3">{loading ? "載入中…" : "還沒有支出"}</div>
          ) : (
            <ul className="flex flex-col gap-5">
              {byCategory.map(([cat, { amount, count }]) => {
                const pct = totalExpense ? (amount / totalExpense) * 100 : 0;
                const style = categoryStyle(cat);
                return (
                  <li
                    key={cat}
                    className="flex items-center gap-3"
                    title={`${cat}：${formatMoney(amount)}（${count} 筆，${pct.toFixed(1)}%）`}
                  >
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xl ${style.tint}`}>
                      {style.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-baseline gap-2 text-sm">
                        <span className="font-semibold">{cat}</span>
                        <span className="text-xs text-ink-3">{count} 筆</span>
                        <span className="ml-auto font-bold tabular-nums">{formatMoney(amount)}</span>
                        <span className="w-9 text-right text-xs font-medium tabular-nums text-ink-3">
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-canvas">
                        <div
                          className="h-1.5 rounded-full bg-brand-500 transition-[width] duration-500"
                          style={{ width: `${maxCat ? (amount / maxCat) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-2xl bg-canvas px-3 py-2.5">
      <div className="text-[11px] font-medium text-ink-3">{label}</div>
      <div className={`mt-0.5 truncate text-sm font-bold tabular-nums ${tone}`}>{value}</div>
    </div>
  );
}

function MonthlyChart({
  data,
  onPick,
}: {
  data: { key: string; amount: number }[];
  onPick?: (month: string) => void;
}) {
  const [active, setActive] = useState<string | null>(null);
  const max = Math.max(...data.map((d) => d.amount));
  const peak = data.find((d) => d.amount === max && max > 0)?.key;
  const shown = data.find((d) => d.key === active);

  return (
    <section>
      <h2 className="mb-2 px-1 text-[13px] font-semibold text-ink-2">每月支出</h2>
      <div className="rounded-[24px] bg-white p-5 shadow-card">
        <div className="mb-2 flex h-5 items-baseline justify-end text-xs tabular-nums">
          {shown ? (
            <span>
              <span className="text-ink-3">{Number(shown.key.slice(5))} 月 </span>
              <span className="font-bold">{formatMoney(shown.amount)}</span>
            </span>
          ) : (
            <span className="text-ink-3">點長條看金額</span>
          )}
        </div>
        <div className="flex h-36 items-end gap-1.5 border-b border-line pt-4">
          {data.map((d) => {
            const h = max ? (d.amount / max) * 100 : 0;
            return (
              <button
                key={d.key}
                type="button"
                title={`${Number(d.key.slice(5))} 月：${formatMoney(d.amount)}`}
                onMouseEnter={() => setActive(d.key)}
                onMouseLeave={() => setActive(null)}
                onClick={() => (active === d.key && onPick ? onPick(d.key) : setActive(d.key))}
                className="relative flex h-full flex-1 items-end justify-center"
              >
                {d.key === peak && !shown && (
                  <span
                    className="absolute whitespace-nowrap text-[10px] font-semibold tabular-nums text-ink-2"
                    style={{ bottom: `calc(${h}% + 4px)` }}
                  >
                    {formatMoney(d.amount)}
                  </span>
                )}
                <span
                  className={`w-full max-w-4 rounded-t-[4px] transition-colors ${
                    active === d.key ? "bg-brand-700" : "bg-brand-500"
                  }`}
                  style={{ height: `${h}%`, minHeight: d.amount > 0 ? 3 : 0 }}
                />
              </button>
            );
          })}
        </div>
        <div className="mt-1.5 flex gap-1.5">
          {data.map((d) => (
            <span key={d.key} className="flex-1 text-center text-[10px] font-medium tabular-nums text-ink-3">
              {Number(d.key.slice(5))}
            </span>
          ))}
        </div>
        {onPick && <div className="mt-3 text-center text-[11px] text-ink-3">再點一次長條，查看該月統計</div>}
      </div>
    </section>
  );
}
