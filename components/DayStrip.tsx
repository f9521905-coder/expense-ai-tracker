"use client";

import { useEffect, useRef } from "react";
import { daysOfMonth, todayStr, weekdayOf } from "@/lib/date";

type Props = {
  month: string;
  selected: string;
  marked: Set<string>; // 有記帳的日期
  onSelect: (date: string) => void;
};

export default function DayStrip({ month, selected, marked, onSelect }: Props) {
  const selectedRef = useRef<HTMLButtonElement>(null);
  const today = todayStr();

  // 選到的日期自動捲到中間
  useEffect(() => {
    selectedRef.current?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [selected, month]);

  return (
    <div className="no-scrollbar flex snap-x gap-2 overflow-x-auto px-5 py-1">
      {daysOfMonth(month).map((d) => {
        const isSelected = d === selected;
        const isToday = d === today;
        const weekday = weekdayOf(d);
        const weekend = weekday === "六" || weekday === "日";
        return (
          <button
            key={d}
            ref={isSelected ? selectedRef : undefined}
            onClick={() => onSelect(d)}
            aria-label={d}
            aria-pressed={isSelected}
            className={`relative flex h-[68px] w-[46px] shrink-0 snap-center flex-col items-center justify-center gap-1 rounded-2xl transition-all duration-200 ${
              isSelected
                ? "bg-brand-500 text-white shadow-brand"
                : "bg-white text-ink ring-1 ring-line active:scale-95"
            }`}
          >
            <span
              className={`text-[11px] font-medium ${
                isSelected ? "text-white/80" : weekend ? "text-brand-500" : "text-ink-3"
              }`}
            >
              {isToday ? "今天" : weekday}
            </span>
            <span className="text-[17px] font-bold leading-none tabular-nums">{Number(d.slice(8))}</span>
            <span
              className={`h-1 w-1 rounded-full ${
                marked.has(d) ? (isSelected ? "bg-white" : "bg-brand-500") : "bg-transparent"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
