import { Suspense } from "react";
import ExpenseApp from "@/components/ExpenseApp";

// ExpenseApp 會讀取「今天」的日期，Next.js 要求放在 Suspense 裡，每次請求時才渲染
export default function Home() {
  return (
    <Suspense fallback={<AppSkeleton />}>
      <ExpenseApp />
    </Suspense>
  );
}

function AppSkeleton() {
  return (
    <div className="min-h-dvh bg-canvas">
      <div className="mx-auto max-w-md px-5 pt-5">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-full bg-white" />
          <div className="h-4 w-24 rounded-full bg-white" />
        </div>
        <div className="mx-auto mt-6 h-6 w-36 rounded-full bg-white" />
        <div className="mt-5 h-[68px] rounded-2xl bg-white/70" />
        <div className="mt-5 h-36 rounded-[28px] bg-white" />
      </div>
    </div>
  );
}
