import { formatMoney } from "@/lib/date";
import { categoryStyle, type ExpenseItem } from "@/lib/types";
import { Avatar } from "@/components/ui";

export default function DayList({ items, loading }: { items: ExpenseItem[]; loading: boolean }) {
  const expense = items.filter((i) => i.type === "expense").reduce((s, i) => s + i.amount, 0);
  const income = items.filter((i) => i.type === "income").reduce((s, i) => s + i.amount, 0);

  return (
    <div className="flex flex-col gap-4">
      {/* 當日總覽 */}
      <section className="hero-card relative overflow-hidden rounded-[28px] p-5 shadow-card">
        <div className="relative">
          <div className="text-[13px] font-medium text-ink-2">當日支出</div>
          <div className="mt-1 text-[34px] font-bold leading-tight tracking-tight tabular-nums">
            {formatMoney(expense)}
          </div>
          <div className="mt-4 flex gap-2">
            <Pill label="收入" value={formatMoney(income)} tone="text-income" />
            <Pill label="筆數" value={`${items.length} 筆`} tone="text-ink" />
          </div>
        </div>
      </section>

      {/* 明細 */}
      <section>
        <h2 className="mb-2 px-1 text-[13px] font-semibold text-ink-2">明細</h2>
        <div className="overflow-hidden rounded-[24px] bg-white shadow-card">
          {loading ? (
            <ul className="divide-y divide-line">
              {[0, 1, 2].map((i) => (
                <li key={i} className="flex items-center gap-3 px-4 py-4">
                  <div className="h-11 w-11 animate-pulse rounded-2xl bg-slate-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-slate-100" />
                    <div className="h-3 w-1/3 animate-pulse rounded-full bg-slate-100" />
                  </div>
                </li>
              ))}
            </ul>
          ) : items.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-50 text-3xl">
                ✍️
              </div>
              <div className="mt-4 font-semibold">這天還沒有記帳</div>
              <div className="mt-1 text-[13px] text-ink-3">在下方輸入一句話，AI 幫你記好</div>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {items.map((it, idx) => {
                const cat = categoryStyle(it.category);
                return (
                  <li
                    key={it._id}
                    className="animate-fade-up flex items-center gap-3 px-4 py-3.5"
                    style={{ animationDelay: `${Math.min(idx, 8) * 30}ms` }}
                  >
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[22px] ${cat.tint}`}>
                      {cat.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[15px] font-semibold">{it.item}</div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-ink-3">
                        <Avatar name={it.userId.name} />
                        <span className="shrink-0 font-medium text-ink-2">{it.userId.name}</span>
                        <span className="text-ink-3/50">•</span>
                        <span className="truncate">
                          {it.category}
                          {it.note && ` · ${it.note}`}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`shrink-0 text-[15px] font-bold tabular-nums ${
                        it.type === "income" ? "text-income" : "text-ink"
                      }`}
                    >
                      {it.type === "income" ? "+" : "−"}
                      {formatMoney(it.amount)}
                      {it.currency !== "TWD" && <span className="ml-1 text-xs font-medium text-ink-3">{it.currency}</span>}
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

function Pill({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-canvas px-3 py-1.5 text-[13px]">
      <span className="text-ink-3">{label}</span>
      <span className={`font-semibold tabular-nums ${tone}`}>{value}</span>
    </div>
  );
}
